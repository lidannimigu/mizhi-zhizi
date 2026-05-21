import { eq, desc } from "drizzle-orm";
import * as schema from "@db/schema";
import type { InsertProject } from "@db/schema";
import { getDb } from "./connection";

export async function findProjectsByUser(userId: number) {
  const db = getDb();
  return db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.userId, userId))
    .orderBy(desc(schema.projects.createdAt));
}

export async function findProjectById(id: number) {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.id, id))
    .limit(1);
  return rows[0] || null;
}

export async function createProject(data: InsertProject) {
  const db = getDb();
  const result = await db.insert(schema.projects).values(data);
  return result;
}

export async function updateProject(id: number, data: Partial<InsertProject>) {
  const db = getDb();
  return db
    .update(schema.projects)
    .set(data)
    .where(eq(schema.projects.id, id));
}
