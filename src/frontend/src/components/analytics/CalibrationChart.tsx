import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { CalibrationBin } from "@/types";
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import ChartHelp from "./ChartHelp";

interface CalibrationChartProps {
  data: CalibrationBin[] | undefined;
  isLoading: boolean;
}

const TOOLTIP_STYLE = {
  background: "oklch(0.14 0.018 255)",
  border: "1px solid oklch(0.2 0.02 255)",
  borderRadius: "8px",
  fontSize: 12,
  color: "oklch(0.92 0.01 255)",
};

type TooltipPayloadItem = {
  payload?: { predicted?: number; actual?: number; count?: number };
};

function CalibrationTooltip({
  active,
  payload,
}: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div style={TOOLTIP_STYLE} className="p-2.5 min-w-[180px]">
      <div
        className="font-semibold mb-1"
        style={{ color: "oklch(0.72 0.22 190)" }}
      >
        Calibration Point
      </div>
      <div
        className="space-y-0.5 text-xs"
        style={{ color: "oklch(0.85 0.01 255)" }}
      >
        <div>
          Predicted confidence:{" "}
          <span className="font-mono font-bold">{d.predicted}%</span>
        </div>
        <div>
          Actual win rate:{" "}
          <span className="font-mono font-bold">{d.actual}%</span>
        </div>
        <div className="text-[oklch(0.58_0.01_255)]">
          Based on {d.count} predictions
        </div>
      </div>
    </div>
  );
}

export default function CalibrationChart({
  data,
  isLoading,
}: CalibrationChartProps) {
  const scatterData = data?.map((b) => ({
    predicted: b.predicted,
    actual: b.actual,
    count: b.count,
  }));

  return (
    <Card
      className="surface-elevated border-border/60"
      data-ocid="analytics.calibration_chart.card"
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">
              Confidence Calibration
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Are our confidence scores trustworthy?
            </p>
          </div>
          <ChartHelp text="Each dot shows: when we predicted X% confidence, did we actually win X% of the time? The amber diagonal line is 'perfect calibration' — dots below it mean we were overconfident. Dots above mean we were underconfident." />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton
            className="h-64"
            data-ocid="analytics.calibration_chart.loading_state"
          />
        ) : !scatterData?.length ? (
          <div
            className="h-64 flex items-center justify-center text-muted-foreground text-sm"
            data-ocid="analytics.calibration_chart.empty_state"
          >
            No calibration data available
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[oklch(0.75_0.18_85)] inline-block" />
                Perfect calibration
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[oklch(0.72_0.22_190)] inline-block" />
                Our predictions
              </span>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <ScatterChart margin={{ top: 8, right: 16, bottom: 16, left: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.2 0.02 255 / 0.4)"
                />
                <XAxis
                  type="number"
                  dataKey="predicted"
                  domain={[45, 100]}
                  name="Predicted Confidence"
                  tick={{ fill: "oklch(0.58 0.01 255)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                  label={{
                    value: "Predicted confidence (%)",
                    position: "insideBottom",
                    offset: -8,
                    style: { fill: "oklch(0.58 0.01 255)", fontSize: 10 },
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="actual"
                  domain={[45, 100]}
                  name="Actual Win Rate"
                  tick={{ fill: "oklch(0.58 0.01 255)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                  label={{
                    value: "Actual win rate (%)",
                    angle: -90,
                    position: "insideLeft",
                    offset: 8,
                    style: { fill: "oklch(0.58 0.01 255)", fontSize: 10 },
                  }}
                />
                <ZAxis type="number" dataKey="count" range={[80, 300]} />
                <Tooltip
                  content={<CalibrationTooltip />}
                  cursor={{
                    strokeDasharray: "3 3",
                    stroke: "oklch(0.72 0.22 190 / 0.4)",
                  }}
                />
                {/* Perfect calibration reference line — diagonal from (45,45) to (100,100) */}
                <ReferenceLine
                  segment={[
                    { x: 45, y: 45 },
                    { x: 100, y: 100 },
                  ]}
                  stroke="oklch(0.75 0.18 85)"
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                  ifOverflow="extendDomain"
                />
                <Scatter
                  data={scatterData}
                  fill="oklch(0.72 0.22 190)"
                  fillOpacity={0.9}
                  stroke="oklch(0.72 0.22 190)"
                  strokeWidth={1}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </>
        )}
      </CardContent>
    </Card>
  );
}
