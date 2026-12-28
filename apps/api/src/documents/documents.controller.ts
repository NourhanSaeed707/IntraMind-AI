import {
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  BadRequestException,
  Req,
  Param,
  Delete,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "path";
import { DocumentsService } from "./documents.service";
import { CurrentUser } from "../common/current-user";
import { randomUUID } from "crypto";
@Controller("documents")
export class DocumentsController {
  constructor(private service: DocumentsService) {}
  @Get() list(@CurrentUser() user: any) {
    return this.service.list(user.companyId);
  }
  @Post("upload")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: process.env.UPLOAD_DIR || "./storage",
        filename: (_req, file, cb) =>
          cb(
            null,
            `${randomUUID()}${extname(file.originalname).toLowerCase()}`,
          ),
      }),
      limits: {
        fileSize: Number(process.env.MAX_FILE_SIZE_MB || 15) * 1024 * 1024,
      },
      fileFilter: (_req, file, cb) =>
        cb(
          null,
          ["application/pdf", "text/plain", "text/markdown"].includes(
            file.mimetype,
          ),
        ),
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
  ) {
    if (!file)
      throw new BadRequestException(
        "Upload a PDF, TXT, or MD file (maximum 15 MB)",
      );
    return this.service.ingest(file, user);
  }
  @Delete(":id") remove(@Param("id") id: string, @CurrentUser() user: any) {
    return this.service.remove(id, user.companyId);
  }
}
