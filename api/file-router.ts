import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import * as schema from "@db/schema";
import { eq, and, isNull, desc } from "drizzle-orm";
import { parseFile, extractMatchText } from "./lib/file-parser";
import { chatCompletion } from "./lib/llm";
import { env } from "./lib/env";

/**
 * 确保上传目录存在
 */
const UPLOAD_DIR = "/mnt/agents/output/app/uploads";
import * as fs from "fs";
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export const fileRouter = createRouter({
  // ============================================================
  // 文件上传（直接上传到指定项目或分类）
  // ============================================================
  upload: publicQuery
    .input(
      z.object({
        projectId: z.number().optional(),
        folderId: z.number().optional(),
        knowledgeCategoryId: z.number().optional(),
        ownerType: z.enum(["project", "knowledge"]),
        fileName: z.string(),
        fileType: z.string(),
        fileSize: z.number(),
        filePath: z.string(),
        userId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      // 插入文件记录
      const [fileRecord] = await db.insert(schema.files).values({
        fileName: input.fileName,
        fileType: input.fileType as "doc" | "docx" | "xls" | "xlsx" | "ppt" | "pptx" | "pdf" | "png" | "jpg" | "jpeg" | "gif" | "txt" | "other",
        fileSize: input.fileSize,
        filePath: input.filePath,
        ownerType: input.ownerType,
        projectId: input.projectId || null,
        folderId: input.folderId || null,
        knowledgeCategoryId: input.knowledgeCategoryId || null,
        userId: input.userId,
        parseStatus: "pending",
      }).$returningId();

      return { id: fileRecord.id, message: "上传成功" };
    }),

  // ============================================================
  // 触发文件解析
  // ============================================================
  parse: publicQuery
    .input(z.object({ fileId: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [fileRecord] = await db.select().from(schema.files).where(eq(schema.files.id, input.fileId)).limit(1);
      if (!fileRecord) return { error: "文件不存在" };

      // 更新为解析中
      await db.update(schema.files).set({ parseStatus: "parsing" }).where(eq(schema.files.id, input.fileId));

      try {
        const parsed = await parseFile(fileRecord.filePath, fileRecord.fileType);

        // 保存解析内容
        await db.insert(schema.fileContents).values({
          fileId: input.fileId,
          extractedText: parsed.text || null,
          extractedTables: parsed.tables || null,
          pageCount: parsed.pageCount || null,
          parseError: parsed.error || null,
        });

        // 更新解析状态
        await db.update(schema.files).set({
          parseStatus: parsed.error ? "failed" : "completed",
        }).where(eq(schema.files.id, input.fileId));

        return { success: true, hasError: !!parsed.error, error: parsed.error };
      } catch (err) {
        await db.update(schema.files).set({ parseStatus: "failed" }).where(eq(schema.files.id, input.fileId));
        return { error: `解析失败: ${err instanceof Error ? err.message : String(err)}` };
      }
    }),

  // ============================================================
  // 智能匹配（项目归属 或 知识分类）
  // ============================================================
  smartMatch: publicQuery
    .input(z.object({
      fileIds: z.array(z.number()),
      matchType: z.enum(["project", "knowledge"]),
    }))
    .mutation(async ({ input }) => {
      if (!env.kimiApiKey) return { error: "AI服务未配置" };

      const db = getDb();
      const results: Array<{
        fileId: number;
        fileName: string;
        matchedProjectId?: number;
        matchedProjectName?: string;
        matchedFolderId?: number;
        matchedFolderName?: string;
        matchedCategoryId?: number;
        matchedCategoryName?: string;
        confidence: number;
        reason: string;
      }> = [];

      if (input.matchType === "project") {
        // 获取所有项目
        const allProjects = await db.select().from(schema.projects).limit(50);
        const allFolders = await db.select().from(schema.projectFolders).limit(100);

        for (const fileId of input.fileIds) {
          const [fileRecord] = await db.select().from(schema.files).where(eq(schema.files.id, fileId)).limit(1);
          const [contentRecord] = await db.select().from(schema.fileContents).where(eq(schema.fileContents.fileId, fileId)).limit(1);

          if (!fileRecord) continue;

          const matchText = contentRecord?.extractedText
            ? extractMatchText({ text: contentRecord.extractedText, tables: contentRecord.extractedTables || [] }, fileRecord.fileName)
            : `文件名: ${fileRecord.fileName}`;

          const projectList = allProjects.map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
          }));

          const prompt = `你是一位文件管理智能助手。请根据文件内容判断该文件应该归属到哪个项目文件夹中。

文件信息：
${matchText}

候选项目列表：
${projectList.map((p) => `- ${p.name} (ID:${p.id})`).join("\n")}

如果项目内有子文件夹，请同时判断应放入哪个子文件夹。
子文件夹列表：
${allFolders.map((f) => `- ${f.name} (ID:${f.id}, 项目ID:${f.projectId})`).join("\n")}

请严格按以下JSON格式返回，不要添加其他内容：
{"projectId": 数字, "projectName": "项目名称", "folderId": 数字或null, "folderName": "文件夹名称或null", "confidence": 0-100数字, "reason": "匹配理由"}`;

          try {
            const response = await chatCompletion([
              { role: "system", content: "你是一个文件分类专家，只返回JSON格式结果。" },
              { role: "user", content: prompt },
            ], { temperature: 0.1 });

            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const result = JSON.parse(jsonMatch[0]);
              results.push({
                fileId,
                fileName: fileRecord.fileName,
                matchedProjectId: result.projectId,
                matchedProjectName: result.projectName,
                matchedFolderId: result.folderId || undefined,
                matchedFolderName: result.folderName || undefined,
                confidence: result.confidence || 50,
                reason: result.reason || "",
              });
            }
          } catch {
            results.push({
              fileId, fileName: fileRecord.fileName,
              confidence: 0, reason: "匹配失败",
            });
          }
        }
      } else {
        // 知识分类匹配
        const allCategories = await db.select().from(schema.knowledgeCategories).limit(100);

        for (const fileId of input.fileIds) {
          const [fileRecord] = await db.select().from(schema.files).where(eq(schema.files.id, fileId)).limit(1);
          const [contentRecord] = await db.select().from(schema.fileContents).where(eq(schema.fileContents.fileId, fileId)).limit(1);

          if (!fileRecord) continue;

          const matchText = contentRecord?.extractedText
            ? extractMatchContent({ text: contentRecord.extractedText, tables: contentRecord.extractedTables || [] }, fileRecord.fileName)
            : `文件名: ${fileRecord.fileName}`;

          const categoryTree = buildCategoryTree(allCategories);

          const prompt = `你是一位知识管理智能助手。请根据文件内容判断该文件应该归属到哪个分类中。

文件信息：
${matchText}

候选分类体系：
${categoryTree}

请严格按以下JSON格式返回，不要添加其他内容：
{"categoryId": 数字, "categoryName": "分类名称", "confidence": 0-100数字, "reason": "匹配理由"}`;

          try {
            const response = await chatCompletion([
              { role: "system", content: "你是一个文件分类专家，只返回JSON格式结果。" },
              { role: "user", content: prompt },
            ], { temperature: 0.1 });

            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const result = JSON.parse(jsonMatch[0]);
              results.push({
                fileId,
                fileName: fileRecord.fileName,
                matchedCategoryId: result.categoryId,
                matchedCategoryName: result.categoryName,
                confidence: result.confidence || 50,
                reason: result.reason || "",
              });
            }
          } catch {
            results.push({
              fileId, fileName: fileRecord.fileName,
              confidence: 0, reason: "匹配失败",
            });
          }
        }
      }

      return { results };
    }),

  // ============================================================
  // 确认匹配结果（移动文件到目标位置）
  // ============================================================
  confirmMatch: publicQuery
    .input(z.object({
      fileId: z.number(),
      projectId: z.number().optional(),
      folderId: z.number().optional(),
      knowledgeCategoryId: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const update: Record<string, unknown> = {};
      if (input.projectId !== undefined) update.projectId = input.projectId || null;
      if (input.folderId !== undefined) update.folderId = input.folderId || null;
      if (input.knowledgeCategoryId !== undefined) update.knowledgeCategoryId = input.knowledgeCategoryId || null;

      await db.update(schema.files).set(update).where(eq(schema.files.id, input.fileId));
      return { success: true };
    }),

  // ============================================================
  // 列出项目下的文件和文件夹
  // ============================================================
  listByProject: publicQuery
    .input(z.object({
      projectId: z.number(),
      folderId: z.number().optional(),
    }))
    .query(async ({ input }) => {
      const db = getDb();
      const filesList = await db.select().from(schema.files)
        .where(
          and(
            eq(schema.files.projectId, input.projectId),
            input.folderId
              ? eq(schema.files.folderId, input.folderId)
              : isNull(schema.files.folderId)
          )
        )
        .orderBy(desc(schema.files.createdAt));

      const foldersList = await db.select().from(schema.projectFolders)
        .where(
          input.folderId
            ? and(eq(schema.projectFolders.projectId, input.projectId), eq(schema.projectFolders.parentId, input.folderId))
            : and(eq(schema.projectFolders.projectId, input.projectId), isNull(schema.projectFolders.parentId))
        )
        .orderBy(schema.projectFolders.sortOrder);

      return { files: filesList, folders: foldersList };
    }),

  // ============================================================
  // 列出知识分类下的文件
  // ============================================================
  listByKnowledgeCategory: publicQuery
    .input(z.object({ categoryId: z.number().optional() }))
    .query(async ({ input }) => {
      const db = getDb();
      const condition = input.categoryId
        ? eq(schema.files.knowledgeCategoryId, input.categoryId)
        : isNull(schema.files.knowledgeCategoryId);

      const filesList = await db.select().from(schema.files)
        .where(and(eq(schema.files.ownerType, "knowledge"), condition))
        .orderBy(desc(schema.files.createdAt));

      return { files: filesList };
    }),

  // ============================================================
  // 删除文件
  // ============================================================
  delete: publicQuery
    .input(z.object({ fileId: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [file] = await db.select().from(schema.files).where(eq(schema.files.id, input.fileId)).limit(1);
      if (!file) return { error: "文件不存在" };

      // 删除物理文件
      try {
        fs.unlinkSync(file.filePath);
      } catch {
        // 忽略删除失败
      }

      // 删除解析内容
      await db.delete(schema.fileContents).where(eq(schema.fileContents.fileId, input.fileId));

      // 删除文件记录
      await db.delete(schema.files).where(eq(schema.files.id, input.fileId));

      return { success: true };
    }),
});

// 辅助函数
function extractMatchContent(parsed: { text: string; tables: unknown[] }, fileName: string): string {
  const parts: string[] = [];
  parts.push(`文件名: ${fileName}`);
  if (parsed.text) {
    parts.push(`内容摘要: ${parsed.text.substring(0, 3000)}`);
  }
  return parts.join("\n");
}

function buildCategoryTree(categories: Array<typeof schema.knowledgeCategories.$inferSelect>): string {
  const map = new Map<number, string[]>();
  for (const cat of categories) {
    const parentId = cat.parentId || 0;
    if (!map.has(parentId)) map.set(parentId, []);
    map.get(parentId)!.push(`- ${cat.name} (ID:${cat.id})${cat.aliases ? ` [别名: ${cat.aliases.join(", ")}]` : ""}`);
  }

  let result = "";
  const roots = map.get(0) || [];
  for (const root of roots) {
    result += root + "\n";
    const rootId = parseInt(root.match(/ID:(\d+)/)?.[1] || "0");
    const children = map.get(rootId) || [];
    for (const child of children) {
      result += "  " + child + "\n";
    }
  }
  return result;
}
