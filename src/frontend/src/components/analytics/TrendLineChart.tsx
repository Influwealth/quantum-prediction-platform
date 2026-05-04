import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartHelp from "./ChartHelp";

interface TrendPoint {
  date: string;
  accuracy: number;
  volume: number;
}

// 90 days of mock data with realistic variance 55–75%
function generateTrendData(): TrendPoint[] {
  const now = Date.now();
  const seed = [63, 67, 65, 70, 68, 72, 69, 74, 71, 66];
  return Array.from({ length: 90 }, (_, i) => {
    const base = seed[i % seed.length];
    const noise = Math.sin(i * 0.4) * 4 + Math.cos(i * 0.7) * 3;
    const accuracy = Math.max(52, Math.min(78, Math.round(base + noise)));
    const d = new Date(now - (89 - i) * 86400000);
    return {
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      accuracy,
      volume: 4 + Math.floor(Math.abs(Math.sin(i * 0.5)) * 12),
    };
  });
}

const TREND_DATA = generateTrendData();

const TOOLTIP_STYLE = {
  background: "oklch(0.14 0.018 255)",
  border: "1px solid oklch(0.2 0.02 255)",
  borderRadius: "8px",
  fontSize: 12,
  color: "oklch(0.92 0.01 255)",
};

export default function TrendLineChart() {
  // Show every 10th label to avoid crowding
  const visibleData = TREND_DATA.filter(
    (_, i) => i % 10 === 0 || i === TREND_DATA.length - 1,
  );
  const labelSet = new Set(visibleData.map((d) => d.date));

  return (
    <Card
      className="surface-elevated border-border/60"
      data-ocid="analytics.trend_chart.card"
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">
              90-Day Accuracy Trend
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Daily win rate over the past 90 days
            </p>
          </div>
          <ChartHelp text="This chart shows how our daily accuracy has moved over the past 90 days. The dotted line marks 67% — our current average benchmark. Peaks and dips reflect day-to-day variation in prediction difficulty." />
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart
            data={TREND_DATA}
            margin={{ top: 8, right: 12, bottom: 4, left: 0 }}
          >
            <defs>
              <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="oklch(0.72 0.22 190)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="oklch(0.72 0.22 190)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.2 0.02 255 / 0.4)"
            />
            <XAxis
              dataKey="date"
              tick={{ fill: "oklch(0.58 0.01 255)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: string) => (labelSet.has(v) ? v : "")}
              interval={0}
            />
            <YAxis
              tick={{ fill: "oklch(0.58 0.01 255)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              domain={[45, 85]}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value: number, name: string) => [
                name === "accuracy" ? `${value}%` : `${value} predictions`,
                name === "accuracy" ? "Daily Accuracy" : "Volume",
              ]}
            />
            <ReferenceLine
              y={67}
              stroke="oklch(0.75 0.18 85)"
              strokeDasharray="4 3"
              strokeWidth={1.5}
              label={{
                value: "67% avg",
                position: "right",
                style: { fill: "oklch(0.75 0.18 85)", fontSize: 10 },
              }}
            />
            <Area
              type="monotone"
              dataKey="accuracy"
              stroke="oklch(0.72 0.22 190)"
              strokeWidth={2}
              fill="url(#trendGradient)"
              dot={false}
              activeDot={{ r: 4, fill: "oklch(0.72 0.22 190)" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
