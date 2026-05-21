import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Construction, FileEdit } from "lucide-react";

export default function ContractPage() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Bidding</span>
        </div>
        <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">合同撰写</h2>
        <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">工程合同智能生成，条款合规审核</p>
      </div>

      <Card className="bg-gradient-to-br from-[#F0F4F0] to-[#E8F0E8] border-[#D0DDD0] rounded-xl overflow-hidden">
        <CardContent className="p-8 sm:p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#5A7D5A] flex items-center justify-center mx-auto mb-4 shadow-lg">
            <FileEdit className="w-7 h-7 text-white" strokeWidth={1.6} />
          </div>
          <h3 className="text-[15px] font-semibold text-[#2A302A] tracking-wide">合同撰写即将上线</h3>
          <p className="text-[12px] text-[#6A7A6A] mt-2 max-w-md mx-auto leading-relaxed">
            支持工程咨询类合同、技术合同、服务合同的智能起草与条款审核
          </p>
          <Badge className="mt-4 bg-[#5A7D5A] text-white hover:bg-[#4A6D4A] rounded-md text-[10px]">专业版功能</Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { title: "合同智能起草", desc: "根据项目信息自动生成合同初稿" },
          { title: "条款合规审核", desc: "识别风险条款与法律合规问题" },
          { title: "模板库管理", desc: "常用合同模板快速复用与定制" },
        ].map((item) => (
          <Card key={item.title} className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden opacity-60">
            <CardContent className="p-5 text-center">
              <div className="w-10 h-10 rounded-lg bg-[#E8F0E8] flex items-center justify-center mx-auto mb-3">
                <Construction className="w-5 h-5 text-[#5A7D5A]" strokeWidth={1.6} />
              </div>
              <p className="text-[13px] font-semibold text-[#2A302A]">{item.title}</p>
              <p className="text-[11px] text-[#8A9E8A] mt-1">{item.desc}</p>
              <div className="flex items-center justify-center gap-1 mt-2 text-[10px] text-[#8A9E8A]">
                <Construction className="w-3 h-3" strokeWidth={1.6} />
                开发中
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
