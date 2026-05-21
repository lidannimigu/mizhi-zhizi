import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { QuickActionCard, defaultQuickActions } from "@/components/chat/QuickActionCard";
import { useTypingEffect, getTimeGreeting } from "@/hooks/useTypingEffect";
import { Leaf, Send, Compass, FileText, Folder, FolderOpen, StickyNote, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ChatMessage {
  id: string;
  type: "assistant" | "user";
  content: string;
  isLoading?: boolean;
  quickActions?: Array<{ id: string; label: string; route?: string }>;
  searchResults?: SearchResult[];
}

interface SearchResult {
  type: "project" | "folder" | "file" | "content";
  id: number;
  title: string;
  subtitle: string;
  matchedField: string;
  excerpt: string;
}

// 文件搜索意图关键词
const fileSearchKeywords = [
  "我的文件", "我的项目", "搜索文件", "查找文件", "查文件", "找文件",
  "云盘", "我的云盘", "知识管理", "我的知识", "查询文件",
  "看看我的文件", "打开我的文件", "文件在哪", "资料在哪",
];

function isFileSearchIntent(input: string): boolean {
  const lower = input.toLowerCase();
  return fileSearchKeywords.some((kw) => lower.includes(kw));
}

function extractSearchKeyword(input: string): string {
  // 移除搜索意图词，提取实际搜索关键词
  let cleaned = input;
  for (const kw of fileSearchKeywords) {
    cleaned = cleaned.replace(kw, "");
  }
  cleaned = cleaned.replace(/[搜索查找查询看看打开帮我]?.+[的的]?(内容|文件|项目|资料)/g, "");
  return cleaned.trim() || "";
}

export default function AIChatPage() {
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [showGreeting, setShowGreeting] = useState(true);

  const { greeting } = getTimeGreeting();
  const greetingText = `${greeting}，咨询小助手开工啦 🌿\n现在我们要做什么？`;
  const { displayedText, isComplete } = useTypingEffect(greetingText, 35, 400);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, displayedText]);

  const performFileSearch = useCallback(async (keyword: string): Promise<SearchResult[]> => {
    try {
      const res = await fetch(`/api/trpc/search.unified?input=${encodeURIComponent(JSON.stringify({ keyword, scope: "all", limit: 20 }))}`);
      const data = await res.json();
      return data.result?.data?.results || [];
    } catch {
      return [];
    }
  }, []);

  const handleQuickAction = (actionId: string) => {
    const action = defaultQuickActions.find((a) => a.id === actionId);
    if (!action) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), type: "user", content: action.label };
    const assistantMsg: ChatMessage = {
      id: (Date.now() + 1).toString(), type: "assistant",
      content: getAssistantResponse(actionId),
      quickActions: getFollowUpActions(actionId),
    };
    setShowGreeting(false);
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    if (action.to && actionId !== "policy") {
      setTimeout(() => navigate(action.to!), 1200);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    const trimmed = inputValue.trim();
    const userMsg: ChatMessage = { id: Date.now().toString(), type: "user", content: trimmed };
    const loadingMsg: ChatMessage = { id: (Date.now() + 1).toString(), type: "assistant", content: "", isLoading: true };
    setShowGreeting(false);
    setMessages((prev) => [...prev, userMsg, loadingMsg]);
    setInputValue("");

    // 检查是否为文件搜索意图
    if (isFileSearchIntent(trimmed)) {
      const searchKeyword = extractSearchKeyword(trimmed) || trimmed;
      const results = await performFileSearch(searchKeyword);

      let responseText = "";
      if (results.length === 0) {
        responseText = searchKeyword
          ? `我在您的云盘中没有找到与"${searchKeyword}"相关的内容。\n\n您可以尝试：\n• 换个关键词搜索\n• 或者先上传一些文件到云盘`
          : `您的云盘暂无文件。您可以：\n• 点击"我的云盘"上传文件\n• 在项目中直接上传文件`;
      } else {
        const projects = results.filter((r) => r.type === "project").length;
        const folders = results.filter((r) => r.type === "folder").length;
        const files = results.filter((r) => r.type === "file").length;
        const contents = results.filter((r) => r.type === "content").length;
        const parts: string[] = [];
        if (projects > 0) parts.push(`${projects}个项目`);
        if (folders > 0) parts.push(`${folders}个文件夹`);
        if (files > 0) parts.push(`${files}个文件`);
        if (contents > 0) parts.push(`${contents}条内容匹配`);
        responseText = `在您的云盘中找到 ${results.length} 条结果：${parts.join("、")}\n\n点击任意结果即可查看详情。`;
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === loadingMsg.id
            ? { ...m, content: responseText, isLoading: false, searchResults: results.length > 0 ? results : undefined }
            : m
        )
      );
      return;
    }

    // 普通意图
    setTimeout(() => {
      const response = generateResponse(trimmed);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === loadingMsg.id ? { ...m, content: response.text, isLoading: false, quickActions: response.actions } : m
        )
      );
    }, 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const typeIcons: Record<string, { icon: typeof FileText; color: string; bg: string; label: string }> = {
    project: { icon: Folder, color: "text-[#5A7D5A]", bg: "bg-[#E8F0E8]", label: "项目" },
    folder: { icon: FolderOpen, color: "text-[#7A8E9A]", bg: "bg-[#E4EBF0]", label: "文件夹" },
    file: { icon: FileText, color: "text-[#5A7D9A]", bg: "bg-[#E4EBF0]", label: "文件" },
    content: { icon: StickyNote, color: "text-[#C4A07D]", bg: "bg-[#FDF5E8]", label: "内容" },
  };

  return (
    <div className="h-[calc(100vh-56px)] sm:h-[calc(100vh-64px)] flex flex-col bg-[#F5F4F0]">
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 sm:py-6">
        <div className="max-w-[720px] mx-auto space-y-4 sm:space-y-5">
          {/* 品牌 */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#5A7D5A] flex items-center justify-center shadow-md">
                <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2} />
              </div>
              <div className="text-left">
                <p className="text-[14px] sm:text-[15px] font-semibold text-[#2A302A] tracking-[0.08em]">{"\u8FF7\u6996\u00B7\u667A\u54A8"}</p>
                <p className="text-[9px] sm:text-[10px] text-[#8A9E8A] tracking-[0.12em]">{"\u4E00\u4F53\u5316\u5DE5\u4F5C\u5E73\u53F0"}</p>
              </div>
            </div>
          </div>

          {/* 开场白 */}
          {showGreeting && (
            <>
              <ChatBubble type="assistant" content={displayedText} />
              {isComplete && (
                <div className="ml-9 sm:ml-11 animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <p className="text-[11px] sm:text-[12px] text-[#8A9E8A] mb-3 ml-1">{"\u6211\u53EF\u4EE5\u5E2E\u60A8\uFF1A"}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
                    {defaultQuickActions.map((action) => (
                      <QuickActionCard key={action.id} {...action} onClick={() => handleQuickAction(action.id)} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* 对话消息 */}
          {messages.map((msg) => (
            <div key={msg.id} className="animate-in fade-in slide-in-from-bottom-1 duration-300">
              <ChatBubble type={msg.type} content={msg.content} isLoading={msg.isLoading} />

              {/* 搜索结果内嵌展示 */}
              {msg.searchResults && msg.searchResults.length > 0 && (
                <div className="ml-9 sm:ml-11 mt-2 space-y-1.5">
                  {msg.searchResults.slice(0, 8).map((r, i) => {
                    const { icon: Icon, color, bg } = typeIcons[r.type] || typeIcons.file;
                    return (
                      <div
                        key={i}
                        onClick={() => {
                          if (r.type === "project") navigate(`/cloud/projects?projectId=${r.id}`);
                          else if (r.type === "folder") navigate(`/cloud/projects?folderId=${r.id}`);
                          else navigate(`/cloud/projects`); // 文件通过搜索列表跳转
                        }}
                        className="flex items-start gap-2.5 p-2.5 bg-white border border-[#E8EDE8] rounded-xl cursor-pointer hover:shadow-[0_2px_8px_rgba(42,58,42,0.04)] hover:border-[#C0D8C0] transition-all"
                      >
                        <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                          <Icon className={`w-3.5 h-3.5 ${color}`} strokeWidth={1.6} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-medium text-[#2A302A] truncate">{r.title}</span>
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-[#D8E0D8] text-[#8A9E8A] font-normal rounded-md flex-shrink-0">
                              {r.matchedField}
                            </Badge>
                          </div>
                          {r.subtitle && <p className="text-[10px] text-[#8A9E8A] mt-0.5">{r.subtitle}</p>}
                          {r.excerpt && <p className="text-[10px] text-[#A0B0A0] mt-0.5 line-clamp-1">{r.excerpt}</p>}
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#D0DDD0] flex-shrink-0 mt-1" strokeWidth={1.6} />
                      </div>
                    );
                  })}
                  {msg.searchResults.length > 8 && (
                    <button
                      onClick={() => navigate("/cloud/projects")}
                      className="w-full py-2 text-[11px] text-[#5A7D5A] hover:bg-[#E8F0E8] rounded-lg transition-colors"
                    >
                      还有 {msg.searchResults.length - 8} 条结果，点击查看全部 →
                    </button>
                  )}
                </div>
              )}

              {msg.quickActions && msg.quickActions.length > 0 && (
                <div className="ml-9 sm:ml-11 mt-2 flex flex-wrap gap-1.5 sm:gap-2">
                  {msg.quickActions.map((qa) => (
                    <button key={qa.id} onClick={() => { if (qa.route) navigate(qa.route); else handleQuickAction(qa.id); }}
                      className="text-[10px] sm:text-[11px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#E8F0E8] text-[#5A7D5A] hover:bg-[#D0E4D0] transition-colors">
                      {qa.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 底部输入 */}
      <div className="border-t border-[#E0E6E0] bg-white/80 backdrop-blur-md px-3 sm:px-4 py-3 sm:py-4">
        <div className="max-w-[720px] mx-auto">
          {messages.length === 0 && (
            <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 overflow-x-auto pb-1">
              <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A0B0A0] flex-shrink-0" strokeWidth={1.6} />
              {[
                { label: "查我的文件", action: () => { setInputValue("查一下我的文件"); inputRef.current?.focus(); } },
                { label: "查江苏补贴政策", action: () => { setInputValue("查江苏补贴政策"); inputRef.current?.focus(); } },
                { label: "写可研报告", action: () => { setInputValue("帮我写个可研报告"); inputRef.current?.focus(); } },
              ].map((item) => (
                <button key={item.label} onClick={item.action}
                  className="text-[10px] sm:text-[11px] px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border border-[#D8E0D8] text-[#6A7A6A] hover:border-[#7A9E7A] hover:text-[#5A7D5A] hover:bg-[#F5F8F5] transition-all whitespace-nowrap flex-shrink-0">
                  {item.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 bg-[#F8FAF8] border border-[#D8E0D8] rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 focus-within:border-[#7A9E7A] focus-within:ring-2 focus-within:ring-[#7A9E7A]/15 transition-all">
            <input ref={inputRef} type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={handleKeyDown}
              placeholder="请输入您的需求..." className="flex-1 bg-transparent text-[12px] sm:text-[13px] text-[#2A302A] placeholder:text-[#A0B0A0] outline-none min-w-0" />
            <button onClick={handleSend} disabled={!inputValue.trim()}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#5A7D5A] flex items-center justify-center text-white hover:bg-[#4A6D4A] disabled:opacity-30 transition-all flex-shrink-0">
              <Send className="w-3 h-3 sm:w-3.5 sm:h-3.5" strokeWidth={2} />
            </button>
          </div>
          <p className="text-center text-[9px] sm:text-[10px] text-[#B0C0B0] mt-1.5 sm:mt-2">
            {"\u8FF7\u6996\u00B7\u667A\u54A8 \u63D0\u4F9B\u7684\u5185\u5BB9\u4EC5\u4F9B\u53C2\u8003\uFF0c\u5EFA\u8BAE\u4E13\u5BB6\u5BA1\u6838\u540E\u4F7F\u7528"}
          </p>
        </div>
      </div>
    </div>
  );
}

function getAssistantResponse(actionId: string): string {
  const responses: Record<string, string> = {
    policy: "好的，正在为您打开政策智库，您可以搜索专项债、中央预算内投资、财政补贴等各类政策。需要我帮您匹配具体项目吗？",
    engineering: "没问题！我来帮您新建咨询项目。只需要告诉我项目的基本情况，AI就会自动生成完整的可研报告。",
    finance: "好的，我来帮您做财务测算。请告诉我项目总投资、年收入和成本，我来计算IRR、NPV和投资回收期。",
    knowledge: "请上传您的文件，我来帮您解读分析。支持Word、PDF、Excel等格式，还可以进行智能问答。",
    deadline: "正在为您查看近期的申报截止日期...",
    planning: "我来帮您打开规划设计模块，支持规划文本生成、汇报PPT制作和GIS分析。",
  };
  return responses[actionId] || "好的，我来帮您处理。";
}

function getFollowUpActions(actionId: string): Array<{ id: string; label: string; route?: string }> {
  const actions: Record<string, Array<{ id: string; label: string; route?: string }>> = {
    policy: [{ id: "policy-match", label: "项目政策匹配", route: "/policy/match" }, { id: "policy-search", label: "搜索政策", route: "/policy" }],
    engineering: [{ id: "new-project", label: "开始新建", route: "/engineering/new" }, { id: "view-projects", label: "查看已有项目", route: "/engineering" }],
    finance: [{ id: "quick-calc", label: "快速测算", route: "/engineering" }, { id: "view-reports", label: "查看测算记录", route: "/projects" }],
    knowledge: [{ id: "upload-file", label: "上传文件", route: "/knowledge" }],
    deadline: [{ id: "view-calendar", label: "查看日历", route: "/projects" }],
    planning: [{ id: "text-gen", label: "规划文本生成", route: "/planning" }, { id: "ppt-gen", label: "PPT生成", route: "/planning" }],
  };
  return actions[actionId] || [];
}

function generateResponse(input: string): { text: string; actions: Array<{ id: string; label: string; route?: string }> } {
  const lower = input.toLowerCase();
  if (lower.includes("政策") || lower.includes("补贴") || lower.includes("专项债")) {
    return {
      text: "我为您找到了以下相关政策：\n\n1. 2025年中央预算内投资计划（匹配度95%）\n2. 地方政府专项债券项目（匹配度88%）\n3. 产业基础再造专项资金（匹配度82%）\n\n需要我帮您进一步匹配具体项目，还是直接查看政策详情？",
      actions: [{ id: "policy-match", label: "项目政策匹配", route: "/policy/match" }, { id: "view-policy", label: "查看政策详情", route: "/policy" }],
    };
  }
  if (lower.includes("可研") || lower.includes("报告") || lower.includes("编写")) {
    return {
      text: "好的，我来帮您写可研报告！请告诉我：\n\n1. 项目名称是什么？\n2. 属于什么行业？\n3. 总投资大约多少？\n\n您可以直接告诉我，也可以点击下方按钮开始新建。",
      actions: [{ id: "new-project", label: "开始新建项目", route: "/engineering/new" }, { id: "view-template", label: "查看模板", route: "/engineering" }],
    };
  }
  if (lower.includes("irr") || lower.includes("npv") || lower.includes("财务") || lower.includes("测算")) {
    return {
      text: "没问题，我来帮您做财务测算！请提供以下信息：\n\n• 项目总投资（万元）\n• 年收入预估（万元）\n• 年成本预估（万元）\n\n或者您可以直接进入财务测算页面填写详细参数。",
      actions: [{ id: "finance-calc", label: "进入财务测算", route: "/engineering" }],
    };
  }
  if (lower.includes("你好") || lower.includes("在吗")) {
    return { text: "在的！我是您的工程咨询小助理，有什么可以帮您的吗？\n\n您可以问我：查政策、写可研、算财务、读文档、找文件等等～", actions: [{ id: "view-all", label: "查看全部功能" }] };
  }
  return {
    text: "收到！我来帮您处理「" + input + "」。\n\n您可以：\n• 点击下方快捷入口直接跳转\n• 或者继续说具体需求，我来引导您完成",
    actions: [{ id: "policy", label: "查政策" }, { id: "engineering", label: "写可研" }, { id: "finance", label: "算财务" }],
  };
}
