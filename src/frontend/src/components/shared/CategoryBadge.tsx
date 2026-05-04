import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { CategoryId } from "@/types";

interface CategoryBadgeProps {
  category: CategoryId;
  showIcon?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const CATEGORY_CONFIG: Record<
  CategoryId,
  { label: string; icon: string; color: string; border: string }
> = {
  sports: {
    label: "Sports",
    icon: "🏆",
    color: "text-[oklch(0.72_0.22_190)]",
    border: "border-[oklch(0.72_0.22_190/0.3)]",
  },
  politics: {
    label: "Politics",
    icon: "🗾️",
    color: "text-[oklch(0.65_0.25_300)]",
    border: "border-[oklch(0.65_0.25_300/0.3)]",
  },
  finance: {
    label: "Finance",
    icon: "📈",
    color: "text-[oklch(0.62_0.2_150)]",
    border: "border-[oklch(0.62_0.2_150/0.3)]",
  },
  crypto: {
    label: "Crypto",
    icon: "₿",
    color: "text-[oklch(0.75_0.18_85)]",
    border: "border-[oklch(0.75_0.18_85/0.3)]",
  },
  entertainment: {
    label: "Entertainment",
    icon: "🎦",
    color: "text-[oklch(0.68_0.2_40)]",
    border: "border-[oklch(0.68_0.2_40/0.3)]",
  },
  science: {
    label: "Science",
    icon: "🔬",
    color: "text-[oklch(0.72_0.22_190)]",
    border: "border-[oklch(0.72_0.22_190/0.3)]",
  },
};

export default function CategoryBadge({
  category,
  showIcon = true,
  size = "sm",
  className,
}: CategoryBadgeProps) {
  const config = CATEGORY_CONFIG[category];

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium gap-1",
        config.color,
        config.border,
        size === "sm" ? "text-xs px-1.5 py-0" : "text-sm px-2 py-0.5",
        className,
      )}
    >
      {showIcon && <span className="text-[10px]">{config.icon}</span>}
      {config.label}
    </Badge>
  );
}
