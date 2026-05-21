import { useLocation } from "react-router";
import { Bell, Zap, Leaf, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const pathTitles: Record<string, { title: string; subtitle: string }> = {
  "/chat": { title: "与小助理对话", subtitle: "AI Assistant" },
  "/cloud": { title: "我的云盘", subtitle: "文件管理·私有训练·案例复用" },
  "/cloud/projects": { title: "我的项目", subtitle: "项目归档·流程跟踪·同类对标" },
  "/dashboard": { title: "控制台", subtitle: "数据总览与工作看板" },
  "/policy": { title: "政策智库", subtitle: "精准检索·智能匹配·一键解读" },
  "/policy/match": { title: "项目政策匹配", subtitle: "输入项目信息，AI匹配适用政策" },
  "/bidding/proposal": { title: "投标书制作", subtitle: "AI辅助生成投标文件·提升中标率" },
  "/bidding/contract": { title: "合同撰写", subtitle: "工程合同智能生成·条款合规审核" },
  "/engineering": { title: "工程咨询", subtitle: "填空式新建·AI成文·财务测算" },
  "/engineering/new": { title: "新建咨询项目", subtitle: "按步骤填写，AI自动生成报告" },
  "/planning": { title: "城乡规划", subtitle: "文本生成·PPT汇报·图纸工具" },
  "/planning/research": { title: "规划研究", subtitle: "城乡规划·产业研究·空间布局" },
  "/planning/tools/ppt": { title: "PPT汇报模拟", subtitle: "政府汇报风格·模拟演示" },
  "/planning/tools/draw": { title: "作图", subtitle: "区位分析·产业定位·空间结构" },
  "/planning/tools/mapmark": { title: "地图打标", subtitle: "选址标注·用地标记·分布图" },
  "/expert": { title: "专家服务", subtitle: "AI初稿·专家审核·成果保障" },
  "/knowledge": { title: "知识管理", subtitle: "文件管理·私有训练·案例复用" },
  "/projects": { title: "项目台账", subtitle: "项目归档·流程跟踪·同类对标" },
  "/membership": { title: "会员中心", subtitle: "套餐管理·算力充值·团队设置" },
};

interface HeaderProps {
  isMobile?: boolean;
  onMenuClick?: () => void;
  mobileMenuOpen?: boolean;
}

export function Header({ isMobile, onMenuClick, mobileMenuOpen }: HeaderProps) {
  const location = useLocation();
  // 动态路由匹配
  let info = pathTitles[location.pathname];
  if (!info) {
    // 匹配 /policy/:id 动态路由
    const policyMatch = location.pathname.match(/^\/policy\/\d+$/);
    if (policyMatch) {
      info = { title: "政策详情", subtitle: "政策全文 · AI解读 · 申报指南" };
    } else {
      info = { title: "控制台", subtitle: "" };
    }
  }
  const isChatPage = location.pathname === "/chat";

  return (
    <header
      className={cn(
        "h-[56px] sm:h-[64px] bg-white/80 backdrop-blur-md border-b border-[#E0E6E0] flex items-center justify-between sticky top-0 z-40",
        isMobile ? "px-3" : "px-5 lg:px-7"
      )}
    >
      {/* 左侧 */}
      <div className="flex items-center gap-2.5 min-w-0">
        {/* 手机端汉堡菜单 */}
        {isMobile && (
          <button
            onClick={onMenuClick}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5A7D5A] hover:bg-[#E8F0E8] transition-all flex-shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" strokeWidth={1.8} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.8} />
            )}
          </button>
        )}

        {/* AI对话页的特殊标题 */}
        {isChatPage ? (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#E8F0E8] flex items-center justify-center flex-shrink-0">
              <Leaf className="w-4 h-4 text-[#5A7D5A]" strokeWidth={1.8} />
            </div>
            {!isMobile && (
              <div>
                <h1 className="text-[14px] sm:text-[15px] font-semibold text-[#2A302A] tracking-wide truncate">
                  {"\u8FF7\u680E\u00B7\u667A\u54A8"}
                </h1>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col justify-center min-w-0">
            <h1 className="text-[13px] sm:text-[15px] font-semibold text-[#2A302A] tracking-wide truncate">
              {info.title}
            </h1>
            {!isMobile && info.subtitle && (
              <p className="text-[10px] sm:text-[11px] text-[#8A9E8A] tracking-wider truncate hidden sm:block">
                {info.subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* 右侧：操作按钮 */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {/* 算力余额 - 手机端简化 */}
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-md border border-[#D0E0D0] bg-[#E8F0E8]",
            isMobile ? "h-7 px-2" : "h-8 px-3"
          )}
        >
          <Zap
            className={cn(
              "text-[#5A7D5A]",
              isMobile ? "w-3 h-3" : "w-3.5 h-3.5"
            )}
            strokeWidth={1.8}
          />
          <span
            className={cn(
              "font-medium text-[#5A7D5A]",
              isMobile ? "text-[10px]" : "text-[12px]"
            )}
          >
            {isMobile ? "45/50" : "算力 45/50"}
          </span>
        </div>

        {/* 通知 - 手机端隐藏 */}
        {!isMobile && (
          <button className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8A9E8A] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] transition-all relative">
            <Bell className="w-4 h-4" strokeWidth={1.6} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#C47D7D] rounded-full" />
          </button>
        )}

        {/* 日期 - 手机端隐藏 */}
        {!isMobile && (
          <div className="h-8 px-3 flex items-center text-[12px] text-[#8A9E8A] border-l border-[#E0E6E0] ml-1">
            {new Date().toLocaleDateString("zh-CN", {
              month: "short",
              day: "numeric",
              weekday: "short",
            })}
          </div>
        )}
      </div>
    </header>
  );
}
