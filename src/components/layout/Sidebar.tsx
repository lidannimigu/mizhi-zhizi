import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard, FileSearch, FileText, Map, Users,
  BookOpen, FolderKanban, Crown, LogOut, Leaf,
  ChevronLeft, ChevronRight, MessageCircle, Cloud,
  FolderOpen, X, Presentation, Image, MapPin,
  ClipboardList, FileEdit,
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  currentPath: string;
  onClose?: () => void;
  isMobileDrawer?: boolean;
}

const showLabelsDefault = (
  isMobileDrawer: boolean | undefined,
  collapsed: boolean
) => isMobileDrawer || !collapsed;

/* ───────── 菜单数据 ───────── */

const aiMenu = [
  { path: "/chat", label: "与小助理对话", icon: MessageCircle },
];

const cloudMenu = [
  { path: "/cloud", label: "我的云盘", icon: Cloud },
];

const cloudSubMenu = [
  { path: "/cloud/projects", label: "我的项目", icon: FolderOpen },
  { path: "/cloud/knowledge", label: "知识管理", icon: BookOpen },
];

interface WorkMenuItem {
  path: string;
  label: string;
  icon: typeof Map;
  children?: Array<{ path: string; label: string; icon: typeof Map }>;
}

const workMenu: WorkMenuItem[] = [
  { path: "/policy", label: "政策智库", icon: FileSearch },
  { path: "/engineering", label: "工程咨询", icon: FileText },
  { path: "/planning", label: "城乡规划", icon: Map },
  { path: "/planning/research", label: "规划研究", icon: Map },
  {
    path: "/planning/tools",
    label: "小工具",
    icon: Image,
    children: [
      { path: "/planning/tools/ppt", label: "PPT汇报模拟", icon: Presentation },
      { path: "/planning/tools/draw", label: "作图", icon: Image },
      { path: "/planning/tools/mapmark", label: "地图打标", icon: MapPin },
    ],
  },
  {
    path: "/bidding",
    label: "投标辅助",
    icon: ClipboardList,
    children: [
      { path: "/bidding/proposal", label: "投标书制作", icon: FileEdit },
      { path: "/bidding/contract", label: "合同撰写", icon: FileText },
    ],
  },
  { path: "/expert", label: "专家服务", icon: Users },
  { path: "/projects", label: "项目台账", icon: FolderKanban },
  { path: "/membership", label: "会员中心", icon: Crown },
  { path: "/dashboard", label: "控制台", icon: LayoutDashboard },
];

/* ───────── 组件 ───────── */

export function Sidebar({
  collapsed,
  setCollapsed,
  currentPath,
  onClose,
  isMobileDrawer,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const showLabels = showLabelsDefault(isMobileDrawer, collapsed);

  const isActive = (path: string) =>
    currentPath === path || currentPath.startsWith(`${path}/`);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-full flex flex-col z-50",
        isMobileDrawer
          ? "w-[260px] bg-[#2C3A2E] text-[#E8EDE8] shadow-2xl"
          : "bg-[#2C3A2E] text-[#E8EDE8] transition-all duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]",
        !isMobileDrawer && (collapsed ? "w-[72px]" : "w-[240px]")
      )}
    >
      {/* ── Logo ── */}
      <div
        className={cn(
          "flex items-center border-b border-[#3D4F3F]",
          collapsed && !isMobileDrawer ? "h-[72px] justify-center px-3" : "h-[72px] px-5"
        )}
      >
        <Link to="/chat" className="flex items-center gap-3 overflow-hidden" onClick={onClose}>
          <div className="w-9 h-9 rounded-[10px] bg-[#7A9E7A] flex items-center justify-center flex-shrink-0 shadow-lg shadow-black/10">
            <Leaf className="w-[18px] h-[18px] text-white" strokeWidth={2.2} />
          </div>
          {showLabels && (
            <div className="flex flex-col overflow-hidden">
              <span className="text-[15px] font-semibold tracking-[0.08em] text-white/95 leading-tight whitespace-nowrap">
                迷榖·智咨
              </span>
              <span className="text-[10px] text-[#8A9E8A] tracking-[0.12em] leading-tight whitespace-nowrap mt-0.5">
                一体化工作平台
              </span>
            </div>
          )}
        </Link>

        {isMobileDrawer && onClose && (
          <button
            onClick={onClose}
            className="ml-auto w-7 h-7 rounded-md flex items-center justify-center text-[#8A9E8A] hover:text-white hover:bg-[#3D4F3F] transition-all"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        )}

        {!isMobileDrawer &&
          (!collapsed ? (
            <button
              onClick={() => setCollapsed(true)}
              className="ml-auto w-6 h-6 rounded-md flex items-center justify-center text-[#6A7E6A] hover:text-[#A8C4A8] hover:bg-[#3D4F3F] transition-all duration-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => setCollapsed(false)}
              className="absolute -right-[10px] top-[84px] w-5 h-5 rounded-full bg-[#5A7D5A] flex items-center justify-center shadow-md hover:bg-[#6B8E6B] transition-colors z-10"
            >
              <ChevronRight className="w-3 h-3 text-white" />
            </button>
          ))}
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        {/* AI Assistant */}
        <div className={cn("px-2.5 mb-2", collapsed && !isMobileDrawer && "px-1.5")}>
          {showLabels && (
            <p className="text-[9px] text-[#5A6E5A] tracking-[0.15em] uppercase px-3 mb-1.5">
              AI Assistant
            </p>
          )}
          {aiMenu.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 relative",
                  active
                    ? "bg-[#5A7D5A] text-white shadow-md"
                    : "text-[#A8C4A8] hover:text-white hover:bg-[#3D4F3F]"
                )}
              >
                <Icon className={cn("w-[18px] h-[18px] flex-shrink-0", active ? "text-white" : "text-[#7A9E7A]")} strokeWidth={1.8} />
                {showLabels && <span className="text-[13px] font-medium">{item.label}</span>}
                {active && showLabels && <span className="absolute right-2.5 w-1.5 h-1.5 rounded-full bg-[#A8C4A8]" />}
              </Link>
            );
          })}
        </div>

        <div className="border-t border-[#3D4F3F] my-2 mx-2.5" />

        {/* Cloud Drive */}
        <div className={cn("px-2.5", collapsed && !isMobileDrawer && "px-1.5")}>
          {showLabels && (
            <p className="text-[9px] text-[#5A6E5A] tracking-[0.15em] uppercase px-3 mb-1.5">
              Cloud Drive
            </p>
          )}
          {cloudMenu.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            const hasActiveSub = cloudSubMenu.some((s) => isActive(s.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-300 relative",
                  active && !hasActiveSub
                    ? "bg-[#3D4F3F] text-white"
                    : "text-[#8A9E8A] hover:text-[#D0E0D0] hover:bg-[#344438]"
                )}
              >
                <Icon className={cn("w-[17px] h-[17px] flex-shrink-0", active ? "text-[#A8C4A8]" : "text-[#6A7E6A]")} strokeWidth={1.7} />
                {showLabels && <span className="text-[12px]">{item.label}</span>}
              </Link>
            );
          })}
          {/* 云盘子菜单 */}
          {showLabels && (
            <div className="ml-3 mt-0.5 space-y-0.5 border-l border-[#3D4F3F] pl-2">
              {cloudSubMenu.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all duration-300",
                      active
                        ? "bg-[#3D4F3F] text-[#A8C4A8]"
                        : "text-[#6A7E6A] hover:text-[#A8C4A8] hover:bg-[#344438]"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.6} />
                    <span className="text-[11px]">{item.label}</span>
                    {active && <span className="ml-auto w-1 h-1 rounded-full bg-[#A8C4A8]" />}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-[#3D4F3F] my-2 mx-2.5" />

        {/* 工作台 */}
        <div className={cn("px-2.5", collapsed && !isMobileDrawer && "px-1.5")}>
          {showLabels && (
            <p className="text-[9px] text-[#5A6E5A] tracking-[0.15em] uppercase px-3 mb-1.5">
              工作台
            </p>
          )}
          <div className="space-y-0.5">
            {workMenu.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              const hasActiveChildren = item.children?.some((c) => isActive(c.path)) ?? false;
              const isExpanded = active || hasActiveChildren;

              return (
                <div key={item.path}>
                  <Link
                    to={item.path}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-300 relative",
                      isExpanded
                        ? "bg-[#3D4F3F] text-white"
                        : "text-[#8A9E8A] hover:text-[#D0E0D0] hover:bg-[#344438]"
                    )}
                  >
                    <Icon className={cn("w-[17px] h-[17px] flex-shrink-0", isExpanded ? "text-[#A8C4A8]" : "text-[#6A7E6A]")} strokeWidth={1.7} />
                    {showLabels && <span className="text-[12px]">{item.label}</span>}
                    {isExpanded && showLabels && <span className="absolute right-3 w-1 h-1 rounded-full bg-[#A8C4A8]" />}
                  </Link>

                  {/* 子菜单展开（小工具） */}
                  {item.children && showLabels && (
                    <div className="ml-3 mt-0.5 space-y-0.5 border-l border-[#3D4F3F] pl-2">
                      {item.children.map((child) => {
                        const ChildIcon = child.icon;
                        const activeChild = isActive(child.path);
                        return (
                          <Link
                            key={child.path}
                            to={child.path}
                            onClick={onClose}
                            className={cn(
                              "flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all duration-300",
                              activeChild
                                ? "bg-[#3D4F3F] text-[#A8C4A8]"
                                : "text-[#6A7E6A] hover:text-[#A8C4A8] hover:bg-[#344438]"
                            )}
                          >
                            <ChildIcon className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.6} />
                            <span className="text-[11px]">{child.label}</span>
                            {activeChild && <span className="ml-auto w-1 h-1 rounded-full bg-[#A8C4A8]" />}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ── 底部用户 ── */}
      <div className="border-t border-[#3D4F3F] p-3">
        <div className={cn("flex items-center gap-2.5", !isMobileDrawer && collapsed && "justify-center")}>
          <div className="w-8 h-8 rounded-full bg-[#5A7D5A] flex items-center justify-center text-[13px] font-medium text-white flex-shrink-0">
            {user?.name?.charAt(0) || "U"}
          </div>
          {showLabels && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-medium text-[#D0E0D0] truncate">{user?.name || "用户"}</p>
                <p className="text-[10px] text-[#6A7E6A] truncate">
                  {user?.planType === "free" ? "个人版" : user?.planType === "standard" ? "标准版" : user?.planType === "professional" ? "专业版" : "企业版"}
                </p>
              </div>
              <button
                onClick={logout}
                className="w-7 h-7 rounded-md flex items-center justify-center text-[#6A7E6A] hover:text-[#D0E0D0] hover:bg-[#3D4F3F] transition-all"
                title="退出登录"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
