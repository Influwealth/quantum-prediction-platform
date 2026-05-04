import { cn } from "@/lib/utils";

interface ConfidenceBarProps {
  score: number;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getConfidenceClass(score: number) {
  if (score >= 75) return "confidence-high";
  if (score >= 55) return "confidence-medium";
  return "confidence-low";
}

function getBarColorClass(score: number) {
  if (score >= 75) return "bg-[oklch(0.62_0.2_150)]";
  if (score >= 55) return "bg-[oklch(0.75_0.18_85)]";
  return "bg-[oklch(0.55_0.22_25)]";
}

const SIZE_HEIGHT: Record<string, string> = {
  sm: "h-1",
  md: "h-1.5",
  lg: "h-2",
};

export default function ConfidenceBar({
  score,
  showLabel = true,
  size = "md",
  className,
}: ConfidenceBarProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const colorClass = getConfidenceClass(clamped);
  const barColor = getBarColorClass(clamped);
  const heightClass = SIZE_HEIGHT[size];

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {showLabel && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Confidence</span>
          <span
            className={cn(
              "text-xs font-bold font-mono tabular-nums",
              colorClass,
            )}
          >
            {clamped}%
          </span>
        </div>
      )}
      <div
        className={cn(
          "w-full rounded-full bg-muted/40 overflow-hidden",
          heightClass,
        )}
        role="progressbar"
        tabIndex={0}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Confidence: ${clamped}%`}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700",
            barColor,
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
