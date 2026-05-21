import { useState, useRef, useCallback, useEffect } from "react";
import { useParams, Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar, Building2, Tag, ArrowLeft, Sparkles,
  FileText, AlertCircle, Loader2,
} from "lucide-react";

const fundTypeLabels: Record<string, string> = {
  special_bond: "专项债", budget_internal: "预算内", subsidy: "财政补贴",
  industry_fund: "产业基金", tech_reform: "技改", rural_revital: "乡村振兴", other: "其他",
};

const levelLabels: Record<string, string> = {
  national: "国家级", province: "省级", city: "市级", district: "区县",
};

export default function PolicyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const policyId = parseInt(id || "0");

  const { data: policy, isLoading } = trpc.policy.byId.useQuery({ id: policyId });

  // AI 解读状态
  const [interpretContent, setInterpretContent] = useState("");
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [interpretError, setInterpretError] = useState("");
  const [interpretDone, setInterpretDone] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // 清除之前的解读
  useEffect(() => {
    setInterpretContent("");
    setInterpretDone(false);
    setInterpretError("");
  }, [policyId]);

  const handleAIInterpret = useCallback(() => {
    if (!policy || isInterpreting) return;

    setInterpretContent("");
    setInterpretError("");
    setInterpretDone(false);
    setIsInterpreting(true);

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    // SSE URL（HashRouter 下 API 不走 hash）
    const url = `/api/ai/interpret/${policyId}`;

    const eventSource = new EventSource(url);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "text") {
          setInterpretContent((prev) => prev + data.content);
        } else if (data.type === "done") {
          setInterpretDone(true);
          setIsInterpreting(false);
          eventSource.close();
        } else if (data.type === "error") {
          setInterpretError(data.message || "解读失败");
          setIsInterpreting(false);
          eventSource.close();
        }
      } catch {
        // ignore
      }
    };

    eventSource.onerror = () => {
      if (!interpretDone && !interpretContent) {
        setInterpretError("连接失败，请重试");
      }
      setIsInterpreting(false);
      eventSource.close();
    };

    // 手动关闭支持
    ctrl.signal.addEventListener("abort", () => {
      eventSource.close();
      setIsInterpreting(false);
    });
  }, [policy, policyId, isInterpreting, interpretDone, interpretContent]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    setIsInterpreting(false);
  }, []);

  if (isLoading) {
    return <PolicyDetailSkeleton />;
  }

  if (!policy) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-12 h-12 text-[#A0B0A0] mb-4" strokeWidth={1.5} />
        <p className="text-[14px] text-[#8A9E8A]">政策不存在或已被删除</p>
        <Link to="/policy" className="mt-4">
          <Button variant="outline" className="rounded-lg text-[12px] border-[#D8E0D8]">
            <ArrowLeft className="w-3.5 h-3.5 mr-2" strokeWidth={1.6} />
            返回政策列表
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* 面包屑 */}
      <div className="flex items-center gap-2">
        <Link to="/policy">
          <Button variant="ghost" size="sm" className="h-8 px-2 text-[#8A9E8A] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] rounded-lg">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" strokeWidth={1.6} />
            政策智库
          </Button>
        </Link>
        <span className="text-[11px] text-[#C0D0C0]">/</span>
        <span className="text-[11px] text-[#8A9E8A] truncate max-w-[200px]">{policy.title}</span>
      </div>

      {/* 政策标题卡片 */}
      <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
        <CardContent className="p-5 sm:p-6">
          {/* 标签行 */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="outline" className="text-[10px] px-2 py-0.5 border-[#D0DDD0] text-[#5A6D5A] font-normal rounded-md">
              {levelLabels[policy.sourceLevel] || policy.sourceLevel}
            </Badge>
            {policy.fundType && (
              <Badge className="text-[10px] px-2 py-0.5 bg-[#E8F0E8] text-[#5A7D5A] border-0 font-normal rounded-md">
                {fundTypeLabels[policy.fundType] || policy.fundType}
              </Badge>
            )}
            {policy.applyDeadline && (
              <Badge className="text-[10px] px-2 py-0.5 bg-[#FCF5F5] text-[#C47D7D] border-0 font-normal rounded-md">
                <Calendar className="w-3 h-3 mr-1" strokeWidth={1.6} />
                截止 {new Date(policy.applyDeadline).toLocaleDateString("zh-CN")}
              </Badge>
            )}
          </div>

          {/* 标题 */}
          <h1 className="text-[16px] sm:text-[18px] font-semibold text-[#2A302A] leading-snug tracking-wide">
            {policy.title}
          </h1>

          {/* 文号 + 部门 + 日期 */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-[11px] text-[#8A9E8A]">
            {policy.policyNumber && <span>文号：{policy.policyNumber}</span>}
            <span className="flex items-center gap-1">
              <Building2 className="w-3 h-3" strokeWidth={1.6} />
              {policy.sourceDepartment}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" strokeWidth={1.6} />
              发布 {new Date(policy.publishDate).toLocaleDateString("zh-CN")}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* AI 解读区域 */}
      <Card className="bg-gradient-to-r from-[#F0F5F0] to-[#E8F0E8] border-[#D0DDD0] rounded-xl overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#5A7D5A] flex items-center justify-center shadow-md">
                <Sparkles className="w-4 h-4 text-white" strokeWidth={1.8} />
              </div>
              <div>
                <h3 className="text-[13px] font-semibold text-[#2A302A]">AI 政策解读</h3>
                <p className="text-[10px] text-[#8A9E8A]">基于 Kimi 大模型的专业政策分析</p>
              </div>
            </div>
            {!isInterpreting && !interpretContent && (
              <Button
                onClick={handleAIInterpret}
                className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-8 px-4 text-[11px]"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} />
                开始解读
              </Button>
            )}
            {isInterpreting && (
              <Button
                onClick={handleStop}
                variant="outline"
                className="rounded-lg h-8 px-4 text-[11px] border-[#D8E0D8] text-[#C47D7D] hover:bg-[#FCF5F5]"
              >
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" strokeWidth={1.6} />
                停止
              </Button>
            )}
          </div>

          {/* 解读内容 */}
          {interpretError && (
            <div className="flex items-center gap-2 text-[12px] text-[#C47D7D] bg-[#FCF5F5] rounded-lg px-4 py-3">
              <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.6} />
              {interpretError}
            </div>
          )}

          {interpretContent && (
            <div className="bg-white rounded-lg p-4 sm:p-5 border border-[#D8E0D8]">
              <div
                className="prose prose-sm max-w-none text-[13px] text-[#3A403A] leading-relaxed policy-interpret"
                dangerouslySetInnerHTML={{
                  __html: renderMarkdown(interpretContent + (isInterpreting ? '<span class="animate-pulse">▌</span>' : '')),
                }}
              />
              {interpretDone && (
                <p className="text-[10px] text-[#A0B0A0] mt-3 pt-3 border-t border-[#F0F2F0]">
                  以上内容由 AI 生成，仅供参考，建议结合政策原文和实际情况使用
                </p>
              )}
            </div>
          )}

          {!interpretContent && !interpretError && !isInterpreting && (
            <div className="text-center py-6">
              <p className="text-[12px] text-[#8A9E8A]">
                点击"开始解读"，AI 将为您生成包含政策概要、申报条件、材料清单和风险提示的专业解读
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 政策全文 */}
      <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-[#5A7D5A] rounded-full" />
            <h3 className="text-[13px] font-semibold text-[#2A302A] tracking-wide">政策原文</h3>
          </div>
          {policy.content ? (
            <div
              className="prose prose-sm max-w-none text-[13px] text-[#3A403A] leading-relaxed whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(policy.content) }}
            />
          ) : policy.summary ? (
            <p className="text-[13px] text-[#3A403A] leading-relaxed">{policy.summary}</p>
          ) : (
            <p className="text-[12px] text-[#8A9E8A]">暂无政策全文内容</p>
          )}
        </CardContent>
      </Card>

      {/* 申报信息卡片 */}
      {(policy.requirements || policy.applyDeadline) && (
        <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-4 bg-[#7A8E9A] rounded-full" />
              <h3 className="text-[13px] font-semibold text-[#2A302A] tracking-wide">申报信息</h3>
            </div>

            <div className="space-y-3">
              {policy.applyDeadline && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FCF5F5] flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-[#C47D7D]" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="text-[11px] text-[#8A9E8A]">申报截止日期</p>
                    <p className="text-[13px] font-medium text-[#2A302A]">
                      {new Date(policy.applyDeadline).toLocaleDateString("zh-CN")}
                      {(() => {
                        const days = Math.ceil((new Date(policy.applyDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                        if (days > 0) return <span className="text-[11px] text-[#C47D7D] ml-2">（剩余 {days} 天）</span>;
                        return <span className="text-[11px] text-[#A0B0A0] ml-2">（已截止）</span>;
                      })()}
                    </p>
                  </div>
                </div>
              )}

              {policy.requirements?.minInvestment && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#E4EBF0] flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-[#7A8E9A]" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="text-[11px] text-[#8A9E8A]">最低投资额</p>
                    <p className="text-[13px] font-medium text-[#2A302A]">{policy.requirements.minInvestment} 万元</p>
                  </div>
                </div>
              )}

              {policy.requirements?.materialList && policy.requirements.materialList.length > 0 && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#E8F0E8] flex items-center justify-center flex-shrink-0">
                    <Tag className="w-4 h-4 text-[#5A7D5A]" strokeWidth={1.6} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[11px] text-[#8A9E8A] mb-1.5">申报材料清单</p>
                    <div className="flex flex-wrap gap-1.5">
                      {policy.requirements.materialList.map((item: string) => (
                        <Badge
                          key={item}
                          variant="outline"
                          className="text-[10px] px-2 py-0.5 border-[#D8E0D8] text-[#5A6D5A] font-normal rounded-md bg-[#FAFBFA]"
                        >
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/** 简易 Markdown 渲染 */
function renderMarkdown(md: string): string {
  return md
    .replace(/^## (.*$)/gim, '<h2 class="text-[15px] font-semibold text-[#2A302A] mt-5 mb-2 tracking-wide">$1</h2>')
    .replace(/^### (.*$)/gim, '<h3 class="text-[13px] font-semibold text-[#3A403A] mt-3 mb-1.5">$1</h3>')
    .replace(/^\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/^- (.*$)/gim, '<li class="ml-4 text-[13px] text-[#3A403A] leading-relaxed">$1</li>')
    .replace(/\n/g, '<br/>');
}

/** 加载骨架 */
function PolicyDetailSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-8 w-32 rounded-lg" />
      <Skeleton className="h-32 rounded-xl" />
      <Skeleton className="h-48 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}
