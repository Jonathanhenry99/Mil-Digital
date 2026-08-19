"use client";

import { useMemo, useState } from "react";
import { GitCompareArrows } from "lucide-react";
import ChangeBadge from "@/components/ui/ChangeBadge";
import { formatMetricValue } from "./PivotResultTable";
import type { ExplorerResult } from "./ExplorerPanel";

interface DeltaRow {
  group: string;
  leftValue: number | null;
  rightValue: number | null;
  changePct: number | null;
  isNew: boolean;
  isLost: boolean;
}

export default function ChangesPanel({ left, right }: { left: ExplorerResult; right: ExplorerResult }) {
  const commonMetrics = useMemo(() => {
    const rightLabels = new Set(right.metrics.map((m) => m.label.toLowerCase()));
    return left.metrics.filter((m) => rightLabels.has(m.label.toLowerCase()));
  }, [left.metrics, right.metrics]);

  const [pickedLabel, setPickedLabel] = useState("");
  const activeLabel = commonMetrics.some((m) => m.label === pickedLabel) ? pickedLabel : (commonMetrics[0]?.label ?? "");

  const leftMetric = left.metrics.find((m) => m.label === activeLabel);
  const rightMetric = right.metrics.find((m) => m.label === activeLabel);

  const rows = useMemo<DeltaRow[]>(() => {
    if (!leftMetric || !rightMetric) return [];
    const groups = new Set<string>([...left.pivotRows.map((r) => r.group), ...right.pivotRows.map((r) => r.group)]);
    const out: DeltaRow[] = [];
    for (const group of groups) {
      const lRow = left.pivotRows.find((r) => r.group === group);
      const rRow = right.pivotRows.find((r) => r.group === group);
      const leftValue = lRow ? (lRow.metrics[leftMetric.key] ?? null) : null;
      const rightValue = rRow ? (rRow.metrics[rightMetric.key] ?? null) : null;
      const changePct = leftValue !== null && rightValue !== null && leftValue !== 0 ? (rightValue - leftValue) / Math.abs(leftValue) : null;
      out.push({ group, leftValue, rightValue, changePct, isNew: leftValue === null && rightValue !== null, isLost: leftValue !== null && rightValue === null });
    }
    out.sort((a, b) => Math.abs(b.changePct ?? (b.rightValue ?? 0) - (b.leftValue ?? 0)) - Math.abs(a.changePct ?? (a.rightValue ?? 0) - (a.leftValue ?? 0)));
    return out;
  }, [leftMetric, rightMetric, left.pivotRows, right.pivotRows]);

  return (
    <div className="card flex flex-col gap-4 p-5">
      <h3 className="font-display flex items-center gap-2 text-sm font-bold text-[var(--foreground)]">
        <GitCompareArrows className="h-4 w-4 text-[var(--accent-600)]" />
        Changes
      </h3>

      {commonMetrics.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--border)] px-4 py-8 text-center text-sm text-[var(--muted)]">
          Tidak ada metrik dengan nama yang sama di kedua panel. Pilih metrik dengan nama yang sama (mis. kolom atau metrik custom yang identik) di kiri dan kanan untuk melihat perbedaannya.
        </p>
      ) : (
        <>
          <div>
            <label className="text-xs font-semibold text-[var(--muted)]">Metrik yang Dibandingkan</label>
            <select
              value={activeLabel}
              onChange={(e) => setPickedLabel(e.target.value)}
              className="focus-ring mt-1 w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none"
            >
              {commonMetrics.map((m) => (
                <option key={m.label} value={m.label}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2 overflow-y-auto">
            {rows.map((row) => (
              <div key={row.group} className="rounded-lg border border-[var(--border)] p-3">
                <p className="truncate text-xs font-semibold text-[var(--foreground)]" title={row.group}>
                  {row.group}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
                  <span className="tabular-nums">
                    {row.leftValue === null ? "—" : formatMetricValue(row.leftValue, leftMetric!.format)}
                    <span className="mx-1">→</span>
                    <span className="font-semibold text-[var(--foreground)]">
                      {row.rightValue === null ? "—" : formatMetricValue(row.rightValue, rightMetric!.format)}
                    </span>
                  </span>
                  {row.isNew ? (
                    <span className="rounded-full bg-[var(--accent-50)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-700)]">baru</span>
                  ) : row.isLost ? (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">hilang</span>
                  ) : (
                    <ChangeBadge value={row.changePct} isGood={row.changePct === null ? null : row.changePct >= 0} />
                  )}
                </div>
              </div>
            ))}
            {rows.length === 0 && <p className="text-center text-xs text-[var(--muted)]">Tidak ada data untuk dibandingkan.</p>}
          </div>
        </>
      )}
    </div>
  );
}
