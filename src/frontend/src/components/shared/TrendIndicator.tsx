import { cn } from "@/lib/utils";
import type { TrendDirection } from "@/types";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

interface TrendIndicatorProps {
  direction: TrendDirection;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

const TREND_CONFIG = {
  up: {
    icon: TrendingUp,
    label: "Rising",
    className: "text-[oklch(0.62_0.2_150)]",
    bg: "bg-[oklch(0.62_0.2_150/0.12)]",
  },
  down: {
    icon: TrendingDown,
    label: "Falling",
    className: "text-[oklch(0.55_0.22_25)]",
    bg: "bg-[oklch(0.55_0.22_25/0.12)]",
  },
  neutral: {
    icon: Minus,
    label: "Stable",
    className: "text-muted-foreground",
    bg: "bg-muted/20",
  },
} as const;

export default function TrendIndicator({
  direction,
  label,
  size = "sm",
  className,
}: TrendIndicatorProps) {
  const config = TREND_CONFIG[direction];
  const Icon = config.icon;
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const textSize = size === "sm" ? "text-xs" : "text-sm";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5",
        config.className,
        config.bg,
        className,
      )}
      aria-label={`Trend: ${config.label}`}
    >
      <Icon className={iconSize} />
      <span className={cn("font-medium", textSize)}>
        {label ?? config.label}
      </span>
    </span>
  );
}
