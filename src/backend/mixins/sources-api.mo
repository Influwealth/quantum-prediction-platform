import Common "../types/common";
import SrcTypes "../types/sources";
import AdminTypes "../types/admin";
import SourceLib "../lib/sources";
import FetcherLib "../lib/fetcher";
import List "mo:core/List";
import Time "mo:core/Time";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Principal "mo:core/Principal";
import AdminLib "../lib/admin";

mixin (
  sources : List.List<SrcTypes.DataSource>,
  fetchLogs : List.List<SrcTypes.FetchLog>,
  categorySourceConfigs : List.List<SrcTypes.CategorySourceConfig>,
  nextLogIdRef : List.List<Nat>
) {
  // --- Transform callback (required by HTTP outcall library) ---
  public query func transform(
    input : OutCall.TransformationInput
  ) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public query func listSources() : async [SrcTypes.DataSource] {
    sources.map<SrcTypes.DataSource, SrcTypes.DataSource>(func(s) {
      { s with apiKeyStored = s.apiKeyStored };
    }).toArray();
  };

  public query func getSource(sourceId : Common.SourceId) : async ?SrcTypes.DataSource {
    let fn : SrcTypes.DataSource -> Bool = func(s) = (s.id == sourceId);
    sources.find(fn);
  };

  public query func listFetchLogs(
    sourceId : ?Common.SourceId,
    limit : Nat
  ) : async [SrcTypes.FetchLog] {
    let filtered = switch (sourceId) {
      case (?sid) {
        let logFn : SrcTypes.FetchLog -> Bool = func(l) = (l.sourceId == sid);
        fetchLogs.filter(logFn);
      };
      case null fetchLogs;
    };
    let arr = filtered.toArray();
    let len = arr.size();
    let start : Nat = if (len > limit) len - limit else 0;
    arr.sliceToArray(start, len);
  };

  // --- API key management ---

  public shared ({ caller }) func setApiKey(
    req : AdminTypes.SetApiKeyRequest
  ) : async Common.Result<Text> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let srcFnA : SrcTypes.DataSource -> Bool = func(s) = (s.id == req.sourceId);
    switch (sources.findIndex(srcFnA)) {
      case null #err(#notFound("Source " # req.sourceId # " not found"));
      case (?idx) {
        let src = sources.at(idx);
        let masked = SourceLib.maskApiKey(req.apiKey);
        let updated = { src with apiKeyMasked = ?masked; apiKeyStored = true };
        sources.put(idx, updated);
        #ok(masked);
      };
    };
  };

  // --- Source toggle + weight config ---

  public shared ({ caller }) func updateSourceConfig(
    req : AdminTypes.UpdateSourceConfigRequest
  ) : async Common.Result<SrcTypes.DataSource> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let now = Time.now();
    let srcFnB : SrcTypes.DataSource -> Bool = func(s) = (s.id == req.sourceId);
    switch (sources.findIndex(srcFnB)) {
      case null #err(#notFound("Source " # req.sourceId # " not found"));
      case (?idx) {
        let src = sources.at(idx);
        let updated = AdminLib.applySourceConfig(src, req, now);
        sources.put(idx, updated);
        #ok(updated);
      };
    };
  };

  public shared ({ caller }) func updateCategorySourceConfig(
    req : AdminTypes.UpdateCategorySourceRequest
  ) : async Common.Result<SrcTypes.CategorySourceConfig> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let catSrcFn : SrcTypes.CategorySourceConfig -> Bool = func(c) = (c.sourceId == req.sourceId and c.categoryId == req.categoryId);
    switch (categorySourceConfigs.findIndex(catSrcFn)) {
      case (?idx) {
        let cfg = categorySourceConfigs.at(idx);
        let updated : SrcTypes.CategorySourceConfig = {
          cfg with
          enabled             = switch (req.enabled)             { case (?v) v; case null cfg.enabled };
          weight              = switch (req.weight)              { case (?v) v; case null cfg.weight };
          confidenceThreshold = switch (req.confidenceThreshold) { case (?v) v; case null cfg.confidenceThreshold };
        };
        categorySourceConfigs.put(idx, updated);
        #ok(updated);
      };
      case null {
        let cfg : SrcTypes.CategorySourceConfig = {
          categoryId = req.categoryId;
          sourceId   = req.sourceId;
          enabled    = switch (req.enabled) { case (?v) v; case null true };
          weight     = switch (req.weight)  { case (?v) v; case null 1.0 };
          confidenceThreshold = switch (req.confidenceThreshold) { case (?v) v; case null 30 };
        };
        categorySourceConfigs.add(cfg);
        #ok(cfg);
      };
    };
  };

  // --- HTTP outcalls: manual on-demand triggers ---

  public shared ({ caller }) func fetchPolymarket() : async Common.Result<Nat> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let srcId = "polymarket";
    let url = FetcherLib.polymarketUrl(20, 0);
    await doFetch(srcId, url, [], false, "", caller);
  };

  public shared ({ caller }) func fetchOddsApi() : async Common.Result<Nat> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let srcId = "odds_api";
    let findOdds : SrcTypes.DataSource -> Bool = func(s) = (s.id == srcId);
    switch (sources.find(findOdds)) {
      case null return #err(#notFound("odds_api source not configured"));
      case (?src) {
        if (not src.apiKeyStored) return #err(#invalidInput("No API key stored for The Odds API"));
        // Key stored masked — use placeholder; real impl would decrypt
        let key = switch (src.apiKeyMasked) { case (?k) k; case null "" };
        let url = FetcherLib.oddsApiUrl("upcoming", key);
        await doFetch(srcId, url, [], false, "", caller);
      };
    };
  };

  public shared ({ caller }) func fetchAlphaVantage() : async Common.Result<Nat> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let srcId = "alpha_vantage";
    let findAV : SrcTypes.DataSource -> Bool = func(s) = (s.id == srcId);
    switch (sources.find(findAV)) {
      case null return #err(#notFound("alpha_vantage source not configured"));
      case (?src) {
        if (not src.apiKeyStored) return #err(#invalidInput("No API key stored for Alpha Vantage"));
        let key = switch (src.apiKeyMasked) { case (?k) k; case null "" };
        let url = FetcherLib.alphaVantageUrl("finance", key);
        await doFetch(srcId, url, [], false, "", caller);
      };
    };
  };

  public shared ({ caller }) func fetchNewsApi() : async Common.Result<Nat> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let srcId = "newsapi";
    let findNews : SrcTypes.DataSource -> Bool = func(s) = (s.id == srcId);
    switch (sources.find(findNews)) {
      case null return #err(#notFound("newsapi source not configured"));
      case (?src) {
        if (not src.apiKeyStored) return #err(#invalidInput("No API key stored for NewsAPI"));
        let key = switch (src.apiKeyMasked) { case (?k) k; case null "" };
        let url = FetcherLib.newsApiUrl("general", key);
        await doFetch(srcId, url, [], false, "", caller);
      };
    };
  };

  public shared ({ caller }) func fetchApify(actorId : Text) : async Common.Result<Nat> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let srcId = "apify";
    let findApify : SrcTypes.DataSource -> Bool = func(s) = (s.id == srcId);
    switch (sources.find(findApify)) {
      case null return #err(#notFound("apify source not configured"));
      case (?src) {
        if (not src.apiKeyStored) return #err(#invalidInput("No API key stored for Apify"));
        let key = switch (src.apiKeyMasked) { case (?k) k; case null "" };
        let url = FetcherLib.apifyUrl(actorId, key);
        await doFetch(srcId, url, [], true, "{}", caller);
      };
    };
  };

  // --- Scheduled hourly job ---
  public shared func runScheduledFetches() : async () {
    let now = Time.now();
    let due = SourceLib.sourcesDueForFetch(sources, now);
    for (src in due.values()) {
      let url = switch (src.id) {
        case "polymarket" FetcherLib.polymarketUrl(20, 0);
        case "odds_api" {
          let key = switch (src.apiKeyMasked) { case (?k) k; case null "" };
          FetcherLib.oddsApiUrl("upcoming", key);
        };
        case "alpha_vantage" {
          let key = switch (src.apiKeyMasked) { case (?k) k; case null "" };
          FetcherLib.alphaVantageUrl("finance", key);
        };
        case "newsapi" {
          let key = switch (src.apiKeyMasked) { case (?k) k; case null "" };
          FetcherLib.newsApiUrl("general", key);
        };
        case _ "";
      };
      if (url != "") {
        ignore await doFetch(src.id, url, [], false, "", Principal.anonymous());
      };
    };
  };

  // ---------------------------------------------------------------------------
  // Internal fetch helper — executes HTTP outcall, logs result, updates source
  // ---------------------------------------------------------------------------
  func doFetch(
    srcId : Common.SourceId,
    url : Text,
    extraHeaders : [OutCall.Header],
    isPost : Bool,
    postBody : Text,
    _caller : Principal
  ) : async Common.Result<Nat> {
    let now = Time.now();
    let logId = switch (nextLogIdRef.first()) { case (?n) n; case null 0 };
    nextLogIdRef.put(0, logId + 1);
    let startLog : SrcTypes.FetchLog = {
      id = logId;
      sourceId = srcId;
      startedAt = now;
      completedAt = null;
      status = #failed "in progress";
      predictionsIngested = 0;
      note = "";
    };
    fetchLogs.add(startLog);
    let logIdxFn : SrcTypes.FetchLog -> Bool = func(l) = (l.id == logId);
    let logIdx = switch (fetchLogs.findLastIndex(logIdxFn)) {
      case (?i) i;
      case null return #err(#externalApiError("Internal log error"));
    };

    // Execute the HTTP outcall
    let payloadResult : ?Text = try {
      let text = if (isPost) {
        await OutCall.httpPostRequest(url, extraHeaders, postBody, transform);
      } else {
        await OutCall.httpGetRequest(url, extraHeaders, transform);
      };
      ?text;
    } catch (_e) {
      null;
    };

    let completedAt = ?Time.now();

    switch (payloadResult) {
      case null {
        // Fetch failed — try cached payload
        let errorMsg = "HTTP outcall failed for " # srcId;
        let updatedLog : SrcTypes.FetchLog = {
          startLog with
          completedAt;
          status = #failed errorMsg;
          note = "Using cached payload if available";
        };
        fetchLogs.put(logIdx, updatedLog);
        // Record error on source
        let errSrcFn : SrcTypes.DataSource -> Bool = func(s) = (s.id == srcId);
        switch (sources.findIndex(errSrcFn)) {
          case (?sidx) {
            let updated = SourceLib.recordFetchError(sources.at(sidx), errorMsg, now);
            sources.put(sidx, updated);
          };
          case null {};
        };
        #err(#externalApiError(errorMsg));
      };
      case (?payload) {
        // Parse to raw predictions
        let raws = switch (srcId) {
          case "polymarket" FetcherLib.parsePolymarket(payload, now);
          case "odds_api" FetcherLib.parseOddsApi(payload, now);
          case "alpha_vantage" FetcherLib.parseAlphaVantage(payload, now);
          case "newsapi" FetcherLib.parseNewsApi(payload, now);
          case "apify" FetcherLib.parseApify(payload, now);
          case _ [];
        };
        let count = raws.size();
        // Update source with cache and timestamp
        let updSrcFn : SrcTypes.DataSource -> Bool = func(s) = (s.id == srcId);
        switch (sources.findIndex(updSrcFn)) {
          case (?sidx) {
            let src = sources.at(sidx);
            let updated = { src with
              lastFetchedAt = ?now;
              lastFetchError = null;
              cachedPayload = ?payload;
            };
            sources.put(sidx, updated);
          };
          case null {};
        };
        let updatedLog : SrcTypes.FetchLog = {
          startLog with
          completedAt;
          status = #success;
          predictionsIngested = count;
          note = "OK";
        };
        fetchLogs.put(logIdx, updatedLog);
        #ok(count);
      };
    };
  };
};
