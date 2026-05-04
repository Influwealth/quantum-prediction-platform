import { c as createLucideIcon, N as useParams, j as jsxRuntimeExports, Q as Link, S as Skeleton } from "./index-JXt_Dd-c.js";
import { C as CategoryBadge, S as SourceBadge } from "./SourceBadge-Co-X0y0c.js";
import { C as Clock, a as ConfidenceBar, P as PredictionCard } from "./PredictionCard-D213nJLY.js";
import { l as useGetPrediction, m as useGetCategoryAccuracy, f as useGetGlobalCalibration, h as useQueryAuditTrail, u as useListPredictions } from "./useBackend-BEtlcqtm.js";
import { P as CircleCheck, R as ResponsiveContainer, J as ScatterChart, K as CartesianGrid, X as XAxis, Y as YAxis, N as ReferenceLine, M as Tooltip, O as Scatter } from "./ScatterChart-CMpMrxe2.js";
import { C as CircleX } from "./circle-x-BwdkFl1P.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
  ["path", { d: "M19 12H5", key: "x3x0zl" }]
];
const ArrowLeft = createLucideIcon("arrow-left", __iconNode);
const DEMO_PREDICTION = {
  id: "demo",
  title: "Quantum Algorithm Accuracy Exceeds 80% on Multi-Category Predictions",
  description: "Internal benchmark testing shows the QPE-v2.4 engine achieving record accuracy across all active categories.",
  category: "science",
  source: "internal",
  confidence: 84,
  status: "active",
  outcome: null,
  resolvesAt: new Date(Date.now() + 14 * 864e5).toISOString(),
  createdAt: new Date(Date.now() - 864e5).toISOString(),
  algorithmVersion: "QPE-v2.4"
};
function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });
}
function truncate(str, len) {
  return str.length > len ? `${str.slice(0, len)}…` : str;
}
function toTitleCase(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const SOURCE_NAMES = {
  theoddsapi: "Odds API",
  alphavantage: "Alpha Vantage",
  newsapi: "NewsAPI",
  internal: "QPE Engine",
  polymarket: "Polymarket",
  apify: "Apify"
};
function statusLabel(status) {
  const map = {
    active: "Active",
    resolved: "Resolved",
    pending: "Pending",
    cancelled: "Voided"
  };
  return map[status] ?? status;
}
function statusClass(status) {
  if (status === "active")
    return "bg-[oklch(0.72_0.22_190/0.15)] text-[oklch(0.72_0.22_190)] border border-[oklch(0.72_0.22_190/0.35)]";
  if (status === "resolved")
    return "bg-[oklch(0.62_0.2_150/0.15)] text-[oklch(0.62_0.2_150)] border border-[oklch(0.62_0.2_150/0.35)]";
  if (status === "cancelled")
    return "bg-[oklch(0.55_0.22_25/0.15)] text-[oklch(0.55_0.22_25)] border border-[oklch(0.55_0.22_25/0.35)]";
  return "bg-muted/30 text-muted-foreground border border-border";
}
function getConfidenceTextClass(score) {
  if (score >= 75) return "confidence-high";
  if (score >= 55) return "confidence-medium";
  return "confidence-low";
}
function getConfidenceGlow(score) {
  if (score >= 75) return "0 0 14px oklch(0.62 0.2 150 / 0.6)";
  if (score >= 55) return "0 0 14px oklch(0.75 0.18 85 / 0.5)";
  return "0 0 14px oklch(0.55 0.22 25 / 0.5)";
}
function buildOutcomes(p) {
  const yes = p.confidence;
  const no = Math.max(5, 100 - yes - 3);
  const options = [
    {
      label: "Yes — Happens",
      confidence: yes,
      isWinner: p.outcome === "win",
      isTop: yes >= no
    },
    {
      label: "No — Doesn't happen",
      confidence: no,
      isWinner: p.outcome === "loss",
      isTop: no > yes
    }
  ];
  return options.sort((a, b) => b.confidence - a.confidence);
}
const CalibrationTooltip = ({
  active,
  payload
}) => {
  if (!active || !(payload == null ? void 0 : payload.length)) return null;
  const d = payload[0].payload;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "surface-elevated border border-border rounded-lg px-3 py-2 text-xs", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted-foreground", children: [
      "Predicted:",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-foreground font-bold", children: [
        d.predicted,
        "%"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted-foreground", children: [
      "Actually right:",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "confidence-high font-bold", children: [
        d.actual,
        "%"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted-foreground/70", children: [
      d.count,
      " predictions"
    ] })
  ] });
};
function DetailSkeleton() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "space-y-6 p-4 md:p-6",
      "data-ocid": "prediction_detail.loading_state",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-5 w-48" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-10 w-4/5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-6 w-40" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-36" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-36" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-52" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-64" })
      ]
    }
  );
}
function PredictionDetailPage() {
  var _a;
  const { id } = useParams({ from: "/prediction/$id" });
  const {
    data: prediction,
    isLoading: predLoading,
    isError
  } = useGetPrediction(id);
  const useDemo = isError || !prediction;
  const resolved = useDemo ? DEMO_PREDICTION : prediction;
  const { data: accuracy } = useGetCategoryAccuracy(
    resolved.category,
    "30d"
  );
  const { data: calibration } = useGetGlobalCalibration();
  const { data: auditRecords } = useQueryAuditTrail({
    category: resolved.category,
    limit: 30
  });
  const { data: allPredictions } = useListPredictions({
    category: resolved.category
  });
  if (predLoading) return /* @__PURE__ */ jsxRuntimeExports.jsx(DetailSkeleton, {});
  const outcomes = buildOutcomes(resolved);
  const relatedPredictions = (allPredictions ?? []).filter((p) => p.id !== resolved.id).slice(0, 3);
  const categoryName = toTitleCase(resolved.category);
  const sourceName = SOURCE_NAMES[resolved.source] ?? toTitleCase(resolved.source);
  const calibrationDots = (calibration ?? []).map((b) => ({
    predicted: b.predicted,
    actual: b.actual,
    count: b.count
  }));
  const winRate = (accuracy == null ? void 0 : accuracy.winRate) ?? 0;
  const wins = (accuracy == null ? void 0 : accuracy.wins) ?? 0;
  const losses = (accuracy == null ? void 0 : accuracy.losses) ?? 0;
  const total = (accuracy == null ? void 0 : accuracy.totalPredictions) ?? 0;
  const winsPercent = total > 0 ? Math.round(wins / total * 100) : 0;
  const sortedAudit = [...auditRecords ?? []].sort(
    (a, b) => new Date(b.resolvedAt).getTime() - new Date(a.resolvedAt).getTime()
  );
  const actual80 = ((_a = calibration == null ? void 0 : calibration[3]) == null ? void 0 : _a.actual) ?? 81;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "max-w-4xl mx-auto px-4 md:px-6 py-6 space-y-8",
      "data-ocid": "prediction_detail.page",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "nav",
          {
            className: "flex items-center gap-2 text-sm text-muted-foreground",
            "aria-label": "Breadcrumb",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Link,
                {
                  to: "/dashboard",
                  className: "flex items-center gap-1.5 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded",
                  "data-ocid": "prediction_detail.back_button",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-3.5 w-3.5" }),
                    "Dashboard"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "opacity-40", children: "/" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground/70 truncate max-w-[220px] md:max-w-sm", children: truncate(resolved.title, 40) })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "section",
          {
            "data-ocid": "prediction_detail.hero_section",
            className: "surface-elevated rounded-2xl border border-border p-5 md:p-7 space-y-4",
            children: [
              useDemo && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs px-3 py-1.5 rounded-full bg-[oklch(0.75_0.18_85/0.15)] text-[oklch(0.75_0.18_85)] border border-[oklch(0.75_0.18_85/0.3)] w-fit", children: "📋 Demo — prediction not found, showing sample data" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusClass(resolved.status)}`,
                    "data-ocid": "prediction_detail.status_badge",
                    children: statusLabel(resolved.status)
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(CategoryBadge, { category: resolved.category, size: "md" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(SourceBadge, { source: resolved.source })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl md:text-2xl font-display font-bold text-foreground leading-tight", children: resolved.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground leading-relaxed", children: resolved.description }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground border-t border-border pt-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "h-3.5 w-3.5" }),
                  "Resolves ",
                  formatDate(resolved.resolvesAt)
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "Last updated ",
                  formatDate(resolved.createdAt),
                  " at",
                  " ",
                  formatTime(resolved.createdAt)
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono opacity-60", children: resolved.algorithmVersion })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { "data-ocid": "prediction_detail.outcomes_section", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-display font-semibold text-foreground mb-3", children: "Predicted Outcomes" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: outcomes.map((outcome) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: `surface-elevated rounded-xl border p-4 md:p-5 space-y-3 transition-all ${outcome.isWinner ? "border-[oklch(0.62_0.2_150/0.5)] shadow-[0_0_16px_oklch(0.62_0.2_150/0.2)]" : "border-border"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                    outcome.isTop && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 flex-shrink-0", children: "Most Likely" }),
                    outcome.isWinner && /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-4 w-4 text-[oklch(0.62_0.2_150)] flex-shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium text-foreground truncate", children: outcome.label })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: `text-2xl font-display font-bold tabular-nums flex-shrink-0 ${getConfidenceTextClass(outcome.confidence)}`,
                      children: [
                        outcome.confidence,
                        "%"
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  ConfidenceBar,
                  {
                    score: outcome.confidence,
                    showLabel: false,
                    size: "lg"
                  }
                )
              ]
            },
            outcome.label
          )) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "section",
            {
              "data-ocid": "prediction_detail.accuracy_card",
              className: "surface-elevated rounded-2xl border border-border p-5 space-y-4",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-sm font-display font-semibold text-foreground", children: [
                  categoryName,
                  " Accuracy — Last 30 Days"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-end gap-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: `text-4xl font-display font-bold tabular-nums ${getConfidenceTextClass(winRate)}`,
                      style: { textShadow: getConfidenceGlow(winRate) },
                      children: [
                        winRate,
                        "%"
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm text-muted-foreground pb-1", children: "accuracy" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                  wins,
                  " wins, ",
                  losses,
                  " losses from ",
                  total,
                  " resolved predictions"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between text-xs text-muted-foreground", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "confidence-high font-medium", children: [
                      "Wins ",
                      wins
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "confidence-low font-medium", children: [
                      "Losses ",
                      losses
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "div",
                    {
                      className: "h-2 rounded-full bg-muted/40 overflow-hidden flex",
                      role: "meter",
                      "aria-label": `Win rate: ${winsPercent}%`,
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "div",
                          {
                            className: "h-full bg-[oklch(0.62_0.2_150)] transition-all duration-700",
                            style: { width: `${winsPercent}%` }
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "div",
                          {
                            className: "h-full bg-[oklch(0.55_0.22_25)] transition-all duration-700",
                            style: { width: `${Math.max(0, 100 - winsPercent)}%` }
                          }
                        )
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-muted-foreground/70 border-t border-border pt-3", children: [
                  "Avg confidence used:",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-foreground font-medium", children: [
                    (accuracy == null ? void 0 : accuracy.avgConfidence) ?? "—",
                    "%"
                  ] })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "section",
            {
              "data-ocid": "prediction_detail.calibration_card",
              className: "surface-elevated rounded-2xl border border-border p-5 space-y-3",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-display font-semibold text-foreground", children: "How reliable is this prediction source?" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: "Dots above the amber line = overconfident. Below = underconfident." })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-[190px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveContainer, { width: "100%", height: "100%", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(ScatterChart, { margin: { top: 8, right: 8, bottom: 16, left: 0 }, children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    CartesianGrid,
                    {
                      strokeDasharray: "3 3",
                      stroke: "oklch(0.2 0.02 255 / 0.4)"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    XAxis,
                    {
                      type: "number",
                      dataKey: "predicted",
                      domain: [45, 100],
                      tick: { fontSize: 10, fill: "oklch(0.58 0.01 255)" },
                      tickLine: false,
                      axisLine: false,
                      label: {
                        value: "Predicted %",
                        position: "insideBottom",
                        offset: -4,
                        style: { fontSize: 9, fill: "oklch(0.45 0.01 255)" }
                      }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    YAxis,
                    {
                      type: "number",
                      dataKey: "actual",
                      domain: [45, 100],
                      tick: { fontSize: 10, fill: "oklch(0.58 0.01 255)" },
                      tickLine: false,
                      axisLine: false,
                      width: 30,
                      label: {
                        value: "Actual %",
                        angle: -90,
                        position: "insideLeft",
                        style: { fontSize: 9, fill: "oklch(0.45 0.01 255)" }
                      }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    ReferenceLine,
                    {
                      segment: [
                        { x: 45, y: 45 },
                        { x: 100, y: 100 }
                      ],
                      stroke: "oklch(0.75 0.18 85)",
                      strokeDasharray: "4 3",
                      strokeWidth: 1.5,
                      label: {
                        value: "Perfect",
                        fontSize: 8,
                        fill: "oklch(0.75 0.18 85)"
                      }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Tooltip, { content: /* @__PURE__ */ jsxRuntimeExports.jsx(CalibrationTooltip, {}) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Scatter,
                    {
                      data: calibrationDots,
                      fill: "oklch(0.72 0.22 190)",
                      opacity: 0.85
                    }
                  )
                ] }) }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground leading-relaxed", children: [
                  "When",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: sourceName }),
                  " ",
                  "predicts",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: "80% confidence" }),
                  " ",
                  "in",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: categoryName }),
                  ", it’s actually right about",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "confidence-high font-semibold", children: [
                    actual80,
                    "%"
                  ] }),
                  " ",
                  "of the time."
                ] })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { "data-ocid": "prediction_detail.history_section", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-display font-semibold text-foreground mb-3", children: "30-Day Prediction History" }),
          sortedAudit.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              "data-ocid": "prediction_detail.history.empty_state",
              className: "surface-elevated rounded-2xl border border-border p-10 flex flex-col items-center justify-center text-center gap-3",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl", children: "📋" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground", children: "No history yet" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground max-w-xs", children: "Once predictions in this category resolve, they’ll appear here so you can track accuracy over time." })
              ]
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "surface-elevated rounded-2xl border border-border overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { className: "border-b border-border bg-muted/20", children: [
              "Date",
              "Prediction",
              "Confidence",
              "Actual %",
              "Result"
            ].map((col) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "th",
              {
                className: `text-xs font-semibold text-muted-foreground px-4 py-2.5 ${col === "Confidence" || col === "Actual %" ? "text-right" : col === "Result" ? "text-center" : "text-left"} ${col === "Prediction" ? "min-w-[160px]" : ""}`,
                children: col
              },
              col
            )) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: sortedAudit.map((record, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "tr",
              {
                "data-ocid": `prediction_detail.history.item.${idx + 1}`,
                className: "border-b border-border/50 hover:bg-muted/10 transition-colors",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-xs text-muted-foreground whitespace-nowrap", children: formatDate(record.resolvedAt) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-foreground font-medium line-clamp-1", children: record.predictionTitle }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: `text-xs font-bold font-mono tabular-nums ${getConfidenceTextClass(record.confidence)}`,
                      children: [
                        record.confidence,
                        "%"
                      ]
                    }
                  ) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground font-mono tabular-nums", children: [
                    record.predictedProbability,
                    "%"
                  ] }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center", children: record.actualOutcome === "win" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1 text-xs confidence-high font-semibold", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-3.5 w-3.5" }),
                    " Correct"
                  ] }) : record.actualOutcome === "loss" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1 text-xs confidence-low font-semibold", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { className: "h-3.5 w-3.5" }),
                    " Wrong"
                  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground/60", children: "Pending" }) }) })
                ]
              },
              record.id
            )) })
          ] }) }) })
        ] }),
        relatedPredictions.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { "data-ocid": "prediction_detail.related_section", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-base font-display font-semibold text-foreground", children: [
              "More in ",
              categoryName
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Link,
              {
                to: "/dashboard",
                className: "text-xs text-primary hover:text-primary/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded",
                "data-ocid": "prediction_detail.view_all_link",
                children: [
                  "View all ",
                  categoryName,
                  " predictions →"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4", children: relatedPredictions.map((p, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx(PredictionCard, { prediction: p, index: idx + 1 }, p.id)) })
        ] })
      ]
    }
  );
}
export {
  PredictionDetailPage as default
};
