import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DataSource } from "@/types";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import ChartHelp from "./ChartHelp";

const SOURCE_COLORS: Record<string, string> = {
  polymarket: "oklch(0.65 0.25 300)",
  theoddsapi: "oklch(0.72 0.22 190)",
  alphavantage: "oklch(0.62 0.2 150)",
  newsapi: "oklch(0.75 0.18 85)",
  apify: "oklch(0.68 0.2 40)",
  internal: "oklch(0.55 0.12 255)",
};

// Mock volume data (predictions per source)
const MOCK_VOLUME: Record<string, number> = {
  polymarket: 218,
  theoddsapi: 243,
  alphavantage: 156,
  newsapi: 89,
  apify: 67,
  internal: 47,
};

interface SourceVolumePieProps {
  sources: DataSource[] | undefined;
  isLoading: boolean;
}

const TOOLTIP_STYLE = {
  background: "oklch(0.14 0.018 255)",
  border: "1px solid oklch(0.2 0.02 255)",
  borderRadius: "8px",
  fontSize: 12,
  color: "oklch(0.92 0.01 255)",
};

export default function SourceVolumePie({
  sources,
  isLoading,
}: SourceVolumePieProps) {
  const chartData = sources
    ?.map((s) => ({
      name: s.name,
      id: s.id,
      value: MOCK_VOLUME[s.id] ?? 0,
    }))
    .filter((d) => d.value > 0);

  const total = chartData?.reduce((sum, d) => sum + d.value, 0) ?? 0;

  return (
    <Card
      className="surface-elevated border-border/60"
      data-ocid="analytics.volume_pie.card"
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">
              Prediction Volume by Source
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Where are our predictions coming from?
            </p>
          </div>
          <ChartHelp text="This donut chart shows how many predictions came from each data source. Larger slices mean that source contributes more predictions to our platform." />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton
            className="h-64"
            data-ocid="analytics.volume_pie.loading_state"
          />
        ) : !chartData?.length ? (
          <div
            className="h-64 flex items-center justify-center text-muted-foreground text-sm"
            data-ocid="analytics.volume_pie.empty_state"
          >
            No source data available
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <ResponsiveContainer width={200} height={200}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={SOURCE_COLORS[entry.id] ?? "oklch(0.58 0.12 255)"}
                      fillOpacity={0.9}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(value: number, name: string) => [
                    `${value} predictions (${Math.round((value / total) * 100)}%)`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2 flex-1 w-full">
              {chartData.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{
                        background:
                          SOURCE_COLORS[entry.id] ?? "oklch(0.58 0.12 255)",
                      }}
                    />
                    <span className="text-muted-foreground truncate">
                      {entry.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-mono font-semibold text-foreground">
                      {entry.value}
                    </span>
                    <span className="text-muted-foreground w-8 text-right">
                      {Math.round((entry.value / total) * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
