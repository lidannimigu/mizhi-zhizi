import { authRouter } from "./auth-router";
import { policyRouter } from "./policy-router";
import { projectRouter } from "./project-router";
import { fileRouter } from "./file-router";
import { folderRouter } from "./folder-router";
import { knowledgeRouter } from "./knowledge-router";
import { searchRouter } from "./search-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  policy: policyRouter,
  project: projectRouter,
  file: fileRouter,
  folder: folderRouter,
  knowledge: knowledgeRouter,
  search: searchRouter,
});

export type AppRouter = typeof appRouter;
