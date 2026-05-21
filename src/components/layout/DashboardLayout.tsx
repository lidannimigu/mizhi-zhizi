import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const isMobile = useIsMobile();
  const location = useLocation();
  const isChatPage = location.pathname === "/chat";

  // 手机端默认收起侧边栏
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // 路由切换时关闭手机端侧边栏
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // 桌面端宽度变化时重置
  useEffect(() => {
    if (!isMobile) {
      setMobileOpen(false);
    }
  }, [isMobile]);

  return (
    <div className="min-h-screen bg-[#F5F4F0]">
      {/* 桌面端侧边栏 */}
      {!isMobile && (
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          currentPath={location.pathname}
        />
      )}

      {/* 手机端侧边栏（抽屉式 + 遮罩） */}
      {isMobile && mobileOpen && (
        <>
          {/* 遮罩 */}
          <div
            className="fixed inset-0 bg-black/40 z-[60] backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          {/* 抽屉侧边栏 */}
          <div className="fixed left-0 top-0 h-full z-[70]">
            <Sidebar
              collapsed={false}
              setCollapsed={() => {}}
              currentPath={location.pathname}
              onClose={() => setMobileOpen(false)}
              isMobileDrawer
            />
          </div>
        </>
      )}

      {/* 主内容区域 */}
      <div
        className={cn(
          "min-h-screen transition-all duration-500",
          !isMobile && (collapsed ? "ml-[72px]" : "ml-[240px]")
        )}
      >
        <Header
          isMobile={isMobile}
          onMenuClick={() => setMobileOpen(!mobileOpen)}
          mobileMenuOpen={mobileOpen}
        />
        {isChatPage ? (
          <main>{children}</main>
        ) : (
          <main className="p-4 sm:p-6">
            <div className="max-w-[1360px] mx-auto">{children}</div>
          </main>
        )}
      </div>
    </div>
  );
}
