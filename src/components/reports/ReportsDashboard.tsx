"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, FileStack, Inbox, Upload } from "lucide-react";

import PeriodSelect from "./PeriodSelect";
import MetricsComparisonTable from "./MetricsComparisonTable";
import FindingsPanel from "./FindingsPanel";
import ProductPivotTable from "./ProductPivotTable";
import TeamCommentsPanel from "./TeamCommentsPanel";
import { aggregateRows, buildProductComparison, compareMetrics } from "@/lib/metrics";
import { generateFindings } from "@/lib/findings";
import { findBestComparisonPeriod } from "@/lib/period-matching";
import { comparisonKey, getComparisonNotes, listPeriods, saveComparisonNotes } from "@/lib/storage";
import type { ReportPeriod, TeamCommentState, TeamKey } from "@/lib/types";

const DEFAULT_COMMENTS: Record<TeamKey, TeamCommentState> = {
  mil_digital: { team: "mil_digital", mode: "ai", content: "" },
  brand: { team: "brand", mode: "ai", content: "" },
  creative: { team: "creative", mode: "ai", content: "" },
};

export default function ReportsDashboard() {
  const searchParams = useSearchParams();
  const [periods, setPeriods] = useState<ReportPeriod[]>([]);
  const [periodAId, setPeriodAId] = useState("");
  const [periodBId, setPeriodBId] = useState("");
  const [findings, setFindings] = useState<string[]>([]);
  const [comments, setComments] = useState<Record<TeamKey, TeamCommentState>>(DEFAULT_COMMENTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loaded = listPeriods();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage on mount
    setPeriods(loaded);
    const paramA = searchParams.get("a");
    const paramB = searchParams.get("b");
    const resolvedA = paramA && loaded.some((p) => p.id === paramA) ? paramA : (loaded[0]?.id ?? "");
    setPeriodAId(resolvedA);
    if (paramB && loaded.some((p) => p.id === paramB)) {
      setPeriodBId(paramB);
    } else {
      const anchor = loaded.find((p) => p.id === resolvedA);
      const bestMatch = anchor ? findBestComparisonPeriod(anchor, loaded) : undefined;
      setPeriodBId(bestMatch?.id ?? loaded[1]?.id ?? loaded[0]?.id ?? "");
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const periodA = periods.find((p) => p.id === periodAId);
  const periodB = periods.find((p) => p.id === periodBId);
  const samePeriod = periodAId && periodBId && periodAId === periodBId;

  const metricRows = useMemo(() => {
    if (!periodA || !periodB || samePeriod) return [];
    return compareMetrics(aggregateRows(periodA.rows), aggregateRows(periodB.rows));
  }, [periodA, periodB, samePeriod]);

  const productRows = useMemo(() => {
    if (!periodA || !periodB || samePeriod) return [];
    return buildProductComparison(periodA, periodB);
  }, [periodA, periodB, samePeriod]);

  useEffect(() => {
    if (!periodA || !periodB || samePeriod) return;
    const key = comparisonKey(periodA.id, periodB.id);
    const existing = getComparisonNotes(key);
    if (existing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage when the selected periods change
      setFindings(existing.findings);
      setComments(existing.teamComments);
    } else {
      setFindings(generateFindings(metricRows, productRows));
      setComments(DEFAULT_COMMENTS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodA?.id, periodB?.id, samePeriod]);

  useEffect(() => {
    if (!periodA || !periodB || samePeriod || !ready) return;
    saveComparisonNotes(comparisonKey(periodA.id, periodB.id), { findings, teamComments: comments });
  }, [findings, comments, periodA, periodB, samePeriod, ready]);

  function handleRegenerateFindings() {
    setFindings(generateFindings(metricRows, productRows));
  }

  function handleCommentChange(team: TeamKey, state: TeamCommentState) {
    setComments((c) => ({ ...c, [team]: state }));
  }

  if (ready && periods.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-50)] text-[var(--accent-500)]">
          <Inbox className="h-7 w-7" />
        </div>
        <h2 className="font-display mt-5 text-xl font-bold text-[var(--foreground)]">Belum ada data</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">Upload data periode pertama untuk mulai membandingkan performa iklan.</p>
        <Link href="/upload" className="btn-primary mt-6">
          <Upload className="h-4 w-4" />
          Upload Data
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-200)] bg-[var(--accent-50)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-700)]">
          <ArrowRightLeft className="h-3.5 w-3.5" />
          Bandingkan Periode
        </span>
        <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-[var(--foreground)]">
          Report Perbandingan Performa
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Pilih dua periode untuk melihat perbandingan metrik, findings otomatis, pivot produk, dan rekomendasi tim.
        </p>
      </div>

      <div className="card mx-auto mt-8 flex max-w-3xl flex-col gap-4 p-5 sm:flex-row sm:items-end">
        <PeriodSelect label="Periode Saat Ini" accent="current" periods={periods} value={periodAId} onChange={setPeriodAId} />
        <div className="hidden pb-3 sm:block">
          <ArrowRightLeft className="h-4 w-4 text-[var(--muted)]" />
        </div>
        <PeriodSelect label="Periode Pembanding" accent="compare" periods={periods} value={periodBId} onChange={setPeriodBId} />
      </div>

      <div className="mx-auto mt-3 flex max-w-3xl flex-wrap items-center justify-center gap-2 text-xs text-[var(--muted)]">
        <FileStack className="h-3.5 w-3.5" />
        {periods.length} periode tersimpan
        <Link href="/upload" className="font-semibold text-[var(--accent-600)] hover:underline">
          + Tambah data baru
        </Link>
      </div>

      {samePeriod ? (
        <div className="mx-auto mt-10 max-w-md rounded-xl bg-amber-50 px-5 py-4 text-center text-sm font-medium text-amber-700">
          Pilih dua periode yang berbeda untuk melihat perbandingan.
        </div>
      ) : periodA && periodB ? (
        <motion.div
          key={`${periodA.id}-${periodB.id}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-10 flex flex-col gap-6"
        >
          <MetricsComparisonTable rows={metricRows} labelA={periodA.label} labelB={periodB.label} />
          <FindingsPanel findings={findings} onChange={setFindings} onRegenerate={handleRegenerateFindings} />
          <ProductPivotTable rows={productRows} labelA={periodA.label} labelB={periodB.label} />

          <div>
            <h2 className="font-display mb-4 text-lg font-bold text-[var(--foreground)]">Catatan & Rekomendasi Tim</h2>
            <TeamCommentsPanel comments={comments} onChange={handleCommentChange} metricRows={metricRows} products={productRows} />
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
