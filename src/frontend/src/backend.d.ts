import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UpdateCategorySourceRequest {
    categoryId: CategoryId;
    weight?: number;
    confidenceThreshold?: Confidence;
    sourceId: SourceId;
    enabled?: boolean;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Timestamp = bigint;
export type Result_2 = {
    __kind__: "ok";
    ok: AlgorithmConfig;
} | {
    __kind__: "err";
    err: ApiError;
};
export interface Prediction {
    id: bigint;
    categoryId: CategoryId;
    status: OutcomeStatus;
    eventId: string;
    eventDescription: string;
    sourcesContributing: Array<SourceId>;
    createdAt: Timestamp;
    tags: Array<string>;
    updatedAt: Timestamp;
    eventTitle: string;
    predictedOutcome: string;
    confidence: Confidence;
}
export interface CalibrationBin {
    actualAccuracy: number;
    bucketMax: bigint;
    bucketMin: bigint;
    totalPredictions: bigint;
    correctPredictions: bigint;
}
export interface CategorySourceConfig {
    categoryId: CategoryId;
    weight: number;
    confidenceThreshold: Confidence;
    sourceId: SourceId;
    enabled: boolean;
}
export interface UpdateCategoryRequest {
    id: CategoryId;
    displayName?: string;
    description?: string;
    enabled?: boolean;
    iconEmoji?: string;
}
export type Result_5 = {
    __kind__: "ok";
    ok: string;
} | {
    __kind__: "err";
    err: ApiError;
};
export type Result_1 = {
    __kind__: "ok";
    ok: DataSource;
} | {
    __kind__: "err";
    err: ApiError;
};
export interface Page_1 {
    total: bigint;
    offset: bigint;
    limit: bigint;
    items: Array<Prediction>;
}
export interface AuditEntry {
    id: bigint;
    action: string;
    actor: UserId;
    detail: string;
    timestamp: Timestamp;
}
export type Result_4 = {
    __kind__: "ok";
    ok: Category;
} | {
    __kind__: "err";
    err: ApiError;
};
export interface AlgorithmConfig {
    ensembleStrategy: string;
    globalConfidenceThreshold: Confidence;
    lastUpdatedAt: Timestamp;
    lastUpdatedBy: UserId;
}
export interface Page {
    total: bigint;
    offset: bigint;
    limit: bigint;
    items: Array<PredictionAuditRecord>;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type Result_7 = {
    __kind__: "ok";
    ok: boolean;
} | {
    __kind__: "err";
    err: ApiError;
};
export interface Category {
    id: CategoryId;
    displayName: string;
    createdAt: Timestamp;
    description: string;
    enabled: boolean;
    updatedAt: Timestamp;
    iconEmoji: string;
}
export interface DataSource {
    id: SourceId;
    weight: number;
    confidenceThreshold: Confidence;
    apiKeyMasked?: string;
    cachedPayload?: string;
    lastFetchedAt?: Timestamp;
    displayName: string;
    description: string;
    apiKeyStored: boolean;
    enabled: boolean;
    refreshSchedule: string;
    lastFetchError?: string;
    requiresApiKey: boolean;
}
export type Confidence = bigint;
export interface AccuracySummary {
    categoryId: CategoryId;
    totalCorrect: bigint;
    totalResolved: bigint;
    calibrationBins: Array<CalibrationBin>;
    winRate: number;
}
export type Result_6 = {
    __kind__: "ok";
    ok: bigint;
} | {
    __kind__: "err";
    err: ApiError;
};
export interface Page_2 {
    total: bigint;
    offset: bigint;
    limit: bigint;
    items: Array<AuditEntry>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type UserId = Principal;
export interface UpdateSourceConfigRequest {
    weight?: number;
    confidenceThreshold?: Confidence;
    sourceId: SourceId;
    enabled?: boolean;
}
export type Result = {
    __kind__: "ok";
    ok: Prediction;
} | {
    __kind__: "err";
    err: ApiError;
};
export type Result_3 = {
    __kind__: "ok";
    ok: CategorySourceConfig;
} | {
    __kind__: "err";
    err: ApiError;
};
export interface AuditTrailFilter {
    categoryId?: CategoryId;
    sourceId?: SourceId;
    toTime?: Timestamp;
    fromTime?: Timestamp;
    maxConfidence?: Confidence;
    minConfidence?: Confidence;
}
export type ApiError = {
    __kind__: "externalApiError";
    externalApiError: string;
} | {
    __kind__: "invalidInput";
    invalidInput: string;
} | {
    __kind__: "notFound";
    notFound: string;
} | {
    __kind__: "unauthorized";
    unauthorized: null;
};
export interface SetApiKeyRequest {
    sourceId: SourceId;
    apiKey: string;
}
export interface PredictionAuditRecord {
    status: OutcomeStatus;
    snapshotAt: Timestamp;
    predictionId: bigint;
    note: string;
    confidence: Confidence;
}
export type OutcomeStatus = {
    __kind__: "resolved";
    resolved: {
        correct: boolean;
        resolvedAt: Timestamp;
    };
} | {
    __kind__: "pending";
    pending: null;
} | {
    __kind__: "voided";
    voided: null;
};
export interface FetchLog {
    id: bigint;
    status: {
        __kind__: "success";
        success: null;
    } | {
        __kind__: "partialSuccess";
        partialSuccess: null;
    } | {
        __kind__: "failed";
        failed: string;
    };
    completedAt?: Timestamp;
    startedAt: Timestamp;
    note: string;
    sourceId: SourceId;
    predictionsIngested: bigint;
}
export interface CreateCategoryRequest {
    displayName: string;
    description: string;
    iconEmoji: string;
}
export type SourceId = string;
export type CategoryId = string;
export interface backendInterface {
    createCategory(req: CreateCategoryRequest): Promise<Result_4>;
    deleteCategory(id: CategoryId): Promise<Result_7>;
    fetchAlphaVantage(): Promise<Result_6>;
    fetchApify(actorId: string): Promise<Result_6>;
    fetchNewsApi(): Promise<Result_6>;
    fetchOddsApi(): Promise<Result_6>;
    fetchPolymarket(): Promise<Result_6>;
    getAlgorithmConfig(): Promise<AlgorithmConfig>;
    getCategory(id: CategoryId): Promise<Category | null>;
    getCategoryAccuracy(categoryId: CategoryId): Promise<AccuracySummary>;
    getGlobalCalibration(): Promise<Array<CalibrationBin>>;
    getPrediction(id: bigint): Promise<Prediction | null>;
    getSource(sourceId: SourceId): Promise<DataSource | null>;
    listCategories(): Promise<Array<Category>>;
    listConfigAuditLog(offset: bigint, limit: bigint): Promise<Page_2>;
    listFetchLogs(sourceId: SourceId | null, limit: bigint): Promise<Array<FetchLog>>;
    listPredictions(categoryId: CategoryId | null, offset: bigint, limit: bigint): Promise<Page_1>;
    listSources(): Promise<Array<DataSource>>;
    queryAuditTrail(filter: AuditTrailFilter, offset: bigint, limit: bigint): Promise<Page>;
    resolvePrediction(predictionId: bigint, correct: boolean): Promise<Result>;
    runScheduledFetches(): Promise<void>;
    setApiKey(req: SetApiKeyRequest): Promise<Result_5>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateCategory(req: UpdateCategoryRequest): Promise<Result_4>;
    updateCategorySourceConfig(req: UpdateCategorySourceRequest): Promise<Result_3>;
    updateGlobalThreshold(threshold: Confidence): Promise<Result_2>;
    updateSourceConfig(req: UpdateSourceConfigRequest): Promise<Result_1>;
    voidPrediction(predictionId: bigint): Promise<Result>;
}
