// ─── Core domain types for Quantum Prediction Platform ───────────────────────

export type PredictionStatus = "pending" | "active" | "resolved" | "cancelled";
export type PredictionOutcome = "win" | "loss" | "push" | null;
export type TrendDirection = "up" | "down" | "neutral";
export type CategoryId =
  | "sports"
  | "politics"
  | "finance"
  | "crypto"
  | "entertainment"
  | "science";
export type SourceId =
  | "polymarket"
  | "theoddsapi"
  | "alphavantage"
  | "newsapi"
  | "apify"
  | "internal";

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  icon: string;
  activeCount: number;
  winRate: number;
}

export interface DataSource {
  id: SourceId;
  name: string;
  description: string;
  status: "active" | "degraded" | "offline";
  lastFetchedAt: string;
  requestsToday: number;
  dailyLimit: number;
  apiKey?: string;
}

export interface Prediction {
  id: string;
  title: string;
  description: string;
  category: CategoryId;
  source: SourceId;
  confidence: number;
  probability: number;
  trend: TrendDirection;
  status: PredictionStatus;
  outcome: PredictionOutcome;
  resolvesAt: string;
  createdAt: string;
  resolvedAt?: string;
  tags: string[];
  marketUrl?: string;
  algorithmVersion: string;
}

export interface RawPrediction {
  externalId: string;
  source: SourceId;
  rawData: Record<string, unknown>;
  fetchedAt: string;
  processed: boolean;
}

export interface AccuracySummary {
  category: CategoryId | "all";
  totalPredictions: number;
  wins: number;
  losses: number;
  pushes: number;
  winRate: number;
  avgConfidence: number;
  profitLoss: number;
  period: "7d" | "30d" | "90d" | "all";
}

export interface CalibrationBin {
  confidenceLow: number;
  confidenceHigh: number;
  predicted: number;
  actual: number;
  count: number;
}

export interface AuditRecord {
  id: string;
  predictionId: string;
  predictionTitle: string;
  category: CategoryId;
  source: SourceId;
  confidence: number;
  predictedProbability: number;
  actualOutcome: PredictionOutcome;
  resolvedAt: string;
  algorithmVersion: string;
  calibrationError: number;
  notes?: string;
}

export interface AlgorithmConfig {
  version: string;
  confidenceThresholdHigh: number;
  confidenceThresholdMedium: number;
  enabledCategories: CategoryId[];
  enabledSources: SourceId[];
  updateIntervalMinutes: number;
  polymarketWeight: number;
  oddsApiWeight: number;
  alphaVantageWeight: number;
  newsApiWeight: number;
  quantumNoiseLevel: number;
  lastUpdated: string;
}

export interface PredictionFilters {
  category?: CategoryId;
  source?: SourceId;
  status?: PredictionStatus;
  minConfidence?: number;
  maxConfidence?: number;
  period?: "1h" | "24h" | "7d" | "30d";
  search?: string;
}

export interface DashboardStats {
  totalActive: number;
  avgConfidence: number;
  globalWinRate: number;
  totalResolved: number;
  topCategory: CategoryId;
  lastUpdatedAt: string;
}
