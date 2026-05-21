import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import { findProjectsByUser, findProjectById, createProject, updateProject } from "./queries/projects";

export const projectRouter = createRouter({
  list: authedQuery.query(async ({ ctx }) => {
    return findProjectsByUser(ctx.user.id);
  }),

  byId: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return findProjectById(input.id);
    }),

  create: authedQuery
    .input(
      z.object({
        name: z.string().min(1),
        category: z.enum(["feasibility", "proposal", "fund_application", "implementation", "energy_saving", "stability", "planning"]),
        industryType: z.string().min(1),
        parameters: z.object({
          totalInvestment: z.number(),
          constructionPeriod: z.number(),
          landArea: z.number().optional(),
          buildingArea: z.number().optional(),
          location: z.object({
            province: z.string(),
            city: z.string(),
            district: z.string().optional(),
          }),
        }).optional(),
        constructionContent: z.string().optional(),
        templateId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return createProject({
        ...input,
        userId: ctx.user.id,
        aiStatus: "draft",
        progress: 0,
        version: 1,
      });
    }),

  update: authedQuery
    .input(
      z.object({
        id: z.number(),
        data: z.object({
          name: z.string().optional(),
          status: z.string().optional(),
          progress: z.number().optional(),
          aiStatus: z.enum(["draft", "outline_ready", "generating", "completed", "reviewing", "finalized"]).optional(),
        }),
      })
    )
    .mutation(async ({ input }) => {
      return updateProject(input.id, input.data);
    }),
});
