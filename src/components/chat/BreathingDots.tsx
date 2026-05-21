export function BreathingDots() {
  return (
    <div className="flex items-center gap-1.5 py-2">
      <span
        className="w-1.5 h-1.5 rounded-full bg-[#7A9E7A] animate-pulse"
        style={{ animationDelay: "0ms" }}
      />
      <span
        className="w-1.5 h-1.5 rounded-full bg-[#7A9E7A] animate-pulse"
        style={{ animationDelay: "200ms" }}
      />
      <span
        className="w-1.5 h-1.5 rounded-full bg-[#7A9E7A] animate-pulse"
        style={{ animationDelay: "400ms" }}
      />
    </div>
  );
}
