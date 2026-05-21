import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search, Plus, FileText, Calculator, Clock, CheckCircle2,
  Loader2, Leaf,
} from "lucide-react";
import { Link } from "react-router";

const statusConfig: Record<string, { label: string; dot: string; text: string; bg: string; icon: typeof Clock }> = {
  draft:       { label: "草稿",     dot: "bg-[#A0B0A0]", text: "text-[#7A8A7A]", bg: "bg-[#F0F2F0]", icon: Clock },
  outline_ready:{label:"大纲就绪", dot:"bg-[#7A8E9A]",  text: "text-[#6A8090]", bg: "bg-[#E4EBF0]", icon: CheckCircle2 },
  generating:  { label: "生成中",   dot: "bg-[#8A8A6E]", text: "text-[#7A7A5E]", bg: "bg-[#EDEDE0]", icon: Loader2 },
  completed:   { label: "已完成",   dot: "bg-[#5A7D5A]", text: "text-[#4A6D4A]", bg: "bg-[#E8F0E8]", icon: CheckCircle2 },
  reviewing:   { label: "审核中",   dot: "bg-[#8E7A8E]", text: "text-[#7E6A7E]", bg: "bg-[#F0E8F0]", icon: Clock },
  finalized:   { label: "已定稿",   dot: "bg-[#5A6D7A]", text: "text-[#4A5D6A]", bg: "bg-[#E4EBF0]", icon: CheckCircle2 },
};

const categoryLabels: Record<string, string> = {
  feasibility: "可研报告", proposal: "项目建议书", fund_application: "资金申请",
  implementation: "实施方案", energy_saving: "节能报告", stability: "稳评", planning: "规划",
};

const mockProjects = [
  { id: 1, name: "智能制造产业园建设项目", category: "feasibility", industryType: "制造业", status: "completed", progress: 100, version: 2, parameters: { totalInvestment: 5000, constructionPeriod: 18, landArea: 50 }, createdAt: "2024-05-15" },
  { id: 2, name: "城市地下综合管廊工程", category: "feasibility", industryType: "基础设施", status: "generating", progress: 65, version: 1, parameters: { totalInvestment: 12000, constructionPeriod: 36, landArea: 0 }, createdAt: "2024-05-18" },
  { id: 3, name: "新能源充电桩网络建设", category: "fund_application", industryType: "能源", status: "draft", progress: 0, version: 1, parameters: { totalInvestment: 3000, constructionPeriod: 12, landArea: 10 }, createdAt: "2024-05-19" },
  { id: 4, name: "乡村振兴示范基地", category: "implementation", industryType: "农业", status: "outline_ready", progress: 20, version: 1, parameters: { totalInvestment: 800, constructionPeriod: 24, landArea: 200 }, createdAt: "2024-05-17" },
];

const stats = [
  { label: "全部项目", value: 12, color: "text-[#2A302A]" },
  { label: "进行中", value: 3, color: "text-[#8A8A6E]" },
  { label: "已完成", value: 8, color: "text-[#5A7D5A]" },
  { label: "本月新建", value: 4, color: "text-[#7A8E9A]" },
];

export default function EngineeringPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  return (
    <div className="space-y-6">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
            <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Engineering</span>
          </div>
          <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u5DE5\u7A0B\u7F16\u64B0"}</h2>
          <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">{"\u586B\u7A7A\u5F0F\u65B0\u5EFA\u9879\u76EE\uFF0cAI\u4E00\u952E\u6210\u6587\uFF0c\u8D22\u52A1\u81EA\u52A8\u6D4B\u7B97"}</p>
        </div>
        <Link to="/engineering/new">
          <Button className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-9 px-4 text-[12px] tracking-wide">
            <Plus className="w-3.5 h-3.5 mr-2" strokeWidth={1.8} />
            {"\u65B0\u5EFA\u9879\u76EE"}
          </Button>
        </Link>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
            <CardContent className="p-4">
              <p className={`text-[22px] font-semibold tracking-tight ${s.color}`}>{s.value}</p>
              <p className="text-[11px] text-[#8A9E8A] mt-1">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 筛选 */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B0A0]" strokeWidth={1.6} />
          <Input placeholder="搜索项目名称..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[150px] h-9 bg-[#F8FAF8] border-[#D8E0D8] text-[12px] rounded-lg">
            <SelectValue placeholder="全部类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-[12px]">全部类型</SelectItem>
            {Object.entries(categoryLabels).map(([k, v]) => <SelectItem key={k} value={k} className="text-[12px]">{v}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* 项目列表 */}
      <div className="space-y-2">
        {mockProjects.map((project) => {
          const s = statusConfig[project.status];
          const SI = s?.icon || Clock;
          return (
            <Card key={project.id} className="bg-white border-[#E0E6E0] hover:shadow-[0_4px_24px_rgba(42,58,42,0.06)] transition-all group rounded-xl overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={`${s.bg} ${s.text} border-0 text-[10px] px-2 py-0.5 font-normal rounded-md`}>
                        <SI className="w-3 h-3 mr-1" strokeWidth={1.8} />
                        {s.label}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 border-[#D8E0D8] text-[#7A8A7A] font-normal rounded-md">
                        {categoryLabels[project.category] || project.category}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 border-[#D8E0D8] text-[#7A8A7A] font-normal rounded-md">
                        {project.industryType}
                      </Badge>
                    </div>
                    <h3 className="text-[14px] font-semibold text-[#2A302A] group-hover:text-[#5A7D5A] transition-colors">
                      {project.name}
                    </h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[11px] text-[#8A9E8A]">
                      <span>投资：{project.parameters.totalInvestment}万元</span>
                      <span>工期：{project.parameters.constructionPeriod}个月</span>
                      {project.parameters.landArea > 0 && <span>用地：{project.parameters.landArea}亩</span>}
                      <span>版本：v{project.version}</span>
                    </div>
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] text-[#A0B0A0] mb-1">
                        <span>生成进度</span><span>{project.progress}%</span>
                      </div>
                      <div className="w-full h-1 bg-[#EDF2ED] rounded-full overflow-hidden">
                        <div className="h-full bg-[#5A7D5A] rounded-full transition-all" style={{ width: `${project.progress}%` }} />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <Link to={`/engineering/${project.id}/finance`}>
                      <Button variant="outline" size="sm" className="w-8 h-8 p-0 rounded-lg border-[#D8E0D8] text-[#8A9E8A] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] hover:border-[#B8D0B8]">
                        <Calculator className="w-3.5 h-3.5" strokeWidth={1.6} />
                      </Button>
                    </Link>
                    <Link to={`/engineering/${project.id}`}>
                      <Button variant="outline" size="sm" className="w-8 h-8 p-0 rounded-lg border-[#D8E0D8] text-[#8A9E8A] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] hover:border-[#B8D0B8]">
                        <FileText className="w-3.5 h-3.5" strokeWidth={1.6} />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
