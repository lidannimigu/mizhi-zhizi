import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { createOAuthCallbackHandler } from "./kimi/auth";
import { Paths } from "@contracts/constants";
import { findPolicyById } from "./queries/policies";
import { chatCompletionStream, buildPolicyInterpretPrompt } from "./lib/llm";
import uploadRouter from "./upload-router";

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));
app.get(Paths.oauthCallback, createOAuthCallbackHandler());

// 文件上传路由
app.route("/api/upload", uploadRouter);

/**
 * AI 政策解读 - SSE 流式输出
 * 前端通过 EventSource 连接
 */
app.get("/api/ai/interpret/:policyId", async (c) => {
  const policyId = parseInt(c.req.param("policyId"));
  if (isNaN(policyId)) {
    return c.json({ error: "Invalid policyId" }, 400);
  }

  const policy = await findPolicyById(policyId);
  if (!policy) {
    return c.json({ error: "Policy not found" }, 404);
  }

  if (!env.kimiApiKey) {
    return c.json({ error: "AI service not configured" }, 503);
  }

  const messages = buildPolicyInterpretPrompt(
    policy.title,
    policy.content || policy.summary || "",
    policy.sourceDepartment,
    policy.fundType || "other"
  );

  return new Response(
    new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        controller.enqueue(encoder.encode("event: start\ndata: {}\n\n"));

        await chatCompletionStream(
          messages,
          {
            onData: (text) => {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ type: "text", content: text })}\n\n`)
              );
            },
            onDone: () => {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
              controller.close();
            },
            onError: (err) => {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ type: "error", message: err.message })}\n\n`)
              );
              controller.close();
            },
          },
          { temperature: 0.3, maxTokens: 4096 }
        );
      },
    }),
    {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    }
  );
});

app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});
app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("./lib/vite");
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
