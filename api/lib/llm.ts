/**
 * Kimi 大模型 API 封装
 * 支持普通调用和 SSE 流式输出
 */

import { env } from "./env";

const API_BASE = "https://api.moonshot.cn/v1";
const MODEL = "moonshot-v1-128k";

/** 单条消息 */
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/** 普通调用返回 */
export interface ChatCompletion {
  id: string;
  choices: Array<{
    message: { role: string; content: string };
    finish_reason: string;
  }>;
  usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

/** SSE 流式回调 */
export interface StreamCallbacks {
  onData: (text: string) => void;      // 收到新文本
  onDone: () => void;                  // 完成
  onError: (err: Error) => void;       // 出错
}

/**
 * 普通调用（非流式）
 */
export async function chatCompletion(
  messages: ChatMessage[],
  opts?: { temperature?: number; maxTokens?: number }
): Promise<string> {
  if (!env.kimiApiKey) {
    throw new Error("KIMI_API_KEY not configured");
  }

  const resp = await fetch(`${API_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.kimiApiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: opts?.temperature ?? 0.3,
      max_tokens: opts?.maxTokens ?? 4096,
    }),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Kimi API error (${resp.status}): ${text}`);
  }

  const data = (await resp.json()) as ChatCompletion;
  return data.choices[0]?.message?.content ?? "";
}

/**
 * SSE 流式调用
 * 逐字返回，适合长文本生成（AI解读）
 */
export async function chatCompletionStream(
  messages: ChatMessage[],
  callbacks: StreamCallbacks,
  opts?: { temperature?: number; maxTokens?: number }
): Promise<void> {
  if (!env.kimiApiKey) {
    callbacks.onError(new Error("KIMI_API_KEY not configured"));
    return;
  }

  try {
    const resp = await fetch(`${API_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.kimiApiKey}`,
        Accept: "text/event-stream",
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: opts?.temperature ?? 0.3,
        max_tokens: opts?.maxTokens ?? 4096,
        stream: true,
      }),
    });

    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Kimi API error (${resp.status}): ${text}`);
    }

    const reader = resp.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === "data: [DONE]") continue;
        if (trimmed.startsWith("data: ")) {
          try {
            const json = JSON.parse(trimmed.slice(6));
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) callbacks.onData(delta);
          } catch {
            // ignore parse error
          }
        }
      }
    }

    callbacks.onDone();
  } catch (err) {
    callbacks.onError(err instanceof Error ? err : new Error(String(err)));
  }
}

/**
 * 政策解读专用 Prompt
 */
export function buildPolicyInterpretPrompt(
  title: string,
  content: string,
  sourceDepartment: string,
  fundType: string
): ChatMessage[] {
  const fundTypeMap: Record<string, string> = {
    special_bond: "专项债",
    budget_internal: "预算内投资",
    subsidy: "财政补贴",
    industry_fund: "产业基金",
    tech_reform: "技改",
    rural_revital: "乡村振兴",
    other: "其他",
  };

  const ft = fundTypeMap[fundType] || fundType;

  return [
    {
      role: "system",
      content: `你是一位资深的工程咨询政策解读专家，擅长将复杂的政府政策文件转化为工程咨询公司可以直接使用的操作指南。

解读要求：
1. 用通俗专业的语言，不使用空洞套话
2. 严格基于政策原文，不做无依据的扩展
3. 输出格式为 Markdown，结构清晰
4. 所有数据和结论必须标注来源依据

输出必须包含以下四个部分（用 ## 标题）：

## 政策概要
- 一句话概括政策核心目的
- 资金类型、支持领域、总体规模

## 申报条件
- 项目类型要求
- 投资额度要求
- 企业资质要求
- 地区限制（如有）

## 申报材料清单
- 逐项列出必须提交的材料
- 标注每项材料的注意事项

## 禁忌与风险提示
- 明确禁止申报的情形
- 常见被驳回原因
- 评审重点关注事项`,
    },
    {
      role: "user",
      content: `请解读以下${ft}政策：

【政策名称】${title}
【发布部门】${sourceDepartment}
【资金类型】${ft}

【政策原文】
${content || "（暂无全文，请基于标题和资金类型给出通用解读框架）"}`,
    },
  ];
}
