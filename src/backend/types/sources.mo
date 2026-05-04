import Common "common";

module {
  // External data source definition
  public type DataSource = {
    id : Common.SourceId;        // e.g. "polymarket", "odds_api"
    displayName : Text;
    description : Text;
    requiresApiKey : Bool;
    // API key stored masked; last 4 chars visible to UI
    apiKeyMasked : ?Text;        // e.g. "****abcd"
    apiKeyStored : Bool;
    enabled : Bool;
    confidenceThreshold : Common.Confidence; // drop predictions below this
    weight : Float;              // ensemble weighting 0.0–1.0
    refreshSchedule : Text;      // "hourly" | "2x_daily" | "on_demand"
    lastFetchedAt : ?Common.Timestamp;
    lastFetchError : ?Text;
    cachedPayload : ?Text;       // last successful raw JSON
  };

  // Per-category source toggle
  public type CategorySourceConfig = {
    categoryId : Common.CategoryId;
    sourceId : Common.SourceId;
    enabled : Bool;
    weight : Float;              // override of global source weight for this category
    confidenceThreshold : Common.Confidence;
  };

  // Fetch job result logged per run
  public type FetchLog = {
    id : Nat;
    sourceId : Common.SourceId;
    startedAt : Common.Timestamp;
    completedAt : ?Common.Timestamp;
    status : { #success; #partialSuccess; #failed : Text };
    predictionsIngested : Nat;
    note : Text;
  };
};
