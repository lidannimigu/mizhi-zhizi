import { useAuth } from "@/hooks/useAuth";
import {
  FileText,
  FileSearch,
  DollarSign,
  TrendingUp,
  Clock,
  AlertCircle,
  Sparkles,
  ArrowUpRight,
  Leaf,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router";

const statCards = [
  {
    title: "我的项目",
    value: "12",
    change: "+3 本月",
    icon: FileText,
    accent: "bg-[#5A7D5A]",
    light: "bg-[#E8F0E8]",
    text: "text-[#5A7D5A]",
    link: "/engineering",
  },
  {
    title: "政策匹配",
    value: "8",
    change: "+5 本周",
    icon: FileSearch,
    accent: "bg-[#7A8E9A]",
    light: "bg-[#E4EBF0]",
    text: "text-[#6A8090]",
    link: "/policy",
  },
  {
    title: "本月导出",
    value: "24",
    change: "报告份数",
    icon: DollarSign,
    accent: "bg-[#8A8A6E]",
    light: "bg-[#EDEDE0]",
    text: "text-[#7A7A5E]",
    link: "/projects",
  },
  {
    title: "算力使用",
    value: "90%",
    change: "45/50 今日",
    icon: TrendingUp,
    accent: "bg-[#8E7A8E]",
    light: "bg-[#F0E8F0]",
    text: "text-[#7E6A7E]",
    link: "/membership",
  },
];

const quickActions = [
  {
    title: "新建可研项目",
    desc: "填空式录入，AI一键生成完整报告",
    icon: Sparkles,
    color: "bg-[#5A7D5A]",
    link: "/engineering/new",
  },
  {
    title: "政策智能匹配",
    desc: "输入项目信息，自动匹配适用政策",
    icon: FileSearch,
    color: "bg-[#7A8E9A]",
    link: "/policy/match",
  },
  {
    title: "财务测算评价",
    desc: "IRR/NPV/投资回收期专业测算",
    icon: DollarSign,
    color: "bg-[#8A8A6E]",
    link: "/engineering",
  },
];

const recentActivities = [
  { action: "生成了《智能制造产业园可研报告》", time: "10分钟前", type: "generate" },
  { action: "匹配到3条适用专项资金政策", time: "30分钟前", type: "policy" },
  { action: "完成项目财务测算方案", time: "1小时前", type: "finance" },
  { action: "导出Word格式可研报告", time: "2小时前", type: "export" },
  { action: "创建「城市地下管廊」咨询项目", time: "昨天", type: "create" },
];

const deadlines = [
  { title: "2025年中央预算内投资申报", date: "2024-12-31", days: 15, urgent: true },
  { title: "江苏省现代服务业专项资金", date: "2024-07-15", days: 45, urgent: false },
  { title: "产业基础再造专项资金", date: "2024-06-30", days: 30, urgent: true },
  { title: "地方政府专项债券项目入库", date: "2025-03-31", days: 90, urgent: false },
];

const activityDot: Record<string, string> = {
  generate: "bg-[#5A7D5A]",
  policy: "bg-[#7A8E9A]",
  finance: "bg-[#8A8A6E]",
  export: "bg-[#8E7A8E]",
  create: "bg-[#9A8A7A]",
};

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* 欢迎语 */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Leaf className="w-4 h-4 text-[#7A9E7A]" strokeWidth={1.8} />
            <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Dashboard</span>
          </div>
          <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">
            {"\u6B22\u8FCE\u56DE\u6765\uFF0C"}{user?.name || "用户"}
          </h2>
          <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">
            {"\u8BA9\u54A8\u8BE2\u66F4\u7B80\u5355\u3001\u8BA9\u6210\u679C\u66F4\u4E13\u4E1A\u3001\u8BA9\u9879\u76EE\u66F4\u5BB9\u6613\u843D\u5730"}
          </p>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Link key={card.title} to={card.link}>
            <Card className="bg-white border-[#E0E6E0] hover:shadow-[0_4px_24px_rgba(42,58,42,0.06)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group rounded-xl overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-[10px] ${card.light} flex items-center justify-center`}>
                    <card.icon className={`w-5 h-5 ${card.text}`} strokeWidth={1.6} />
                  </div>
                  <ArrowUpRight className={`w-4 h-4 ${card.text} opacity-0 group-hover:opacity-100 transition-opacity`} strokeWidth={1.8} />
                </div>
                <p className="text-[24px] font-semibold text-[#2A302A] tracking-tight">{card.value}</p>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-[12px] text-[#8A9E8A]">{card.title}</p>
                  <p className={`text-[11px] ${card.text} font-medium`}>{card.change}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* 快捷操作 + 动态 */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        {/* 左侧 */}
        <div className="space-y-6">
          {/* 快捷操作 */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-4 bg-[#5A7D5A] rounded-full" />
              <h3 className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u5FEB\u6377\u64CD\u4F5C"}</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {quickActions.map((action) => (
                <Link key={action.title} to={action.link}>
                  <Card className="bg-white border-[#E0E6E0] hover:shadow-[0_4px_24px_rgba(42,58,42,0.08)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group rounded-xl overflow-hidden h-full">
                    <CardContent className="p-5">
                      <div className={`w-10 h-10 rounded-[10px] ${action.color} flex items-center justify-center mb-4 shadow-md`}>
                        <action.icon className="w-5 h-5 text-white" strokeWidth={1.6} />
                      </div>
                      <p className="text-[13px] font-semibold text-[#2A302A]">{action.title}</p>
                      <p className="text-[11px] text-[#8A9E8A] mt-1.5 leading-relaxed">{action.desc}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* 最近动态 */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-4 bg-[#7A8E9A] rounded-full" />
              <h3 className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u6700\u8FD1\u52A8\u6001"}</h3>
            </div>
            <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
              <CardContent className="p-0">
                <div className="divide-y divide-[#F0F2F0]">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-[#FAFBFA] transition-colors">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activityDot[activity.type] || "bg-[#9A8A7A]"}`} />
                      <span className="text-[12px] text-[#4A504A] flex-1">{activity.action}</span>
                      <span className="text-[11px] text-[#A0B0A0] flex-shrink-0">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 右侧：申报截止提醒 */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-4 bg-[#8A8A6E] rounded-full" />
              <h3 className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u7533\u62A5\u622A\u6B62\u63D0\u9192"}</h3>
            </div>
            <div className="space-y-3">
              {deadlines.map((item, index) => (
                <Card
                  key={index}
                  className={`rounded-xl overflow-hidden border-l-2 ${
                    item.urgent ? "border-l-[#C47D7D] bg-[#FCF5F5] border-[#EDD8D8]" : "border-l-[#8A9E8A] bg-white border-[#E0E6E0]"
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        item.urgent ? "bg-[#F5E0E0]" : "bg-[#E8F0E8]"
                      }`}>
                        <Clock className={`w-4 h-4 ${item.urgent ? "text-[#C47D7D]" : "text-[#7A9E7A]"}`} strokeWidth={1.6} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`text-[12px] font-medium leading-snug ${item.urgent ? "text-[#8E5A5A]" : "text-[#2A302A]"}`}>
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[11px] text-[#8A9E8A]">{item.date}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium ${
                            item.urgent ? "bg-[#C47D7D]/10 text-[#C47D7D]" : "bg-[#E8F0E8] text-[#5A7D5A]"
                          }`}>
                            {"\u5269"}{item.days}{"\u5929"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* 温馨提示 */}
          <Card className="bg-[#F0F5F0] border-[#D0E0D0] rounded-xl">
            <CardContent className="p-4">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#7A9E7A] flex-shrink-0 mt-0.5" strokeWidth={1.8} />
                <div>
                  <p className="text-[12px] font-medium text-[#3D5A3D]">{"\u6E29\u99A8\u63D0\u793A"}</p>
                  <p className="text-[11px] text-[#6E8E6E] mt-1.5 leading-relaxed">
                    {"\u6240\u6709AI\u751F\u6210\u5185\u5BB9\u5747\u5EFA\u8BAE\u4E13\u5BB6\u5BA1\u6838\u540E\u5BF9\u5916\u62A5\u9001\u3002\u884C\u4E1A\u53C2\u6570\u5168\u90E8\u5185\u7F6E\uFF0C\u975E\u4E13\u4E1A\u4EBA\u5458\u4E5F\u53EF\u5FEB\u901F\u7F16\u5236\u3002"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
