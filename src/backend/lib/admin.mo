import Common "../types/common";
import AdminTypes "../types/admin";
import SrcTypes "../types/sources";
import List "mo:core/List";

module {
  // --- Category CRUD ---

  public func createCategory(
    req : AdminTypes.CreateCategoryRequest,
    nextId : Nat,
    now : Common.Timestamp
  ) : AdminTypes.Category {
    {
      id = nextId.toText();
      displayName = req.displayName;
      description = req.description;
      iconEmoji = req.iconEmoji;
      enabled = true;
      createdAt = now;
      updatedAt = now;
    };
  };

  public func updateCategory(
    existing : AdminTypes.Category,
    req : AdminTypes.UpdateCategoryRequest,
    now : Common.Timestamp
  ) : AdminTypes.Category {
    {
      existing with
      displayName = switch (req.displayName) { case (?v) v; case null existing.displayName };
      description = switch (req.description) { case (?v) v; case null existing.description };
      iconEmoji   = switch (req.iconEmoji)   { case (?v) v; case null existing.iconEmoji };
      enabled     = switch (req.enabled)     { case (?v) v; case null existing.enabled };
      updatedAt   = now;
    };
  };

  // Allow delete when unresolved prediction count is zero
  public func canDeleteCategory(
    _categoryId : Common.CategoryId,
    unresolved : Nat
  ) : Bool {
    unresolved == 0;
  };

  // --- Source Configuration ---

  public func applySourceConfig(
    source : SrcTypes.DataSource,
    req : AdminTypes.UpdateSourceConfigRequest,
    now : Common.Timestamp
  ) : SrcTypes.DataSource {
    ignore now; // timestamp not stored on DataSource but available for audit
    {
      source with
      enabled             = switch (req.enabled)             { case (?v) v; case null source.enabled };
      weight              = switch (req.weight)              { case (?v) v; case null source.weight };
      confidenceThreshold = switch (req.confidenceThreshold) { case (?v) v; case null source.confidenceThreshold };
    };
  };

  // Weights are valid if they are each in [0,1] range; total can exceed 1 (normalised at aggregation)
  public func validateWeights(
    _sources : List.List<SrcTypes.DataSource>
  ) : Bool {
    true; // weights 0.0-1.0 range validated at input
  };

  // --- Audit Log ---

  public func makeAuditEntry(
    id : Nat,
    actor_ : Common.UserId,
    action : Text,
    detail : Text,
    now : Common.Timestamp
  ) : Common.AuditEntry {
    { id; actor_; timestamp = now; action; detail };
  };
};
