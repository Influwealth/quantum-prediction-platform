import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { CategoryId, SourceId } from "@/types";
import ChartHelp from "./ChartHelp";

interface HeatmapData {
  source: SourceId;
  sourceName: string;
  categories: Partial<Record<CategoryId, number | null>>;
}

interface SourceHeatmapProps {
  isLoading: boolean;
}

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "sports", label: "Sports" },
  { id: "politics", label: "Politics" },
  { id: "finance", label: "Finance" },
  { id: "crypto", label: "Crypto" },
  { id: "entertainment", label: "Entertain." },
  { id: "science", label: "Science" },
];

// Mock heatmap data: realistic per-source per-category accuracy
const HEATMAP_DATA: HeatmapData[] = [
  {
    source: "theoddsapi",
    sourceName: "The Odds API",
    categories: {
      sports: 74,
      politics: null,
      finance: 58,
      crypto: 61,
      entertainment: null,
      science: null,
    },
  },
  {
    source: "polymarket",
    sourceName: "Polymarket",
    categories: {
      sports: 68,
      politics: 66,
      finance: 63,
      crypto: 72,
      entertainment: 59,
      science: null,
    },
  },
  {
    source: "alphavantage",
    sourceName: "Alpha Vantage",
    categories: {
      sports: null,
      politics: null,
      finance: 62,
      crypto: 67,
      entertainment: null,
      science: null,
    },
  },
  {
    source: "newsapi",
    sourceName: "NewsAPI",
    categories: {
      sports: 55,
      politics: 61,
      finance: 57,
      crypto: 53,
      entertainment: 63,
      science: 58,
    },
  },
  {
    source: "apify",
    sourceName: "Apify",
    categories: {
      sports: 62,
      politics: 59,
      finance: 54,
      crypto: 58,
      entertainment: 66,
      science: 64,
    },
  },
  {
    source: "internal",
    sourceName: "QPE Engine",
    categories: {
      sports: 76,
      politics: 69,
      finance: 65,
      crypto: 73,
      entertainment: 61,
      science: 78,
    },
  },
];

function cellColor(value: number | null | undefined): string {
  if (value === null || value === undefined) return "";
  if (value >= 72)
    return "bg-[oklch(0.62_0.2_150/0.35)] text-[oklch(0.62_0.2_150)]";
  if (value >= 65)
    return "bg-[oklch(0.62_0.2_150/0.2)] text-[oklch(0.72_0.22_190)]";
  if (value >= 58)
    return "bg-[oklch(0.75_0.18_85/0.2)] text-[oklch(0.75_0.18_85)]";
  return "bg-[oklch(0.55_0.22_25/0.2)] text-[oklch(0.55_0.22_25)]";
}

export default function SourceHeatmap({ isLoading }: SourceHeatmapProps) {
  return (
    <Card
      className="surface-elevated border-border/60"
      data-ocid="analytics.source_heatmap.card"
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">
              Source Reliability Heatmap
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Which data sources perform best in each category?
            </p>
          </div>
          <ChartHelp text="Each cell shows the accuracy % for a source in a given category. Green = strong performance (70%+), yellow = moderate (58–70%), red = below average (<58%). Dash means that source doesn't cover that category." />
        </div>
      </CardHeader>
      <CardContent className="p-0 pb-4">
        {isLoading ? (
          <div
            className="p-4 space-y-2"
            data-ocid="analytics.source_heatmap.loading_state"
          >
            {["s1", "s2", "s3", "s4"].map((k) => (
              <Skeleton key={k} className="h-10" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[520px]">
              <thead>
                <tr className="border-b border-border/60">
                  <th className="text-left px-4 py-2.5 text-muted-foreground font-medium w-32">
                    Source
                  </th>
                  {CATEGORIES.map((cat) => (
                    <th
                      key={cat.id}
                      className="text-center px-2 py-2.5 text-muted-foreground font-medium"
                    >
                      {cat.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HEATMAP_DATA.map((row, ri) => (
                  <tr
                    key={row.source}
                    className={cn(
                      "border-b border-border/40 hover:bg-muted/20 transition-smooth",
                      ri % 2 === 1 && "bg-muted/5",
                    )}
                    data-ocid={`analytics.source_heatmap.row.${ri + 1}`}
                  >
                    <td className="px-4 py-2.5 font-medium text-foreground">
                      {row.sourceName}
                    </td>
                    {CATEGORIES.map((cat) => {
                      const val = row.categories[cat.id];
                      const isEmpty = val === null || val === undefined;
                      return (
                        <td key={cat.id} className="px-2 py-2.5 text-center">
                          {isEmpty ? (
                            <span className="text-muted-foreground/40">—</span>
                          ) : (
                            <span
                              className={cn(
                                "inline-block min-w-[44px] rounded-md px-2 py-0.5 font-mono font-semibold tabular-nums",
                                cellColor(val),
                              )}
                            >
                              {val}%
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center gap-4 px-4 pt-3 text-xs text-muted-foreground">
              <span>Legend:</span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-[oklch(0.62_0.2_150/0.35)] inline-block" />
                Great (72%+)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-[oklch(0.62_0.2_150/0.2)] inline-block" />
                Good (65–72%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-[oklch(0.75_0.18_85/0.2)] inline-block" />
                OK (58–65%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-[oklch(0.55_0.22_25/0.2)] inline-block" />
                Weak (&lt;58%)
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
