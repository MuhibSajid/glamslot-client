import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "plum",
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: "plum" | "rose" | "green" | "red";
}) {
  const tones = {
    plum: "bg-secondary text-primary",
    rose: "bg-blush text-rose",
    green: "bg-success-foreground text-success",
    red: "bg-destructive/10 text-destructive",
  };
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-card p-5">
      <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-lg", tones[tone])}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div>
        <p className="text-2xl font-semibold text-plum">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function StatsSkeleton({ count }: { count: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}