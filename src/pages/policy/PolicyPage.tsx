import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Filter,
  Calendar,
  Building2,
  Tag,
  ChevronRight,
  Sparkles,
  Leaf,
} from "lucide-react";
import { Link, useNavigate } from "react-router";

const fundTypes = [
  { value: "all", label: "全部资金类型" },
  { value: "special_bond", label: "专项债" },
  { value: "budget_internal", label: "预算内" },
  { value: "subsidy", label: "财政补贴" },
  { value: "industry_fund", label: "产业基金" },
  { value: "tech_reform", label: "技改" },
  { value: "rural_revital", label: "乡村振兴" },
];

const levelTypes = [
  { value: "all", label: "全部层级" },
  { value: "national", label: "国家级" },
  { value: "province", label: "省级" },
  { value: "city", label: "市级" },
];

const fundTypeLabels: Record<string, string> = {
  special_bond: "专项债", budget_internal: "预算内", subsidy: "财政补贴",
  industry_fund: "产业基金", tech_reform: "技改", rural_revital: "乡村振兴", other: "其他",
};

const levelLabels: Record<string, string> = {
  national: "国家级", province: "省级", city: "市级", district: "区县",
};

const quickEntries = [
  { title: "专项债政策", count: 128, icon: Tag, accent: "text-[#5A7D5A]", light: "bg-[#E8F0E8]" },
  { title: "预算内投资", count: 86, icon: Building2, accent: "text-[#7A8E9A]", light: "bg-[#E4EBF0]" },
  { title: "财政补贴", count: 215, icon: Leaf, accent: "text-[#8A8A6E]", light: "bg-[#EDEDE0]" },
];

export default function PolicyPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [fundType, setFundType] = useState("all");
  const [level, setLevel] = useState("all");

  const { data: policies, isLoading } = trpc.policy.list.useQuery({
    search, fundType: fundType === "all" ? undefined : fundType,
    level: level === "all" ? undefined : level, limit: 20,
  });

  return (
    <div className="space-y-6">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
            <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Policy Library</span>
          </div>
          <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u653F\u7B56\u667A\u5E93"}</h2>
          <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">{"\u7CBE\u51C6\u68C0\u7D22\u3001\u667A\u80FD\u5339\u914D\u3001\u4E00\u952E\u89E3\u8BFB"}</p>
        </div>
        <Link to="/policy/match">
          <Button className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-9 px-4 text-[12px] tracking-wide">
            <Sparkles className="w-3.5 h-3.5 mr-2" strokeWidth={1.8} />
            {"\u9879\u76EE\u653F\u7B56\u5339\u914D"}
          </Button>
        </Link>
      </div>

      {/* 搜索和筛选 */}
      <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B0A0]" strokeWidth={1.6} />
              <Input
                placeholder="搜索政策标题、文号、关键词..."
                value={search} onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9 focus:ring-[#7A9E7A]/20 focus:border-[#7A9E7A]"
              />
            </div>
            <div className="flex gap-2">
              <Select value={fundType} onValueChange={setFundType}>
                <SelectTrigger className="w-[150px] h-9 bg-[#F8FAF8] border-[#D8E0D8] text-[12px] rounded-lg">
                  <Filter className="w-3.5 h-3.5 mr-1.5 text-[#8A9E8A]" strokeWidth={1.6} />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fundTypes.map((t) => <SelectItem key={t.value} value={t.value} className="text-[12px]">{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger className="w-[130px] h-9 bg-[#F8FAF8] border-[#D8E0D8] text-[12px] rounded-lg">
                  <Building2 className="w-3.5 h-3.5 mr-1.5 text-[#8A9E8A]" strokeWidth={1.6} />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {levelTypes.map((t) => <SelectItem key={t.value} value={t.value} className="text-[12px]">{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 快速入口 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {quickEntries.map((item) => (
          <Card key={item.title} className="bg-white border-[#E0E6E0] hover:shadow-[0_4px_24px_rgba(42,58,42,0.06)] hover:-translate-y-0.5 transition-all cursor-pointer rounded-xl overflow-hidden">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-[10px] ${item.light} flex items-center justify-center`}>
                <item.icon className={`w-5 h-5 ${item.accent}`} strokeWidth={1.6} />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-[#2A302A]">{item.title}</p>
                <p className="text-[11px] text-[#8A9E8A]">{item.count}条政策</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 政策列表 */}
      <div className="space-y-2">
        {isLoading ? (
          <Card className="bg-white border-[#E0E6E0] rounded-xl"><CardContent className="p-8 text-center text-[12px] text-[#8A9E8A]">{"\u52A0\u8F7D\u4E2D..."}</CardContent></Card>
        ) : policies?.length === 0 ? (
          <Card className="bg-white border-[#E0E6E0] rounded-xl"><CardContent className="p-8 text-center text-[12px] text-[#8A9E8A]">{"\u6682\u65E0\u5339\u914D\u653F\u7B56"}</CardContent></Card>
        ) : (
          policies?.map((policy) => (
            <Card
              key={policy.id}
              onClick={() => navigate(`/policy/${policy.id}`)}
              className="bg-white border-[#E0E6E0] hover:shadow-[0_4px_24px_rgba(42,58,42,0.06)] transition-all cursor-pointer group rounded-xl overflow-hidden"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2.5">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 border-[#D0DDD0] text-[#5A6D5A] font-normal rounded-md">
                        {levelLabels[policy.sourceLevel] || policy.sourceLevel}
                      </Badge>
                      {policy.fundType && (
                        <Badge className="text-[10px] px-1.5 py-0.5 bg-[#E8F0E8] text-[#5A7D5A] border-0 font-normal rounded-md hover:bg-[#D8E8D8]">
                          {fundTypeLabels[policy.fundType] || policy.fundType}
                        </Badge>
                      )}
                      {policy.applyDeadline && (
                        <Badge className="text-[10px] px-1.5 py-0.5 bg-[#FCF5F5] text-[#C47D7D] border-0 font-normal rounded-md hover:bg-[#F5E5E5]">
                          <Calendar className="w-3 h-3 mr-1" strokeWidth={1.6} />
                          {"\u622A\u6B62 "}{new Date(policy.applyDeadline).toLocaleDateString("zh-CN")}
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-[14px] font-semibold text-[#2A302A] group-hover:text-[#5A7D5A] transition-colors leading-snug">
                      {policy.title}
                    </h3>
                    <p className="text-[12px] text-[#7A8A7A] mt-1.5 line-clamp-2 leading-relaxed">{policy.summary}</p>
                    <div className="flex items-center gap-4 mt-2.5 text-[11px] text-[#A0B0A0]">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3" strokeWidth={1.6} />
                        {policy.sourceDepartment}
                      </span>
                      {policy.policyNumber && <span>文号：{policy.policyNumber}</span>}
                      <span>发布：{new Date(policy.publishDate).toLocaleDateString("zh-CN")}</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0 self-center">
                    <Button variant="ghost" size="sm" className="text-[#C0D0C0] group-hover:text-[#5A7D5A] hover:bg-[#E8F0E8] rounded-lg w-8 h-8 p-0">
                      <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
