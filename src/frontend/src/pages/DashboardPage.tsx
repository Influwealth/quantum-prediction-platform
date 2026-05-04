import PredictionCard from "@/components/shared/PredictionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetDashboardStats, useListPredictions } from "@/hooks/useBackend";
import { cn } from "@/lib/utils";
import type { CategoryId, PredictionFilters, TrendDirection } from "@/types";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  Activity,
  AlertCircle,
  BarChart3,
  Layers,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────────

type ConfidenceFilter = "all" | "high" | "medium" | "low";
type SortOption = "confidence" | "recency" | "trend";

const CATEGORY_OPTIONS: {
  value: CategoryId | "all";
  label: string;
  icon: string;
}[] = [
  { value: "all", label: "All", icon: "🌐" },
  { value: "sports", label: "Sports", icon: "🏆" },
  { value: "politics", label: "Politics", icon: "🗳️" },
  { value: "finance", label: "Finance", icon: "📈" },
  { value: "crypto", label: "Crypto", icon: "₿" },
  { value: "entertainment", label: "Entertainment", icon: "🎬" },
  { value: "science", label: "Science", icon: "🔬" },
];

const CONFIDENCE_OPTS: {
  value: ConfidenceFilter;
  label: string;
  note?: string;
}[] = [
  { value: "all", label: "All" },
  { value: "high", label: "High", note: "≥75%" },
  { value: "medium", label: "Medium", note: "55–74%" },
  { value: "low", label: "Low", note: "<55%" },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "confidence", label: "Confidence" },
  { value: "recency", label: "Most Recent" },
  { value: "trend", label: "Trending Up" },
];

const TREND_SCORE: Record<TrendDirection, number> = {
  up: 2,
  neutral: 1,
  down: 0,
};
const SKELETON_KEYS = ["sk-a", "sk-b", "sk-c", "sk-d"] as const;

// ─── Helpers ────────────────────────────────────────────────────────────────────

function formatRefreshAge(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 60000);
  if (diff === 0) return "Just now";
  if (diff === 1) return "1 min ago";
  if (diff < 60) return `${diff} min ago`;
  return `${Math.floor(diff / 60)}h ago`;
}

// ─── Stat Card ───────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  glow?: boolean;
  ocid: string;
}

function StatCard({ label, value, sub, icon, glow, ocid }: StatCardProps) {
  return (
    <div
      data-ocid={ocid}
      className={cn(
        "surface-elevated border border-border rounded-xl p-4 flex items-center gap-3",
        glow && "glow-primary border-primary/25",
      )}
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground truncate">{label}</p>
        <p
          className={cn(
            "text-xl font-bold font-display tabular-nums leading-tight",
            glow ? "text-glow text-primary" : "text-foreground",
          )}
        >
          {value}
        </p>
        {sub && (
          <p className="text-xs text-muted-foreground/70 truncate">{sub}</p>
        )}
      </div>
    </div>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as Record<string, string>;

  // ─ URL-synced filters
  const categoryParam = (search.category as CategoryId | "all") ?? "all";
  const confidenceParam = (search.confidence as ConfidenceFilter) ?? "all";
  const sortParam = (search.sort as SortOption) ?? "confidence";
  const qParam = search.q ?? "";

  const [localQ, setLocalQ] = useState(qParam);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalQ(qParam);
  }, [qParam]);

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const base: Record<string, string | undefined> = {};
      const current: Record<string, string | undefined> = {
        category: categoryParam !== "all" ? categoryParam : undefined,
        confidence: confidenceParam !== "all" ? confidenceParam : undefined,
        sort: sortParam !== "confidence" ? sortParam : undefined,
        q: qParam || undefined,
      };
      for (const [k, v] of Object.entries({ ...current, ...updates })) {
        if (v) base[k] = v;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      navigate({ search: base as any, replace: true });
    },
    [navigate, categoryParam, confidenceParam, sortParam, qParam],
  );

  const handleSearchChange = (val: string) => {
    setLocalQ(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => updateParams({ q: val || undefined }),
      350,
    );
  };

  const clearAll = () => {
    setLocalQ("");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    navigate({ search: {} as any, replace: true });
  };

  // ─ Build backend filters
  const filters: PredictionFilters = useMemo(() => {
    const f: PredictionFilters = { status: "active" };
    if (categoryParam !== "all") f.category = categoryParam;
    if (confidenceParam === "high") f.minConfidence = 75;
    if (confidenceParam === "medium") {
      f.minConfidence = 55;
      f.maxConfidence = 74;
    }
    if (confidenceParam === "low") f.maxConfidence = 54;
    if (qParam) f.search = qParam;
    return f;
  }, [categoryParam, confidenceParam, qParam]);

  // ─ Data
  const {
    data: rawPreds,
    isLoading: predsLoading,
    refetch,
    dataUpdatedAt,
  } = useListPredictions(filters);
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();

  // ─ Client-side sort
  const predictions = useMemo(() => {
    const list = rawPreds ?? [];
    if (sortParam === "recency")
      return [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    if (sortParam === "trend")
      return [...list].sort(
        (a, b) => TREND_SCORE[b.trend] - TREND_SCORE[a.trend],
      );
    return [...list].sort((a, b) => b.confidence - a.confidence);
  }, [rawPreds, sortParam]);

  const highConfCount = useMemo(
    () => (rawPreds ?? []).filter((p) => p.confidence >= 75).length,
    [rawPreds],
  );
  const lastRefreshed = dataUpdatedAt ? formatRefreshAge(dataUpdatedAt) : "—";

  const [isRefreshing, setIsRefreshing] = useState(false);
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const hasActiveFilters =
    categoryParam !== "all" || confidenceParam !== "all" || !!qParam;

  return (
    <div
      className="min-h-screen bg-background bg-grid"
      data-ocid="dashboard.page"
    >
      {/* Page sub-header */}
      <div className="bg-card/90 border-b border-border backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-bold font-display text-foreground leading-tight">
                Live Predictions
              </h1>
              <p className="text-xs text-muted-foreground">
                Refreshed: {lastRefreshed}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            data-ocid="dashboard.refresh_button"
            className="gap-2 border-primary/30 hover:border-primary/60 hover:bg-primary/10 transition-smooth"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
            />
            <span className="hidden sm:inline">
              {isRefreshing ? "Refreshing…" : "Refresh"}
            </span>
          </Button>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* ─ Stats row */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
          data-ocid="dashboard.stats.section"
        >
          {statsLoading ? (
            SKELETON_KEYS.map((k) => (
              <Skeleton key={k} className="h-[76px] rounded-xl" />
            ))
          ) : (
            <>
              <StatCard
                label="Active Predictions"
                value={String(stats?.totalActive ?? "—")}
                sub="Right now"
                icon={<Activity className="h-5 w-5" />}
                glow
                ocid="dashboard.stat.active"
              />
              <StatCard
                label="Overall Accuracy"
                value={stats ? `${stats.globalWinRate}%` : "—"}
                sub="30-day win rate"
                icon={<Trophy className="h-5 w-5" />}
                ocid="dashboard.stat.accuracy"
              />
              <StatCard
                label="High Confidence"
                value={String(highConfCount)}
                sub="Score ≥ 75%"
                icon={<Target className="h-5 w-5" />}
                ocid="dashboard.stat.high_confidence"
              />
              <StatCard
                label="Avg Confidence"
                value={stats ? `${stats.avgConfidence}%` : "—"}
                sub={stats ? `Top: ${stats.topCategory}` : undefined}
                icon={<BarChart3 className="h-5 w-5" />}
                ocid="dashboard.stat.avg_confidence"
              />
            </>
          )}
        </div>

        {/* ─ Filter bar */}
        <div
          className="surface-elevated border border-border rounded-xl p-4 space-y-3"
          data-ocid="dashboard.filters.section"
        >
          {/* Search + sort row */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search predictions…"
                value={localQ}
                onChange={(e) => handleSearchChange(e.target.value)}
                data-ocid="dashboard.search_input"
                className="pl-9 bg-background/60 border-border focus:border-primary/50"
              />
            </div>
            <select
              value={sortParam}
              onChange={(e) => updateParams({ sort: e.target.value })}
              data-ocid="dashboard.sort.select"
              aria-label="Sort predictions"
              className="h-9 rounded-md border border-border bg-background/60 text-sm text-foreground px-3 focus:border-primary/50 focus:outline-none transition-colors cursor-pointer"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  Sort: {o.label}
                </option>
              ))}
            </select>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider w-full sm:w-auto">
              Category
            </span>
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateParams({ category: opt.value })}
                data-ocid={`dashboard.category.${opt.value}`}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-smooth",
                  categoryParam === opt.value
                    ? "bg-primary/20 border-primary/50 text-primary"
                    : "bg-transparent border-border text-muted-foreground hover:border-primary/30 hover:text-foreground",
                )}
              >
                <span>{opt.icon}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          {/* Confidence pills */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider w-full sm:w-auto">
              Confidence
            </span>
            {CONFIDENCE_OPTS.map((btn) => (
              <button
                key={btn.value}
                type="button"
                onClick={() => updateParams({ confidence: btn.value })}
                data-ocid={`dashboard.confidence.${btn.value}`}
                className={cn(
                  "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border transition-smooth",
                  confidenceParam === btn.value
                    ? "bg-accent/20 border-accent/50 text-accent"
                    : "bg-transparent border-border text-muted-foreground hover:border-accent/30 hover:text-foreground",
                )}
              >
                {btn.label}
                {btn.note && (
                  <span className="opacity-50 text-[10px]">{btn.note}</span>
                )}
              </button>
            ))}
          </div>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2 items-center pt-2 border-t border-border/50">
              <span className="text-xs text-muted-foreground">Active:</span>
              {categoryParam !== "all" && (
                <Badge
                  variant="secondary"
                  className="text-xs gap-1 cursor-pointer hover:opacity-80"
                  onClick={() => updateParams({ category: "all" })}
                  data-ocid="dashboard.filter_chip.category"
                >
                  {
                    CATEGORY_OPTIONS.find((c) => c.value === categoryParam)
                      ?.icon
                  }{" "}
                  {
                    CATEGORY_OPTIONS.find((c) => c.value === categoryParam)
                      ?.label
                  }
                  <span className="opacity-50">×</span>
                </Badge>
              )}
              {confidenceParam !== "all" && (
                <Badge
                  variant="secondary"
                  className="text-xs gap-1 cursor-pointer hover:opacity-80"
                  onClick={() => updateParams({ confidence: "all" })}
                  data-ocid="dashboard.filter_chip.confidence"
                >
                  {confidenceParam} confidence
                  <span className="opacity-50">×</span>
                </Badge>
              )}
              {qParam && (
                <Badge
                  variant="secondary"
                  className="text-xs gap-1 cursor-pointer hover:opacity-80"
                  onClick={() => {
                    setLocalQ("");
                    updateParams({ q: undefined });
                  }}
                  data-ocid="dashboard.filter_chip.search"
                >
                  &ldquo;{qParam}&rdquo;
                  <span className="opacity-50">×</span>
                </Badge>
              )}
              <button
                type="button"
                onClick={clearAll}
                data-ocid="dashboard.clear_filters_button"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* ─ Predictions grid */}
        <div data-ocid="dashboard.predictions.section">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                {predsLoading
                  ? "Loading…"
                  : `${predictions.length} prediction${predictions.length !== 1 ? "s" : ""}`}
              </h2>
              {!predsLoading && predictions.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  ·{" "}
                  {SORT_OPTIONS.find(
                    (s) => s.value === sortParam,
                  )?.label.toLowerCase()}
                </span>
              )}
            </div>
            {!predsLoading && predictions.length > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-primary pulse-subtle" />
                <span className="text-xs text-muted-foreground">Live</span>
              </div>
            )}
          </div>

          {predsLoading && (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              data-ocid="dashboard.predictions.loading_state"
            >
              {SKELETON_KEYS.map((k) => (
                <Skeleton key={k} className="h-[148px] rounded-xl" />
              ))}
            </div>
          )}

          {!predsLoading && predictions.length > 0 && (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              data-ocid="dashboard.predictions.list"
            >
              {predictions.map((pred, i) => (
                <PredictionCard key={pred.id} prediction={pred} index={i + 1} />
              ))}
            </div>
          )}

          {!predsLoading && predictions.length === 0 && (
            <div
              className="flex flex-col items-center justify-center py-20 space-y-4 text-center"
              data-ocid="dashboard.predictions.empty_state"
            >
              <div className="w-16 h-16 rounded-2xl bg-muted/30 border border-border flex items-center justify-center">
                <AlertCircle className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-semibold text-foreground">
                  No predictions found
                </h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  {qParam
                    ? `No results for "${qParam}". Try different keywords.`
                    : "Try adjusting your filters to see more predictions."}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={clearAll}
                data-ocid="dashboard.empty_state.clear_filters_button"
                className="gap-2"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Show all predictions
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
