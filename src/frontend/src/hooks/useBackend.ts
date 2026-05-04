import type { PredictionOutcome, SourceId } from "@/types";
import type {
  AccuracySummary,
  AlgorithmConfig,
  AuditRecord,
  CalibrationBin,
  Category,
  CategoryId,
  DashboardStats,
  DataSource,
  Prediction,
  PredictionFilters,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ─── Mock data (replaced by real actor calls once backend is live) ───────────

const MOCK_PREDICTIONS: Prediction[] = [
  {
    id: "pred-001",
    title: "Lakers vs Warriors — Lakers Win",
    description:
      "Based on recent form, injury reports, and home court advantage analysis.",
    category: "sports",
    source: "theoddsapi",
    confidence: 82,
    probability: 78,
    trend: "up",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 3 * 3600000).toISOString(),
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    tags: ["NBA", "Basketball", "West"],
    algorithmVersion: "QPE-v2.4",
  },
  {
    id: "pred-002",
    title: "BTC above $70K by end of month",
    description:
      "Momentum indicators and on-chain metrics signal continued bullish pressure.",
    category: "crypto",
    source: "polymarket",
    confidence: 67,
    probability: 61,
    trend: "up",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 7 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    tags: ["Bitcoin", "Crypto", "Macro"],
    algorithmVersion: "QPE-v2.4",
  },
  {
    id: "pred-003",
    title: "US Tech Sector gains > 2% this week",
    description:
      "Fed signals and earnings season catalyst driving positive sentiment.",
    category: "finance",
    source: "alphavantage",
    confidence: 54,
    probability: 49,
    trend: "neutral",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 5 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    tags: ["Stocks", "Tech", "NASDAQ"],
    algorithmVersion: "QPE-v2.4",
  },
  {
    id: "pred-004",
    title: "Chiefs win Super Bowl LX",
    description:
      "Dynasty trajectory and offensive line dominance give edge in simulation.",
    category: "sports",
    source: "theoddsapi",
    confidence: 71,
    probability: 65,
    trend: "up",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 90 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 14400000).toISOString(),
    tags: ["NFL", "Football", "Championship"],
    algorithmVersion: "QPE-v2.4",
  },
  {
    id: "pred-005",
    title: "EU inflation drops below 2% by Q3",
    description:
      "ECB rate policy and energy prices trending toward target conditions.",
    category: "finance",
    source: "newsapi",
    confidence: 48,
    probability: 44,
    trend: "down",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 60 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 21600000).toISOString(),
    tags: ["Economics", "EU", "Inflation"],
    algorithmVersion: "QPE-v2.4",
  },
  {
    id: "pred-006",
    title: "Republican wins 2026 midterm Senate majority",
    description:
      "Historical patterns, polling aggregation, and voter sentiment analysis.",
    category: "politics",
    source: "polymarket",
    confidence: 63,
    probability: 58,
    trend: "neutral",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 180 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    tags: ["US Politics", "Senate", "2026"],
    algorithmVersion: "QPE-v2.4",
  },
];

const MOCK_CATEGORIES: Category[] = [
  {
    id: "sports",
    name: "Sports",
    description: "Live game predictions and championship odds",
    icon: "🏆",
    activeCount: 47,
    winRate: 71,
  },
  {
    id: "politics",
    name: "Politics",
    description: "Election outcomes and policy predictions",
    icon: "🗾️",
    activeCount: 18,
    winRate: 63,
  },
  {
    id: "finance",
    name: "Finance",
    description: "Market moves, indices, and economic indicators",
    icon: "📈",
    activeCount: 33,
    winRate: 58,
  },
  {
    id: "crypto",
    name: "Crypto",
    description: "Digital asset price and sentiment predictions",
    icon: "₿",
    activeCount: 29,
    winRate: 65,
  },
  {
    id: "entertainment",
    name: "Entertainment",
    description: "Awards, box office, and cultural events",
    icon: "🎦",
    activeCount: 12,
    winRate: 55,
  },
  {
    id: "science",
    name: "Science",
    description: "Research breakthroughs and scientific milestones",
    icon: "🔬",
    activeCount: 8,
    winRate: 72,
  },
];

const MOCK_SOURCES: DataSource[] = [
  {
    id: "polymarket",
    name: "Polymarket",
    description: "Decentralized prediction market",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 600000).toISOString(),
    requestsToday: 847,
    dailyLimit: 10000,
  },
  {
    id: "theoddsapi",
    name: "The Odds API",
    description: "Real-time sports betting odds",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 300000).toISOString(),
    requestsToday: 1243,
    dailyLimit: 5000,
    apiKey: "••••••••••••a4f2",
  },
  {
    id: "alphavantage",
    name: "Alpha Vantage",
    description: "Stock market and forex data",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 900000).toISOString(),
    requestsToday: 312,
    dailyLimit: 500,
    apiKey: "••••••••••••9c1b",
  },
  {
    id: "newsapi",
    name: "NewsAPI",
    description: "Global news sentiment analysis",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 1200000).toISOString(),
    requestsToday: 567,
    dailyLimit: 1000,
    apiKey: "••••••••••••7e3d",
  },
  {
    id: "apify",
    name: "Apify",
    description: "Web scraping and data extraction",
    status: "degraded",
    lastFetchedAt: new Date(Date.now() - 3600000).toISOString(),
    requestsToday: 89,
    dailyLimit: 200,
    apiKey: "••••••••••••2a9f",
  },
  {
    id: "internal",
    name: "Internal Engine",
    description: "Quantum algorithm outputs",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 60000).toISOString(),
    requestsToday: 9999,
    dailyLimit: 99999,
  },
];

const MOCK_CALIBRATION: CalibrationBin[] = [
  {
    confidenceLow: 50,
    confidenceHigh: 60,
    predicted: 55,
    actual: 52,
    count: 143,
  },
  {
    confidenceLow: 60,
    confidenceHigh: 70,
    predicted: 65,
    actual: 61,
    count: 218,
  },
  {
    confidenceLow: 70,
    confidenceHigh: 80,
    predicted: 75,
    actual: 72,
    count: 192,
  },
  {
    confidenceLow: 80,
    confidenceHigh: 90,
    predicted: 85,
    actual: 81,
    count: 134,
  },
  {
    confidenceLow: 90,
    confidenceHigh: 100,
    predicted: 95,
    actual: 88,
    count: 47,
  },
];

const AUDIT_TITLES = [
  "Lakers beat Warriors by 8+",
  "BTC above $70K by month end",
  "Fed holds rates in June meeting",
  "Republican wins Senate seat PA",
  "S&P 500 gains >2% this week",
  "Chiefs cover the spread vs Bills",
  "ETH outperforms BTC in Q2",
  "EU inflation drops below 2.5%",
  "Oscars Best Picture: Oppenheimer sequel",
  "NVIDIA beats earnings estimates",
  "Celtics win NBA title",
  "EUR/USD above 1.12 by year end",
  "UK general election — Labour majority",
  "AAPL stock above $210 by August",
  "Man City win Premier League",
  "Gold above $2400 per ounce",
  "DNC candidate leads early polls",
  "Climate bill passes committee vote",
  "Tesla deliveries beat Q3 estimate",
  "World Cup 2026 host opens on schedule",
] as const;

const AUDIT_CATEGORIES: CategoryId[] = [
  "sports",
  "crypto",
  "finance",
  "politics",
  "finance",
  "sports",
  "crypto",
  "finance",
  "entertainment",
  "finance",
  "sports",
  "finance",
  "politics",
  "finance",
  "sports",
  "finance",
  "politics",
  "politics",
  "finance",
  "entertainment",
];

const AUDIT_SOURCES: SourceId[] = [
  "theoddsapi",
  "polymarket",
  "alphavantage",
  "polymarket",
  "alphavantage",
  "theoddsapi",
  "polymarket",
  "newsapi",
  "apify",
  "alphavantage",
  "theoddsapi",
  "alphavantage",
  "newsapi",
  "alphavantage",
  "theoddsapi",
  "alphavantage",
  "newsapi",
  "polymarket",
  "alphavantage",
  "apify",
];

const AUDIT_OUTCOMES: PredictionOutcome[] = [
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss",
];

const MOCK_AUDIT: AuditRecord[] = Array.from({ length: 90 }, (_, i) => {
  const titleIdx = i % AUDIT_TITLES.length;
  const conf = 50 + Math.floor((i * 7 + 13) % 45);
  const prob = 45 + Math.floor((i * 11 + 7) % 50);
  return {
    id: `audit-${String(i + 1).padStart(3, "0")}`,
    predictionId: `pred-${String(i + 100).padStart(3, "0")}`,
    predictionTitle: AUDIT_TITLES[titleIdx],
    category: AUDIT_CATEGORIES[titleIdx],
    source: AUDIT_SOURCES[titleIdx],
    confidence: conf,
    predictedProbability: prob,
    actualOutcome: AUDIT_OUTCOMES[titleIdx],
    resolvedAt: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
    algorithmVersion: i < 45 ? "QPE-v2.3" : "QPE-v2.4",
    calibrationError: Math.abs(conf - prob),
  };
});

const MOCK_ALGORITHM: AlgorithmConfig = {
  version: "QPE-v2.4",
  confidenceThresholdHigh: 75,
  confidenceThresholdMedium: 55,
  enabledCategories: [
    "sports",
    "politics",
    "finance",
    "crypto",
    "entertainment",
    "science",
  ],
  enabledSources: [
    "polymarket",
    "theoddsapi",
    "alphavantage",
    "newsapi",
    "apify",
    "internal",
  ],
  updateIntervalMinutes: 60,
  polymarketWeight: 0.35,
  oddsApiWeight: 0.3,
  alphaVantageWeight: 0.2,
  newsApiWeight: 0.15,
  quantumNoiseLevel: 0.08,
  lastUpdated: new Date().toISOString(),
};

const MOCK_ACCURACY: AccuracySummary[] = [
  {
    category: "all",
    totalPredictions: 734,
    wins: 487,
    losses: 211,
    pushes: 36,
    winRate: 67,
    avgConfidence: 71,
    profitLoss: 124.5,
    period: "30d",
  },
  {
    category: "sports",
    totalPredictions: 243,
    wins: 172,
    losses: 58,
    pushes: 13,
    winRate: 71,
    avgConfidence: 74,
    profitLoss: 68.2,
    period: "30d",
  },
  {
    category: "crypto",
    totalPredictions: 156,
    wins: 101,
    losses: 47,
    pushes: 8,
    winRate: 65,
    avgConfidence: 68,
    profitLoss: 31.4,
    period: "30d",
  },
  {
    category: "finance",
    totalPredictions: 187,
    wins: 108,
    losses: 68,
    pushes: 11,
    winRate: 58,
    avgConfidence: 65,
    profitLoss: 12.8,
    period: "30d",
  },
  {
    category: "politics",
    totalPredictions: 89,
    wins: 56,
    losses: 29,
    pushes: 4,
    winRate: 63,
    avgConfidence: 70,
    profitLoss: 8.1,
    period: "30d",
  },
];

const MOCK_STATS: DashboardStats = {
  totalActive: 147,
  avgConfidence: 71,
  globalWinRate: 67,
  totalResolved: 734,
  topCategory: "sports",
  lastUpdatedAt: new Date().toISOString(),
};

// ─── Query hooks ──────────────────────────────────────────────

const STALE_TIME = 60_000;

export function useListPredictions(filters?: PredictionFilters) {
  return useQuery<Prediction[]>({
    queryKey: ["predictions", filters],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 400));
      let results = [...MOCK_PREDICTIONS];
      if (filters?.category)
        results = results.filter((p) => p.category === filters.category);
      if (filters?.status)
        results = results.filter((p) => p.status === filters.status);
      if (filters?.minConfidence != null)
        results = results.filter(
          (p) => p.confidence >= (filters.minConfidence ?? 0),
        );
      if (filters?.maxConfidence != null)
        results = results.filter(
          (p) => p.confidence <= (filters.maxConfidence ?? 100),
        );
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        results = results.filter((p) => p.title.toLowerCase().includes(q));
      }
      return results;
    },
    staleTime: STALE_TIME,
  });
}

export function useGetPrediction(id: string) {
  return useQuery<Prediction>({
    queryKey: ["prediction", id],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      const found = MOCK_PREDICTIONS.find((p) => p.id === id);
      if (!found) throw new Error(`Prediction ${id} not found`);
      return found;
    },
    enabled: !!id,
    staleTime: STALE_TIME,
  });
}

export function useGetCategoryAccuracy(
  category: CategoryId | "all" = "all",
  period: AccuracySummary["period"] = "30d",
) {
  return useQuery<AccuracySummary>({
    queryKey: ["accuracy", category, period],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return (
        MOCK_ACCURACY.find((a) => a.category === category) ?? MOCK_ACCURACY[0]
      );
    },
    staleTime: STALE_TIME,
  });
}

export function useGetAllAccuracy(period: AccuracySummary["period"] = "30d") {
  return useQuery<AccuracySummary[]>({
    queryKey: ["accuracy-all", period],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return MOCK_ACCURACY;
    },
    staleTime: STALE_TIME,
  });
}

export function useGetGlobalCalibration() {
  return useQuery<CalibrationBin[]>({
    queryKey: ["calibration"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 250));
      return MOCK_CALIBRATION;
    },
    staleTime: STALE_TIME,
  });
}

export function useListSources() {
  return useQuery<DataSource[]>({
    queryKey: ["sources"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      return MOCK_SOURCES;
    },
    staleTime: STALE_TIME,
  });
}

export function useListCategories() {
  return useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      return MOCK_CATEGORIES;
    },
    staleTime: STALE_TIME,
  });
}

export function useGetAlgorithmConfig() {
  return useQuery<AlgorithmConfig>({
    queryKey: ["algorithm-config"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      return MOCK_ALGORITHM;
    },
    staleTime: STALE_TIME,
  });
}

export function useQueryAuditTrail(filters?: {
  category?: CategoryId;
  limit?: number;
}) {
  return useQuery<AuditRecord[]>({
    queryKey: ["audit-trail", filters],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 350));
      let results = [...MOCK_AUDIT];
      if (filters?.category)
        results = results.filter((a) => a.category === filters.category);
      if (filters?.limit) results = results.slice(0, filters.limit);
      return results;
    },
    staleTime: STALE_TIME,
  });
}

export function useGetDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 150));
      return MOCK_STATS;
    },
    staleTime: STALE_TIME,
  });
}

export function useUpdateAlgorithmConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (config: Partial<AlgorithmConfig>) => {
      await new Promise((r) => setTimeout(r, 500));
      return {
        ...MOCK_ALGORITHM,
        ...config,
        lastUpdated: new Date().toISOString(),
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["algorithm-config"] });
    },
  });
}
