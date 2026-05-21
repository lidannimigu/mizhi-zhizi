import { useState } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft, Sparkles, CheckCircle2, ChevronRight, ChevronLeft, Loader2, Leaf,
} from "lucide-react";
import { Link } from "react-router";

const industries = ["制造业", "基础设施", "现代服务业", "农业", "生态环保", "社会事业", "能源", "信息技术", "新材料", "高端装备"];
const categories = [
  { value: "feasibility", label: "可行性研究报告" },
  { value: "proposal", label: "项目建议书" },
  { value: "fund_application", label: "资金申请报告" },
  { value: "implementation", label: "实施方案" },
  { value: "energy_saving", label: "节能报告" },
  { value: "stability", label: "社会稳定风险评估" },
  { value: "planning", label: "规划文本" },
];

const steps = [
  { id: 1, title: "填写基础信息", desc: "项目名称、类型、行业" },
  { id: 2, title: "录入关键参数", desc: "投资、用地、工期等" },
  { id: 3, title: "选择模板", desc: "匹配可研模板" },
  { id: 4, title: "AI生成大纲", desc: "智能生成章节结构" },
];

export default function NewProjectPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({
    name: "", category: "", industryType: "", totalInvestment: "",
    constructionPeriod: "", landArea: "", buildingArea: "", location: "",
    constructionContent: "", productScheme: "", techProcess: "",
  });

  const update = (f: string, v: string) => setForm(p => ({ ...p, [f]: v }));
  const valid1 = form.name && form.category && form.industryType;
  const valid2 = form.totalInvestment && form.constructionPeriod && form.location;

  return (
    <div className="space-y-6 max-w-[800px] mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/engineering">
          <Button variant="ghost" size="sm" className="w-8 h-8 p-0 text-[#8A9E8A] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] rounded-lg">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
            <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">New Project</span>
          </div>
          <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u65B0\u5EFA\u54A8\u8BE2\u9879\u76EE"}</h2>
        </div>
      </div>

      {/* 步骤条 */}
      <div className="flex items-center gap-1">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center flex-1">
            <div className={`flex items-center gap-2 ${step >= s.id ? "text-[#5A7D5A]" : "text-[#C0D0C0]"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                step > s.id ? "bg-[#5A7D5A] text-white" : step === s.id ? "bg-[#5A7D5A] text-white ring-4 ring-[#E8F0E8]" : "bg-[#EDF2ED] text-[#A0B0A0]"
              }`}>
                {step > s.id ? <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} /> : s.id}
              </div>
              <div className="hidden sm:block">
                <p className="text-[11px] font-medium">{s.title}</p>
                <p className="text-[9px] text-[#A0B0A0]">{s.desc}</p>
              </div>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-px mx-2 ${step > s.id ? "bg-[#5A7D5A]" : "bg-[#E0E8E0]"}`} />
            )}
          </div>
        ))}
      </div>

      <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
        <CardContent className="p-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u9879\u76EE\u540D\u79F0"} <span className="text-[#C47D7D]">*</span></Label>
                <Input placeholder="例如：XX智能制造产业园建设项目" value={form.name} onChange={e => update("name", e.target.value)}
                  className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9 focus:ring-[#7A9E7A]/20 focus:border-[#7A9E7A]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u62A5\u544A\u7C7B\u578B"} <span className="text-[#C47D7D]">*</span></Label>
                  <Select value={form.category} onValueChange={v => update("category", v)}>
                    <SelectTrigger className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9"><SelectValue placeholder="选择报告类型" /></SelectTrigger>
                    <SelectContent>{categories.map(c => <SelectItem key={c.value} value={c.value} className="text-[12px]">{c.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u6240\u5C5E\u884C\u4E1A"} <span className="text-[#C47D7D]">*</span></Label>
                  <Select value={form.industryType} onValueChange={v => update("industryType", v)}>
                    <SelectTrigger className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9"><SelectValue placeholder="选择行业" /></SelectTrigger>
                    <SelectContent>{industries.map(i => <SelectItem key={i} value={i} className="text-[12px]">{i}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[["总投资额（万元）", "totalInvestment"], ["建设周期（月）", "constructionPeriod"], ["用地面积（亩）", "landArea"]].map(([l, f]) => (
                  <div key={f} className="space-y-2">
                    <Label className="text-[11px] text-[#6A7A6A] font-medium">{l}{f !== "landArea" && <span className="text-[#C47D7D]">*</span>}</Label>
                    <Input type="number" placeholder={f === "totalInvestment" ? "5000" : f === "constructionPeriod" ? "18" : "50"} value={form[f as keyof typeof form]} onChange={e => update(f, e.target.value)}
                      className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u5EFA\u7B51\u9762\u79EF\uFF08\u5E73\u65B9\u7C73\uFF09"}</Label>
                  <Input type="number" placeholder="30000" value={form.buildingArea} onChange={e => update("buildingArea", e.target.value)} className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u5EFA\u8BBE\u5730\u70B9"} <span className="text-[#C47D7D]">*</span></Label>
                  <Input placeholder="江苏省南京市" value={form.location} onChange={e => update("location", e.target.value)} className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u5EFA\u8BBE\u5185\u5BB9"}</Label>
                <textarea placeholder="描述主要建设内容..." value={form.constructionContent} onChange={e => update("constructionContent", e.target.value)}
                  className="w-full h-20 px-3 py-2 text-[12px] border border-[#D8E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A9E7A]/20 focus:border-[#7A9E7A] resize-none bg-[#F8FAF8]" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-[12px] text-[#8A9E8A]">{"\u6839\u636E\u9879\u76EE\u4FE1\u606F\uFF0c\u7CFB\u7EDF\u63A8\u8350\u4EE5\u4E0B\u6A21\u677F\uFF1A"}</p>
              {[
                { name: "通用工业项目可行性研究报告", industry: "制造业", chapters: 13, match: 95 },
                { name: "基础设施项目可研报告", industry: "基础设施", chapters: 11, match: 82 },
                { name: "制造业技改项目报告", industry: "制造业", chapters: 10, match: 78 },
              ].map((t, i) => (
                <Card key={i} className={`cursor-pointer hover:shadow-md transition-all rounded-xl overflow-hidden ${i === 0 ? "ring-2 ring-[#5A7D5A] border-[#5A7D5A]" : "border-[#E0E6E0]"}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[13px] font-semibold text-[#2A302A]">{t.name}</p>
                        <p className="text-[11px] text-[#8A9E8A] mt-0.5">{t.industry} · {t.chapters}个章节</p>
                      </div>
                      <span className="text-[13px] font-semibold text-[#5A7D5A]">{t.match}%匹配</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              {generating ? (
                <div className="text-center py-14">
                  <Loader2 className="w-10 h-10 text-[#5A7D5A] animate-spin mx-auto mb-4" />
                  <p className="text-[15px] font-medium text-[#2A302A]">AI正在生成报告大纲...</p>
                  <p className="text-[11px] text-[#8A9E8A] mt-2">{"\u9884\u8BA1\u9700\u898130-60\u79D2"}</p>
                  <div className="w-64 mx-auto mt-4"><Progress value={65} className="h-1.5 bg-[#EDF2ED]" /></div>
                </div>
              ) : (
                <>
                  <div className="text-center py-8">
                    <div className="w-16 h-16 rounded-2xl bg-[#E8F0E8] flex items-center justify-center mx-auto mb-3">
                      <Sparkles className="w-8 h-8 text-[#5A7D5A]" strokeWidth={1.6} />
                    </div>
                    <p className="text-[15px] font-medium text-[#2A302A]">{"\u6240\u6709\u4FE1\u606F\u5DF2\u51C6\u5907\u5C31\u7EEA"}</p>
                    <p className="text-[11px] text-[#8A9E8A] mt-1.5 max-w-sm mx-auto leading-relaxed">{"AI\u5C06\u6839\u636E\u60A8\u63D0\u4F9B\u7684\u4FE1\u606F\u751F\u6210\u5B8C\u6574\u62A5\u544A\u5927\u7EB2\u548C\u5404\u7AE0\u8282\u5185\u5BB9"}</p>
                  </div>
                  <Card className="bg-[#F8FAF8] border-[#E0E6E0] rounded-xl">
                    <CardContent className="p-4">
                      <p className="text-[11px] font-medium text-[#4A504A] mb-2">{"\u5373\u5C06\u751F\u6210\uFF1A"}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {["总论", "建设背景及必要性", "市场分析", "建设方案", "选址与土地利用", "节能与环保", "财务评价", "风险分析", "结论与建议"].map(ch => (
                          <span key={ch} className="text-[10px] px-2 py-0.5 bg-white rounded border border-[#D8E0D8] text-[#5A6D5A]">{ch}</span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          )}

          {/* 底部按钮 */}
          <div className="flex justify-between mt-6 pt-4 border-t border-[#F0F2F0]">
            <Button variant="outline" onClick={() => setStep(s => s - 1)} disabled={step === 1}
              className="rounded-lg h-8 text-[11px] border-[#D8E0D8] text-[#6A7A6A] hover:bg-[#F0F2F0] disabled:opacity-40">
              <ChevronLeft className="w-4 h-4 mr-1" strokeWidth={1.6} />{"\u4E0A\u4E00\u6B65"}
            </Button>
            {step < 4 ? (
              <Button onClick={() => setStep(s => s + 1)} disabled={step === 1 ? !valid1 : step === 2 ? !valid2 : false}
                className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-8 text-[11px] px-4 disabled:opacity-40">
                {"\u4E0B\u4E00\u6B65"}<ChevronRight className="w-4 h-4 ml-1" strokeWidth={1.6} />
              </Button>
            ) : (
              <Button onClick={() => { setGenerating(true); setTimeout(() => navigate("/engineering/1"), 2000); }} disabled={generating}
                className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-8 text-[11px] px-4 disabled:opacity-60">
                {generating ? <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" strokeWidth={1.6} />{"\u751F\u6210\u4E2D..."}</> : <><Sparkles className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} />AI一键生成</>}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
