import { Hono } from "hono";
import * as fs from "fs";
import * as path from "path";
import { getDb } from "./queries/connection";
import * as schema from "@db/schema";
import { eq } from "drizzle-orm";
import { parseFile } from "./lib/file-parser";

const UPLOAD_DIR = "/mnt/agents/output/app/uploads";
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = new Hono();

/**
 * POST /api/upload
 * 文件上传接口（支持multipart/form-data）
 */
app.post("/", async (c) => {
  try {
    const body = await c.req.parseBody();
    const uploaded = body.file;
    if (!uploaded || !(uploaded instanceof File)) {
      return c.json({ error: "没有文件" }, 400);
    }

    const ownerType = (body.ownerType as string) || "project";
    const projectId = body.projectId ? parseInt(body.projectId as string) : undefined;
    const folderId = body.folderId ? parseInt(body.folderId as string) : undefined;
    const knowledgeCategoryId = body.knowledgeCategoryId ? parseInt(body.knowledgeCategoryId as string) : undefined;
    const userId = body.userId ? parseInt(body.userId as string) : 1;

    // 确定文件类型
    const ext = path.extname(uploaded.name).toLowerCase().replace(".", "");
    const fileTypeMap: Record<string, string> = {
      doc: "doc", docx: "docx", xls: "xls", xlsx: "xlsx",
      ppt: "ppt", pptx: "pptx", pdf: "pdf",
      png: "png", jpg: "jpg", jpeg: "jpeg", gif: "gif", txt: "txt",
    };
    const fileType = (fileTypeMap[ext] || "other") as "doc" | "docx" | "xls" | "xlsx" | "ppt" | "pptx" | "pdf" | "png" | "jpg" | "jpeg" | "gif" | "txt" | "other";

    // 生成存储路径
    const timestamp = Date.now();
    const safeName = uploaded.name.replace(/[^a-zA-Z0-9.\-]/g, "_");
    const storedName = `${timestamp}_${safeName}`;
    const filePath = path.join(UPLOAD_DIR, storedName);

    // 保存文件到磁盘
    const buffer = Buffer.from(await uploaded.arrayBuffer());
    fs.writeFileSync(filePath, buffer);

    // 写入数据库
    const db = getDb();
    const [result] = await db.insert(schema.files).values({
      fileName: uploaded.name,
      fileType,
      fileSize: uploaded.size,
      filePath,
      ownerType: ownerType as "project" | "knowledge",
      projectId: projectId || null,
      folderId: folderId || null,
      knowledgeCategoryId: knowledgeCategoryId || null,
      userId,
      parseStatus: "pending",
    }).$returningId();

    const fileId = result.id;

    // 异步解析文件（不阻塞返回）
    setTimeout(async () => {
      try {
        await db.update(schema.files).set({ parseStatus: "parsing" }).where(eq(schema.files.id, fileId));
        const parsed = await parseFile(filePath, fileType);

        await db.insert(schema.fileContents).values({
          fileId,
          extractedText: parsed.text || null,
          extractedTables: parsed.tables || null,
          pageCount: parsed.pageCount || null,
          parseError: parsed.error || null,
        });

        await db.update(schema.files).set({
          parseStatus: parsed.error ? "failed" : "completed",
        }).where(eq(schema.files.id, fileId));
      } catch (err) {
        await db.update(schema.files).set({ parseStatus: "failed" }).where(eq(schema.files.id, fileId));
      }
    }, 100);

    return c.json({
      success: true,
      fileId,
      fileName: uploaded.name,
      fileType,
      fileSize: uploaded.size,
    });
  } catch (err) {
    return c.json({ error: `上传失败: ${err instanceof Error ? err.message : String(err)}` }, 500);
  }
});

export default app;
