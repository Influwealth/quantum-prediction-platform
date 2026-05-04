import Common "../types/common";
import PredTypes "../types/predictions";
import PredLib "../lib/predictions";
import List "mo:core/List";
import Time "mo:core/Time";

mixin (
  predictions : List.List<PredTypes.Prediction>,
  auditRecords : List.List<PredTypes.PredictionAuditRecord>,
  nextPredId : Nat
) {
  // --- User-facing dashboard queries ---

  public query func listPredictions(
    categoryId : ?Common.CategoryId,
    offset : Nat,
    limit : Nat
  ) : async Common.Page<PredTypes.Prediction> {
    let filterFn : PredTypes.Prediction -> Bool = func(p) {
      switch (categoryId) {
        case (?cid) p.categoryId == cid;
        case null true;
      };
    };
    let filtered = predictions.filter(filterFn);
    let total = filtered.size();
    let items = filtered.toArray().sliceToArray(offset, offset + limit);
    { items; total; offset; limit };
  };

  public query func getPrediction(id : Nat) : async ?PredTypes.Prediction {
    predictions.find(func(p) = (p.id == id));
  };

  public query func queryAuditTrail(
    filter : PredTypes.AuditTrailFilter,
    offset : Nat,
    limit : Nat
  ) : async Common.Page<PredTypes.PredictionAuditRecord> {
    let matched = PredLib.filterAuditTrail(auditRecords, predictions, filter);
    let total = matched.size();
    let items = matched.sliceToArray(offset, offset + limit);
    { items; total; offset; limit };
  };

  public query func getCategoryAccuracy(
    categoryId : Common.CategoryId
  ) : async PredTypes.AccuracySummary {
    PredLib.buildAccuracySummary(predictions, categoryId);
  };

  public query func getGlobalCalibration() : async [PredTypes.CalibrationBin] {
    let resolvedFn : PredTypes.Prediction -> Bool = func(p) {
      switch (p.status) { case (#resolved _) true; case _ false };
    };
    let resolved = predictions.filter(resolvedFn);
    PredLib.buildCalibrationBins(resolved);
  };

  // --- Admin update functions ---

  public shared ({ caller }) func resolvePrediction(
    predictionId : Nat,
    correct : Bool
  ) : async Common.Result<PredTypes.Prediction> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let now = Time.now();
    switch (predictions.findIndex(func(p) = (p.id == predictionId))) {
      case null #err(#notFound("Prediction " # predictionId.toText() # " not found"));
      case (?idx) {
        let pred = predictions.at(idx);
        let updated = PredLib.resolve(pred, correct, now);
        predictions.put(idx, updated);
        auditRecords.add(PredLib.snapshotAuditRecord(updated, now, "resolved: correct=" # debug_show(correct)));
        #ok(updated);
      };
    };
  };

  public shared ({ caller }) func voidPrediction(
    predictionId : Nat
  ) : async Common.Result<PredTypes.Prediction> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let now = Time.now();
    switch (predictions.findIndex(func(p) = (p.id == predictionId))) {
      case null #err(#notFound("Prediction " # predictionId.toText() # " not found"));
      case (?idx) {
        let pred = predictions.at(idx);
        let updated = { pred with status = #voided; updatedAt = now };
        predictions.put(idx, updated);
        auditRecords.add(PredLib.snapshotAuditRecord(updated, now, "voided"));
        #ok(updated);
      };
    };
  };
};
