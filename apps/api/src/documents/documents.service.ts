import {
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { Pool } from "pg";
import { PG } from "../database/database.module";
import { AiService } from "../ai/ai.service";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { Document } from "@langchain/core/documents";
import { readFile, unlink } from "fs/promises";
import { extname } from "path";
import { toSql } from "pgvector/pg";
const COMPANY_ID = "00000000-0000-0000-0000-000000000001";
@Injectable()
export class DocumentsService {
  private logger = new Logger(DocumentsService.name);
  constructor(
    @Inject(PG) private db: Pool,
    private ai: AiService,
  ) {}
  async list(companyId: string) {
    const { rows } = await this.db.query(
      "SELECT id,title,original_name,status,chunk_count,created_at FROM documents WHERE company_id=$1 ORDER BY created_at DESC",
      [companyId || COMPANY_ID],
    );
    return rows;
  }
  async ingest(file: Express.Multer.File, user: any) {
    const companyId = user.companyId || COMPANY_ID;
    const { rows } = await this.db.query(
      `INSERT INTO documents(company_id,title,original_name,storage_path,mime_type,uploaded_by,status) VALUES($1,$2,$3,$4,$5,$6,'PROCESSING') RETURNING id`,
      [
        companyId,
        file.originalname.replace(/\.[^.]+$/, ""),
        file.originalname,
        file.path,
        file.mimetype,
        user.sub,
      ],
    );
    const id = rows[0].id;
    try {
      let docs: Document[];
      if (extname(file.originalname).toLowerCase() === ".pdf")
        docs = await new PDFLoader(file.path, { splitPages: true }).load();
      else {
        const content = await readFile(file.path, "utf8");
        docs = [
          new Document({ pageContent: content, metadata: { pageNumber: 1 } }),
        ];
      }
      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 180,
        separators: ["\n\n", "\n", ". ", " ", ""],
      });
      const chunks = await splitter.splitDocuments(docs);
      const embeddings = await this.ai
        .embeddings()
        .embedDocuments(chunks.map((c) => c.pageContent));
      if (
        embeddings.length !== chunks.length ||
        embeddings.some(
          (embedding) =>
            embedding.length !== 768 ||
            !embedding.every((value) => Number.isFinite(value)),
        )
      ) {
        throw new InternalServerErrorException(
          "Gemini returned invalid embeddings. Check GEMINI_API_KEY, GEMINI_EMBEDDING_MODEL, and API access.",
        );
      }
      for (let i = 0; i < chunks.length; i++) {
        const page =
          chunks[i].metadata?.loc?.pageNumber ??
          chunks[i].metadata?.pageNumber ??
          null;
        await this.db.query(
          "INSERT INTO document_chunks(company_id,document_id,chunk_index,content,page_number,embedding,metadata) VALUES($1,$2,$3,$4,$5,$6,$7)",
          [
            companyId,
            id,
            i,
            chunks[i].pageContent,
            page,
            toSql(embeddings[i]),
            JSON.stringify(chunks[i].metadata),
          ],
        );
      }
      await this.db.query(
        "UPDATE documents SET status='READY',chunk_count=$1 WHERE id=$2",
        [chunks.length, id],
      );
      return {
        id,
        name: file.originalname,
        status: "READY",
        chunkCount: chunks.length,
      };
    } catch (error) {
      this.logger.error(error);
      await this.db.query("UPDATE documents SET status='FAILED' WHERE id=$1", [
        id,
      ]);
      throw error;
    }
  }
  async remove(id: string, companyId: string) {
    const { rows } = await this.db.query(
      "DELETE FROM documents WHERE id=$1 AND company_id=$2 RETURNING storage_path",
      [id, companyId || COMPANY_ID],
    );
    if (!rows[0]) throw new NotFoundException("Document not found");
    try {
      await unlink(rows[0].storage_path);
    } catch {}
    return { deleted: true };
  }
}
