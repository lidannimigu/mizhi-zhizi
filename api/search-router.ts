import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { eq, like, and } from "drizzle-orm";
import * as schema from "@db/schema";

export const searchRouter = createRouter({
  /**
   * 跨层级联合搜索
   * 搜索范围：项目名称、文件夹名称、文件名称、文件内部文字内容
   */
  unified: publicQuery
    .input(z.object({
      keyword: z.string().min(1),
      scope: z.enum(["project", "knowledge", "all"]).default("all"),
      limit: z.number().min(1).max(50).default(20),
    }))
    .query(async ({ input }) => {
      const db = getDb();
      const keyword = input.keyword;
      const likePattern = `%${keyword}%`;

      const results: Array<{
        type: "project" | "folder" | "file" | "content";
        id: number;
        title: string;
        subtitle: string;
        projectId?: number;
        projectName?: string;
        folderId?: number;
        folderName?: string;
        fileId?: number;
        fileName?: string;
        matchedField: string;
        excerpt: string;
      }> = [];

      // 1. 搜索项目名称
      if (input.scope === "all" || input.scope === "project") {
        const projects = await db.select().from(schema.projects)
          .where(like(schema.projects.name, likePattern))
          .limit(input.limit);
        for (const p of projects) {
          results.push({
            type: "project",
            id: p.id,
            title: p.name,
            subtitle: p.category || "",
            matchedField: "项目名称",
            excerpt: `项目类型：${p.industryType || "未分类"}`,
          });
        }
      }

      // 2. 搜索文件夹名称
      if (input.scope === "all" || input.scope === "project") {
        const folders = await db.select().from(schema.projectFolders)
          .where(like(schema.projectFolders.name, likePattern))
          .limit(input.limit);
        for (const f of folders) {
          // 查找所属项目名
          const [proj] = await db.select().from(schema.projects)
            .where(eq(schema.projects.id, f.projectId))
            .limit(1);
          results.push({
            type: "folder",
            id: f.id,
            title: f.name,
            subtitle: proj ? `所属项目：${proj.name}` : "",
            projectId: f.projectId,
            projectName: proj?.name,
            folderId: f.id,
            folderName: f.name,
            matchedField: "文件夹名称",
            excerpt: "",
          });
        }
      }

      // 3. 搜索文件名称
      const fileCondition = input.scope === "knowledge"
        ? and(eq(schema.files.ownerType, "knowledge"), like(schema.files.fileName, likePattern))
        : input.scope === "project"
        ? and(eq(schema.files.ownerType, "project"), like(schema.files.fileName, likePattern))
        : like(schema.files.fileName, likePattern);

      const fileMatches = await db.select().from(schema.files)
        .where(fileCondition)
        .limit(input.limit);

      for (const f of fileMatches) {
        let subtitle = "";
        let projectName = "";
        let folderName = "";

        if (f.projectId) {
          const [proj] = await db.select().from(schema.projects)
            .where(eq(schema.projects.id, f.projectId)).limit(1);
          projectName = proj?.name || "";
          subtitle = `项目：${projectName}`;
        }
        if (f.folderId) {
          const [fol] = await db.select().from(schema.projectFolders)
            .where(eq(schema.projectFolders.id, f.folderId)).limit(1);
          folderName = fol?.name || "";
          subtitle += folderName ? ` / ${folderName}` : "";
        }
        if (f.knowledgeCategoryId) {
          const [cat] = await db.select().from(schema.knowledgeCategories)
            .where(eq(schema.knowledgeCategories.id, f.knowledgeCategoryId)).limit(1);
          subtitle = `分类：${cat?.name || ""}`;
        }

        results.push({
          type: "file",
          id: f.id,
          title: f.fileName,
          subtitle,
          projectId: f.projectId || undefined,
          projectName,
          folderId: f.folderId || undefined,
          folderName,
          fileId: f.id,
          fileName: f.fileName,
          matchedField: "文件名称",
          excerpt: `类型：${f.fileType.toUpperCase()} | ${formatSize(f.fileSize)}`,
        });
      }

      // 4. 搜索文件内容（已解析的文件）
      const contentMatches = await db.select({
        fileId: schema.fileContents.fileId,
        text: schema.fileContents.extractedText,
      }).from(schema.fileContents)
        .where(like(schema.fileContents.extractedText, likePattern))
        .limit(input.limit);

      for (const cm of contentMatches) {
        // 跳过已在文件名搜索中出现的
        if (results.some((r) => r.type === "file" && r.id === cm.fileId)) continue;

        const [file] = await db.select().from(schema.files)
          .where(eq(schema.files.id, cm.fileId)).limit(1);
        if (!file) continue;

        // 找到匹配的上下文
        const excerpt = extractContext(cm.text || "", keyword, 60);

        let subtitle = "";
        if (file.projectId) {
          const [proj] = await db.select().from(schema.projects)
            .where(eq(schema.projects.id, file.projectId)).limit(1);
          subtitle = `项目：${proj?.name || ""}`;
        }
        if (file.knowledgeCategoryId) {
          const [cat] = await db.select().from(schema.knowledgeCategories)
            .where(eq(schema.knowledgeCategories.id, file.knowledgeCategoryId)).limit(1);
          subtitle = `分类：${cat?.name || ""}`;
        }

        results.push({
          type: "content",
          id: file.id,
          title: file.fileName,
          subtitle,
          fileId: file.id,
          fileName: file.fileName,
          matchedField: "文件内容",
          excerpt,
        });
      }

      return {
        keyword,
        total: results.length,
        results,
      };
    }),

  /**
   * 获取文件解析内容（用于查看文件详情）
   */
  fileContent: publicQuery
    .input(z.object({ fileId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [file] = await db.select().from(schema.files)
        .where(eq(schema.files.id, input.fileId)).limit(1);
      if (!file) return { error: "文件不存在" };

      const [content] = await db.select().from(schema.fileContents)
        .where(eq(schema.fileContents.fileId, input.fileId)).limit(1);

      return {
        file: {
          id: file.id,
          fileName: file.fileName,
          fileType: file.fileType,
          fileSize: file.fileSize,
          parseStatus: file.parseStatus,
          createdAt: file.createdAt,
        },
        content: content ? {
          text: content.extractedText,
          tables: content.extractedTables,
          pageCount: content.pageCount,
          parseError: content.parseError,
        } : null,
      };
    }),
});

// 辅助函数
function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function extractContext(text: string, keyword: string, maxLen: number): string {
  const index = text.toLowerCase().indexOf(keyword.toLowerCase());
  if (index === -1) return text.substring(0, maxLen);
  const start = Math.max(0, index - maxLen / 2);
  const end = Math.min(text.length, index + maxLen / 2);
  let result = text.substring(start, end);
  if (start > 0) result = "..." + result;
  if (end < text.length) result = result + "...";
  return result;
}
