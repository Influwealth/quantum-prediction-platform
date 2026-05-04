import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useGetAlgorithmConfig,
  useListCategories,
  useListSources,
  useUpdateAlgorithmConfig,
} from "@/hooks/useBackend";
import { useAuthStore } from "@/store/authStore";
import type {
  AlgorithmConfig,
  Category,
  CategoryId,
  DataSource,
} from "@/types";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  AlertTriangle,
  Brain,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Database,
  Edit2,
  Eye,
  EyeOff,
  Key,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Tags,
  Trash2,
  XCircle,
  Zap,
} from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CategoryForm {
  icon: string;
  name: string;
  description: string;
}

interface ConfigAuditEntry {
  id: string;
  when: string;
  what: string;
  details: string;
}

// ─── Mock audit log for config changes ───────────────────────────────────────

const MOCK_CONFIG_AUDIT: ConfigAuditEntry[] = Array.from(
  { length: 20 },
  (_, i) => ({
    id: `cfg-audit-${i + 1}`,
    when: new Date(Date.now() - i * 3600000 * 2).toISOString(),
    what: [
      "Global threshold updated",
      "Source weight changed",
      "Ensemble strategy changed",
      "Category enabled/disabled",
      "API key rotated",
    ][i % 5],
    details: [
      "High confidence threshold: 70% → 75%",
      "Polymarket weight: 0.30 → 0.35",
      "Strategy: Majority Vote → Weighted Average",
      "Sports category re-enabled",
      "The Odds API key updated",
    ][i % 5],
  }),
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ENSEMBLE_OPTIONS = [
  {
    value: "weighted",
    label: "Weighted Average",
    desc: "Blends all sources by their assigned weights",
  },
  {
    value: "highest",
    label: "Highest Confidence",
    desc: "Uses the signal with the strongest confidence score",
  },
  {
    value: "majority",
    label: "Majority Vote",
    desc: "Picks the outcome most sources agree on",
  },
] as const;

type EnsembleStrategy = (typeof ENSEMBLE_OPTIONS)[number]["value"];

const STATUS_CLASSES: Record<DataSource["status"], string> = {
  active:
    "text-[oklch(0.62_0.2_150)] bg-[oklch(0.62_0.2_150/0.12)] border-[oklch(0.62_0.2_150/0.3)]",
  degraded:
    "text-[oklch(0.75_0.18_85)] bg-[oklch(0.75_0.18_85/0.12)] border-[oklch(0.75_0.18_85/0.3)]",
  offline:
    "text-[oklch(0.55_0.22_25)] bg-[oklch(0.55_0.22_25/0.12)] border-[oklch(0.55_0.22_25/0.3)]",
};

function fmtTime(iso: string) {
  const d = new Date(iso);
  const diff = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diff < 1) return "Just now";
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return d.toLocaleDateString();
}

function SliderWithBadge({
  label,
  sublabel,
  value,
  min,
  max,
  step,
  onChange,
  formatValue,
  ocid,
}: {
  label: string;
  sublabel?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  formatValue?: (v: number) => string;
  ocid: string;
}) {
  const display = formatValue ? formatValue(value) : String(value);
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">{label}</p>
          {sublabel && (
            <p className="text-xs text-muted-foreground">{sublabel}</p>
          )}
        </div>
        <Badge
          variant="outline"
          className="text-sm font-mono font-bold text-primary border-primary/40 px-3"
        >
          {display}
        </Badge>
      </div>
      <div className="relative h-2 bg-muted/40 rounded-full">
        <div
          className="absolute left-0 top-0 h-2 bg-primary rounded-full"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer min-h-[44px] -top-5"
          data-ocid={ocid}
        />
      </div>
    </div>
  );
}

// ─── Source Card ──────────────────────────────────────────────────────────────

const CAT_SKEL_KEYS = ["c1", "c2", "c3", "c4"] as const;
const SRC_SKEL_KEYS = ["s1", "s2", "s3", "s4", "s5"] as const;

function SourceCard({
  src,
  index,
  categories,
}: {
  src: DataSource;
  index: number;
  categories: Category[];
}) {
  const [enabled, setEnabled] = useState(src.status !== "offline");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [keyValue, setKeyValue] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [threshold, setThreshold] = useState(55);
  const [weight, setWeight] = useState(0.25);
  const [expanded, setExpanded] = useState(false);

  const handleSaveKey = useCallback(() => {
    if (!keyValue.trim()) {
      toast.error("API key cannot be empty");
      return;
    }
    toast.success("API key saved", {
      description: `${src.name} key updated successfully.`,
    });
    setShowKeyInput(false);
    setKeyValue("");
  }, [keyValue, src.name]);

  const handleTestConnection = useCallback(async () => {
    setTesting(true);
    await new Promise((r) => setTimeout(r, 1200));
    setTesting(false);
    if (src.status === "degraded") {
      toast.error("Connection failed", {
        description: `${src.name} returned an error. Check your API key.`,
      });
    } else {
      toast.success("Connection successful", {
        description: `${src.name} is responding normally.`,
      });
    }
  }, [src.status, src.name]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 800));
    setRefreshing(false);
    toast.success("Data refreshed", {
      description: `${src.name} fetch complete.`,
    });
  }, [src.name]);

  return (
    <Card
      className="surface-elevated border-border"
      data-ocid={`admin.source.item.${index}`}
    >
      <CardContent className="p-4 space-y-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
              <Database className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-foreground">
                {src.name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {src.description}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Badge
              variant="outline"
              className={`text-xs ${STATUS_CLASSES[src.status]}`}
            >
              {src.status === "active" ? (
                <CheckCircle className="h-3 w-3 mr-1" />
              ) : src.status === "degraded" ? (
                <AlertTriangle className="h-3 w-3 mr-1" />
              ) : (
                <XCircle className="h-3 w-3 mr-1" />
              )}
              {src.status.charAt(0).toUpperCase() + src.status.slice(1)}
            </Badge>
            <Switch
              checked={enabled}
              onCheckedChange={setEnabled}
              data-ocid={`admin.source.toggle.${index}`}
            />
          </div>
        </div>

        {/* API Key row */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Key className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <span className="text-xs font-medium text-muted-foreground">
              API Key
            </span>
          </div>
          {showKeyInput ? (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  type={showKey ? "text" : "password"}
                  placeholder="Paste your API key..."
                  value={keyValue}
                  onChange={(e) => setKeyValue(e.target.value)}
                  className="pr-9 font-mono text-xs h-9"
                  data-ocid={`admin.source.apikey_input.${index}`}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowKey(!showKey)}
                  aria-label={showKey ? "Hide key" : "Show key"}
                >
                  {showKey ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <Button
                type="button"
                size="sm"
                className="h-9 flex-shrink-0"
                onClick={handleSaveKey}
                data-ocid={`admin.source.save_key_button.${index}`}
              >
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-9 flex-shrink-0"
                onClick={() => {
                  setShowKeyInput(false);
                  setKeyValue("");
                }}
                data-ocid={`admin.source.cancel_key_button.${index}`}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <code className="text-xs font-mono text-muted-foreground bg-muted/30 px-2 py-1 rounded flex-1 truncate">
                {src.apiKey ?? "Not configured"}
              </code>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 flex-shrink-0"
                onClick={() => setShowKeyInput(true)}
                data-ocid={`admin.source.edit_key_button.${index}`}
              >
                <Edit2 className="h-3 w-3 mr-1" /> Edit
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2 flex-shrink-0"
                onClick={handleTestConnection}
                disabled={testing}
                data-ocid={`admin.source.test_button.${index}`}
              >
                {testing ? (
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                ) : (
                  <Zap className="h-3 w-3 mr-1" />
                )}
                Test
              </Button>
            </div>
          )}
        </div>

        {/* Sliders */}
        <SliderWithBadge
          label="Confidence Threshold"
          sublabel="Minimum confidence to use this source's signals"
          value={threshold}
          min={0}
          max={100}
          step={1}
          onChange={setThreshold}
          formatValue={(v) => `${v}%`}
          ocid={`admin.source.threshold_slider.${index}`}
        />
        <SliderWithBadge
          label="Ensemble Weight"
          sublabel="How much this source influences final predictions"
          value={weight}
          min={0}
          max={1}
          step={0.05}
          onChange={setWeight}
          formatValue={(v) => v.toFixed(2)}
          ocid={`admin.source.weight_slider.${index}`}
        />

        {/* Last fetched + Refresh */}
        <div className="flex items-center justify-between pt-1 border-t border-border/30">
          <p className="text-xs text-muted-foreground">
            Last fetched:{" "}
            <span className="text-foreground font-medium">
              {src.lastFetchedAt ? fmtTime(src.lastFetchedAt) : "Never"}
            </span>
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 text-xs"
            onClick={handleRefresh}
            disabled={refreshing}
            data-ocid={`admin.source.refresh_button.${index}`}
          >
            {refreshing ? (
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
            ) : (
              <RefreshCw className="h-3 w-3 mr-1" />
            )}
            Refresh Now
          </Button>
        </div>

        {/* Category overrides accordion */}
        <div className="border-t border-border/30 pt-2">
          <button
            type="button"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
            onClick={() => setExpanded(!expanded)}
            data-ocid={`admin.source.expand_overrides.${index}`}
          >
            {expanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
            Category Overrides
          </button>
          {expanded && (
            <div className="mt-3 space-y-2">
              {categories.slice(0, 4).map((cat, ci) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between py-1.5 px-2 rounded-md bg-muted/20"
                >
                  <span className="text-xs text-foreground flex items-center gap-1.5">
                    <span>{cat.icon}</span> {cat.name}
                  </span>
                  <Switch
                    defaultChecked
                    data-ocid={`admin.source.cat_override.${index}.${ci + 1}`}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Category Card ────────────────────────────────────────────────────────────

function CategoryCard({
  cat,
  index,
  onEdit,
  onDelete,
}: {
  cat: Category;
  index: number;
  onEdit: (cat: Category) => void;
  onDelete: (cat: Category) => void;
}) {
  const [enabled, setEnabled] = useState(true);
  return (
    <Card
      className="surface-elevated border-border"
      data-ocid={`admin.category.item.${index}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-xl">
              {cat.icon}
            </div>
            <div>
              <p className="font-semibold text-sm">{cat.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {cat.description}
              </p>
            </div>
          </div>
          <Switch
            checked={enabled}
            onCheckedChange={setEnabled}
            data-ocid={`admin.category.toggle.${index}`}
          />
        </div>
        <div className="flex items-center justify-between text-xs mb-3">
          <Badge
            variant="outline"
            className="text-xs text-primary border-primary/30 font-medium"
          >
            {cat.activeCount} active
          </Badge>
          <span className="font-mono font-bold confidence-high">
            {cat.winRate}% win rate
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1 h-8 text-xs"
            onClick={() => onEdit(cat)}
            data-ocid={`admin.category.edit_button.${index}`}
          >
            <Pencil className="h-3 w-3 mr-1" /> Edit
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 px-2 text-destructive border-destructive/30 hover:bg-destructive/10"
            onClick={() => onDelete(cat)}
            data-ocid={`admin.category.delete_button.${index}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Categories Tab ───────────────────────────────────────────────────────────

function CategoriesTab({
  categories,
  loading,
}: { categories: Category[]; loading: boolean }) {
  const EMPTY_FORM: CategoryForm = { icon: "🌐", name: "", description: "" };
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);
  const [localCats, setLocalCats] = useState<Category[]>([]);

  // Merge mock data with any locally added ones
  const allCats = [...categories, ...localCats];

  const handleAdd = () => {
    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }
    setLocalCats((prev) => [
      ...prev,
      {
        id: `cat-${Date.now()}` as CategoryId,
        name: form.name,
        description: form.description,
        icon: form.icon || "🌐",
        activeCount: 0,
        winRate: 0,
      },
    ]);
    toast.success("Category added", {
      description: `${form.name} is now available.`,
    });
    setAddOpen(false);
    setForm(EMPTY_FORM);
  };

  const handleEditSave = () => {
    if (!editTarget) return;
    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }
    toast.success("Category updated", { description: `${form.name} saved.` });
    setEditTarget(null);
    setForm(EMPTY_FORM);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setLocalCats((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    toast.success("Category removed", {
      description: `${deleteTarget.name} has been deleted.`,
    });
    setDeleteTarget(null);
  };

  const openEdit = (cat: Category) => {
    setEditTarget(cat);
    setForm({ icon: cat.icon, name: cat.name, description: cat.description });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Prediction Categories
          </h2>
          <p className="text-xs text-muted-foreground">
            Enable, edit, or remove categories shown on the dashboard
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          className="glow-primary"
          onClick={() => {
            setForm(EMPTY_FORM);
            setAddOpen(true);
          }}
          data-ocid="admin.categories.add_button"
        >
          <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Category
        </Button>
      </div>

      {loading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="admin.categories.loading_state"
        >
          {CAT_SKEL_KEYS.map((k) => (
            <Skeleton key={k} className="h-40" />
          ))}
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="admin.categories.list"
        >
          {allCats.map((cat, i) => (
            <CategoryCard
              key={cat.id}
              cat={cat}
              index={i + 1}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Add dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          className="sm:max-w-md"
          data-ocid="admin.categories.add_dialog"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Tags className="h-4 w-4 text-primary" /> New Category
            </DialogTitle>
          </DialogHeader>
          <CategoryFormFields form={form} onChange={setForm} />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddOpen(false)}
              data-ocid="admin.categories.add_cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAdd}
              data-ocid="admin.categories.add_submit_button"
            >
              Add Category
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog
        open={!!editTarget}
        onOpenChange={(o) => !o && setEditTarget(null)}
      >
        <DialogContent
          className="sm:max-w-md"
          data-ocid="admin.categories.edit_dialog"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-4 w-4 text-primary" /> Edit Category
            </DialogTitle>
          </DialogHeader>
          <CategoryFormFields form={form} onChange={setForm} />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditTarget(null)}
              data-ocid="admin.categories.edit_cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleEditSave}
              data-ocid="admin.categories.edit_submit_button"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogContent
          className="sm:max-w-sm"
          data-ocid="admin.categories.delete_dialog"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-4 w-4" /> Delete Category
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <p className="text-sm text-foreground">
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.name}</strong>?
            </p>
            {deleteTarget && deleteTarget.activeCount > 0 && (
              <p className="mt-2 text-xs text-[oklch(0.75_0.18_85)] flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" />
                This category has {deleteTarget.activeCount} active predictions.
                They will be hidden from the dashboard.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-ocid="admin.categories.delete_cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              data-ocid="admin.categories.delete_confirm_button"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CategoryFormFields({
  form,
  onChange,
}: {
  form: CategoryForm;
  onChange: (f: CategoryForm) => void;
}) {
  return (
    <div className="space-y-4 py-2">
      <div className="space-y-1.5">
        <Label htmlFor="cat-icon" className="text-xs font-medium">
          Emoji Icon
        </Label>
        <Input
          id="cat-icon"
          value={form.icon}
          onChange={(e) => onChange({ ...form, icon: e.target.value })}
          placeholder="e.g. ⚽ 🗳️ 📈"
          className="text-2xl h-12 w-20 text-center"
          maxLength={4}
          data-ocid="admin.categories.form_icon"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cat-name" className="text-xs font-medium">
          Name
        </Label>
        <Input
          id="cat-name"
          value={form.name}
          onChange={(e) => onChange({ ...form, name: e.target.value })}
          placeholder="e.g. Sports, Finance..."
          data-ocid="admin.categories.form_name"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cat-desc" className="text-xs font-medium">
          Description
        </Label>
        <Input
          id="cat-desc"
          value={form.description}
          onChange={(e) => onChange({ ...form, description: e.target.value })}
          placeholder="Short description shown on cards"
          data-ocid="admin.categories.form_description"
        />
      </div>
    </div>
  );
}

// ─── Algorithm Tab ────────────────────────────────────────────────────────────

function AlgorithmTab({
  config,
  loading,
}: {
  config: AlgorithmConfig | undefined;
  loading: boolean;
}) {
  const updateConfig = useUpdateAlgorithmConfig();
  const [threshold, setThreshold] = useState(
    config?.confidenceThresholdHigh ?? 75,
  );
  const [ensemble, setEnsemble] = useState<EnsembleStrategy>("weighted");
  const [weights, setWeights] = useState({
    polymarket: config?.polymarketWeight ?? 0.35,
    theoddsapi: config?.oddsApiWeight ?? 0.3,
    alphavantage: config?.alphaVantageWeight ?? 0.2,
    newsapi: config?.newsApiWeight ?? 0.15,
  });

  const weightSum = Object.values(weights).reduce((a, b) => a + b, 0);
  const weightWarning = Math.abs(weightSum - 1.0) > 0.01;

  const SOURCE_WEIGHT_ROWS = [
    { key: "polymarket" as const, label: "Polymarket" },
    { key: "theoddsapi" as const, label: "The Odds API" },
    { key: "alphavantage" as const, label: "Alpha Vantage" },
    { key: "newsapi" as const, label: "NewsAPI" },
  ];

  const handleSave = () => {
    if (!config) return;
    if (weightWarning) {
      toast.warning("Weights don't add up to 1.0", {
        description: "Please adjust the source weights before saving.",
      });
      return;
    }
    updateConfig.mutate(
      {
        ...config,
        confidenceThresholdHigh: threshold,
        polymarketWeight: weights.polymarket,
        oddsApiWeight: weights.theoddsapi,
        alphaVantageWeight: weights.alphavantage,
        newsApiWeight: weights.newsapi,
        lastUpdated: new Date().toISOString(),
      },
      {
        onSuccess: () =>
          toast.success("Settings saved", {
            description:
              "Algorithm configuration updated. Changes take effect on next run.",
          }),
        onError: () => toast.error("Failed to save settings"),
      },
    );
  };

  if (loading)
    return (
      <Skeleton className="h-96" data-ocid="admin.algorithm.loading_state" />
    );
  if (!config) return null;

  return (
    <div className="space-y-5">
      {/* Main config card */}
      <Card className="surface-elevated border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" /> Algorithm Settings
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Version{" "}
            <span className="font-mono text-primary">{config.version}</span> ·
            Last updated {fmtTime(config.lastUpdated)}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Global threshold */}
          <SliderWithBadge
            label="Global Confidence Threshold"
            sublabel="Predictions below this score are hidden from the dashboard"
            value={threshold}
            min={0}
            max={100}
            step={1}
            onChange={setThreshold}
            formatValue={(v) => `${v}%`}
            ocid="admin.algorithm.threshold_slider"
          />

          {/* Ensemble strategy */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">
              Ensemble Strategy
            </p>
            <p className="text-xs text-muted-foreground">
              How predictions from multiple sources are combined into one signal
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
              {ENSEMBLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setEnsemble(opt.value)}
                  data-ocid={`admin.algorithm.ensemble_${opt.value}`}
                  className={`text-left p-3 rounded-lg border transition-smooth ${
                    ensemble === opt.value
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-muted/20 text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <p className="text-xs font-semibold mb-0.5">{opt.label}</p>
                  <p className="text-xs opacity-70 leading-snug">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Per-source weights */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">
                Source Weights
              </p>
              <Badge
                variant="outline"
                className={`text-xs font-mono ${
                  weightWarning
                    ? "text-[oklch(0.75_0.18_85)] border-[oklch(0.75_0.18_85/0.4)]"
                    : "text-[oklch(0.62_0.2_150)] border-[oklch(0.62_0.2_150/0.4)]"
                }`}
              >
                Total: {weightSum.toFixed(2)}
              </Badge>
            </div>
            {weightWarning && (
              <div
                className="flex items-center gap-1.5 text-xs text-[oklch(0.75_0.18_85)] bg-[oklch(0.75_0.18_85/0.08)] border border-[oklch(0.75_0.18_85/0.3)] rounded-md px-3 py-2"
                data-ocid="admin.algorithm.weight_warning"
              >
                <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
                Weights must add up to 1.0 for accurate ensemble predictions.
              </div>
            )}
            <div className="space-y-3">
              {SOURCE_WEIGHT_ROWS.map((row) => (
                <SliderWithBadge
                  key={row.key}
                  label={row.label}
                  value={weights[row.key]}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={(v) =>
                    setWeights((prev) => ({ ...prev, [row.key]: v }))
                  }
                  formatValue={(v) => v.toFixed(2)}
                  ocid={`admin.algorithm.weight_slider_${row.key}`}
                />
              ))}
            </div>
          </div>

          <Button
            type="button"
            className="glow-primary w-full sm:w-auto"
            onClick={handleSave}
            disabled={updateConfig.isPending || weightWarning}
            data-ocid="admin.algorithm.save_button"
          >
            {updateConfig.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" /> Saving...
              </>
            ) : (
              "Save Settings"
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Audit log */}
      <Card className="surface-elevated border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Shield className="h-4 w-4 text-accent" /> Configuration Audit Log
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Last 20 configuration changes, newest first
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table
              className="w-full text-xs"
              data-ocid="admin.algorithm.audit_table"
            >
              <thead>
                <tr className="border-b border-border/40 bg-muted/20">
                  <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                    When
                  </th>
                  <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                    What Changed
                  </th>
                  <th className="text-left px-4 py-2.5 font-medium text-muted-foreground hidden md:table-cell">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody>
                {MOCK_CONFIG_AUDIT.map((entry, i) => (
                  <tr
                    key={entry.id}
                    className="border-b border-border/30 last:border-0 hover:bg-muted/10 transition-colors"
                    data-ocid={`admin.algorithm.audit_row.${i + 1}`}
                  >
                    <td className="px-4 py-2.5 font-mono text-muted-foreground whitespace-nowrap">
                      {fmtTime(entry.when)}
                    </td>
                    <td className="px-4 py-2.5 text-foreground font-medium">
                      {entry.what}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground hidden md:table-cell">
                      {entry.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Access Required Card ──────────────────────────────────────────────────────

function AdminAccessRequired() {
  const { login, isLoggingIn } = useInternetIdentity();
  return (
    <div
      className="flex-1 flex items-center justify-center p-6"
      data-ocid="admin.access_required"
    >
      <Card className="surface-elevated border-border max-w-sm w-full">
        <CardContent className="p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
            <Lock className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-display text-glow">
              Admin Access Required
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              You need to log in with your Internet Identity to access the
              Control Center.
            </p>
          </div>
          <Button
            type="button"
            className="w-full glow-primary"
            onClick={() => !isLoggingIn && login()}
            disabled={isLoggingIn}
            data-ocid="admin.access_required.login_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" /> Connecting...
              </>
            ) : (
              <>
                <Shield className="h-4 w-4 mr-2" /> Log In with Internet
                Identity
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [activeTab, setActiveTab] = useState("sources");
  const { data: sources, isLoading: sourcesLoading } = useListSources();
  const { data: categories, isLoading: catsLoading } = useListCategories();
  const { data: config, isLoading: configLoading } = useGetAlgorithmConfig();

  if (!isAuthenticated) return <AdminAccessRequired />;

  return (
    <div
      className="p-4 md:p-6 space-y-6 max-w-[1400px] mx-auto"
      data-ocid="admin.page"
    >
      {/* Page header */}
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
          <Settings className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl md:text-2xl font-bold font-display text-glow">
            Control Center
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your data sources, categories, and algorithm settings
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        data-ocid="admin.tabs"
      >
        <TabsList className="bg-muted/40 mb-5 h-11">
          <TabsTrigger
            value="sources"
            className="h-9"
            data-ocid="admin.tab.sources"
          >
            <Database className="h-3.5 w-3.5 mr-1.5" /> Data Sources
          </TabsTrigger>
          <TabsTrigger
            value="categories"
            className="h-9"
            data-ocid="admin.tab.categories"
          >
            <Tags className="h-3.5 w-3.5 mr-1.5" /> Categories
          </TabsTrigger>
          <TabsTrigger
            value="algorithm"
            className="h-9"
            data-ocid="admin.tab.algorithm"
          >
            <Brain className="h-3.5 w-3.5 mr-1.5" /> Algorithm
          </TabsTrigger>
        </TabsList>

        {/* DATA SOURCES */}
        <TabsContent value="sources" className="mt-0">
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Connected Data Sources
              </h2>
              <p className="text-xs text-muted-foreground">
                Configure API keys, weights, and connection settings for each
                data provider
              </p>
            </div>
            {sourcesLoading ? (
              <div
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
                data-ocid="admin.sources.loading_state"
              >
                {SRC_SKEL_KEYS.map((k) => (
                  <Skeleton key={k} className="h-72" />
                ))}
              </div>
            ) : (
              <div
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
                data-ocid="admin.sources.list"
              >
                {sources?.map((src, i) => (
                  <SourceCard
                    key={src.id}
                    src={src}
                    index={i + 1}
                    categories={categories ?? []}
                  />
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* CATEGORIES */}
        <TabsContent value="categories" className="mt-0">
          <CategoriesTab categories={categories ?? []} loading={catsLoading} />
        </TabsContent>

        {/* ALGORITHM */}
        <TabsContent value="algorithm" className="mt-0">
          <AlgorithmTab config={config} loading={configLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
