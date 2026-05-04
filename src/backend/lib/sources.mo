import Common "../types/common";
import SrcTypes "../types/sources";
import List "mo:core/List";
import Text "mo:core/Text";
import Array "mo:core/Array";

module {
  // --- API Key Management ---

  // Returns masked key: "****" + last 4 chars (or the whole key if short)
  public func maskApiKey(key : Text) : Text {
    let chars = key.toArray();
    let len = chars.size();
    if (len <= 4) {
      "****";
    } else {
      let suffix = Text.fromIter(chars.sliceToArray(len - 4, len).values());
      "****" # suffix;
    };
  };

  // --- Fetch Scheduling ---

  // Determine which sources are due for a fetch.
  // "hourly" = due if lastFetchedAt is null or > 1 hour ago.
  // "on_demand" = never auto-scheduled.
  public func sourcesDueForFetch(
    sources : List.List<SrcTypes.DataSource>,
    now : Common.Timestamp
  ) : [SrcTypes.DataSource] {
    let oneHour : Common.Timestamp = 3_600_000_000_000;
    let twiceDaily : Common.Timestamp = 43_200_000_000_000;
    let dueFilter : SrcTypes.DataSource -> Bool = func(s) = isDue(s, now, oneHour, twiceDaily);
    sources.filter(dueFilter).toArray();
  };

  func isDue(
    s : SrcTypes.DataSource,
    now : Common.Timestamp,
    oneHour : Common.Timestamp,
    twiceDaily : Common.Timestamp
  ) : Bool {
    if (not s.enabled) return false;
    switch (s.refreshSchedule) {
      case "on_demand" false;
      case "hourly" {
        switch (s.lastFetchedAt) {
          case null true;
          case (?last) (now - last) >= oneHour;
        };
      };
      case "2x_daily" {
        switch (s.lastFetchedAt) {
          case null true;
          case (?last) (now - last) >= twiceDaily;
        };
      };
      case _ false;
    };
  };

  // --- Graceful Fallback ---

  public func getCachedPayload(source : SrcTypes.DataSource) : ?Text {
    source.cachedPayload;
  };

  public func recordFetchError(
    source : SrcTypes.DataSource,
    errorMsg : Text,
    now : Common.Timestamp
  ) : SrcTypes.DataSource {
    { source with
      lastFetchedAt = ?now;
      lastFetchError = ?errorMsg;
    };
  };

  // --- Source Weight Lookup ---

  public func effectiveWeight(
    sourceId : Common.SourceId,
    categoryId : Common.CategoryId,
    globalSources : List.List<SrcTypes.DataSource>,
    categoryOverrides : List.List<SrcTypes.CategorySourceConfig>
  ) : Float {
    let overrideFilter : SrcTypes.CategorySourceConfig -> Bool =
      func(c) = (c.sourceId == sourceId and c.categoryId == categoryId);
    switch (categoryOverrides.find(overrideFilter)) {
      case (?cfg) cfg.weight;
      case null {
        let srcFilter : SrcTypes.DataSource -> Bool = func(s) = (s.id == sourceId);
        switch (globalSources.find(srcFilter)) {
          case (?s) s.weight;
          case null 1.0;
        };
      };
    };
  };

  public func buildWeightMap(
    sourceIds : [Common.SourceId],
    categoryId : Common.CategoryId,
    globalSources : List.List<SrcTypes.DataSource>,
    categoryOverrides : List.List<SrcTypes.CategorySourceConfig>
  ) : [(Common.SourceId, Float)] {
    sourceIds.map<Common.SourceId, (Common.SourceId, Float)>(func(sid) {
      (sid, effectiveWeight(sid, categoryId, globalSources, categoryOverrides));
    });
  };
};
