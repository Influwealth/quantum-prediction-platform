import AuditTable from "@/components/analytics/AuditTable";
import CalibrationChart from "@/components/analytics/CalibrationChart";
import CategoryAccuracyChart from "@/components/analytics/CategoryAccuracyChart";
import SourceHeatmap from "@/components/analytics/SourceHeatmap";
import SourceVolumePie from "@/components/analytics/SourceVolumePie";
import SummaryCards from "@/components/analytics/SummaryCards";
import TrendLineChart from "@/components/analytics/TrendLineChart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useGetAllAccuracy,
  useGetGlobalCalibration,
  useListSources,
  useQueryAuditTrail,
} from "@/hooks/useBackend";
import type { AccuracySummary } from "@/types";
import { Activity, AlertTriangle } from "lucide-react";
import { Component, type ReactNode, useState } from "react";

// ─── Error Boundary ──────────────────────────────────────────────────────────

interface EBState {
  hasError: boolean;
}
interface EBProps {
  children: ReactNode;
  label?: string;
}

class SectionErrorBoundary extends Component<EBProps, EBState> {
  constructor(props: EBProps) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-border/60 bg-card p-6 flex flex-col items-center justify-center gap-2 text-center min-h-[120px]">
          <AlertTriangle className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Unable to load {this.props.label ?? "this section"}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

const PERIOD_OPTIONS = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "all", label: "All time" },
] as const;

type Period = "7d" | "30d" | "90d" | "all";

// Mock summary for "prev period" to compute trend delta
const PREV_SUMMARY: AccuracySummary = {
  category: "all",
  totalPredictions: 698,
  wins: 454,
  losses: 212,
  pushes: 32,
  winRate: 63,
  avgConfidence: 69,
  profitLoss: 98.3,
  period: "30d",
};

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>("30d");

  const { data: allAccuracy, isLoading: accLoading } =
    useGetAllAccuracy(period);
  const { data: calibration, isLoading: calLoading } =
    useGetGlobalCalibration();
  const { data: sources, isLoading: sourcesLoading } = useListSources();
  const { data: audit, isLoading: auditLoading } = useQueryAuditTrail();

  const overallSummary = allAccuracy?.find((a) => a.category === "all");

  return (
    <div
      className="p-4 md:p-6 space-y-6 max-w-[1400px] mx-auto"
      data-ocid="analytics.page"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-5 h-5 text-primary" />
            <h1 className="text-xl md:text-2xl font-bold font-display text-glow">
              Accuracy & Insights
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            See how well our predictions are performing over time
          </p>
        </div>
        <div className="flex-shrink-0">
          <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <TabsList
              className="bg-muted/40 border border-border/50"
              data-ocid="analytics.period.tab"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <TabsTrigger
                  key={opt.value}
                  value={opt.value}
                  className="text-xs"
                  data-ocid={`analytics.period.${opt.value}`}
                >
                  {opt.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Summary cards */}
      <SectionErrorBoundary label="summary cards">
        <SummaryCards
          summary={overallSummary}
          prevSummary={PREV_SUMMARY}
          isLoading={accLoading}
        />
      </SectionErrorBoundary>

      {/* Charts row 1: category accuracy + calibration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionErrorBoundary label="category accuracy chart">
          <CategoryAccuracyChart
            data={allAccuracy ?? []}
            isLoading={accLoading}
          />
        </SectionErrorBoundary>
        <SectionErrorBoundary label="calibration chart">
          <CalibrationChart data={calibration ?? []} isLoading={calLoading} />
        </SectionErrorBoundary>
      </div>

      {/* 90-day trend (full width) */}
      <SectionErrorBoundary label="trend chart">
        <TrendLineChart />
      </SectionErrorBoundary>

      {/* Charts row 2: source heatmap + volume donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <SectionErrorBoundary label="source heatmap">
            <SourceHeatmap isLoading={sourcesLoading} />
          </SectionErrorBoundary>
        </div>
        <SectionErrorBoundary label="source volume chart">
          <SourceVolumePie sources={sources ?? []} isLoading={sourcesLoading} />
        </SectionErrorBoundary>
      </div>

      {/* Audit table */}
      <SectionErrorBoundary label="audit table">
        <AuditTable data={audit ?? []} isLoading={auditLoading} />
      </SectionErrorBoundary>
    </div>
  );
}
