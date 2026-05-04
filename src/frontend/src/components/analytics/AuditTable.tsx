import CategoryBadge from "@/components/shared/CategoryBadge";
import SourceBadge from "@/components/shared/SourceBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { AuditRecord, CategoryId, SourceId } from "@/types";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";

type SortField = "resolvedAt" | "confidence" | "category" | "source";
type SortDir = "asc" | "desc";

interface AuditTableProps {
  data: AuditRecord[] | undefined;
  isLoading: boolean;
}

const PAGE_SIZE = 20;

const SKEL_KEYS = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"] as const;

const CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All Categories" },
  { value: "sports", label: "Sports" },
  { value: "politics", label: "Politics" },
  { value: "finance", label: "Finance" },
  { value: "crypto", label: "Crypto" },
  { value: "entertainment", label: "Entertainment" },
  { value: "science", label: "Science" },
];

const SOURCE_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All Sources" },
  { value: "polymarket", label: "Polymarket" },
  { value: "theoddsapi", label: "The Odds API" },
  { value: "alphavantage", label: "Alpha Vantage" },
  { value: "newsapi", label: "NewsAPI" },
  { value: "apify", label: "Apify" },
  { value: "internal", label: "QPE Engine" },
];

function SortIcon({
  field,
  current,
  dir,
}: { field: SortField; current: SortField; dir: SortDir }) {
  if (field !== current)
    return <ChevronsUpDown className="w-3 h-3 text-muted-foreground/50" />;
  return dir === "asc" ? (
    <ChevronUp className="w-3 h-3 text-primary" />
  ) : (
    <ChevronDown className="w-3 h-3 text-primary" />
  );
}

export default function AuditTable({ data, isLoading }: AuditTableProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [sortField, setSortField] = useState<SortField>("resolvedAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let rows = data ?? [];
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter((r) => r.predictionTitle.toLowerCase().includes(q));
    }
    if (categoryFilter !== "all") {
      rows = rows.filter((r) => r.category === categoryFilter);
    }
    if (sourceFilter !== "all") {
      rows = rows.filter((r) => r.source === sourceFilter);
    }
    return rows.slice().sort((a, b) => {
      let cmp = 0;
      if (sortField === "resolvedAt") {
        cmp =
          new Date(a.resolvedAt).getTime() - new Date(b.resolvedAt).getTime();
      } else if (sortField === "confidence") {
        cmp = a.confidence - b.confidence;
      } else if (sortField === "category") {
        cmp = a.category.localeCompare(b.category);
      } else if (sortField === "source") {
        cmp = a.source.localeCompare(b.source);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, search, categoryFilter, sourceFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(field: SortField) {
    if (field === sortField) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
    setPage(1);
  }

  const handleCategoryChange = (v: string) => {
    setCategoryFilter(v);
    setPage(1);
  };
  const handleSourceChange = (v: string) => {
    setSourceFilter(v);
    setPage(1);
  };

  return (
    <Card
      className="surface-elevated border-border/60"
      data-ocid="analytics.audit.card"
    >
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-sm font-semibold">
              Prediction Audit Trail
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Full history of resolved predictions with outcomes
            </p>
          </div>
          <div className="text-xs text-muted-foreground">
            {filtered.length} records
          </div>
        </div>
        {/* Filters */}
        <div className="flex flex-wrap gap-2 pt-1">
          <div className="relative flex-1 min-w-[160px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              placeholder="Search predictions…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8 h-8 text-xs bg-muted/30 border-border/60"
              data-ocid="analytics.audit.search_input"
            />
          </div>
          <Select value={categoryFilter} onValueChange={handleCategoryChange}>
            <SelectTrigger
              className="h-8 text-xs w-[140px] bg-muted/30 border-border/60"
              data-ocid="analytics.audit.category.select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORY_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sourceFilter} onValueChange={handleSourceChange}>
            <SelectTrigger
              className="h-8 text-xs w-[140px] bg-muted/30 border-border/60"
              data-ocid="analytics.audit.source.select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SOURCE_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="p-0 pb-4">
        {isLoading ? (
          <div
            className="p-4 space-y-2"
            data-ocid="analytics.audit.loading_state"
          >
            {SKEL_KEYS.map((k) => (
              <Skeleton key={k} className="h-9" />
            ))}
          </div>
        ) : !pageRows.length ? (
          <div
            className="py-12 text-center text-muted-foreground text-sm"
            data-ocid="analytics.audit.empty_state"
          >
            <div className="text-2xl mb-2">📭</div>
            No predictions match your filters
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[700px]">
              <thead>
                <tr className="border-b border-border/60">
                  <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">
                    Market Question
                  </th>
                  <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">
                    Prediction
                  </th>
                  {[
                    { field: "confidence" as SortField, label: "Confidence" },
                    { field: "resolvedAt" as SortField, label: "Date" },
                    { field: "category" as SortField, label: "Category" },
                    { field: "source" as SortField, label: "Source" },
                  ].map(({ field, label }) => (
                    <th
                      key={field}
                      className="text-left px-4 py-2.5 text-muted-foreground font-medium"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(field)}
                        className="flex items-center gap-1 hover:text-foreground transition-colors"
                        data-ocid={`analytics.audit.sort.${field}`}
                      >
                        {label}
                        <SortIcon
                          field={field}
                          current={sortField}
                          dir={sortDir}
                        />
                      </button>
                    </th>
                  ))}
                  <th className="text-center px-4 py-2.5 text-muted-foreground font-medium">
                    Result
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((record, i) => (
                  <tr
                    key={record.id}
                    className="border-b border-border/30 hover:bg-muted/20 transition-smooth"
                    data-ocid={`analytics.audit.item.${(page - 1) * PAGE_SIZE + i + 1}`}
                  >
                    <td className="px-4 py-2.5 font-medium text-foreground max-w-[180px]">
                      <span
                        className="block truncate"
                        title={record.predictionTitle}
                      >
                        {record.predictionTitle}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      <span className="block truncate max-w-[100px]">
                        {record.actualOutcome === "win"
                          ? "Correct"
                          : "Incorrect"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono">
                      <span
                        className={cn(
                          "font-semibold",
                          record.confidence >= 75
                            ? "confidence-high"
                            : record.confidence >= 55
                              ? "confidence-medium"
                              : "confidence-low",
                        )}
                      >
                        {record.confidence}%
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground tabular-nums">
                      {new Date(record.resolvedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-2.5">
                      <CategoryBadge category={record.category as CategoryId} />
                    </td>
                    <td className="px-4 py-2.5">
                      <SourceBadge source={record.source as SourceId} />
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span
                        className={cn(
                          "inline-flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold",
                          record.actualOutcome === "win"
                            ? "bg-[oklch(0.62_0.2_150/0.2)] text-[oklch(0.62_0.2_150)]"
                            : "bg-[oklch(0.55_0.22_25/0.2)] text-[oklch(0.55_0.22_25)]",
                        )}
                      >
                        {record.actualOutcome === "win" ? "✓" : "✗"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Pagination */}
        {!isLoading && totalPages > 1 && (
          <div className="flex items-center justify-between px-4 pt-3 text-xs text-muted-foreground">
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                data-ocid="analytics.audit.pagination_prev"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>
              <span className="px-2 tabular-nums">
                {page} / {totalPages}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                data-ocid="analytics.audit.pagination_next"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
