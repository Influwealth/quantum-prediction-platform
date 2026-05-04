import Common "common";

module {
  // Prediction category
  public type Category = {
    id : Common.CategoryId;
    displayName : Text;
    description : Text;
    iconEmoji : Text;   // e.g. "⚽"
    enabled : Bool;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  // Algorithm / ensemble configuration snapshot
  public type AlgorithmConfig = {
    globalConfidenceThreshold : Common.Confidence; // platform-wide minimum
    ensembleStrategy : Text;  // "weighted_avg" (only value for now)
    lastUpdatedAt : Common.Timestamp;
    lastUpdatedBy : Common.UserId;
  };

  // Request shapes for admin update endpoints
  public type CreateCategoryRequest = {
    displayName : Text;
    description : Text;
    iconEmoji : Text;
  };

  public type UpdateCategoryRequest = {
    id : Common.CategoryId;
    displayName : ?Text;
    description : ?Text;
    iconEmoji : ?Text;
    enabled : ?Bool;
  };

  public type SetApiKeyRequest = {
    sourceId : Common.SourceId;
    apiKey : Text;  // full key; stored securely, never returned in full
  };

  public type UpdateSourceConfigRequest = {
    sourceId : Common.SourceId;
    enabled : ?Bool;
    weight : ?Float;
    confidenceThreshold : ?Common.Confidence;
  };

  public type UpdateCategorySourceRequest = {
    categoryId : Common.CategoryId;
    sourceId : Common.SourceId;
    enabled : ?Bool;
    weight : ?Float;
    confidenceThreshold : ?Common.Confidence;
  };
};
