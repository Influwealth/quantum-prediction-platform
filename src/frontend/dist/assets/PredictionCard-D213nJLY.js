import { c as createLucideIcon, j as jsxRuntimeExports, b as cn, Q as Link } from "./index-JXt_Dd-c.js";
import { C as Card, d as CardContent } from "./useBackend-BEtlcqtm.js";
import { M as Minus, a as TrendingDown, T as TrendingUp, C as CategoryBadge, S as SourceBadge } from "./SourceBadge-Co-X0y0c.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["polyline", { points: "12 6 12 12 16 14", key: "68esgv" }]
];
const Clock = createLucideIcon("clock", __iconNode);
function getConfidenceClass(score) {
  if (score >= 75) return "confidence-high";
  if (score >= 55) return "confidence-medium";
  return "confidence-low";
}
function getBarColorClass(score) {
  if (score >= 75) return "bg-[oklch(0.62_0.2_150)]";
  if (score >= 55) return "bg-[oklch(0.75_0.18_85)]";
  return "bg-[oklch(0.55_0.22_25)]";
}
const SIZE_HEIGHT = {
  sm: "h-1",
  md: "h-1.5",
  lg: "h-2"
};
function ConfidenceBar({
  score,
  showLabel = true,
  size = "md",
  className
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const colorClass = getConfidenceClass(clamped);
  const barColor = getBarColorClass(clamped);
  const heightClass = SIZE_HEIGHT[size];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: cn("flex flex-col gap-1", className), children: [
    showLabel && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Confidence" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "span",
        {
          className: cn(
            "text-xs font-bold font-mono tabular-nums",
            colorClass
          ),
          children: [
            clamped,
            "%"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: cn(
          "w-full rounded-full bg-muted/40 overflow-hidden",
          heightClass
        ),
        role: "progressbar",
        tabIndex: 0,
        "aria-valuenow": clamped,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-label": `Confidence: ${clamped}%`,
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: cn(
              "h-full rounded-full transition-all duration-700",
              barColor
            ),
            style: { width: `${clamped}%` }
          }
        )
      }
    )
  ] });
}
const TREND_CONFIG = {
  up: {
    icon: TrendingUp,
    label: "Rising",
    className: "text-[oklch(0.62_0.2_150)]",
    bg: "bg-[oklch(0.62_0.2_150/0.12)]"
  },
  down: {
    icon: TrendingDown,
    label: "Falling",
    className: "text-[oklch(0.55_0.22_25)]",
    bg: "bg-[oklch(0.55_0.22_25/0.12)]"
  },
  neutral: {
    icon: Minus,
    label: "Stable",
    className: "text-muted-foreground",
    bg: "bg-muted/20"
  }
};
function TrendIndicator({
  direction,
  label,
  size = "sm",
  className
}) {
  const config = TREND_CONFIG[direction];
  const Icon = config.icon;
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const textSize = size === "sm" ? "text-xs" : "text-sm";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "span",
    {
      className: cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5",
        config.className,
        config.bg,
        className
      ),
      "aria-label": `Trend: ${config.label}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: iconSize }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("font-medium", textSize), children: label ?? config.label })
      ]
    }
  );
}
function formatTimeLeft(isoDate) {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff < 0) return "Expired";
  const hours = Math.floor(diff / 36e5);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d ${hours % 24}h`;
  const mins = Math.floor(diff % 36e5 / 6e4);
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}
function PredictionCard({
  prediction,
  index = 1,
  className
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Link,
    {
      to: "/prediction/$id",
      params: { id: prediction.id },
      "data-ocid": `prediction.item.${index}`,
      className: "block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl",
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        Card,
        {
          className: cn(
            "surface-elevated border-border hover:border-primary/30 transition-all duration-200",
            "hover:shadow-[0_0_16px_oklch(var(--primary)/0.15)] cursor-pointer group",
            className
          ),
          children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "p-4 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors", children: prediction.title }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TrendIndicator, { direction: prediction.trend, size: "sm" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CategoryBadge, { category: prediction.category }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SourceBadge, { source: prediction.source })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ConfidenceBar, { score: prediction.confidence, size: "sm" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-xs text-muted-foreground", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "h-3 w-3" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "Resolves in ",
                  formatTimeLeft(prediction.resolvesAt)
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-muted-foreground/60", children: prediction.algorithmVersion })
            ] })
          ] })
        }
      )
    }
  );
}
export {
  Clock as C,
  PredictionCard as P,
  ConfidenceBar as a
};
