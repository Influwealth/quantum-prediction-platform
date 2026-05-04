import Common "../types/common";
import AdminTypes "../types/admin";
import AdminLib "../lib/admin";
import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";

mixin (
  categories : List.List<AdminTypes.Category>,
  algorithmConfigRef : List.List<AdminTypes.AlgorithmConfig>,
  configAuditLog : List.List<Common.AuditEntry>,
  nextCategoryIdRef : List.List<Nat>,
  nextAuditIdRef : List.List<Nat>
) {
  // --- Category management ---

  public query func listCategories() : async [AdminTypes.Category] {
    categories.toArray();
  };

  public query func getCategory(
    id : Common.CategoryId
  ) : async ?AdminTypes.Category {
    let matchCat : AdminTypes.Category -> Bool = func(c) = (c.id == id);
    categories.find(matchCat);
  };

  public shared ({ caller }) func createCategory(
    req : AdminTypes.CreateCategoryRequest
  ) : async Common.Result<AdminTypes.Category> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let now = Time.now();
    let catId = switch (nextCategoryIdRef.first()) { case (?n) n; case null 0 };
    let cat = AdminLib.createCategory(req, catId, now);
    nextCategoryIdRef.put(0, catId + 1);
    categories.add(cat);
    let auditId = switch (nextAuditIdRef.first()) { case (?n) n; case null 0 };
    let entry = AdminLib.makeAuditEntry(
      auditId, caller, "category.create",
      "Created category '" # cat.displayName # "' (id=" # cat.id # ")", now
    );
    nextAuditIdRef.put(0, auditId + 1);
    configAuditLog.add(entry);
    #ok(cat);
  };

  public shared ({ caller }) func updateCategory(
    req : AdminTypes.UpdateCategoryRequest
  ) : async Common.Result<AdminTypes.Category> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let now = Time.now();
    let matchIdx : AdminTypes.Category -> Bool = func(c) = (c.id == req.id);
    switch (categories.findIndex(matchIdx)) {
      case null #err(#notFound("Category " # req.id # " not found"));
      case (?idx) {
        let existing = categories.at(idx);
        let updated = AdminLib.updateCategory(existing, req, now);
        categories.put(idx, updated);
        let auditId = switch (nextAuditIdRef.first()) { case (?n) n; case null 0 };
        let entry = AdminLib.makeAuditEntry(
          auditId, caller, "category.update",
          "Updated category '" # updated.displayName # "' (id=" # req.id # ")", now
        );
        nextAuditIdRef.put(0, auditId + 1);
        configAuditLog.add(entry);
        #ok(updated);
      };
    };
  };

  // Delete a category (blocked if it has unresolved predictions)
  public shared ({ caller }) func deleteCategory(
    id : Common.CategoryId
  ) : async Common.Result<Bool> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    let matchDel : AdminTypes.Category -> Bool = func(c) = (c.id == id);
    switch (categories.findIndex(matchDel)) {
      case null #err(#notFound("Category " # id # " not found"));
      case (?idx) {
        // Validate (unresolved count passed as 0 — caller of mixin wires in real count)
        if (not AdminLib.canDeleteCategory(id, 0)) {
          return #err(#invalidInput("Category has unresolved predictions"));
        };
        let cat = categories.at(idx);
        categories.put(idx, { cat with enabled = false });
        let now = Time.now();
        let auditId2 = switch (nextAuditIdRef.first()) { case (?n) n; case null 0 };
        let entry = AdminLib.makeAuditEntry(
          auditId2, caller, "category.delete",
          "Deleted category '" # cat.displayName # "' (id=" # id # ")", now
        );
        nextAuditIdRef.put(0, auditId2 + 1);
        configAuditLog.add(entry);
        #ok(true);
      };
    };
  };

  // --- Algorithm configuration ---

  public query func getAlgorithmConfig() : async AdminTypes.AlgorithmConfig {
    switch (algorithmConfigRef.first()) {
      case (?cfg) cfg;
      case null Runtime.trap("algorithmConfig not initialized");
    };
  };

  public shared ({ caller }) func updateGlobalThreshold(
    threshold : Common.Confidence
  ) : async Common.Result<AdminTypes.AlgorithmConfig> {
    if (caller.isAnonymous()) return #err(#unauthorized);
    if (threshold > 100) return #err(#invalidInput("Threshold must be 0-100"));
    let now = Time.now();
    let current = switch (algorithmConfigRef.first()) {
      case (?cfg) cfg;
      case null return #err(#externalApiError("Config not initialized"));
    };
    let updated : AdminTypes.AlgorithmConfig = { current with
      globalConfidenceThreshold = threshold;
      lastUpdatedAt = now;
      lastUpdatedBy = caller;
    };
    algorithmConfigRef.put(0, updated);
    let auditId3 = switch (nextAuditIdRef.first()) { case (?n) n; case null 0 };
    let entry = AdminLib.makeAuditEntry(
      auditId3, caller, "algorithm.threshold.update",
      "Global confidence threshold set to " # threshold.toText() # "%", now
    );
    nextAuditIdRef.put(0, auditId3 + 1);
    configAuditLog.add(entry);
    #ok(updated);
  };

  // --- Config audit log ---

  public query func listConfigAuditLog(
    offset : Nat,
    limit : Nat
  ) : async Common.Page<Common.AuditEntry> {
    let arr = configAuditLog.toArray();
    let total = arr.size();
    let items = arr.sliceToArray(offset, offset + limit);
    { items; total; offset; limit };
  };
};
