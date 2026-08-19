"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { HelpCircle } from "lucide-react";
import ChangeBadge from "@/components/ui/ChangeBadge";
import { formatCurrency, formatDecimal, formatNumber, formatPercent } from "@/lib/format";
import type { MetricComparisonRow } from "@/lib/types";

function formatValue(row: MetricComparisonRow, value: number): string {
  switch (row.format) {
    case "currency":
      return formatCurrency(value);
    case "percent":
      return formatPercent(value);
    case "decimal":
      return formatDecimal(value);
    default:
      return formatNumber(value);
  }
}

export default function MetricsComparisonTable({
  rows,
  labelA,
  labelB,
}: {
  rows: MetricComparisonRow[];
  labelA: string;
  labelB: string;
}) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-[var(--border)] px-6 py-5">
        <h3 className="font-display text-base font-bold text-[var(--foreground)]">Perbandingan Metrik</h3>
        <p className="mt-0.5 text-sm text-[var(--muted)]">15 metrik acuan, dihitung otomatis dari data mentah.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="bg-[var(--accent-50)]/60 text-left text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              <th className="px-6 py-3 font-semibold">Metrik</th>
              <th className="px-4 py-3 text-right font-semibold">{labelA}</th>
              <th className="px-4 py-3 text-right font-semibold">{labelB}</th>
              <th className="px-4 py-3 text-right font-semibold">Perubahan</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <motion.tr
                key={row.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.35 }}
                onMouseEnter={() => setHovered(row.key)}
                onMouseLeave={() => setHovered(null)}
                className={`border-b border-[var(--border)] last:border-0 transition-colors ${
                  hovered === row.key ? "bg-[var(--accent-50)]/50" : ""
                }`}
              >
                <td className="relative px-6 py-3 font-medium text-[var(--foreground)]">
                  <span className="inline-flex items-center gap-1.5">
                    {row.label}
                    <HelpCircle className="h-3.5 w-3.5 text-[var(--muted)]/60" />
                  </span>
                  {hovered === row.key && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute left-6 top-full z-20 mt-1 w-64 rounded-lg bg-slate-900 px-3 py-2 text-xs leading-relaxed text-white shadow-xl"
                    >
                      {METRIC_HELP[row.key] ?? ""}
                    </motion.div>
                  )}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-[var(--foreground)]">{formatValue(row, row.valueA)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[var(--muted)]">{formatValue(row, row.valueB)}</td>
                <td className="px-4 py-3 text-right">
                  <ChangeBadge value={row.changePct} isGood={row.isGood} />
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const METRIC_HELP: Record<string, string> = {
  spending: "Total biaya iklan yang dikeluarkan pada periode ini.",
  impressions: "Jumlah total tayangan (impression) iklan.",
  cpm: "CPM = Spending / Impressions x 1000.",
  clicks: "Jumlah total klik pada iklan.",
  ctr: "CTR = Klik / Iklan Dilihat.",
  cpc: "CPC = Spending / Klik.",
  orders: "Jumlah pesanan (konversi) dari iklan.",
  conversionRate: "Conversion rate = Pesanan / Klik.",
  cpp: "CPP = Spending / Pesanan.",
  unitsSold: "Jumlah unit produk yang terjual dari iklan.",
  ordersPerBuyer: "Rata-rata jumlah pesanan per pembeli unik.",
  revenue: "Total omzet penjualan yang dihasilkan dari iklan.",
  avgOrderValue: "Revenue Ads / Pesanan.",
  avgProductPrice: "Revenue Ads / Produk Terjual.",
  roas: "Return on Ad Spend = Revenue Ads / Spending.",
};
