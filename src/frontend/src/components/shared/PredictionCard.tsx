import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Prediction } from "@/types";
import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import CategoryBadge from "./CategoryBadge";
import ConfidenceBar from "./ConfidenceBar";
import SourceBadge from "./SourceBadge";
import TrendIndicator from "./TrendIndicator";

interface PredictionCardProps {
  prediction: Prediction;
  index?: number;
  className?: string;
}

function formatTimeLeft(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff < 0) return "Expired";
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d ${hours % 24}h`;
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export default function PredictionCard({
  prediction,
  index = 1,
  className,
}: PredictionCardProps) {
  return (
    <Link
      to="/prediction/$id"
      params={{ id: prediction.id }}
      data-ocid={`prediction.item.${index}`}
      className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
    >
      <Card
        className={cn(
          "surface-elevated border-border hover:border-primary/30 transition-all duration-200",
          "hover:shadow-[0_0_16px_oklch(var(--primary)/0.15)] cursor-pointer group",
          className,
        )}
      >
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                {prediction.title}
              </p>
            </div>
            <TrendIndicator direction={prediction.trend} size="sm" />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <CategoryBadge category={prediction.category} />
            <SourceBadge source={prediction.source} />
          </div>

          <ConfidenceBar score={prediction.confidence} size="sm" />

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Resolves in {formatTimeLeft(prediction.resolvesAt)}</span>
            </div>
            <span className="font-mono text-muted-foreground/60">
              {prediction.algorithmVersion}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
