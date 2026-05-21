import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Star, FileCheck, MessageSquare, Sparkles,
  Award, Leaf,
} from "lucide-react";

const experts = [
  { id: 1, name: "张建国", title: "高级工程师", field: "工程咨询/可研评审", rating: 4.9, reviews: 156, price: "2000", avatar: "张" },
  { id: 2, name: "李明珠", title: "注册咨询师", field: "产业规划/政策研究", rating: 4.8, reviews: 98, price: "1800", avatar: "李" },
  { id: 3, name: "王志强", title: "教授级高工", field: "财务评价/投融资", rating: 4.9, reviews: 203, price: "2500", avatar: "王" },
];

const flow = [
  { step: "01", title: "AI生成初稿", desc: "AI自动完成报告框架与内容", icon: Sparkles, color: "bg-[#5A7D5A]" },
  { step: "02", title: "专家审核", desc: "行业专家在线批注审查", icon: FileCheck, color: "bg-[#7A8E9A]" },
  { step: "03", title: "AI修改", desc: "根据意见自动修改完善", icon: MessageSquare, color: "bg-[#8A8A6E]" },
  { step: "04", title: "终稿交付", desc: "高质量成果输出保障", icon: Award, color: "bg-[#8E7A8E]" },
];

export default function ExpertPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
            <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Expert Service</span>
          </div>
          <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u4E13\u5BB6\u670D\u52A1"}</h2>
          <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">{"AI\u521D\u7A3F\u002b\u884C\u4E1A\u4E13\u5BB6\u5BA1\u6838\uFF0c\u4FDD\u969C\u6210\u679C\u8D28\u91CF"}</p>
        </div>
        <Badge className="bg-[#F0EDE0] text-[#8A8A6E] border-0 text-[10px] px-2.5 py-1 font-normal rounded-md">
          {"\u4E13\u4E1A\u7248\u529F\u80FD"}
        </Badge>
      </div>

      {/* 服务流程 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {flow.map((item) => (
          <Card key={item.step} className="bg-white border-[#E0E6E0] text-center rounded-xl overflow-hidden">
            <CardContent className="p-4">
              <div className={`w-9 h-9 rounded-lg ${item.color} flex items-center justify-center mx-auto mb-2.5 shadow-md`}>
                <item.icon className="w-4 h-4 text-white" strokeWidth={1.6} />
              </div>
              <p className="text-[10px] text-[#8A9E8A] tracking-wider">STEP {item.step}</p>
              <p className="text-[13px] font-semibold text-[#2A302A] mt-0.5">{item.title}</p>
              <p className="text-[11px] text-[#8A9E8A] mt-1">{item.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 专家列表 */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1 h-4 bg-[#7A8E9A] rounded-full" />
          <h3 className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u63A8\u8350\u4E13\u5BB6"}</h3>
        </div>
        <div className="space-y-3">
          {experts.map((expert) => (
            <Card key={expert.id} className="bg-white border-[#E0E6E0] hover:shadow-[0_4px_24px_rgba(42,58,42,0.06)] transition-all rounded-xl overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#5A7D5A] to-[#7A9E7A] flex items-center justify-center text-white text-[15px] font-semibold flex-shrink-0 shadow-md">
                    {expert.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-[14px] font-semibold text-[#2A302A]">{expert.name}</h4>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 border-[#D8E0D8] text-[#7A8A7A] font-normal rounded-md">{expert.title}</Badge>
                    </div>
                    <p className="text-[11px] text-[#8A9E8A] mt-0.5">{expert.field}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-[12px] text-[#8A8A6E]">
                        <Star className="w-3.5 h-3.5 fill-[#8A8A6E]" strokeWidth={0} />{expert.rating}
                      </span>
                      <span className="text-[11px] text-[#A0B0A0]">{expert.reviews}条评价</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-[18px] font-semibold text-[#5A7D5A]">¥{expert.price}</p>
                    <p className="text-[10px] text-[#A0B0A0]">起/份</p>
                    <Button size="sm" className="mt-2 bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-8 text-[11px] px-4">
                      {"\u59D4\u6258\u5BA1\u6838"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
