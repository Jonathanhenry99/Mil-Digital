"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { ArrowDownUp, Table2 } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { PivotMetricDef, PivotRow } from "@/lib/pivot";

function formatMetricValue(value: number, format: PivotMetricDef["format"]): string {
  if (!Number.isFinite(value)) return "—";
  if (format === "currency") return formatCurrency(value);
  if (format === "percent") return `${value.toFixed(2)}%`;
  if (format === "decimal") return value.toFixed(2);
  return formatNumber(value);
}

export default function PivotResultTable({
  rows,
  groupLabel,
  metrics,
}: {
  rows: PivotRow[];
  groupLabel: string;
  metrics: PivotMetricDef[];
}) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sorted = useMemo(() => {
    if (!sortKey) return rows;
    const copy = [...rows];
    copy.sort((a, b) => {
      const v1 = a.metrics[sortKey] ?? 0;
      const v2 = b.metrics[sortKey] ?? 0;
      return sortDir === "desc" ? v2 - v1 : v1 - v2;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  function toggleSort(key: string) {
    if (key === sortKey) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  if (metrics.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--border)] py-10 text-center text-sm text-[var(--muted)]">
        <Table2 className="h-5 w-5" />
        Pilih minimal satu metrik untuk ditampilkan.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
      <table className="w-full min-w-[420px] border-collapse text-sm">
        <thead>
          <tr className="bg-[var(--accent-50)]/60 text-left text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            <th className="px-4 py-2.5">{groupLabel}</th>
            <th className="px-3 py-2.5 text-right">Baris</th>
            {metrics.map((m) => (
              <th key={m.key} className="px-3 py-2.5 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort(m.key)}
                  className={`focus-ring inline-flex items-center gap-1 transition-colors ${
                    sortKey === m.key ? "text-[var(--accent-700)]" : "hover:text-[var(--accent-600)]"
                  }`}
                >
                  {m.label}
                  <motion.span animate={{ rotate: sortKey === m.key && sortDir === "asc" ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ArrowDownUp className="h-3 w-3" />
                  </motion.span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <motion.tr
              layout
              key={row.group}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: Math.min(i * 0.02, 0.3), duration: 0.25 }}
              className="border-t border-[var(--border)] hover:bg-[var(--accent-50)]/40"
            >
              <td className="max-w-[240px] truncate px-4 py-2.5 font-medium text-[var(--foreground)]" title={row.group}>
                {row.group}
              </td>
              <td className="px-3 py-2.5 text-right tabular-nums text-[var(--muted)]">{row.count}</td>
              {metrics.map((m) => (
                <td key={m.key} className="px-3 py-2.5 text-right tabular-nums text-[var(--foreground)]">
                  {formatMetricValue(row.metrics[m.key] ?? 0, m.format)}
                </td>
              ))}
            </motion.tr>
          ))}
          {sorted.length === 0 && (
            <tr>
              <td colSpan={metrics.length + 2} className="px-4 py-8 text-center text-sm text-[var(--muted)]">
                Tidak ada data yang cocok dengan filter saat ini.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export { formatMetricValue };
