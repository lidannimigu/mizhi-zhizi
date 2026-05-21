import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import * as schema from "@db/schema";
import { eq, and, isNull } from "drizzle-orm";

export const folderRouter = createRouter({
  // 创建项目文件夹
  create: publicQuery
    .input(z.object({
      name: z.string().min(1).max(255),
      projectId: z.number(),
      parentId: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [result] = await db.insert(schema.projectFolders).values({
        name: input.name,
        projectId: input.projectId,
        parentId: input.parentId || null,
      }).$returningId();
      return { id: result.id, name: input.name };
    }),

  // 列出项目文件夹（树形）
  listByProject: publicQuery
    .input(z.object({ projectId: z.number(), parentId: z.number().optional() }))
    .query(async ({ input }) => {
      const db = getDb();
      const condition = input.parentId
        ? and(eq(schema.projectFolders.projectId, input.projectId), eq(schema.projectFolders.parentId, input.parentId))
        : and(eq(schema.projectFolders.projectId, input.projectId), isNull(schema.projectFolders.parentId));
      return db.select().from(schema.projectFolders).where(condition).orderBy(schema.projectFolders.sortOrder);
    }),

  // 重命名文件夹
  rename: publicQuery
    .input(z.object({ id: z.number(), name: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(schema.projectFolders).set({ name: input.name }).where(eq(schema.projectFolders.id, input.id));
      return { success: true };
    }),

  // 删除文件夹（及子文件夹）
  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      // 递归删除子文件夹
      const deleteRecursive = async (folderId: number) => {
        const children = await db.select().from(schema.projectFolders).where(eq(schema.projectFolders.parentId, folderId));
        for (const child of children) {
          await deleteRecursive(child.id);
        }
        await db.delete(schema.projectFolders).where(eq(schema.projectFolders.id, folderId));
      };
      await deleteRecursive(input.id);
      return { success: true };
    }),
});
