import { Leaf, Presentation } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function PPTSimulationPage() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
          <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">PPT Simulation</span>
        </div>
        <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">PPT汇报模拟</h2>
        <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">政府汇报风格PPT自动生成与模拟演示</p>
      </div>

      <Card className="bg-gradient-to-br from-[#F0F4F0] to-[#F0E8F0] border-[#D0D4D8] rounded-xl overflow-hidden">
        <CardContent className="p-8 sm:p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#7A8E9A] flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Presentation className="w-7 h-7 text-white" strokeWidth={1.6} />
          </div>
          <h3 className="text-[15px] font-semibold text-[#2A302A] tracking-wide">PPT汇报模拟即将上线</h3>
          <p className="text-[12px] text-[#6A7A6A] mt-2 max-w-md mx-auto leading-relaxed">
            输入项目信息，AI自动生成政府汇报风格PPT，支持模拟演示与排练计时
          </p>
          <Badge className="mt-4 bg-[#7A8E9A] text-white hover:bg-[#6A7E8A] rounded-md text-[10px]">专业版功能</Badge>
        </CardContent>
      </Card>
    </div>
  );
}
