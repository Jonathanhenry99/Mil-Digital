"use client";

import { CalendarDays, ChevronDown } from "lucide-react";
import type { ReportPeriod } from "@/lib/types";

export default function PeriodSelect({
  label,
  accent,
  periods,
  value,
  onChange,
}: {
  label: string;
  accent: "current" | "compare";
  periods: ReportPeriod[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex-1">
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
        <span className={`h-2 w-2 rounded-full ${accent === "current" ? "bg-[var(--accent-500)]" : "bg-slate-400"}`} />
        {label}
      </label>
      <div className="relative">
        <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="focus-ring w-full appearance-none rounded-xl border border-[var(--border)] bg-white py-3 pl-10 pr-9 text-sm font-semibold text-[var(--foreground)] shadow-sm transition-colors hover:border-[var(--accent-300)]"
        >
          {periods.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} · {p.rows.length} produk
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
      </div>
    </div>
  );
}
