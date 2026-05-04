import CategoryBadge from "@/components/shared/CategoryBadge";
import ConfidenceBar from "@/components/shared/ConfidenceBar";
import PredictionCard from "@/components/shared/PredictionCard";
import SourceBadge from "@/components/shared/SourceBadge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetCategoryAccuracy,
  useGetGlobalCalibration,
  useGetPrediction,
  useListPredictions,
  useQueryAuditTrail,
} from "@/hooks/useBackend";
import type { CategoryId, Prediction } from "@/types";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Clock, XCircle } from "lucide-react";
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ─── Demo fallback ───────────────────────────────────────────────────────────
const DEMO_PREDICTION: Prediction = {
  id: "demo",
  title: "Quantum Algorithm Accuracy Exceeds 80% on Multi-Category Predictions",
  description:
    "Internal benchmark testing shows the QPE-v2.4 engine achieving record accuracy across all active categories.",
  category: "science",
  source: "internal",
  confidence: 84,
  probability: 79,
  trend: "up",
  status: "active",
  outcome: null,
  resolvesAt: new Date(Date.now() + 14 * 86400000).toISOString(),
  createdAt: new Date(Date.now() - 86400000).toISOString(),
  tags: ["QPE", "Benchmark", "Internal"],
  algorithmVersion: "QPE-v2.4",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function truncate(str: string, len: number) {
  return str.length > len ? `${str.slice(0, len)}…` : str;
}

function toTitleCase(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const SOURCE_NAMES: Record<string, string> = {
  theoddsapi: "Odds API",
  alphavantage: "Alpha Vantage",
  newsapi: "NewsAPI",
  internal: "QPE Engine",
  polymarket: "Polymarket",
  apify: "Apify",
};

function statusLabel(status: Prediction["status"]) {
  const map: Record<string, string> = {
    active: "Active",
    resolved: "Resolved",
    pending: "Pending",
    cancelled: "Voided",
  };
  return map[status] ?? status;
}

function statusClass(status: Prediction["status"]) {
  if (status === "active")
    return "bg-[oklch(0.72_0.22_190/0.15)] text-[oklch(0.72_0.22_190)] border border-[oklch(0.72_0.22_190/0.35)]";
  if (status === "resolved")
    return "bg-[oklch(0.62_0.2_150/0.15)] text-[oklch(0.62_0.2_150)] border border-[oklch(0.62_0.2_150/0.35)]";
  if (status === "cancelled")
    return "bg-[oklch(0.55_0.22_25/0.15)] text-[oklch(0.55_0.22_25)] border border-[oklch(0.55_0.22_25/0.35)]";
  return "bg-muted/30 text-muted-foreground border border-border";
}

function getConfidenceTextClass(score: number) {
  if (score >= 75) return "confidence-high";
  if (score >= 55) return "confidence-medium";
  return "confidence-low";
}

function getConfidenceGlow(score: number) {
  if (score >= 75) return "0 0 14px oklch(0.62 0.2 150 / 0.6)";
  if (score >= 55) return "0 0 14px oklch(0.75 0.18 85 / 0.5)";
  return "0 0 14px oklch(0.55 0.22 25 / 0.5)";
}

// ─── Build binary outcomes from a prediction ─────────────────────────────────────
interface OutcomeOption {
  label: string;
  confidence: number;
  isWinner: boolean;
  isTop: boolean;
}

function buildOutcomes(p: Prediction): OutcomeOption[] {
  const yes = p.confidence;
  const no = Math.max(5, 100 - yes - 3);
  const options: OutcomeOption[] = [
    {
      label: "Yes — Happens",
      confidence: yes,
      isWinner: p.outcome === "win",
      isTop: yes >= no,
    },
    {
      label: "No — Doesn't happen",
      confidence: no,
      isWinner: p.outcome === "loss",
      isTop: no > yes,
    },
  ];
  return options.sort((a, b) => b.confidence - a.confidence);
}

// ─── Calibration tooltip ───────────────────────────────────────────────────────
type DotPayload = { predicted: number; actual: number; count: number };

const CalibrationTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: DotPayload }>;
}) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="surface-elevated border border-border rounded-lg px-3 py-2 text-xs">
      <p className="text-muted-foreground">
        Predicted:{" "}
        <span className="text-foreground font-bold">{d.predicted}%</span>
      </p>
      <p className="text-muted-foreground">
        Actually right:{" "}
        <span className="confidence-high font-bold">{d.actual}%</span>
      </p>
      <p className="text-muted-foreground/70">{d.count} predictions</p>
    </div>
  );
};

// ─── Loading skeleton ───────────────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <div
      className="space-y-6 p-4 md:p-6"
      data-ocid="prediction_detail.loading_state"
    >
      <Skeleton className="h-5 w-48" />
      <div className="space-y-3">
        <Skeleton className="h-10 w-4/5" />
        <Skeleton className="h-6 w-40" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
      </div>
      <Skeleton className="h-52" />
      <Skeleton className="h-64" />
    </div>
  );
}

// ─── Main page ──────────────────────────────────────────────────────────────────
export default function PredictionDetailPage() {
  const { id } = useParams({ from: "/prediction/$id" });

  const {
    data: prediction,
    isLoading: predLoading,
    isError,
  } = useGetPrediction(id);
  const useDemo = isError || !prediction;
  const resolved: Prediction = useDemo ? DEMO_PREDICTION : prediction;

  const { data: accuracy } = useGetCategoryAccuracy(
    resolved.category as CategoryId,
    "30d",
  );
  const { data: calibration } = useGetGlobalCalibration();
  const { data: auditRecords } = useQueryAuditTrail({
    category: resolved.category as CategoryId,
    limit: 30,
  });
  const { data: allPredictions } = useListPredictions({
    category: resolved.category as CategoryId,
  });

  if (predLoading) return <DetailSkeleton />;

  const outcomes = buildOutcomes(resolved);
  const relatedPredictions = (allPredictions ?? [])
    .filter((p) => p.id !== resolved.id)
    .slice(0, 3);
  const categoryName = toTitleCase(resolved.category);
  const sourceName =
    SOURCE_NAMES[resolved.source] ?? toTitleCase(resolved.source);

  const calibrationDots = (calibration ?? []).map((b) => ({
    predicted: b.predicted,
    actual: b.actual,
    count: b.count,
  }));

  const winRate = accuracy?.winRate ?? 0;
  const wins = accuracy?.wins ?? 0;
  const losses = accuracy?.losses ?? 0;
  const total = accuracy?.totalPredictions ?? 0;
  const winsPercent = total > 0 ? Math.round((wins / total) * 100) : 0;

  const sortedAudit = [...(auditRecords ?? [])].sort(
    (a, b) =>
      new Date(b.resolvedAt).getTime() - new Date(a.resolvedAt).getTime(),
  );

  const actual80 = calibration?.[3]?.actual ?? 81;

  return (
    <div
      className="max-w-4xl mx-auto px-4 md:px-6 py-6 space-y-8"
      data-ocid="prediction_detail.page"
    >
      {/* Breadcrumb */}
      <nav
        className="flex items-center gap-2 text-sm text-muted-foreground"
        aria-label="Breadcrumb"
      >
        <Link
          to="/dashboard"
          className="flex items-center gap-1.5 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          data-ocid="prediction_detail.back_button"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Dashboard
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-foreground/70 truncate max-w-[220px] md:max-w-sm">
          {truncate(resolved.title, 40)}
        </span>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────── */}
      <section
        data-ocid="prediction_detail.hero_section"
        className="surface-elevated rounded-2xl border border-border p-5 md:p-7 space-y-4"
      >
        {useDemo && (
          <div className="text-xs px-3 py-1.5 rounded-full bg-[oklch(0.75_0.18_85/0.15)] text-[oklch(0.75_0.18_85)] border border-[oklch(0.75_0.18_85/0.3)] w-fit">
            📋 Demo — prediction not found, showing sample data
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusClass(resolved.status)}`}
            data-ocid="prediction_detail.status_badge"
          >
            {statusLabel(resolved.status)}
          </span>
          <CategoryBadge category={resolved.category as CategoryId} size="md" />
          <SourceBadge source={resolved.source} />
        </div>

        <h1 className="text-xl md:text-2xl font-display font-bold text-foreground leading-tight">
          {resolved.title}
        </h1>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {resolved.description}
        </p>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground border-t border-border pt-3">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            Resolves {formatDate(resolved.resolvesAt)}
          </span>
          <span>
            Last updated {formatDate(resolved.createdAt)} at{" "}
            {formatTime(resolved.createdAt)}
          </span>
          <span className="font-mono opacity-60">
            {resolved.algorithmVersion}
          </span>
        </div>
      </section>

      {/* ── Outcomes ───────────────────────────────────────────────── */}
      <section data-ocid="prediction_detail.outcomes_section">
        <h2 className="text-base font-display font-semibold text-foreground mb-3">
          Predicted Outcomes
        </h2>
        <div className="space-y-3">
          {outcomes.map((outcome) => (
            <div
              key={outcome.label}
              className={`surface-elevated rounded-xl border p-4 md:p-5 space-y-3 transition-all ${
                outcome.isWinner
                  ? "border-[oklch(0.62_0.2_150/0.5)] shadow-[0_0_16px_oklch(0.62_0.2_150/0.2)]"
                  : "border-border"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  {outcome.isTop && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 flex-shrink-0">
                      Most Likely
                    </span>
                  )}
                  {outcome.isWinner && (
                    <CheckCircle2 className="h-4 w-4 text-[oklch(0.62_0.2_150)] flex-shrink-0" />
                  )}
                  <span className="text-sm font-medium text-foreground truncate">
                    {outcome.label}
                  </span>
                </div>
                <span
                  className={`text-2xl font-display font-bold tabular-nums flex-shrink-0 ${getConfidenceTextClass(outcome.confidence)}`}
                >
                  {outcome.confidence}%
                </span>
              </div>
              <ConfidenceBar
                score={outcome.confidence}
                showLabel={false}
                size="lg"
              />
            </div>
          ))}
        </div>
      </section>

      {/* ── Win/Loss Card + Calibration Chart ───────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Win/Loss Summary */}
        <section
          data-ocid="prediction_detail.accuracy_card"
          className="surface-elevated rounded-2xl border border-border p-5 space-y-4"
        >
          <h2 className="text-sm font-display font-semibold text-foreground">
            {categoryName} Accuracy — Last 30 Days
          </h2>

          <div className="flex items-end gap-3">
            <span
              className={`text-4xl font-display font-bold tabular-nums ${getConfidenceTextClass(winRate)}`}
              style={{ textShadow: getConfidenceGlow(winRate) }}
            >
              {winRate}%
            </span>
            <span className="text-sm text-muted-foreground pb-1">accuracy</span>
          </div>

          <p className="text-xs text-muted-foreground">
            {wins} wins, {losses} losses from {total} resolved predictions
          </p>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className="confidence-high font-medium">Wins {wins}</span>
              <span className="confidence-low font-medium">
                Losses {losses}
              </span>
            </div>
            <div
              className="h-2 rounded-full bg-muted/40 overflow-hidden flex"
              role="meter"
              aria-label={`Win rate: ${winsPercent}%`}
            >
              <div
                className="h-full bg-[oklch(0.62_0.2_150)] transition-all duration-700"
                style={{ width: `${winsPercent}%` }}
              />
              <div
                className="h-full bg-[oklch(0.55_0.22_25)] transition-all duration-700"
                style={{ width: `${Math.max(0, 100 - winsPercent)}%` }}
              />
            </div>
          </div>

          <div className="text-xs text-muted-foreground/70 border-t border-border pt-3">
            Avg confidence used:{" "}
            <span className="text-foreground font-medium">
              {accuracy?.avgConfidence ?? "—"}%
            </span>
          </div>
        </section>

        {/* Calibration Chart */}
        <section
          data-ocid="prediction_detail.calibration_card"
          className="surface-elevated rounded-2xl border border-border p-5 space-y-3"
        >
          <div>
            <h2 className="text-sm font-display font-semibold text-foreground">
              How reliable is this prediction source?
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Dots above the amber line = overconfident. Below = underconfident.
            </p>
          </div>

          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 8, right: 8, bottom: 16, left: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.2 0.02 255 / 0.4)"
                />
                <XAxis
                  type="number"
                  dataKey="predicted"
                  domain={[45, 100]}
                  tick={{ fontSize: 10, fill: "oklch(0.58 0.01 255)" }}
                  tickLine={false}
                  axisLine={false}
                  label={{
                    value: "Predicted %",
                    position: "insideBottom",
                    offset: -4,
                    style: { fontSize: 9, fill: "oklch(0.45 0.01 255)" },
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="actual"
                  domain={[45, 100]}
                  tick={{ fontSize: 10, fill: "oklch(0.58 0.01 255)" }}
                  tickLine={false}
                  axisLine={false}
                  width={30}
                  label={{
                    value: "Actual %",
                    angle: -90,
                    position: "insideLeft",
                    style: { fontSize: 9, fill: "oklch(0.45 0.01 255)" },
                  }}
                />
                <ReferenceLine
                  segment={[
                    { x: 45, y: 45 },
                    { x: 100, y: 100 },
                  ]}
                  stroke="oklch(0.75 0.18 85)"
                  strokeDasharray="4 3"
                  strokeWidth={1.5}
                  label={{
                    value: "Perfect",
                    fontSize: 8,
                    fill: "oklch(0.75 0.18 85)",
                  }}
                />
                <Tooltip content={<CalibrationTooltip />} />
                <Scatter
                  data={calibrationDots}
                  fill="oklch(0.72 0.22 190)"
                  opacity={0.85}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            When{" "}
            <span className="text-foreground font-medium">{sourceName}</span>{" "}
            predicts{" "}
            <span className="text-foreground font-medium">80% confidence</span>{" "}
            in{" "}
            <span className="text-foreground font-medium">{categoryName}</span>,
            it’s actually right about{" "}
            <span className="confidence-high font-semibold">{actual80}%</span>{" "}
            of the time.
          </p>
        </section>
      </div>

      {/* ── 30-Day History Table ────────────────────────────────────────── */}
      <section data-ocid="prediction_detail.history_section">
        <h2 className="text-base font-display font-semibold text-foreground mb-3">
          30-Day Prediction History
        </h2>

        {sortedAudit.length === 0 ? (
          <div
            data-ocid="prediction_detail.history.empty_state"
            className="surface-elevated rounded-2xl border border-border p-10 flex flex-col items-center justify-center text-center gap-3"
          >
            <span className="text-3xl">📋</span>
            <p className="text-sm font-medium text-foreground">
              No history yet
            </p>
            <p className="text-xs text-muted-foreground max-w-xs">
              Once predictions in this category resolve, they’ll appear here so
              you can track accuracy over time.
            </p>
          </div>
        ) : (
          <div className="surface-elevated rounded-2xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/20">
                    {[
                      "Date",
                      "Prediction",
                      "Confidence",
                      "Actual %",
                      "Result",
                    ].map((col) => (
                      <th
                        key={col}
                        className={`text-xs font-semibold text-muted-foreground px-4 py-2.5 ${
                          col === "Confidence" || col === "Actual %"
                            ? "text-right"
                            : col === "Result"
                              ? "text-center"
                              : "text-left"
                        } ${col === "Prediction" ? "min-w-[160px]" : ""}`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedAudit.map((record, idx) => (
                    <tr
                      key={record.id}
                      data-ocid={`prediction_detail.history.item.${idx + 1}`}
                      className="border-b border-border/50 hover:bg-muted/10 transition-colors"
                    >
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(record.resolvedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-foreground font-medium line-clamp-1">
                          {record.predictionTitle}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`text-xs font-bold font-mono tabular-nums ${getConfidenceTextClass(record.confidence)}`}
                        >
                          {record.confidence}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-xs text-muted-foreground font-mono tabular-nums">
                          {record.predictedProbability}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-center">
                          {record.actualOutcome === "win" ? (
                            <span className="flex items-center gap-1 text-xs confidence-high font-semibold">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                            </span>
                          ) : record.actualOutcome === "loss" ? (
                            <span className="flex items-center gap-1 text-xs confidence-low font-semibold">
                              <XCircle className="h-3.5 w-3.5" /> Wrong
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground/60">
                              Pending
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ── Related Predictions ────────────────────────────────────────── */}
      {relatedPredictions.length > 0 && (
        <section data-ocid="prediction_detail.related_section">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-display font-semibold text-foreground">
              More in {categoryName}
            </h2>
            <Link
              to="/dashboard"
              className="text-xs text-primary hover:text-primary/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              data-ocid="prediction_detail.view_all_link"
            >
              View all {categoryName} predictions →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {relatedPredictions.map((p, idx) => (
              <PredictionCard key={p.id} prediction={p} index={idx + 1} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
