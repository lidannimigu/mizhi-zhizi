import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { findPolicies, findPolicyById, findMatchingPolicies, seedSamplePolicies } from "./queries/policies";

export const policyRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        search: z.string().optional(),
        fundType: z.string().optional(),
        level: z.string().optional(),
        limit: z.number().min(1).max(100).optional(),
        offset: z.number().min(0).optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      return findPolicies({
        search: input?.search || undefined,
        fundType: input?.fundType || undefined,
        level: input?.level || undefined,
        limit: input?.limit || 20,
        offset: input?.offset || 0,
      });
    }),

  byId: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return findPolicyById(input.id);
    }),

  match: publicQuery
    .input(
      z.object({
        industry: z.string().optional(),
        minInvestment: z.number().optional(),
        location: z.string().optional(),
        limit: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      return findMatchingPolicies(input);
    }),

  /**
   * 初始化示例政策数据（开发测试用）
   */
  seed: publicQuery
    .mutation(async () => {
      const count = await seedSamplePolicies();
      return { seeded: count };
    }),
});
