import { useEffect } from "react";
import { useNavigate } from "react-router";

export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/chat", { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#5A7D5A] flex items-center justify-center mx-auto animate-pulse">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <p className="text-[#8A9E8A] text-[13px] tracking-wide">
          {"\u8FF7\u680E\u00B7\u667A\u54A8 \u4E00\u4F53\u5316\u5DE5\u4F5C\u5E73\u53F0"}
        </p>
        <p className="text-[#A0B0A0] text-[11px]">{"\u6B63\u5728\u5524\u9192\u5C0F\u52A9\u7406..."}</p>
      </div>
    </div>
  );
}
