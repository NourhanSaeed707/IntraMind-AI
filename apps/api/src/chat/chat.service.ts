import { Inject, Injectable, Logger } from "@nestjs/common";

import { Pool } from "pg";
import { PG } from "../database/database.module";
import { AiService } from "../ai/ai.service";
import { toSql } from "pgvector/pg";
import { TavilySearch } from "@langchain/tavily";

const COMPANY_ID = "00000000-0000-0000-0000-000000000001";

@Injectable()
export class ChatService {
  private logger = new Logger(ChatService.name);

  constructor(
    @Inject(PG) private db: Pool,
    private ai: AiService,
  ) {}

  async ask(dto: any, user: any) {
    const companyId = user.companyId || COMPANY_ID;
    const q = dto.question;
    let conversationId = dto.conversationId;

    // 1. Create conversation if it doesn't exist
    if (!conversationId) {
      const c = await this.db.query(
        `INSERT INTO conversations(company_id, user_id, title)
         VALUES($1, $2, $3)
         RETURNING id`,
        [companyId, user.sub, q.slice(0, 70)],
      );

      conversationId = c.rows[0].id;
    }

    // 2. Save employee question
    await this.db.query(
      `INSERT INTO messages(conversation_id, role, content)
       VALUES($1, 'user', $2)`,
      [conversationId, q],
    );

    // 3. Generate question embedding
    const vector = await this.ai.embeddings().embedQuery(q);

    // 4. Retrieve relevant company document chunks
    const found = await this.db.query(
      `
      SELECT
        dc.content,
        dc.page_number,
        d.title,
        d.original_name,
        d.id AS document_id,
        1 - (dc.embedding <=> $1) AS similarity

      FROM document_chunks dc

      JOIN documents d
        ON d.id = dc.document_id

      WHERE
        dc.company_id = $2
        AND d.status = 'READY'

      ORDER BY dc.embedding <=> $1

      LIMIT 6
      `,
      [toSql(vector), companyId],
    );

    // 5. Filter relevant company document results
    const policySources = found.rows
      .filter((r) => Number(r.similarity) > 0.35)
      .map((r) => ({
        id: r.document_id,
        title: r.title,
        filename: r.original_name,
        page: r.page_number,
        similarity: Number(r.similarity),
        excerpt: r.content,
      }));

    // 6. Determine whether external search is needed
    const legalQuery =
      /labou?r|employment|annual leave|vacation|overtime|termination|dismissal|notice period|working hours|work hours|maximum hours|rest break|maternity leave|minimum wage|probation|salary|مادة|قانون العمل|ساعات العمل|إجازة|فصل|استقالة|مكافأة|مصر|egypt/i.test(
        q,
      );

    // 7. Search external information using Tavily
    let webSources: any[] = [];

    if (
      (dto.useWebSearch ?? true) &&
      legalQuery &&
      process.env.TAVILY_API_KEY
    ) {
      try {
        const tavily = new TavilySearch({
          maxResults: 4,
          topic: "general",
        });

        const result: any = await tavily.invoke({
          query: `Egypt Labour Law No. 14 of 2025 official source Ministry of Labour ${q}`,
          topic: "general",
        });

        const results = Array.isArray(result) ? result : result.results || [];

        webSources = results.map((r: any) => ({
          title: r.title,
          url: r.url,
          content: (r.content || "").slice(0, 2500),
        }));

        this.logger.log(`Tavily returned ${webSources.length} results`);
      } catch (e) {
        this.logger.warn(
          "Tavily search failed; continuing with internal RAG only",
        );
      }
    }

    // 8. Prepare internal company policy context
    const policyContext = policySources
      .map(
        (s, i) =>
          `[POLICY ${i + 1}]
Document: ${s.title}
Filename: ${s.filename}
Page: ${s.page ?? "unknown"}

Content:
${s.excerpt}`,
      )
      .join("\n\n");

    // 9. Prepare external web context
    const webContext = webSources
      .map(
        (s, i) =>
          `[EXTERNAL ${i + 1}]
Title: ${s.title}
URL: ${s.url}

Content:
${s.content}`,
      )
      .join("\n\n");

    // 10. Generate professional Markdown answer
    const answer = await this.ai.generateAnswer(q, policyContext, webContext);

    // 11. Prepare source metadata separately
    const sources = [
      ...policySources.map((s) => ({
        type: "COMPANY_DOCUMENT",
        title: s.filename,
        page: s.page,
        documentId: s.id,
      })),

      ...webSources.map((s) => ({
        type: "EXTERNAL_WEB",
        title: s.title,
        url: s.url,
      })),
    ];

    // 12. Save assistant response
    await this.db.query(
      `INSERT INTO messages(conversation_id, role, content, sources)
       VALUES($1, 'assistant', $2, $3)`,
      [conversationId, answer, JSON.stringify(sources)],
    );

    // 13. Update conversation timestamp
    await this.db.query(
      `UPDATE conversations
       SET updated_at = now()
       WHERE id = $1`,
      [conversationId],
    );

    // 14. Return response to frontend
    return {
      conversationId,
      answer,
      sources,
      usedWebSearch: webSources.length > 0,
    };
  }

  // Conversation history
  async history(user: any) {
    const { rows } = await this.db.query(
      `
      SELECT
        c.id,
        c.title,
        c.created_at,
        c.updated_at,

        (
          SELECT json_agg(
            json_build_object(
              'role', m.role,
              'content', m.content,
              'sources', m.sources,
              'createdAt', m.created_at
            )
            ORDER BY m.created_at
          )

          FROM messages m

          WHERE m.conversation_id = c.id
        ) AS messages

      FROM conversations c

      WHERE
        c.user_id = $1
        AND c.company_id = $2

      ORDER BY c.updated_at DESC

      LIMIT 50
      `,
      [user.sub, user.companyId || COMPANY_ID],
    );

    return rows;
  }
}
