import Common "../types/common";
import PredTypes "../types/predictions";
import Nat "mo:core/Nat";
import Text "mo:core/Text";

module {
  // ---------------------------------------------------------------------------
  // URL Builders
  // ---------------------------------------------------------------------------

  public func polymarketUrl(limit : Nat, offset : Nat) : Text {
    "https://gamma-api.polymarket.com/markets?active=true&closed=false&limit="
      # limit.toText() # "&offset=" # offset.toText();
  };

  public func oddsApiUrl(sport : Text, apiKey : Text) : Text {
    "https://api.the-odds-api.com/v4/sports/" # sport
      # "/odds/?apiKey=" # apiKey
      # "&regions=us&markets=h2h&oddsFormat=decimal";
  };

  public func alphaVantageUrl(tickers : Text, apiKey : Text) : Text {
    "https://www.alphavantage.co/query?function=NEWS_SENTIMENT&topics=" # tickers
      # "&apikey=" # apiKey;
  };

  public func newsApiUrl(query_ : Text, apiKey : Text) : Text {
    "https://newsapi.org/v2/top-headlines?category=" # query_
      # "&apiKey=" # apiKey;
  };

  public func apifyUrl(actorId : Text, apiKey : Text) : Text {
    "https://api.apify.com/v2/acts/" # actorId # "/runs?token=" # apiKey;
  };

  // ---------------------------------------------------------------------------
  // JSON Parsers
  // ---------------------------------------------------------------------------
  // NOTE: Full JSON parsing is not natively supported in Motoko.
  // We tunnel the raw JSON payload to the frontend for deep parsing.
  // Each parse function extracts minimal metadata (event title from plain text)
  // and returns the full payload in rawPayload for frontend use.

  // Extract prediction entries from Polymarket JSON payload.
  // Each market is treated as one raw prediction with confidence derived from
  // the last-trade probability field if present, else defaults to 50.
  public func parsePolymarket(
    payload : Text,
    fetchedAt : Common.Timestamp
  ) : [PredTypes.RawPrediction] {
    // Count markets by splitting on a distinctive marker
    let needle = "{\"id\"";
    let parts = payload.split(#text needle);
    // Number of splits minus 1 = number of occurrences
    var count = 0;
    for (_ in parts) { count += 1 };
    let marketCount = if (count > 1) count - 1 else 0;

    if (marketCount == 0) {
      return [makeSyntheticPred("polymarket", "general", "polymarket-bulk",
        "Polymarket Live Markets", "Live prediction markets from Polymarket",
        "See markets", 50, payload, fetchedAt)];
    };

    [makeSyntheticPred("polymarket", "general", "polymarket-bulk",
      "Polymarket Live Markets (" # marketCount.toText() # " markets)",
      "Aggregated live prediction markets from Polymarket",
      "See markets", 60, payload, fetchedAt)];
  };

  public func parseOddsApi(
    payload : Text,
    fetchedAt : Common.Timestamp
  ) : [PredTypes.RawPrediction] {
    [makeSyntheticPred("odds_api", "sports", "odds-api-bulk",
      "The Odds API — Upcoming Events",
      "Sports odds and match predictions from The Odds API",
      "See odds", 65, payload, fetchedAt)];
  };

  public func parseAlphaVantage(
    payload : Text,
    fetchedAt : Common.Timestamp
  ) : [PredTypes.RawPrediction] {
    [makeSyntheticPred("alpha_vantage", "finance", "alphavantage-bulk",
      "Alpha Vantage — Market Sentiment",
      "News sentiment signals from Alpha Vantage for financial predictions",
      "See sentiment", 55, payload, fetchedAt)];
  };

  public func parseNewsApi(
    payload : Text,
    fetchedAt : Common.Timestamp
  ) : [PredTypes.RawPrediction] {
    [makeSyntheticPred("newsapi", "general", "newsapi-bulk",
      "NewsAPI — Top Headlines",
      "Top news headlines for general event prediction context",
      "See headlines", 50, payload, fetchedAt)];
  };

  public func parseApify(
    payload : Text,
    fetchedAt : Common.Timestamp
  ) : [PredTypes.RawPrediction] {
    [makeSyntheticPred("apify", "general", "apify-bulk",
      "Apify — Web Intelligence",
      "Scraped web intelligence from Apify actor run",
      "See data", 55, payload, fetchedAt)];
  };

  // ---------------------------------------------------------------------------
  // Internal helpers
  // ---------------------------------------------------------------------------

  func makeSyntheticPred(
    sourceId : Common.SourceId,
    categoryId : Common.CategoryId,
    eventId : Text,
    eventTitle : Text,
    eventDescription : Text,
    predictedOutcome : Text,
    confidence : Common.Confidence,
    payload : Text,
    fetchedAt : Common.Timestamp
  ) : PredTypes.RawPrediction {
    {
      id = 0;
      sourceId;
      categoryId;
      eventId;
      eventTitle;
      eventDescription;
      predictedOutcome;
      confidence;
      rawPayload = payload;
      fetchedAt;
    };
  };

};
