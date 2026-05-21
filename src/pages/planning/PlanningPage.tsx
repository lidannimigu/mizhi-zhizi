import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Map, FileText, Presentation, Image, Sparkles,
  Lock, ArrowRight, Leaf,
} from "lucide-react";

const features = [
  { title: "规划文本生成", desc: "产业规划、片区策划、村庄规划、国土空间规划文本AI生成", icon: FileText, color: "bg-[#5A7D5A]", status: "pro" },
  { title: "汇报PPT生成", desc: "政府汇报风格PPT，极简版式，自动配图", icon: Presentation, color: "bg-[#7A8E9A]", status: "pro" },
  { title: "轻量GIS工具", desc: "用地属性判别、建设用地筛查、管控边界提示", icon: Map, color: "bg-[#8A8A6E]", status: "enterprise" },
  { title: "分析图生成", desc: "区位分析、产业定位、空间结构分析图AI生成", icon: Image, color: "bg-[#8E7A8E]", status: "enterprise" },
];

export default function PlanningPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
          <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Planning</span>
        </div>
        <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u89C4\u5212\u8BBE\u8BA1"}</h2>
        <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">{"\u6587\u672C\u751F\u6210\u3001PPT\u6C47\u62A5\u3001\u56FE\u7EB8\u5DE5\u5177\u3001\u8F7B\u91CFGIS"}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {features.map((f) => (
          <Card key={f.title} className="bg-white border-[#E0E6E0] group hover:shadow-[0_4px_24px_rgba(42,58,42,0.08)] hover:-translate-y-0.5 transition-all duration-300 rounded-xl overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className={`w-11 h-11 rounded-[10px] ${f.color} flex items-center justify-center shadow-md`}>
                  <f.icon className="w-5 h-5 text-white" strokeWidth={1.6} />
                </div>
                {f.status !== "free" && (
                  <Badge className="bg-[#F0EDE0] text-[#8A8A6E] border-0 text-[10px] px-2 py-0.5 font-normal rounded-md">
                    <Lock className="w-3 h-3 mr-1" strokeWidth={1.6} />
                    {f.status === "pro" ? "专业版" : "企业版"}
                  </Badge>
                )}
              </div>
              <h3 className="text-[14px] font-semibold text-[#2A302A] mt-4 tracking-wide">{f.title}</h3>
              <p className="text-[11px] text-[#8A9E8A] mt-1.5 leading-relaxed">{f.desc}</p>
              <Button className="mt-4 w-full bg-[#2A302A] hover:bg-[#3A403A] rounded-lg h-9 text-[11px] tracking-wide group-hover:bg-[#5A7D5A] group-hover:hover:bg-[#4A6D4A] transition-colors">
                <Sparkles className="w-3.5 h-3.5 mr-2" strokeWidth={1.6} />
                开始使用
                <ArrowRight className="w-3.5 h-3.5 ml-auto" strokeWidth={1.6} />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-[#F0F4F0] border-[#D0DDD0] rounded-xl overflow-hidden">
        <CardContent className="p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#5A7D5A] flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Map className="w-7 h-7 text-white" strokeWidth={1.6} />
          </div>
          <h3 className="text-[15px] font-semibold text-[#2A302A] tracking-wide">{"\u89C4\u5212\u667A\u80FD\u8F85\u52A9\u5373\u5C06\u4E0A\u7EBF"}</h3>
          <p className="text-[12px] text-[#6A7A6A] mt-2 max-w-md mx-auto leading-relaxed">
            专业版和企业版用户将率先体验产业规划AI生成、政府汇报PPT自动生成、轻量GIS分析等高级功能
          </p>
          <Badge className="mt-4 bg-[#5A7D5A] text-white hover:bg-[#4A6D4A] rounded-md text-[10px]">{"\u9884\u8BA1\u7B2C\u4E8C\u9636\u6BB5\u4E0A\u7EBF"}</Badge>
        </CardContent>
      </Card>
    </div>
  );
}
