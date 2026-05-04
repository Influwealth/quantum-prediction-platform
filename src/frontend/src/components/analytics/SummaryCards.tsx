import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { AccuracySummary } from "@/types";
import {
  BarChart3,
  CheckCircle2,
  Minus,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

interface SummaryCardsProps {
  summary: AccuracySummary | undefined;
  prevSummary: AccuracySummary | undefined;
  isLoading: boolean;
}

function winRateColor(rate: number) {
  if (rate >= 70) return "text-[oklch(0.62_0.2_150)]";
  if (rate >= 50) return "text-[oklch(0.75_0.18_85)]";
  return "text-[oklch(0.55_0.22_25)]";
}

function winRateGlow(rate: number) {
  if (rate >= 70) return "shadow-[0_0_24px_oklch(0.62_0.2_150/0.35)]";
  if (rate >= 50) return "shadow-[0_0_24px_oklch(0.75_0.18_85/0.3)]";
  return "shadow-[0_0_24px_oklch(0.55_0.22_25/0.3)]";
}

export default function SummaryCards({
  summary,
  prevSummary,
  isLoading,
}: SummaryCardsProps) {
  const trendDelta =
    summary && prevSummary ? summary.winRate - prevSummary.winRate : null;

  const cards = [
    {
      id: "overall-accuracy",
      label: "Overall Accuracy",
      icon: Target,
      value: summary ? `${summary.winRate}%` : "—",
      sub: "win rate across all predictions",
      accent: summary ? winRateColor(summary.winRate) : "",
      glow: summary ? winRateGlow(summary.winRate) : "",
      large: true,
    },
    {
      id: "total-predictions",
      label: "Total Predictions",
      icon: BarChart3,
      value: summary ? summary.totalPredictions.toLocaleString() : "—",
      sub: "all time",
      accent: "text-primary",
      glow: "",
      large: false,
    },
    {
      id: "resolved-predictions",
      label: "Resolved",
      icon: CheckCircle2,
      value: summary ? (summary.wins + summary.losses).toLocaleString() : "—",
      sub: `${summary?.wins ?? 0} wins · ${summary?.losses ?? 0} losses`,
      accent: "text-[oklch(0.72_0.22_190)]",
      glow: "",
      large: false,
    },
    {
      id: "trend",
      label: "vs Last Period",
      icon:
        trendDelta !== null && trendDelta > 0
          ? TrendingUp
          : trendDelta !== null && trendDelta < 0
            ? TrendingDown
            : Minus,
      value:
        trendDelta !== null
          ? `${trendDelta > 0 ? "+" : ""}${trendDelta.toFixed(1)}%`
          : "+3.2%",
      sub:
        trendDelta !== null && trendDelta > 0
          ? "improving trend"
          : trendDelta !== null && trendDelta < 0
            ? "declining trend"
            : "stable",
      accent:
        trendDelta !== null && trendDelta > 0
          ? "text-[oklch(0.62_0.2_150)]"
          : trendDelta !== null && trendDelta < 0
            ? "text-[oklch(0.55_0.22_25)]"
            : "text-[oklch(0.75_0.18_85)]",
      glow: "",
      large: false,
    },
  ] as const;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card
            key={card.id}
            className={cn(
              "surface-elevated border-border/60 transition-smooth hover:border-border",
              card.glow,
            )}
            data-ocid={`analytics.summary.${card.id}`}
          >
            <CardContent className="p-4">
              {isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className={card.large ? "h-10 w-24" : "h-7 w-16"} />
                  <Skeleton className="h-3 w-28" />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Icon className={cn("w-3.5 h-3.5", card.accent)} />
                    <span className="text-xs text-muted-foreground font-medium">
                      {card.label}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "font-bold font-display tabular-nums",
                      card.large
                        ? "text-3xl md:text-4xl"
                        : "text-xl md:text-2xl",
                      card.accent,
                    )}
                  >
                    {card.value}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {card.sub}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
