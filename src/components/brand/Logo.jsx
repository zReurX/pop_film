import Mark from "./Mark";
import { cn } from "@/lib/utils";

// Mark + "popfilm" wordmark: "pop" in brand red, "film" in the text colour.
// Live text in the site font, so it stays sharp and follows the theme.
export default function Logo({ size = 28, wordmark = true, onDark = false, className }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Mark size={size} />
      {wordmark && (
        <span className="font-bold tracking-tight" style={{ fontSize: size * 0.82, lineHeight: 1, letterSpacing: "-0.04em" }}>
          <span className={onDark ? "text-[#E5303F]" : "text-[#B01E2E] dark:text-[#E5303F]"}>pop</span>
          <span className={onDark ? "text-white" : "text-foreground"}>film</span>
        </span>
      )}
    </span>
  );
}
