import { c as createLucideIcon, j as jsxRuntimeExports, d as Badge, b as cn } from "./index-JXt_Dd-c.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [["path", { d: "M5 12h14", key: "1ays0h" }]];
const Minus = createLucideIcon("minus", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M16 17h6v-6", key: "t6n2it" }],
  ["path", { d: "m22 17-8.5-8.5-5 5L2 7", key: "x473p" }]
];
const TrendingDown = createLucideIcon("trending-down", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M16 7h6v6", key: "box55l" }],
  ["path", { d: "m22 7-8.5 8.5-5-5L2 17", key: "1t1m79" }]
];
const TrendingUp = createLucideIcon("trending-up", __iconNode);
const CATEGORY_CONFIG = {
  sports: {
    label: "Sports",
    icon: "🏆",
    color: "text-[oklch(0.72_0.22_190)]",
    border: "border-[oklch(0.72_0.22_190/0.3)]"
  },
  politics: {
    label: "Politics",
    icon: "🗾️",
    color: "text-[oklch(0.65_0.25_300)]",
    border: "border-[oklch(0.65_0.25_300/0.3)]"
  },
  finance: {
    label: "Finance",
    icon: "📈",
    color: "text-[oklch(0.62_0.2_150)]",
    border: "border-[oklch(0.62_0.2_150/0.3)]"
  },
  crypto: {
    label: "Crypto",
    icon: "₿",
    color: "text-[oklch(0.75_0.18_85)]",
    border: "border-[oklch(0.75_0.18_85/0.3)]"
  },
  entertainment: {
    label: "Entertainment",
    icon: "🎦",
    color: "text-[oklch(0.68_0.2_40)]",
    border: "border-[oklch(0.68_0.2_40/0.3)]"
  },
  science: {
    label: "Science",
    icon: "🔬",
    color: "text-[oklch(0.72_0.22_190)]",
    border: "border-[oklch(0.72_0.22_190/0.3)]"
  }
};
function CategoryBadge({
  category,
  showIcon = true,
  size = "sm",
  className
}) {
  const config = CATEGORY_CONFIG[category];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Badge,
    {
      variant: "outline",
      className: cn(
        "font-medium gap-1",
        config.color,
        config.border,
        size === "sm" ? "text-xs px-1.5 py-0" : "text-sm px-2 py-0.5",
        className
      ),
      children: [
        showIcon && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px]", children: config.icon }),
        config.label
      ]
    }
  );
}
const SOURCE_CONFIG = {
  polymarket: {
    label: "Polymarket",
    color: "text-[oklch(0.65_0.25_300)]",
    dotColor: "bg-[oklch(0.65_0.25_300)]"
  },
  theoddsapi: {
    label: "Odds API",
    color: "text-[oklch(0.72_0.22_190)]",
    dotColor: "bg-[oklch(0.72_0.22_190)]"
  },
  alphavantage: {
    label: "Alpha Vantage",
    color: "text-[oklch(0.62_0.2_150)]",
    dotColor: "bg-[oklch(0.62_0.2_150)]"
  },
  newsapi: {
    label: "NewsAPI",
    color: "text-[oklch(0.75_0.18_85)]",
    dotColor: "bg-[oklch(0.75_0.18_85)]"
  },
  apify: {
    label: "Apify",
    color: "text-[oklch(0.68_0.2_40)]",
    dotColor: "bg-[oklch(0.68_0.2_40)]"
  },
  internal: {
    label: "QPE Engine",
    color: "text-primary",
    dotColor: "bg-primary"
  }
};
function SourceBadge({
  source,
  showDot = true,
  className
}) {
  const config = SOURCE_CONFIG[source];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Badge,
    {
      variant: "secondary",
      className: cn(
        "text-xs font-medium gap-1.5 bg-muted/30",
        config.color,
        className
      ),
      children: [
        showDot && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: cn(
              "w-1.5 h-1.5 rounded-full flex-shrink-0",
              config.dotColor
            )
          }
        ),
        config.label
      ]
    }
  );
}
export {
  CategoryBadge as C,
  Minus as M,
  SourceBadge as S,
  TrendingUp as T,
  TrendingDown as a
};
