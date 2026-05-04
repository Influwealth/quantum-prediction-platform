import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { AccuracySummary, CategoryId } from "@/types";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartHelp from "./ChartHelp";

const CATEGORY_COLORS: Record<string, string> = {
  Sports: "oklch(0.72 0.22 190)",
  Crypto: "oklch(0.75 0.18 85)",
  Finance: "oklch(0.62 0.2 150)",
  Politics: "oklch(0.65 0.25 300)",
  Entertainment: "oklch(0.68 0.2 40)",
  Science: "oklch(0.72 0.22 190)",
  Global: "oklch(0.58 0.12 255)",
};

interface CategoryAccuracyChartProps {
  data: AccuracySummary[] | undefined;
  isLoading: boolean;
}

const TOOLTIP_STYLE = {
  background: "oklch(0.14 0.018 255)",
  border: "1px solid oklch(0.2 0.02 255)",
  borderRadius: "8px",
  fontSize: 12,
  color: "oklch(0.92 0.01 255)",
};

export default function CategoryAccuracyChart({
  data,
  isLoading,
}: CategoryAccuracyChartProps) {
  const chartData = data
    ?.filter((a) => a.category !== "all")
    .map((a) => ({
      name:
        (a.category as string).charAt(0).toUpperCase() +
        (a.category as string).slice(1),
      winRate: a.winRate,
      wins: a.wins,
      total: a.totalPredictions,
    }))
    .sort((a, b) => b.winRate - a.winRate);

  return (
    <Card
      className="surface-elevated border-border/60"
      data-ocid="analytics.category_chart.card"
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">
              Win Rate by Category
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              How accurate are we in each area?
            </p>
          </div>
          <ChartHelp text="Each bar shows the win rate (% of correct predictions) for that category. Higher is better. The number inside shows how many total predictions were made." />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton
            className="h-56"
            data-ocid="analytics.category_chart.loading_state"
          />
        ) : !chartData?.length ? (
          <div
            className="h-56 flex items-center justify-center text-muted-foreground text-sm"
            data-ocid="analytics.category_chart.empty_state"
          >
            No accuracy data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 64, bottom: 4, left: 8 }}
              barSize={20}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.2 0.02 255 / 0.4)"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={[0, 100]}
                tick={{ fill: "oklch(0.58 0.01 255)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: "oklch(0.85 0.01 255)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={90}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(
                  value: number,
                  _: string,
                  props: { payload?: { wins?: number; total?: number } },
                ) => [
                  `${value}% (${props.payload?.wins ?? 0} wins / ${props.payload?.total ?? 0} total)`,
                  "Accuracy",
                ]}
                cursor={{ fill: "oklch(0.72 0.22 190 / 0.05)" }}
              />
              <Bar dataKey="winRate" radius={[0, 4, 4, 0]}>
                <LabelList
                  dataKey="winRate"
                  position="right"
                  formatter={(v: number) => `${v}%`}
                  style={{
                    fill: "oklch(0.85 0.01 255)",
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                {chartData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={CATEGORY_COLORS[entry.name] ?? "oklch(0.72 0.22 190)"}
                    fillOpacity={0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
