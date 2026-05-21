import { Leaf, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function MapMarkingPage() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
          <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Map Marking</span>
        </div>
        <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">地图打标</h2>
        <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">项目选址标注、用地标记、分布图制作</p>
      </div>

      <Card className="bg-gradient-to-br from-[#F0F4F0] to-[#E8F0F4] border-[#D0D8D8] rounded-xl overflow-hidden">
        <CardContent className="p-8 sm:p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#5A7D6A] flex items-center justify-center mx-auto mb-4 shadow-lg">
            <MapPin className="w-7 h-7 text-white" strokeWidth={1.6} />
          </div>
          <h3 className="text-[15px] font-semibold text-[#2A302A] tracking-wide">地图打标即将上线</h3>
          <p className="text-[12px] text-[#6A7A6A] mt-2 max-w-md mx-auto leading-relaxed">
            支持项目选址标注、用地范围标记、设施分布图制作等轻量GIS功能
          </p>
          <Badge className="mt-4 bg-[#5A7D6A] text-white hover:bg-[#4A6D5A] rounded-md text-[10px]">企业版功能</Badge>
        </CardContent>
      </Card>
    </div>
  );
}
