import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Crown, Zap, Users, Database, Check, X,
  ArrowRight, UserPlus, Leaf,
} from "lucide-react";

const plans = [
  {
    type: "free", name: "个人免费版", price: 0, originalPrice: 0, dailyQuota: 5, memberLimit: 1, storage: "100MB",
    features: { aiGenerate: true, advancedCalc: false, expertService: false, privateKb: false, teamCollaboration: false, exportWord: true, exportPdf: false, exportExcel: false, complianceCheck: false, watermark: true, apiAccess: false },
    highlight: false,
  },
  {
    type: "standard", name: "标准版", price: 1980, originalPrice: 2980, dailyQuota: 50, memberLimit: 3, storage: "1GB",
    features: { aiGenerate: true, advancedCalc: true, expertService: false, privateKb: false, teamCollaboration: true, exportWord: true, exportPdf: true, exportExcel: true, complianceCheck: false, watermark: false, apiAccess: false },
    highlight: false,
  },
  {
    type: "professional", name: "专业版", price: 3980, originalPrice: 5980, dailyQuota: 200, memberLimit: 10, storage: "5GB",
    features: { aiGenerate: true, advancedCalc: true, expertService: true, privateKb: true, teamCollaboration: true, exportWord: true, exportPdf: true, exportExcel: true, complianceCheck: true, watermark: false, apiAccess: false },
    highlight: true,
  },
  {
    type: "enterprise", name: "企业版", price: 9800, originalPrice: 16800, dailyQuota: 999999, memberLimit: 999, storage: "100GB",
    features: { aiGenerate: true, advancedCalc: true, expertService: true, privateKb: true, teamCollaboration: true, exportWord: true, exportPdf: true, exportExcel: true, complianceCheck: true, watermark: false, apiAccess: true },
    highlight: false,
  },
];

const fl: Record<string, { label: string }> = {
  aiGenerate: { label: "AI生成" }, advancedCalc: { label: "高级测算" }, expertService: { label: "专家服务" },
  privateKb: { label: "私有知识库" }, teamCollaboration: { label: "团队协作" }, exportWord: { label: "导出Word" },
  exportPdf: { label: "导出PDF" }, exportExcel: { label: "导出Excel" }, complianceCheck: { label: "合规校验" },
  watermark: { label: "无水印" }, apiAccess: { label: "API接口" },
};

export default function MembershipPage() {
  const { user } = useAuth();
  const currentPlan = user?.planType || "free";
  const [yearly, setYearly] = useState(true);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
          <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Membership</span>
        </div>
        <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u4F1A\u5458\u4E2D\u5FC3"}</h2>
        <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">{"\u5957\u9910\u5347\u7EA7\u3001\u7B97\u529B\u5145\u503C\u3001\u56E2\u961F\u7BA1\u7406"}</p>
      </div>

      {/* 当前套餐 */}
      <Card className="bg-gradient-to-r from-[#2C3A2E] to-[#3D4F3F] text-white rounded-xl overflow-hidden border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-[10px] bg-white/15 flex items-center justify-center backdrop-blur-sm">
                <Crown className="w-6 h-6 text-[#A8C4A8]" strokeWidth={1.6} />
              </div>
              <div>
                <p className="text-[11px] text-[#8A9E8A] tracking-wider">{"\u5F53\u524D\u5957\u9910"}</p>
                <p className="text-[20px] font-semibold tracking-tight mt-0.5">
                  {currentPlan === "free" ? "个人免费版" : currentPlan === "standard" ? "标准版" : currentPlan === "professional" ? "专业版" : "企业版"}
                </p>
                <div className="flex items-center gap-4 mt-1 text-[11px] text-[#7A8E7A]">
                  <span>每日额度：{user?.dailyQuota || 5}次</span>
                  <span>已使用：{user?.usedQuota || 0}次</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="w-32">
                <Progress value={((user?.usedQuota || 0) / (user?.dailyQuota || 5)) * 100} className="h-1.5 bg-white/15" />
              </div>
              <p className="text-[10px] text-[#7A8E7A] mt-1.5">{"\u4ECA\u65E5\u7B97\u529B\u4F7F\u7528"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 套餐选择 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 bg-[#5A7D5A] rounded-full" />
          <h3 className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u5347\u7EA7\u5957\u9910"}</h3>
        </div>
        <div className="flex items-center gap-2">
          <Label className={`text-[11px] ${!yearly ? "text-[#2A302A] font-medium" : "text-[#8A9E8A]"}`}>月付</Label>
          <Switch checked={yearly} onCheckedChange={setYearly} className="data-[state=checked]:bg-[#5A7D5A]" />
          <Label className={`text-[11px] ${yearly ? "text-[#2A302A] font-medium" : "text-[#8A9E8A]"}`}>
            年付 <Badge className="ml-1 text-[9px] bg-[#E8F0E8] text-[#5A7D5A] border-0 px-1 py-0 rounded">{"\u770133%"}</Badge>
          </Label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((plan) => (
          <Card key={plan.type} className={`relative overflow-hidden rounded-xl ${plan.highlight ? "ring-2 ring-[#5A7D5A] shadow-lg" : ""} ${currentPlan === plan.type ? "border-[#5A7D5A]" : "border-[#E0E6E0]"} bg-white`}>
            {plan.highlight && <div className="absolute top-0 right-0 bg-[#5A7D5A] text-white text-[9px] px-2 py-0.5 rounded-bl-md tracking-wider">{"\u63A8\u8350"}</div>}
            {currentPlan === plan.type && <div className="absolute top-0 left-0 bg-[#5A7D5A] text-white text-[9px] px-2 py-0.5 rounded-br-md tracking-wider">{"\u5F53\u524D"}</div>}
            <CardContent className="p-5">
              <p className="text-[11px] text-[#8A9E8A] tracking-wide">{plan.name}</p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-[26px] font-semibold text-[#2A302A] tracking-tight">¥{yearly ? plan.price : Math.ceil(plan.price / 12)}</span>
                <span className="text-[11px] text-[#A0B0A0]">/年</span>
              </div>
              {plan.originalPrice > plan.price && <p className="text-[11px] text-[#B0C0B0] line-through">¥{plan.originalPrice}</p>}
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-[11px] text-[#4A504A]">
                  <Zap className="w-3.5 h-3.5 text-[#8A8A6E]" strokeWidth={1.6} />
                  每日{plan.dailyQuota === 999999 ? "无限" : plan.dailyQuota + "次"}AI生成
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#4A504A]">
                  <Users className="w-3.5 h-3.5 text-[#7A8E9A]" strokeWidth={1.6} />
                  {plan.memberLimit === 999 ? "不限" : plan.memberLimit + "人"}团队
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#4A504A]">
                  <Database className="w-3.5 h-3.5 text-[#5A7D5A]" strokeWidth={1.6} />
                  {plan.storage}存储空间
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-[#F0F2F0] space-y-1.5">
                {Object.entries(plan.features).map(([key, enabled]) => {
                  const f = fl[key]; if (!f) return null;
                  return (
                    <div key={key} className="flex items-center gap-2 text-[11px]">
                      {enabled ? <Check className="w-3.5 h-3.5 text-[#5A7D5A]" strokeWidth={2} /> : <X className="w-3.5 h-3.5 text-[#C8D4C8]" strokeWidth={1.5} />}
                      <span className={enabled ? "text-[#4A504A]" : "text-[#B0C0B0]"}>{f.label}</span>
                    </div>
                  );
                })}
              </div>
              <Button className={`w-full mt-4 rounded-lg h-8 text-[11px] tracking-wide ${currentPlan === plan.type ? "bg-[#5A7D5A] hover:bg-[#4A6D4A]" : plan.highlight ? "bg-[#5A7D5A] hover:bg-[#4A6D4A]" : "bg-[#2A302A] hover:bg-[#3A403A]"}`}>
                {currentPlan === plan.type ? "当前套餐" : plan.type === "free" ? "免费使用" : "立即升级"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 团队管理 */}
      <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
        <CardHeader className="pb-3 pt-5 px-5"><CardTitle className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u56E2\u961F\u7BA1\u7406"}</CardTitle></CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-[#E8F0E8] flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-[#5A7D5A]" strokeWidth={1.6} />
              </div>
              <div>
                <p className="text-[12px] font-medium text-[#2A302A]">{"\u56E2\u961F\u6210\u5458"}</p>
                <p className="text-[11px] text-[#8A9E8A]">{"\u5DF2\u9080\u8BF7 2/"}{user?.planType === "enterprise" ? "不限" : user?.planType === "professional" ? "10" : user?.planType === "standard" ? "3" : "1"} 人</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="rounded-lg h-8 text-[11px] border-[#D8E0D8] text-[#5A7D5A] hover:bg-[#E8F0E8]">
              {"\u7BA1\u7406\u6210\u5458"}<ArrowRight className="w-3.5 h-3.5 ml-1.5" strokeWidth={1.6} />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
