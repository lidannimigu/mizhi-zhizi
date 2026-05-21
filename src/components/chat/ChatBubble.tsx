import { cn } from "@/lib/utils";
import { Leaf, User } from "lucide-react";
import { BreathingDots } from "./BreathingDots";

interface ChatBubbleProps {
  type: "assistant" | "user";
  content?: string;
  isLoading?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function ChatBubble({
  type,
  content,
  isLoading = false,
  children,
  className,
}: ChatBubbleProps) {
  const isAssistant = type === "assistant";

  return (
    <div
      className={cn(
        "flex gap-2 sm:gap-3",
        isAssistant ? "justify-start" : "justify-end",
        className
      )}
    >
      {/* 头像 */}
      {isAssistant && (
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#E8F0E8] flex items-center justify-center flex-shrink-0 mt-1">
          <Leaf className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#5A7D5A]" strokeWidth={1.8} />
        </div>
      )}

      {/* 气泡 */}
      <div
        className={cn(
          "max-w-[85%] sm:max-w-[80%] lg:max-w-[70%] rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3",
          isAssistant
            ? "bg-[#E8F0E8] text-[#2A302A] rounded-tl-md"
            : "bg-white text-[#2A302A] border border-[#D8E0D8] rounded-tr-md shadow-sm"
        )}
      >
        {isLoading ? (
          <BreathingDots />
        ) : (
          <div className="text-[12px] sm:text-[13px] leading-[1.8] whitespace-pre-wrap">
            {content}
            {children}
          </div>
        )}
      </div>

      {/* 用户头像 */}
      {!isAssistant && (
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#5A7D5A] flex items-center justify-center flex-shrink-0 mt-1">
          <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={1.8} />
        </div>
      )}
    </div>
  );
}
