import Common "../types/common";
import PredTypes "../types/predictions";
import List "mo:core/List";
import Float "mo:core/Float";
import Nat "mo:core/Nat";

module {
  // --- Ensemble Aggregation ---

  // Aggregate raw predictions from multiple sources into a single ensemble prediction.
  // Returns null if no predictions survive the confidence threshold filter.
  public func aggregate(
    raws : List.List<PredTypes.RawPrediction>,
    sourceWeights : [(Common.SourceId, Float)],
    globalThreshold : Common.Confidence
  ) : ?PredTypes.Prediction {
    // Filter by global threshold
    let eligible = raws.filter(func(r) { r.confidence >= globalThreshold });
    if (eligible.isEmpty()) return null;

    // Build weight lookup
    let weightLookup = sourceWeights;

    // Weighted average confidence
    var totalWeight : Float = 0.0;
    var weightedConf : Float = 0.0;
    var sourceIds : List.List<Common.SourceId> = List.empty();

    eligible.forEach(func(r : PredTypes.RawPrediction) {
      let w = switch (findWeight(weightLookup, r.sourceId)) {
        case (?wt) wt;
        case null 1.0;
      };
      totalWeight += w;
      weightedConf += w * r.confidence.toFloat();

      sourceIds.add(r.sourceId);
    });

    let ensembleConf : Common.Confidence = if (totalWeight == 0.0) 0 else {
      let raw = weightedConf / totalWeight;
      if (raw > 100.0) 100 else raw.toInt().toNat();
    };

    // Use first eligible prediction as representative event info
    let first = switch (eligible.first()) {
      case (?r) r;
      case null return null;
    };

    // Deduplicate source IDs using Set
    let seenArr = sourceIds.toArray();
    var deduped : [Common.SourceId] = [];
    for (sid in seenArr.values()) {
      if (deduped.find(func(s) = (s == sid)) == null) {
        deduped := deduped.concat([sid]);
      };
    };

    // nextId is set externally — use 0 as placeholder (caller replaces id)
    ?{
      id = 0;
      categoryId = first.categoryId;
      eventId = first.eventId;
      eventTitle = first.eventTitle;
      eventDescription = first.eventDescription;
      predictedOutcome = first.predictedOutcome;
      confidence = ensembleConf;
      sourcesContributing = deduped;
      status = #pending;
      createdAt = first.fetchedAt;
      updatedAt = first.fetchedAt;
      tags = [];
    };
  };

  // Helper: find weight for a source ID in the weight list
  func findWeight(weights : [(Common.SourceId, Float)], sourceId : Common.SourceId) : ?Float {
    for ((sid, w) in weights.values()) {
      if (sid == sourceId) return ?w;
    };
    null;
  };

  // --- Confidence Threshold Filter ---

  public func filterByThreshold(
    preds : List.List<PredTypes.RawPrediction>,
    threshold : Common.Confidence
  ) : List.List<PredTypes.RawPrediction> {
    preds.filter(func(r) { r.confidence >= threshold });
  };

  // --- Outcome Resolution ---

  public func resolve(
    pred : PredTypes.Prediction,
    correct : Bool,
    now : Common.Timestamp
  ) : PredTypes.Prediction {
    { pred with
      status = #resolved { correct; resolvedAt = now };
      updatedAt = now;
    };
  };

  // --- Accuracy Calculation ---

  public func buildAccuracySummary(
    allPredictions : List.List<PredTypes.Prediction>,
    categoryId : Common.CategoryId
  ) : PredTypes.AccuracySummary {
    let catPreds = allPredictions.filter(func(p) = (p.categoryId == categoryId));
    let resolved = catPreds.filter(func(p) {
      switch (p.status) { case (#resolved _) true; case _ false };
    });
    let totalResolved = resolved.size();
    var totalCorrect : Nat = 0;
    resolved.forEach(func(p : PredTypes.Prediction) {
      switch (p.status) {
        case (#resolved r) { if (r.correct) totalCorrect += 1 };
        case _ {};
      };
    });
    let winRate : Float = if (totalResolved == 0) 0.0
        else totalCorrect.toFloat() / totalResolved.toFloat();
    {
      categoryId;
      totalResolved;
      totalCorrect;
      winRate;
      calibrationBins = buildCalibrationBins(resolved);
    };
  };

  public func buildCalibrationBins(
    resolved : List.List<PredTypes.Prediction>
  ) : [PredTypes.CalibrationBin] {
    // 10 bins: [0,10), [10,20), ..., [90,100]
    var bins = List.tabulate<{ var total : Nat; var correct : Nat }>(10, func(_) = { var total = 0; var correct = 0 });
    resolved.forEach(func(p : PredTypes.Prediction) {
      let binIdx = if (p.confidence >= 100) 9 else p.confidence / 10;
      let b = bins.at(binIdx);
      b.total += 1;
      switch (p.status) {
        case (#resolved r) { if (r.correct) b.correct += 1 };
        case _ {};
      };
    });
    let result = List.tabulate<PredTypes.CalibrationBin>(10, func(i) {
      let b = bins.at(i);
      let actualAccuracy : Float = if (b.total == 0) 0.0
        else b.correct.toFloat() / b.total.toFloat();
      {
        bucketMin = i * 10;
        bucketMax = (i + 1) * 10;
        totalPredictions = b.total;
        correctPredictions = b.correct;
        actualAccuracy;
      };
    });
    result.toArray();
  };

  // --- Audit Trail ---

  public func snapshotAuditRecord(
    pred : PredTypes.Prediction,
    now : Common.Timestamp,
    note : Text
  ) : PredTypes.PredictionAuditRecord {
    {
      predictionId = pred.id;
      snapshotAt = now;
      confidence = pred.confidence;
      status = pred.status;
      note;
    };
  };

  func matchesFilter(
    rec : PredTypes.PredictionAuditRecord,
    allPredictions : List.List<PredTypes.Prediction>,
    filter : PredTypes.AuditTrailFilter
  ) : Bool {
    // Use pure boolean and-chain to avoid return-in-closure issues
    let catOk = switch (filter.categoryId) {
      case (?cid) {
        switch (allPredictions.find(func(p) = (p.id == rec.predictionId))) {
          case (?p) p.categoryId == cid;
          case null false;
        };
      };
      case null true;
    };
    let srcOk = switch (filter.sourceId) {
      case (?sid) {
        switch (allPredictions.find(func(p) = (p.id == rec.predictionId))) {
          case (?p) p.sourcesContributing.find(func(s) = (s == sid)) != null;
          case null false;
        };
      };
      case null true;
    };
    let fromOk = switch (filter.fromTime) {
      case (?ft) rec.snapshotAt >= ft;
      case null true;
    };
    let toOk = switch (filter.toTime) {
      case (?tt) rec.snapshotAt <= tt;
      case null true;
    };
    let minOk = switch (filter.minConfidence) {
      case (?mc) rec.confidence >= mc;
      case null true;
    };
    let maxOk = switch (filter.maxConfidence) {
      case (?mc) rec.confidence <= mc;
      case null true;
    };
    catOk and srcOk and fromOk and toOk and minOk and maxOk;
  };

  public func filterAuditTrail(
    records : List.List<PredTypes.PredictionAuditRecord>,
    allPredictions : List.List<PredTypes.Prediction>,
    filter : PredTypes.AuditTrailFilter
  ) : [PredTypes.PredictionAuditRecord] {
    let predFn : PredTypes.PredictionAuditRecord -> Bool = func(rec) = matchesFilter(rec, allPredictions, filter);
    records.filter(predFn).toArray();
  };
};
