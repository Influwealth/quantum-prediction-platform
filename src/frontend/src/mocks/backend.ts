import type { backendInterface } from "../backend";

const now = BigInt(Date.now()) * BigInt(1_000_000);

export const mockBackend: backendInterface = {
  createCategory: async (_req) => ({
    __kind__: "ok",
    ok: {
      id: "sports",
      displayName: "Sports",
      description: "Sports predictions",
      enabled: true,
      iconEmoji: "⚽",
      createdAt: now,
      updatedAt: now,
    },
  }),

  deleteCategory: async (_id) => ({ __kind__: "ok", ok: true }),

  fetchAlphaVantage: async () => ({ __kind__: "ok", ok: BigInt(3) }),
  fetchApify: async (_actorId) => ({ __kind__: "ok", ok: BigInt(5) }),
  fetchNewsApi: async () => ({ __kind__: "ok", ok: BigInt(8) }),
  fetchOddsApi: async () => ({ __kind__: "ok", ok: BigInt(12) }),
  fetchPolymarket: async () => ({ __kind__: "ok", ok: BigInt(20) }),

  getAlgorithmConfig: async () => ({
    ensembleStrategy: "weighted_avg",
    globalConfidenceThreshold: BigInt(30),
    lastUpdatedAt: now,
    lastUpdatedBy: { toText: () => "aaaaa-aa" } as any,
  }),

  getCategory: async (_id) => ({
    id: "sports",
    displayName: "Sports",
    description: "Sports and athletic event predictions",
    enabled: true,
    iconEmoji: "⚽",
    createdAt: now,
    updatedAt: now,
  }),

  getCategoryAccuracy: async (_categoryId) => ({
    categoryId: "sports",
    totalCorrect: BigInt(72),
    totalResolved: BigInt(100),
    winRate: 0.72,
    calibrationBins: [
      { bucketMin: BigInt(0), bucketMax: BigInt(20), totalPredictions: BigInt(10), correctPredictions: BigInt(2), actualAccuracy: 0.2 },
      { bucketMin: BigInt(20), bucketMax: BigInt(40), totalPredictions: BigInt(20), correctPredictions: BigInt(10), actualAccuracy: 0.5 },
      { bucketMin: BigInt(40), bucketMax: BigInt(60), totalPredictions: BigInt(30), correctPredictions: BigInt(18), actualAccuracy: 0.6 },
      { bucketMin: BigInt(60), bucketMax: BigInt(80), totalPredictions: BigInt(25), correctPredictions: BigInt(20), actualAccuracy: 0.8 },
      { bucketMin: BigInt(80), bucketMax: BigInt(100), totalPredictions: BigInt(15), correctPredictions: BigInt(13), actualAccuracy: 0.87 },
    ],
  }),

  getGlobalCalibration: async () => [
    { bucketMin: BigInt(0), bucketMax: BigInt(20), totalPredictions: BigInt(40), correctPredictions: BigInt(8), actualAccuracy: 0.2 },
    { bucketMin: BigInt(20), bucketMax: BigInt(40), totalPredictions: BigInt(60), correctPredictions: BigInt(30), actualAccuracy: 0.5 },
    { bucketMin: BigInt(40), bucketMax: BigInt(60), totalPredictions: BigInt(80), correctPredictions: BigInt(52), actualAccuracy: 0.65 },
    { bucketMin: BigInt(60), bucketMax: BigInt(80), totalPredictions: BigInt(70), correctPredictions: BigInt(58), actualAccuracy: 0.83 },
    { bucketMin: BigInt(80), bucketMax: BigInt(100), totalPredictions: BigInt(50), correctPredictions: BigInt(44), actualAccuracy: 0.88 },
  ],

  getPrediction: async (_id) => ({
    id: BigInt(1),
    categoryId: "sports",
    status: { __kind__: "pending", pending: null },
    eventId: "evt-001",
    eventDescription: "NBA Finals Game 7 - Celtics vs Lakers",
    sourcesContributing: ["polymarket", "odds_api"],
    createdAt: now,
    updatedAt: now,
    tags: ["NBA", "basketball", "playoffs"],
    eventTitle: "NBA Finals Game 7",
    predictedOutcome: "Celtics win",
    confidence: BigInt(78),
  }),

  getSource: async (_sourceId) => ({
    id: "polymarket",
    displayName: "Polymarket",
    description: "World's largest prediction market — no API key required",
    requiresApiKey: false,
    apiKeyStored: false,
    enabled: true,
    confidenceThreshold: BigInt(20),
    weight: 0.35,
    refreshSchedule: "hourly",
    apiKeyMasked: undefined,
    lastFetchedAt: now,
    lastFetchError: undefined,
    cachedPayload: undefined,
  }),

  listCategories: async () => [
    { id: "sports", displayName: "Sports", description: "Athletic and sports event predictions", enabled: true, iconEmoji: "⚽", createdAt: now, updatedAt: now },
    { id: "politics", displayName: "Politics", description: "Political and election predictions", enabled: true, iconEmoji: "🗳️", createdAt: now, updatedAt: now },
    { id: "finance", displayName: "Finance", description: "Financial market and asset predictions", enabled: true, iconEmoji: "📈", createdAt: now, updatedAt: now },
    { id: "general", displayName: "General Events", description: "Miscellaneous event predictions", enabled: true, iconEmoji: "🌐", createdAt: now, updatedAt: now },
  ],

  listConfigAuditLog: async (_offset, _limit) => ({
    total: BigInt(3),
    offset: BigInt(0),
    limit: BigInt(20),
    items: [
      { id: BigInt(1), action: "UPDATE_ALGORITHM", actor: { toText: () => "admin" } as any, detail: "Updated ensemble strategy to weighted_avg", timestamp: now },
      { id: BigInt(2), action: "ENABLE_SOURCE", actor: { toText: () => "admin" } as any, detail: "Enabled Polymarket data source", timestamp: now - BigInt(3600_000_000_000) },
      { id: BigInt(3), action: "CREATE_CATEGORY", actor: { toText: () => "admin" } as any, detail: "Created Sports category", timestamp: now - BigInt(7200_000_000_000) },
    ],
  }),

  listFetchLogs: async (_sourceId, _limit) => [
    { id: BigInt(1), sourceId: "polymarket", status: { __kind__: "success", success: null }, startedAt: now - BigInt(600_000_000_000), completedAt: now - BigInt(595_000_000_000), note: "Fetched 20 predictions", predictionsIngested: BigInt(20) },
    { id: BigInt(2), sourceId: "odds_api", status: { __kind__: "failed", failed: "API key missing" }, startedAt: now - BigInt(3600_000_000_000), completedAt: now - BigInt(3599_000_000_000), note: "Authentication failed", predictionsIngested: BigInt(0) },
  ],

  listPredictions: async (_categoryId, _offset, _limit) => ({
    total: BigInt(6),
    offset: BigInt(0),
    limit: BigInt(20),
    items: [
      { id: BigInt(1), categoryId: "sports", status: { __kind__: "pending", pending: null }, eventId: "evt-001", eventDescription: "NBA Finals Game 7 - Celtics vs Lakers at TD Garden", sourcesContributing: ["polymarket", "odds_api"], createdAt: now, updatedAt: now, tags: ["NBA", "basketball"], eventTitle: "NBA Finals Game 7", predictedOutcome: "Celtics win", confidence: BigInt(78) },
      { id: BigInt(2), categoryId: "sports", status: { __kind__: "pending", pending: null }, eventId: "evt-002", eventDescription: "UEFA Champions League Final — Real Madrid vs Man City", sourcesContributing: ["polymarket"], createdAt: now, updatedAt: now, tags: ["soccer", "UEFA"], eventTitle: "UCL Final", predictedOutcome: "Real Madrid win", confidence: BigInt(55) },
      { id: BigInt(3), categoryId: "politics", status: { __kind__: "pending", pending: null }, eventId: "evt-003", eventDescription: "US Senate special election in Ohio", sourcesContributing: ["polymarket", "newsapi"], createdAt: now, updatedAt: now, tags: ["US", "election"], eventTitle: "Ohio Senate Election", predictedOutcome: "Democrat wins", confidence: BigInt(42) },
      { id: BigInt(4), categoryId: "finance", status: { __kind__: "resolved", resolved: { correct: true, resolvedAt: now - BigInt(86400_000_000_000) } }, eventId: "evt-004", eventDescription: "S&P 500 closes above 5200 by end of month", sourcesContributing: ["alpha_vantage"], createdAt: now, updatedAt: now, tags: ["stocks", "S&P500"], eventTitle: "S&P 500 Monthly Target", predictedOutcome: "Above 5200", confidence: BigInt(85) },
      { id: BigInt(5), categoryId: "general", status: { __kind__: "pending", pending: null }, eventId: "evt-005", eventDescription: "OpenAI releases GPT-5 before Q3 2026", sourcesContributing: ["polymarket", "newsapi"], createdAt: now, updatedAt: now, tags: ["AI", "tech"], eventTitle: "GPT-5 Release Timeline", predictedOutcome: "Released before Q3", confidence: BigInt(63) },
      { id: BigInt(6), categoryId: "sports", status: { __kind__: "voided", voided: null }, eventId: "evt-006", eventDescription: "Wimbledon Men's Final 2026", sourcesContributing: ["odds_api"], createdAt: now, updatedAt: now, tags: ["tennis", "Wimbledon"], eventTitle: "Wimbledon Men's Final", predictedOutcome: "Djokovic wins", confidence: BigInt(22) },
    ],
  }),

  listSources: async () => [
    { id: "polymarket", displayName: "Polymarket", description: "World's largest prediction market — no API key required", requiresApiKey: false, apiKeyStored: false, enabled: true, confidenceThreshold: BigInt(20), weight: 0.35, refreshSchedule: "hourly", apiKeyMasked: undefined, lastFetchedAt: now, lastFetchError: undefined, cachedPayload: undefined },
    { id: "odds_api", displayName: "The Odds API", description: "Real-time sports betting odds from 40+ bookmakers", requiresApiKey: true, apiKeyStored: false, enabled: false, confidenceThreshold: BigInt(30), weight: 0.30, refreshSchedule: "hourly", apiKeyMasked: undefined, lastFetchedAt: undefined, lastFetchError: "API key not configured", cachedPayload: undefined },
    { id: "alpha_vantage", displayName: "Alpha Vantage", description: "Financial market data and news sentiment analysis", requiresApiKey: true, apiKeyStored: true, enabled: true, confidenceThreshold: BigInt(25), weight: 0.15, refreshSchedule: "2x_daily", apiKeyMasked: "AV***XYZ", lastFetchedAt: now - BigInt(7200_000_000_000), lastFetchError: undefined, cachedPayload: undefined },
    { id: "newsapi", displayName: "NewsAPI", description: "Top news headlines for sentiment-driven event prediction", requiresApiKey: true, apiKeyStored: false, enabled: false, confidenceThreshold: BigInt(20), weight: 0.10, refreshSchedule: "2x_daily", apiKeyMasked: undefined, lastFetchedAt: undefined, lastFetchError: undefined, cachedPayload: undefined },
    { id: "apify", displayName: "Apify", description: "Web scraping and data extraction for custom sources", requiresApiKey: true, apiKeyStored: false, enabled: false, confidenceThreshold: BigInt(25), weight: 0.10, refreshSchedule: "daily", apiKeyMasked: undefined, lastFetchedAt: undefined, lastFetchError: undefined, cachedPayload: undefined },
  ],

  queryAuditTrail: async (_filter, _offset, _limit) => ({
    total: BigInt(4),
    offset: BigInt(0),
    limit: BigInt(20),
    items: [
      { status: { __kind__: "resolved", resolved: { correct: true, resolvedAt: now - BigInt(3600_000_000_000) } }, snapshotAt: now - BigInt(3600_000_000_000), predictionId: BigInt(4), note: "Resolved correct — S&P closed at 5218", confidence: BigInt(85) },
      { status: { __kind__: "pending", pending: null }, snapshotAt: now - BigInt(7200_000_000_000), predictionId: BigInt(1), note: "Confidence updated based on latest odds movement", confidence: BigInt(72) },
      { status: { __kind__: "pending", pending: null }, snapshotAt: now - BigInt(10800_000_000_000), predictionId: BigInt(1), note: "Initial confidence snapshot", confidence: BigInt(65) },
      { status: { __kind__: "voided", voided: null }, snapshotAt: now - BigInt(14400_000_000_000), predictionId: BigInt(6), note: "Voided — event cancelled", confidence: BigInt(22) },
    ],
  }),

  resolvePrediction: async (_predictionId, _correct) => ({
    __kind__: "ok",
    ok: {
      id: BigInt(1), categoryId: "sports", status: { __kind__: "resolved", resolved: { correct: true, resolvedAt: now } },
      eventId: "evt-001", eventDescription: "NBA Finals Game 7", sourcesContributing: ["polymarket"],
      createdAt: now, updatedAt: now, tags: ["NBA"], eventTitle: "NBA Finals Game 7",
      predictedOutcome: "Celtics win", confidence: BigInt(78),
    },
  }),

  runScheduledFetches: async () => undefined,

  setApiKey: async (_req) => ({ __kind__: "ok", ok: "API key stored successfully" }),

  transform: async (_input) => ({ status: BigInt(200), body: new Uint8Array(), headers: [] }),

  updateCategory: async (_req) => ({
    __kind__: "ok",
    ok: { id: "sports", displayName: "Sports", description: "Updated", enabled: true, iconEmoji: "⚽", createdAt: now, updatedAt: now },
  }),

  updateCategorySourceConfig: async (_req) => ({
    __kind__: "ok",
    ok: { categoryId: "sports", sourceId: "polymarket", weight: 0.35, confidenceThreshold: BigInt(20), enabled: true },
  }),

  updateGlobalThreshold: async (_threshold) => ({
    __kind__: "ok",
    ok: { ensembleStrategy: "weighted_avg", globalConfidenceThreshold: BigInt(35), lastUpdatedAt: now, lastUpdatedBy: { toText: () => "admin" } as any },
  }),

  updateSourceConfig: async (_req) => ({
    __kind__: "ok",
    ok: { id: "polymarket", displayName: "Polymarket", description: "World's largest prediction market", requiresApiKey: false, apiKeyStored: false, enabled: true, confidenceThreshold: BigInt(20), weight: 0.35, refreshSchedule: "hourly", apiKeyMasked: undefined, lastFetchedAt: now, lastFetchError: undefined, cachedPayload: undefined },
  }),

  voidPrediction: async (_predictionId) => ({
    __kind__: "ok",
    ok: {
      id: BigInt(6), categoryId: "sports", status: { __kind__: "voided", voided: null },
      eventId: "evt-006", eventDescription: "Wimbledon Men's Final", sourcesContributing: ["odds_api"],
      createdAt: now, updatedAt: now, tags: ["tennis"], eventTitle: "Wimbledon Men's Final",
      predictedOutcome: "Djokovic wins", confidence: BigInt(22),
    },
  }),
};
