import { c as createLucideIcon, u as useNavigate, a as useSearch, r as reactExports, j as jsxRuntimeExports, Z as Zap, B as Button, b as cn, S as Skeleton, A as Activity, C as ChartColumn, d as Badge } from "./index-JXt_Dd-c.js";
import { P as PredictionCard } from "./PredictionCard-D213nJLY.js";
import { I as Input } from "./input-GjlYwm2X.js";
import { u as useListPredictions, a as useGetDashboardStats } from "./useBackend-BEtlcqtm.js";
import { R as RefreshCw } from "./refresh-cw-IP4zeaYG.js";
import { T as Target, S as Search } from "./target-DNP3uP96.js";
import "./SourceBadge-Co-X0y0c.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }],
  ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }]
];
const CircleAlert = createLucideIcon("circle-alert", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  [
    "path",
    {
      d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
      key: "zw3jo"
    }
  ],
  [
    "path",
    {
      d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
      key: "1wduqc"
    }
  ],
  [
    "path",
    {
      d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
      key: "kqbvx6"
    }
  ]
];
const Layers = createLucideIcon("layers", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  [
    "path",
    {
      d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
      key: "4pj2yx"
    }
  ],
  ["path", { d: "M20 3v4", key: "1olli1" }],
  ["path", { d: "M22 5h-4", key: "1gvqau" }],
  ["path", { d: "M4 17v2", key: "vumght" }],
  ["path", { d: "M5 18H3", key: "zchphs" }]
];
const Sparkles = createLucideIcon("sparkles", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M6 9H4.5a2.5 2.5 0 0 1 0-5H6", key: "17hqa7" }],
  ["path", { d: "M18 9h1.5a2.5 2.5 0 0 0 0-5H18", key: "lmptdp" }],
  ["path", { d: "M4 22h16", key: "57wxv0" }],
  ["path", { d: "M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22", key: "1nw9bq" }],
  ["path", { d: "M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22", key: "1np0yb" }],
  ["path", { d: "M18 2H6v7a6 6 0 0 0 12 0V2Z", key: "u46fv3" }]
];
const Trophy = createLucideIcon("trophy", __iconNode);
const CATEGORY_OPTIONS = [
  { value: "all", label: "All", icon: "🌐" },
  { value: "sports", label: "Sports", icon: "🏆" },
  { value: "politics", label: "Politics", icon: "🗳️" },
  { value: "finance", label: "Finance", icon: "📈" },
  { value: "crypto", label: "Crypto", icon: "₿" },
  { value: "entertainment", label: "Entertainment", icon: "🎬" },
  { value: "science", label: "Science", icon: "🔬" }
];
const CONFIDENCE_OPTS = [
  { value: "all", label: "All" },
  { value: "high", label: "High", note: "≥75%" },
  { value: "medium", label: "Medium", note: "55–74%" },
  { value: "low", label: "Low", note: "<55%" }
];
const SORT_OPTIONS = [
  { value: "confidence", label: "Confidence" },
  { value: "recency", label: "Most Recent" },
  { value: "trend", label: "Trending Up" }
];
const TREND_SCORE = {
  up: 2,
  neutral: 1,
  down: 0
};
const SKELETON_KEYS = ["sk-a", "sk-b", "sk-c", "sk-d"];
function formatRefreshAge(ts) {
  const diff = Math.floor((Date.now() - ts) / 6e4);
  if (diff === 0) return "Just now";
  if (diff === 1) return "1 min ago";
  if (diff < 60) return `${diff} min ago`;
  return `${Math.floor(diff / 60)}h ago`;
}
function StatCard({ label, value, sub, icon, glow, ocid }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      "data-ocid": ocid,
      className: cn(
        "surface-elevated border border-border rounded-xl p-4 flex items-center gap-3",
        glow && "glow-primary border-primary/25"
      ),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary", children: icon }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground truncate", children: label }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "p",
            {
              className: cn(
                "text-xl font-bold font-display tabular-nums leading-tight",
                glow ? "text-glow text-primary" : "text-foreground"
              ),
              children: value
            }
          ),
          sub && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground/70 truncate", children: sub })
        ] })
      ]
    }
  );
}
function DashboardPage() {
  var _a, _b, _c;
  const navigate = useNavigate();
  const search = useSearch({ strict: false });
  const categoryParam = search.category ?? "all";
  const confidenceParam = search.confidence ?? "all";
  const sortParam = search.sort ?? "confidence";
  const qParam = search.q ?? "";
  const [localQ, setLocalQ] = reactExports.useState(qParam);
  const debounceRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    setLocalQ(qParam);
  }, [qParam]);
  const updateParams = reactExports.useCallback(
    (updates) => {
      const base = {};
      const current = {
        category: categoryParam !== "all" ? categoryParam : void 0,
        confidence: confidenceParam !== "all" ? confidenceParam : void 0,
        sort: sortParam !== "confidence" ? sortParam : void 0,
        q: qParam || void 0
      };
      for (const [k, v] of Object.entries({ ...current, ...updates })) {
        if (v) base[k] = v;
      }
      navigate({ search: base, replace: true });
    },
    [navigate, categoryParam, confidenceParam, sortParam, qParam]
  );
  const handleSearchChange = (val) => {
    setLocalQ(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => updateParams({ q: val || void 0 }),
      350
    );
  };
  const clearAll = () => {
    setLocalQ("");
    navigate({ search: {}, replace: true });
  };
  const filters = reactExports.useMemo(() => {
    const f = { status: "active" };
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
  const {
    data: rawPreds,
    isLoading: predsLoading,
    refetch,
    dataUpdatedAt
  } = useListPredictions(filters);
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const predictions = reactExports.useMemo(() => {
    const list = rawPreds ?? [];
    if (sortParam === "recency")
      return [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    if (sortParam === "trend")
      return [...list].sort(
        (a, b) => TREND_SCORE[b.trend] - TREND_SCORE[a.trend]
      );
    return [...list].sort((a, b) => b.confidence - a.confidence);
  }, [rawPreds, sortParam]);
  const highConfCount = reactExports.useMemo(
    () => (rawPreds ?? []).filter((p) => p.confidence >= 75).length,
    [rawPreds]
  );
  const lastRefreshed = dataUpdatedAt ? formatRefreshAge(dataUpdatedAt) : "—";
  const [isRefreshing, setIsRefreshing] = reactExports.useState(false);
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };
  const hasActiveFilters = categoryParam !== "all" || confidenceParam !== "all" || !!qParam;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "min-h-screen bg-background bg-grid",
      "data-ocid": "dashboard.page",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-card/90 border-b border-border backdrop-blur-md sticky top-0 z-30", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "h-4 w-4" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-base font-bold font-display text-foreground leading-tight", children: "Live Predictions" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                "Refreshed: ",
                lastRefreshed
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              variant: "outline",
              size: "sm",
              type: "button",
              onClick: handleRefresh,
              disabled: isRefreshing,
              "data-ocid": "dashboard.refresh_button",
              className: "gap-2 border-primary/30 hover:border-primary/60 hover:bg-primary/10 transition-smooth",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  RefreshCw,
                  {
                    className: cn("h-3.5 w-3.5", isRefreshing && "animate-spin")
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: isRefreshing ? "Refreshing…" : "Refresh" })
              ]
            }
          )
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
              "data-ocid": "dashboard.stats.section",
              children: statsLoading ? SKELETON_KEYS.map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-[76px] rounded-xl" }, k)) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  StatCard,
                  {
                    label: "Active Predictions",
                    value: String((stats == null ? void 0 : stats.totalActive) ?? "—"),
                    sub: "Right now",
                    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Activity, { className: "h-5 w-5" }),
                    glow: true,
                    ocid: "dashboard.stat.active"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  StatCard,
                  {
                    label: "Overall Accuracy",
                    value: stats ? `${stats.globalWinRate}%` : "—",
                    sub: "30-day win rate",
                    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { className: "h-5 w-5" }),
                    ocid: "dashboard.stat.accuracy"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  StatCard,
                  {
                    label: "High Confidence",
                    value: String(highConfCount),
                    sub: "Score ≥ 75%",
                    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Target, { className: "h-5 w-5" }),
                    ocid: "dashboard.stat.high_confidence"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  StatCard,
                  {
                    label: "Avg Confidence",
                    value: stats ? `${stats.avgConfidence}%` : "—",
                    sub: stats ? `Top: ${stats.topCategory}` : void 0,
                    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartColumn, { className: "h-5 w-5" }),
                    ocid: "dashboard.stat.avg_confidence"
                  }
                )
              ] })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "surface-elevated border border-border rounded-xl p-4 space-y-3",
              "data-ocid": "dashboard.filters.section",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      Input,
                      {
                        placeholder: "Search predictions…",
                        value: localQ,
                        onChange: (e) => handleSearchChange(e.target.value),
                        "data-ocid": "dashboard.search_input",
                        className: "pl-9 bg-background/60 border-border focus:border-primary/50"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "select",
                    {
                      value: sortParam,
                      onChange: (e) => updateParams({ sort: e.target.value }),
                      "data-ocid": "dashboard.sort.select",
                      "aria-label": "Sort predictions",
                      className: "h-9 rounded-md border border-border bg-background/60 text-sm text-foreground px-3 focus:border-primary/50 focus:outline-none transition-colors cursor-pointer",
                      children: SORT_OPTIONS.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: o.value, children: [
                        "Sort: ",
                        o.label
                      ] }, o.value))
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2 items-center", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground font-medium uppercase tracking-wider w-full sm:w-auto", children: "Category" }),
                  CATEGORY_OPTIONS.map((opt) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => updateParams({ category: opt.value }),
                      "data-ocid": `dashboard.category.${opt.value}`,
                      className: cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-smooth",
                        categoryParam === opt.value ? "bg-primary/20 border-primary/50 text-primary" : "bg-transparent border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                      ),
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: opt.icon }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: opt.label })
                      ]
                    },
                    opt.value
                  ))
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2 items-center", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground font-medium uppercase tracking-wider w-full sm:w-auto", children: "Confidence" }),
                  CONFIDENCE_OPTS.map((btn) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => updateParams({ confidence: btn.value }),
                      "data-ocid": `dashboard.confidence.${btn.value}`,
                      className: cn(
                        "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border transition-smooth",
                        confidenceParam === btn.value ? "bg-accent/20 border-accent/50 text-accent" : "bg-transparent border-border text-muted-foreground hover:border-accent/30 hover:text-foreground"
                      ),
                      children: [
                        btn.label,
                        btn.note && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "opacity-50 text-[10px]", children: btn.note })
                      ]
                    },
                    btn.value
                  ))
                ] }),
                hasActiveFilters && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2 items-center pt-2 border-t border-border/50", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Active:" }),
                  categoryParam !== "all" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Badge,
                    {
                      variant: "secondary",
                      className: "text-xs gap-1 cursor-pointer hover:opacity-80",
                      onClick: () => updateParams({ category: "all" }),
                      "data-ocid": "dashboard.filter_chip.category",
                      children: [
                        (_a = CATEGORY_OPTIONS.find((c) => c.value === categoryParam)) == null ? void 0 : _a.icon,
                        " ",
                        (_b = CATEGORY_OPTIONS.find((c) => c.value === categoryParam)) == null ? void 0 : _b.label,
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "opacity-50", children: "×" })
                      ]
                    }
                  ),
                  confidenceParam !== "all" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Badge,
                    {
                      variant: "secondary",
                      className: "text-xs gap-1 cursor-pointer hover:opacity-80",
                      onClick: () => updateParams({ confidence: "all" }),
                      "data-ocid": "dashboard.filter_chip.confidence",
                      children: [
                        confidenceParam,
                        " confidence",
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "opacity-50", children: "×" })
                      ]
                    }
                  ),
                  qParam && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Badge,
                    {
                      variant: "secondary",
                      className: "text-xs gap-1 cursor-pointer hover:opacity-80",
                      onClick: () => {
                        setLocalQ("");
                        updateParams({ q: void 0 });
                      },
                      "data-ocid": "dashboard.filter_chip.search",
                      children: [
                        "“",
                        qParam,
                        "”",
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "opacity-50", children: "×" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: clearAll,
                      "data-ocid": "dashboard.clear_filters_button",
                      className: "text-xs text-muted-foreground hover:text-foreground transition-colors",
                      children: "Clear all"
                    }
                  )
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { "data-ocid": "dashboard.predictions.section", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Layers, { className: "h-4 w-4 text-primary" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-semibold text-foreground", children: predsLoading ? "Loading…" : `${predictions.length} prediction${predictions.length !== 1 ? "s" : ""}` }),
                !predsLoading && predictions.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
                  "·",
                  " ",
                  (_c = SORT_OPTIONS.find(
                    (s) => s.value === sortParam
                  )) == null ? void 0 : _c.label.toLowerCase()
                ] })
              ] }),
              !predsLoading && predictions.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-1.5 h-1.5 rounded-full bg-primary pulse-subtle" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Live" })
              ] })
            ] }),
            predsLoading && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4",
                "data-ocid": "dashboard.predictions.loading_state",
                children: SKELETON_KEYS.map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-[148px] rounded-xl" }, k))
              }
            ),
            !predsLoading && predictions.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4",
                "data-ocid": "dashboard.predictions.list",
                children: predictions.map((pred, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(PredictionCard, { prediction: pred, index: i + 1 }, pred.id))
              }
            ),
            !predsLoading && predictions.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "flex flex-col items-center justify-center py-20 space-y-4 text-center",
                "data-ocid": "dashboard.predictions.empty_state",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 rounded-2xl bg-muted/30 border border-border flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "h-8 w-8 text-muted-foreground/50" }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-semibold text-foreground", children: "No predictions found" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground max-w-xs", children: qParam ? `No results for "${qParam}". Try different keywords.` : "Try adjusting your filters to see more predictions." })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Button,
                    {
                      variant: "outline",
                      size: "sm",
                      type: "button",
                      onClick: clearAll,
                      "data-ocid": "dashboard.empty_state.clear_filters_button",
                      className: "gap-2",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "h-3.5 w-3.5" }),
                        "Show all predictions"
                      ]
                    }
                  )
                ]
              }
            )
          ] })
        ] })
      ]
    }
  );
}
export {
  DashboardPage as default
};
