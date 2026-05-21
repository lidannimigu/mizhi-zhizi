import { useState, useEffect, useCallback } from "react";

export function useTypingEffect(
  text: string,
  speed: number = 40,
  startDelay: number = 300
) {
  const [displayedText, setDisplayedText] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const startTyping = useCallback(() => {
    setDisplayedText("");
    setIsComplete(false);
    setIsTyping(false);

    const delayTimer = setTimeout(() => {
      setIsTyping(true);
      let index = 0;
      const timer = setInterval(() => {
        if (index < text.length) {
          setDisplayedText(text.slice(0, index + 1));
          index++;
        } else {
          clearInterval(timer);
          setIsComplete(true);
          setIsTyping(false);
        }
      }, speed);
      return () => clearInterval(timer);
    }, startDelay);

    return () => clearTimeout(delayTimer);
  }, [text, speed, startDelay]);

  useEffect(() => {
    const cleanup = startTyping();
    return cleanup;
  }, [startTyping]);

  return { displayedText, isComplete, isTyping };
}

// 获取当前时间段的问候语
export function getTimeGreeting(): { greeting: string; period: string } {
  const hour = new Date().getHours();
  if (hour < 6) {
    return { greeting: "夜深了，注意休息呀", period: "late" };
  } else if (hour < 9) {
    return { greeting: "早上好", period: "morning" };
  } else if (hour < 12) {
    return { greeting: "上午好", period: "morning" };
  } else if (hour < 14) {
    return { greeting: "中午好", period: "noon" };
  } else if (hour < 18) {
    return { greeting: "下午好", period: "afternoon" };
  } else if (hour < 22) {
    return { greeting: "晚上好", period: "evening" };
  } else {
    return { greeting: "夜深了", period: "night" };
  }
}
