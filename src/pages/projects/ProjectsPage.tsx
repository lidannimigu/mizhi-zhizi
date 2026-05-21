import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  FolderKanban, Search, Clock, CheckCircle2,
  AlertTriangle, TrendingUp, BarChart3, ArrowRight, Leaf,
} from "lucide-react";
import { Link } from "react-router";

const projectList = [
  { id: 1, name: "智能制造产业园建设项目", category: "可研报告", status: "completed", phase: "已归档", investment: 5000, createdAt: "2024-01-15", completedAt: "2024-03-20" },
  { id: 2, name: "城市地下综合管廊工程", category: "可研报告", status: "reviewing", phase: "评审中", investment: 12000, createdAt: "2024-02-10", completedAt: null },
  { id: 3, name: "新能源充电桩网络建设", category: "资金申请", status: "editing", phase: "修改中", investment: 3000, createdAt: "2024-03-05", completedAt: null },
  { id: 4, name: "乡村振兴示范基地", category: "实施方案", status: "completed", phase: "已归档", investment: 800, createdAt: "2023-11-20", completedAt: "2024-01-15" },
];

const statusCfg: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  completed: { label: "已完成", color: "text-[#5A7D5A] bg-[#E8F0E8]", icon: CheckCircle2 },
  reviewing: { label: "评审中", color: "text-[#8A8A6E] bg-[#EDEDE0]", icon: Clock },
  editing:   { label: "修改中", color: "text-[#7A8E9A] bg-[#E4EBF0]", icon: AlertTriangle },
};

const stats = [
  { label: "全部项目", value: 12, icon: FolderKanban, color: "text-[#5A7D5A]", bg: "bg-[#E8F0E8]" },
  { label: "进行中", value: 3, icon: Clock, color: "text-[#8A8A6E]", bg: "bg-[#EDEDE0]" },
  { label: "已完成", value: 8, icon: CheckCircle2, color: "text-[#5A7D5A]", bg: "bg-[#E8F0E8]" },
  { label: "总投资额", value: "2.1亿", icon: TrendingUp, color: "text-[#7A8E9A]", bg: "bg-[#E4EBF0]" },
];

export default function ProjectsPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
          <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Projects</span>
        </div>
        <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u9879\u76EE\u53F0\u8D26"}</h2>
        <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">{"\u9879\u76EE\u5F52\u6863\u3001\u6D41\u7A0B\u8DDF\u8E2A\u3001\u540C\u7C7B\u5BF9\u6807"}</p>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
            <CardContent className="p-4">
              <div className={`w-10 h-10 rounded-[10px] ${s.bg} flex items-center justify-center mb-2`}>
                <s.icon className={`w-5 h-5 ${s.color}`} strokeWidth={1.6} />
              </div>
              <p className="text-[20px] font-semibold text-[#2A302A] tracking-tight">{s.value}</p>
              <p className="text-[11px] text-[#8A9E8A] mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 项目列表 */}
      <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
        <CardContent className="p-0">
          <div className="p-4 border-b border-[#F0F2F0] flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B0A0]" strokeWidth={1.6} />
              <Input placeholder="搜索项目名称..." className="pl-9 bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9" />
            </div>
            <Button variant="outline" size="sm" className="rounded-lg h-8 text-[11px] border-[#D8E0D8] text-[#5A7D5A] hover:bg-[#E8F0E8]">
              <BarChart3 className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} />{"\u5BF9\u6807\u5206\u6790"}
            </Button>
          </div>
          <div className="divide-y divide-[#F0F2F0]">
            {projectList.map((project) => {
              const s = statusCfg[project.status];
              const SI = s?.icon || Clock;
              return (
                <div key={project.id} className="flex items-center gap-4 px-5 py-4 hover:bg-[#FAFBFA] transition-colors">
                  <div className={`w-10 h-10 rounded-[10px] ${s.color.split(" ")[1]} flex items-center justify-center flex-shrink-0`}>
                    <SI className={`w-5 h-5 ${s.color.split(" ")[0]}`} strokeWidth={1.6} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-[13px] font-semibold text-[#2A302A]">{project.name}</h4>
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-[#D8E0D8] text-[#7A8A7A] font-normal rounded">{project.category}</Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-[11px] text-[#8A9E8A]">
                      <span>投资：{project.investment}万元</span>
                      <span>创建：{project.createdAt}</span>
                      {project.completedAt && <span>完成：{project.completedAt}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge className={`${s.color} border-0 text-[10px] px-2 py-0.5 font-normal rounded-md`}>{project.phase}</Badge>
                    <Link to={`/engineering/${project.id}`}>
                      <Button variant="ghost" size="sm" className="w-7 h-7 p-0 text-[#C0D0C0] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] rounded-lg">
                        <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
