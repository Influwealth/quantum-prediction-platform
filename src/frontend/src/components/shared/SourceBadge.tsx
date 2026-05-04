import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SourceId } from "@/types";

interface SourceBadgeProps {
  source: SourceId;
  showDot?: boolean;
  className?: string;
}

const SOURCE_CONFIG: Record<
  SourceId,
  { label: string; color: string; dotColor: string }
> = {
  polymarket: {
    label: "Polymarket",
    color: "text-[oklch(0.65_0.25_300)]",
    dotColor: "bg-[oklch(0.65_0.25_300)]",
  },
  theoddsapi: {
    label: "Odds API",
    color: "text-[oklch(0.72_0.22_190)]",
    dotColor: "bg-[oklch(0.72_0.22_190)]",
  },
  alphavantage: {
    label: "Alpha Vantage",
    color: "text-[oklch(0.62_0.2_150)]",
    dotColor: "bg-[oklch(0.62_0.2_150)]",
  },
  newsapi: {
    label: "NewsAPI",
    color: "text-[oklch(0.75_0.18_85)]",
    dotColor: "bg-[oklch(0.75_0.18_85)]",
  },
  apify: {
    label: "Apify",
    color: "text-[oklch(0.68_0.2_40)]",
    dotColor: "bg-[oklch(0.68_0.2_40)]",
  },
  internal: {
    label: "QPE Engine",
    color: "text-primary",
    dotColor: "bg-primary",
  },
};

export default function SourceBadge({
  source,
  showDot = true,
  className,
}: SourceBadgeProps) {
  const config = SOURCE_CONFIG[source];

  return (
    <Badge
      variant="secondary"
      className={cn(
        "text-xs font-medium gap-1.5 bg-muted/30",
        config.color,
        className,
      )}
    >
      {showDot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full flex-shrink-0",
            config.dotColor,
          )}
        />
      )}
      {config.label}
    </Badge>
  );
}
