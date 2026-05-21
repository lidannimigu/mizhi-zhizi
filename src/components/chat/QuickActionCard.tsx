import { cn } from "@/lib/utils";
import { Link } from "react-router";
import type { LucideIcon } from "lucide-react";
import {
  FileSearch,
  FileText,
  Calculator,
  BookOpen,
  CalendarDays,
  Map,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  policy: FileSearch,
  engineering: FileText,
  finance: Calculator,
  knowledge: BookOpen,
  deadline: CalendarDays,
  planning: Map,
};

const colorMap: Record<string, string> = {
  policy: "bg-[#E8F0E8] text-[#5A7D5A] hover:bg-[#D0E4D0]",
  engineering: "bg-[#E4EBF0] text-[#6A8090] hover:bg-[#D0D8E0]",
  finance: "bg-[#EDEDE0] text-[#7A7A5E] hover:bg-[#E0E0D0]",
  knowledge: "bg-[#F0E8F0] text-[#7E6A7E] hover:bg-[#E4D8E4]",
  deadline: "bg-[#FCF5F0] text-[#8A7A6E] hover:bg-[#F0E4D8]",
  planning: "bg-[#E8F4F0] text-[#5A7D6A] hover:bg-[#D0E8E0]",
};

interface QuickActionCardProps {
  id: string;
  label: string;
  description?: string;
  onClick?: () => void;
  to?: string;
  className?: string;
}

export function QuickActionCard({
  id,
  label,
  description,
  onClick,
  to,
  className,
}: QuickActionCardProps) {
  const Icon = iconMap[id] || FileText;
  const colorClass = colorMap[id] || colorMap.engineering;

  const content = (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-300 group",
        colorClass,
        className
      )}
      onClick={onClick}
    >
      <div className="w-9 h-9 rounded-lg bg-white/70 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4" strokeWidth={1.6} />
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-medium">{label}</p>
        {description && (
          <p className="text-[11px] opacity-70 mt-0.5 truncate">{description}</p>
        )}
      </div>
    </div>
  );

  if (to) {
    return <Link to={to}>{content}</Link>;
  }

  return content;
}

export const defaultQuickActions: QuickActionCardProps[] = [
  {
    id: "policy",
    label: "查政策",
    description: "检索补贴、专项债、预算内投资",
    to: "/policy",
  },
  {
    id: "engineering",
    label: "写可研",
    description: "AI生成可研报告、项目建议书",
    to: "/engineering/new",
  },
  {
    id: "finance",
    label: "算财务",
    description: "IRR、NPV、投资回收期测算",
    to: "/engineering",
  },
  {
    id: "knowledge",
    label: "读文档",
    description: "上传文件、AI解读分析",
    to: "/knowledge",
  },
  {
    id: "deadline",
    label: "看申报",
    description: "专项资金申报截止提醒",
    to: "/projects",
  },
  {
    id: "planning",
    label: "做规划",
    description: "规划文本、PPT、分析图",
    to: "/planning",
  },
];
