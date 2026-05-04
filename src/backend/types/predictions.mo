import Common "common";

module {
  // A raw prediction record from a single source
  public type RawPrediction = {
    id : Nat;
    sourceId : Common.SourceId;
    categoryId : Common.CategoryId;
    eventId : Text;          // external event identifier
    eventTitle : Text;
    eventDescription : Text;
    predictedOutcome : Text;
    confidence : Common.Confidence; // 0–100
    rawPayload : Text;       // original JSON tunnelled to frontend
    fetchedAt : Common.Timestamp;
  };

  // Aggregated ensemble prediction combining multiple sources
  public type Prediction = {
    id : Nat;
    categoryId : Common.CategoryId;
    eventId : Text;
    eventTitle : Text;
    eventDescription : Text;
    predictedOutcome : Text;
    confidence : Common.Confidence; // weighted ensemble score 0–100
    sourcesContributing : [Common.SourceId];
    status : Common.OutcomeStatus;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
    tags : [Text];
  };

  // Immutable audit-trail entry for a prediction (append-only)
  public type PredictionAuditRecord = {
    predictionId : Nat;
    snapshotAt : Common.Timestamp;
    confidence : Common.Confidence;
    status : Common.OutcomeStatus;
    note : Text;
  };

  // Filters for audit trail queries
  public type AuditTrailFilter = {
    categoryId : ?Common.CategoryId;
    sourceId : ?Common.SourceId;
    fromTime : ?Common.Timestamp;
    toTime : ?Common.Timestamp;
    minConfidence : ?Common.Confidence;
    maxConfidence : ?Common.Confidence;
  };

  // Calibration bin (one of 10 buckets: 0–10, 10–20, …, 90–100)
  public type CalibrationBin = {
    bucketMin : Nat;   // 0, 10, 20 …
    bucketMax : Nat;   // 10, 20, 30 …
    totalPredictions : Nat;
    correctPredictions : Nat;
    actualAccuracy : Float; // 0.0–1.0
  };

  // Summary accuracy metrics per category
  public type AccuracySummary = {
    categoryId : Common.CategoryId;
    totalResolved : Nat;
    totalCorrect : Nat;
    winRate : Float;       // 0.0–1.0
    calibrationBins : [CalibrationBin];
  };
};
