import { relations } from "drizzle-orm";
import {
  users,
  teams,
  projects,
  policies,
  templates,
  reportChapters,
  financialCalculations,
  knowledgeBase,
  expertReviews,
  usageLogs,
} from "./schema";

export const usersRelations = relations(users, ({ one, many }) => ({
  team: one(teams, { fields: [users.teamId], references: [teams.id] }),
  projects: many(projects),
  knowledgeItems: many(knowledgeBase),
  usageLogs: many(usageLogs),
}));

export const teamsRelations = relations(teams, ({ many }) => ({
  members: many(users),
  projects: many(projects),
  knowledgeItems: many(knowledgeBase),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, { fields: [projects.userId], references: [users.id] }),
  team: one(teams, { fields: [projects.teamId], references: [teams.id] }),
  template: one(templates, { fields: [projects.templateId], references: [templates.id] }),
  chapters: many(reportChapters),
  financialCalculations: many(financialCalculations),
  expertReviews: many(expertReviews),
}));

export const policiesRelations = relations(policies, ({}) => ({}));

export const templatesRelations = relations(templates, ({ many }) => ({
  projects: many(projects),
}));

export const reportChaptersRelations = relations(reportChapters, ({ one }) => ({
  project: one(projects, { fields: [reportChapters.projectId], references: [projects.id] }),
}));

export const financialCalculationsRelations = relations(financialCalculations, ({ one }) => ({
  project: one(projects, { fields: [financialCalculations.projectId], references: [projects.id] }),
}));

export const knowledgeBaseRelations = relations(knowledgeBase, ({ one }) => ({
  user: one(users, { fields: [knowledgeBase.userId], references: [users.id] }),
  team: one(teams, { fields: [knowledgeBase.teamId], references: [teams.id] }),
}));

export const expertReviewsRelations = relations(expertReviews, ({ one }) => ({
  project: one(projects, { fields: [expertReviews.projectId], references: [projects.id] }),
  expert: one(users, { fields: [expertReviews.expertId], references: [users.id] }),
}));

export const usageLogsRelations = relations(usageLogs, ({ one }) => ({
  user: one(users, { fields: [usageLogs.userId], references: [users.id] }),
}));
