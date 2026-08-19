"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { ArrowDownUp, ListFilter, Package } from "lucide-react";
import ChangeBadge from "@/components/ui/ChangeBadge";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { ProductComparisonRow } from "@/lib/types";

type SortKey = "cppChangePct" | "cpmChangePct" | "ordersChangePct" | "roasChangePct" | "spendA";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "cppChangePct", label: "Perubahan CPP" },
  { key: "cpmChangePct", label: "Perubahan CPM" },
  { key: "ordersChangePct", label: "Perubahan Pesanan" },
  { key: "roasChangePct", label: "Perubahan ROAS" },
  { key: "spendA", label: "Spending Terbesar" },
];

function sortValue(row: ProductComparisonRow, key: SortKey): number | null {
  if (key === "spendA") return row.a?.spending ?? null;
  return row[key];
}

export default function ProductPivotTable({
  rows,
  labelA,
  labelB,
}: {
  rows: ProductComparisonRow[];
  labelA: string;
  labelB: string;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("cppChangePct");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((r1, r2) => {
      const v1 = sortValue(r1, sortKey);
      const v2 = sortValue(r2, sortKey);
      if (v1 === null && v2 === null) return 0;
      if (v1 === null) return 1;
      if (v2 === null) return -1;
      return sortDir === "desc" ? v2 - v1 : v1 - v2;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display flex items-center gap-2 text-base font-bold text-[var(--foreground)]">
            <Package className="h-4.5 w-4.5 text-[var(--accent-600)]" />
            Pivot Produk
          </h3>
          <p className="mt-0.5 text-sm text-[var(--muted)]">
            Urutkan berdasarkan metrik acuan untuk temukan produk yang perlu dibenahi atau masih winning.
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-[var(--muted)]">
          <ListFilter className="h-4 w-4" />
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="focus-ring rounded-lg border border-[var(--border)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--foreground)]"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                Urutkan: {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <thead>
            <tr className="bg-[var(--accent-50)]/60 text-left text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              <th className="px-6 py-3">Produk</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">
                <SortableHeader label={`CPM ${labelA}`} active={sortKey === "cpmChangePct"} dir={sortDir} onClick={() => toggleSort("cpmChangePct")} />
              </th>
              <th className="px-3 py-3 text-right">
                <SortableHeader label={`CPP ${labelA}`} active={sortKey === "cppChangePct"} dir={sortDir} onClick={() => toggleSort("cppChangePct")} />
              </th>
              <th className="px-3 py-3 text-right">
                <SortableHeader label={`Pesanan ${labelA}`} active={sortKey === "ordersChangePct"} dir={sortDir} onClick={() => toggleSort("ordersChangePct")} />
              </th>
              <th className="px-3 py-3 text-right">Δ CPM</th>
              <th className="px-3 py-3 text-right">Δ CPP</th>
              <th className="px-3 py-3 text-right">Δ Pesanan</th>
              <th className="px-3 py-3 text-right">Δ ROAS</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, i) => (
              <motion.tr
                layout
                key={row.productName}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.025, duration: 0.3 }}
                className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--accent-50)]/40"
              >
                <td className="max-w-[220px] truncate px-6 py-3 font-medium text-[var(--foreground)]" title={row.productName}>
                  {row.productName}
                </td>
                <td className="px-3 py-3">
                  <StatusBadge status={row.status} />
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-[var(--foreground)]">
                  {row.a ? formatCurrency(row.a.cpm) : "—"}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-[var(--foreground)]">
                  {row.a ? formatCurrency(row.a.cpp) : "—"}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-[var(--foreground)]">
                  {row.a ? formatNumber(row.a.orders) : "—"}
                </td>
                <td className="px-3 py-3 text-right">
                  <ChangeBadge value={row.cpmChangePct} isGood={row.cpmChangePct === null ? null : row.cpmChangePct <= 0} />
                </td>
                <td className="px-3 py-3 text-right">
                  <ChangeBadge value={row.cppChangePct} isGood={row.cppChangePct === null ? null : row.cppChangePct <= 0} />
                </td>
                <td className="px-3 py-3 text-right">
                  <ChangeBadge value={row.ordersChangePct} isGood={row.ordersChangePct === null ? null : row.ordersChangePct >= 0} />
                </td>
                <td className="px-3 py-3 text-right">
                  <ChangeBadge value={row.roasChangePct} isGood={row.roasChangePct === null ? null : row.roasChangePct >= 0} />
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-[var(--border)] px-6 py-3 text-xs text-[var(--muted)]">
        Kolom bertanda Δ membandingkan {labelA} terhadap {labelB}.
      </p>
    </div>
  );
}

function SortableHeader({
  label,
  active,
  dir,
  onClick,
}: {
  label: string;
  active: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`focus-ring inline-flex items-center gap-1 transition-colors ${active ? "text-[var(--accent-700)]" : "hover:text-[var(--accent-600)]"}`}
    >
      {label}
      <motion.span animate={{ rotate: active && dir === "asc" ? 180 : 0 }} transition={{ duration: 0.2 }}>
        <ArrowDownUp className="h-3 w-3" />
      </motion.span>
    </button>
  );
}
