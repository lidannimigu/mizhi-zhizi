import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign, FileText, CheckCircle2, AlertTriangle,
  Sparkles, ArrowLeft, Leaf,
} from "lucide-react";
import { Link } from "react-router";

const industries = ["制造业", "基础设施", "现代服务业", "农业", "生态环保", "社会事业", "能源", "信息技术", "新材料", "高端装备", "生物医药", "文化旅游"];

const mockMatched = [
  { id: 1, title: "2025年中央预算内投资计划", matchScore: 95, fundType: "预算内投资", amount: "500-50000万", deadline: "2024-12-31", materials: ["项目建议书", "可研报告", "用地预审", "环评批复"], requirements: ["投资额≥500万", "符合产业目录", "前置手续齐全"] },
  { id: 2, title: "地方政府专项债券项目", matchScore: 88, fundType: "专项债", amount: "不限", deadline: "2025-03-31", materials: ["可研报告", "收益平衡方案", "财务评价报告"], requirements: ["有收益的项目", "收益覆盖本息", "纳入项目库"] },
  { id: 3, title: "产业基础再造专项资金", matchScore: 82, fundType: "财政补贴", amount: "2000-20000万", deadline: "2024-06-30", materials: ["申报书", "营业执照", "审计报告", "知识产权证明"], requirements: ["制造业企业", "投资额≥2000万", "具有自主知识产权"] },
];

export default function PolicyMatchPage() {
  const [projectName, setProjectName] = useState("");
  const [industry, setIndustry] = useState("");
  const [investment, setInvestment] = useState("");
  const [showResults, setShowResults] = useState(false);

  return (
    <div className="space-y-6 max-w-[900px] mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/policy">
          <Button variant="ghost" size="sm" className="w-8 h-8 p-0 text-[#8A9E8A] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] rounded-lg">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
            <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Policy Match</span>
          </div>
          <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u9879\u76EE\u653F\u7B56\u667A\u80FD\u5339\u914D"}</h2>
          <p className="text-[12px] text-[#8A9E8A] mt-0.5">{"\u8F93\u5165\u9879\u76EE\u4FE1\u606F\uFF0cAI\u81EA\u52A8\u5339\u914D\u9002\u7528\u653F\u7B56"}</p>
        </div>
      </div>

      {/* 输入表单 */}
      <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
        <CardHeader className="pb-3 pt-5 px-6"><CardTitle className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u9879\u76EE\u57FA\u672C\u4FE1\u606F"}</CardTitle></CardHeader>
        <CardContent className="space-y-4 px-6 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u9879\u76EE\u540D\u79F0"} <span className="text-[#C47D7D]">*</span></Label>
              <Input placeholder="例如：XX智能制造产业园建设项目" value={projectName} onChange={e => setProjectName(e.target.value)}
                className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u6240\u5C5E\u884C\u4E1A"} <span className="text-[#C47D7D]">*</span></Label>
              <Select value={industry} onValueChange={setIndustry}>
                <SelectTrigger className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9"><SelectValue placeholder="选择行业类型" /></SelectTrigger>
                <SelectContent>{industries.map(i => <SelectItem key={i} value={i} className="text-[12px]">{i}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u603B\u6295\u8D44\u989D\uFF08\u4E07\u5143\uFF09"} <span className="text-[#C47D7D]">*</span></Label>
              <Input type="number" placeholder="5000" value={investment} onChange={e => setInvestment(e.target.value)}
                className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u5EFA\u8BBE\u5730\u70B9"}</Label>
              <Input placeholder="例如：江苏省南京市" className="bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] text-[#6A7A6A] font-medium">{"\u5EFA\u8BBE\u5185\u5BB9\u7B80\u8FF0"}</Label>
            <textarea placeholder="简要描述项目建设内容..."
              className="w-full h-20 px-3 py-2 text-[12px] border border-[#D8E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A9E7A]/20 focus:border-[#7A9E7A] resize-none bg-[#F8FAF8]" />
          </div>
          <Button onClick={() => { if (projectName && industry && investment) setShowResults(true); }}
            className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-9 text-[12px] px-5 disabled:opacity-40"
            disabled={!projectName || !industry || !investment}>
            <Sparkles className="w-3.5 h-3.5 mr-2" strokeWidth={1.6} />AI智能匹配政策
          </Button>
        </CardContent>
      </Card>

      {/* 匹配结果 */}
      {showResults && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#5A7D5A]" strokeWidth={1.8} />
            <span className="text-[13px] text-[#2A302A]">{"\u4E3A\u60A8\u5339\u914D\u5230 "}<span className="text-[#5A7D5A] font-semibold">{mockMatched.length}</span> 条适用政策</span>
          </div>
          {mockMatched.map((policy, idx) => (
            <Card key={policy.id} className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden border-l-[3px] border-l-[#5A7D5A]">
              <CardContent className="p-5">
                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-[#5A7D5A] text-white text-[10px] px-1.5 py-0.5 font-normal rounded-md">{"\u5339\u914D\u5EA6 "}{policy.matchScore}%</Badge>
                    <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-[#D8E0D8] text-[#7A8A7A] font-normal rounded">{policy.fundType}</Badge>
                  </div>
                  <h3 className="text-[14px] font-semibold text-[#2A302A]">{idx + 1}. {policy.title}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#4A504A]"><DollarSign className="w-3.5 h-3.5 text-[#8A8A6E]" strokeWidth={1.6} />{"\u652F\u6301\u989D\u5EA6\uFF1A"}{policy.amount}</span>
                    <span className="flex items-center gap-1.5 text-[11px] text-[#4A504A]"><FileText className="w-3.5 h-3.5 text-[#7A8E9A]" strokeWidth={1.6} />{"\u7533\u62A5\u6750\u6599\uFF1A"}{policy.materials.length}项</span>
                    <span className="flex items-center gap-1.5 text-[11px] text-[#4A504A]"><AlertTriangle className="w-3.5 h-3.5 text-[#C47D7D]" strokeWidth={1.6} />{"\u622A\u6B62\uFF1A"}{policy.deadline}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-[#4A504A]">{"\u7533\u62A5\u6761\u4EF6\uFF1A"}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {policy.requirements.map((r, i) => <span key={i} className="text-[10px] px-2 py-0.5 bg-[#F0F2F0] rounded text-[#5A6A5A]">{r}</span>)}
                  </div>
                </div>
                <div className="mt-2">
                  <p className="text-[11px] font-medium text-[#4A504A]">{"\u6240\u9700\u6750\u6599\uFF1A"}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {policy.materials.map((m, i) => <span key={i} className="text-[10px] px-2 py-0.5 bg-[#E8F0E8] text-[#4A6D4A] rounded">{m}</span>)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
