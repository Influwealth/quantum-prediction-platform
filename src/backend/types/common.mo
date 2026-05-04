// Cross-cutting types shared across all domains
module {
  public type Timestamp = Int; // nanoseconds from Time.now()
  public type UserId = Principal;

  // Universal confidence score 0–100
  public type Confidence = Nat;

  // Data source identifiers
  public type SourceId = Text;

  // Category identifier
  public type CategoryId = Text;

  // Prediction outcome states
  public type OutcomeStatus = {
    #pending;
    #resolved : { correct : Bool; resolvedAt : Timestamp };
    #voided;
  };

  // Paginated result wrapper
  public type Page<T> = {
    items : [T];
    total : Nat;
    offset : Nat;
    limit : Nat;
  };

  // Audit log entry for config changes
  public type AuditEntry = {
    id : Nat;
    actor_ : UserId;
    timestamp : Timestamp;
    action : Text;   // e.g. "category.create", "source.toggle", "weight.update"
    detail : Text;   // human-readable description
  };

  // Generic error for public APIs
  public type ApiError = {
    #notFound : Text;
    #unauthorized;
    #invalidInput : Text;
    #externalApiError : Text;
  };

  public type Result<T> = { #ok : T; #err : ApiError };
};
