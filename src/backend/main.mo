import List "mo:core/List";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import AdminTypes "types/admin";
import Common "types/common";
import PredTypes "types/predictions";
import SrcTypes "types/sources";
import PredictionsMixin "mixins/predictions-api";
import SourcesMixin "mixins/sources-api";
import AdminMixin "mixins/admin-api";

actor {
  // --- Stable state: predictions ---
  let predictions = List.empty<PredTypes.Prediction>();
  let auditRecords = List.empty<PredTypes.PredictionAuditRecord>();
  var nextPredId : Nat = 0;

  // --- Stable state: data sources ---
  let sources = List.empty<SrcTypes.DataSource>();
  let fetchLogs = List.empty<SrcTypes.FetchLog>();
  let categorySourceConfigs = List.empty<SrcTypes.CategorySourceConfig>();

  // --- Stable state: admin / categories ---
  let categories = List.empty<AdminTypes.Category>();
  let configAuditLog = List.empty<Common.AuditEntry>();
  let algorithmConfigRef = List.singleton<AdminTypes.AlgorithmConfig>({
    globalConfidenceThreshold = 30;
    ensembleStrategy = "weighted_avg";
    lastUpdatedAt = 0;
    lastUpdatedBy = Principal.anonymous();
  });
  var nextCategoryId : Nat = 0;
  var nextAuditId : Nat = 0;
  var nextLogId : Nat = 0;
  let nextCategoryIdRef = List.singleton<Nat>(0);
  let nextAuditIdRef = List.singleton<Nat>(0);
  let nextLogIdRef = List.singleton<Nat>(0);

  // --- Seed default data sources (on first run) ---
  if (sources.isEmpty()) {
    let now = Time.now();
    sources.add({
      id = "polymarket";
      displayName = "Polymarket";
      description = "World's largest prediction market — no API key required";
      requiresApiKey = false;
      apiKeyMasked = null;
      apiKeyStored = false;
      enabled = true;
      confidenceThreshold = 20;
      weight = 0.35;
      refreshSchedule = "hourly";
      lastFetchedAt = null;
      lastFetchError = null;
      cachedPayload = null;
    });
    sources.add({
      id = "odds_api";
      displayName = "The Odds API";
      description = "Real-time sports betting odds from 40+ bookmakers";
      requiresApiKey = true;
      apiKeyMasked = null;
      apiKeyStored = false;
      enabled = false;
      confidenceThreshold = 30;
      weight = 0.30;
      refreshSchedule = "hourly";
      lastFetchedAt = null;
      lastFetchError = null;
      cachedPayload = null;
    });
    sources.add({
      id = "alpha_vantage";
      displayName = "Alpha Vantage";
      description = "Financial market data and news sentiment analysis";
      requiresApiKey = true;
      apiKeyMasked = null;
      apiKeyStored = false;
      enabled = false;
      confidenceThreshold = 25;
      weight = 0.15;
      refreshSchedule = "2x_daily";
      lastFetchedAt = null;
      lastFetchError = null;
      cachedPayload = null;
    });
    sources.add({
      id = "newsapi";
      displayName = "NewsAPI";
      description = "Top news headlines for sentiment-driven event prediction";
      requiresApiKey = true;
      apiKeyMasked = null;
      apiKeyStored = false;
      enabled = false;
      confidenceThreshold = 20;
      weight = 0.10;
      refreshSchedule = "2x_daily";
      lastFetchedAt = null;
      lastFetchError = null;
      cachedPayload = null;
    });
    sources.add({
      id = "apify";
      displayName = "Apify";
      description = "Web scraping intelligence via Apify cloud actors";
      requiresApiKey = true;
      apiKeyMasked = null;
      apiKeyStored = false;
      enabled = false;
      confidenceThreshold = 20;
      weight = 0.10;
      refreshSchedule = "on_demand";
      lastFetchedAt = null;
      lastFetchError = null;
      cachedPayload = null;
    });
  };

  // --- Seed default categories (on first run) ---
  if (categories.isEmpty()) {
    let now = Time.now();
    categories.add({
      id = nextCategoryId.toText();
      displayName = "Sports";
      description = "Game results, player performance, championship outcomes";
      iconEmoji = "⚽";
      enabled = true;
      createdAt = now;
      updatedAt = now;
    });
    nextCategoryId += 1;
    categories.add({
      id = nextCategoryId.toText();
      displayName = "Politics";
      description = "Elections, policy decisions, geopolitical events";
      iconEmoji = "🗻";
      enabled = true;
      createdAt = now;
      updatedAt = now;
    });
    nextCategoryId += 1;
    categories.add({
      id = nextCategoryId.toText();
      displayName = "Finance";
      description = "Market movements, earnings, economic indicators";
      iconEmoji = "📈";
      enabled = true;
      createdAt = now;
      updatedAt = now;
    });
    nextCategoryId += 1;
    categories.add({
      id = nextCategoryId.toText();
      displayName = "General Events";
      description = "Technology, entertainment, science, and world events";
      iconEmoji = "🌍";
      enabled = true;
      createdAt = now;
      updatedAt = now;
    });
    nextCategoryId += 1;
  };

  // --- Mixin includes ---
  include PredictionsMixin(predictions, auditRecords, nextPredId);
  include SourcesMixin(sources, fetchLogs, categorySourceConfigs, nextLogIdRef);
  include AdminMixin(categories, algorithmConfigRef, configAuditLog, nextCategoryIdRef, nextAuditIdRef);
};
