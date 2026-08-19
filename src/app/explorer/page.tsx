"use client";

import { useState } from "react";
import { GitCompareArrows, LayoutGrid, Table2 } from "lucide-react";
import ExplorerPanel, { type ExplorerResult } from "@/components/explorer/ExplorerPanel";
import ChangesPanel from "@/components/explorer/ChangesPanel";

const EMPTY_RESULT: ExplorerResult = { dataset: undefined, groupBy: "", pivotRows: [], metrics: [] };

export default function ExplorerPage() {
  const [compareMode, setCompareMode] = useState(false);
  const [leftResult, setLeftResult] = useState<ExplorerResult>(EMPTY_RESULT);
  const [rightResult, setRightResult] = useState<ExplorerResult>(EMPTY_RESULT);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-200)] bg-[var(--accent-50)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-700)]">
          <Table2 className="h-3.5 w-3.5" />
          Data Explorer
        </span>
        <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-[var(--foreground)]">
          Tools Cek Data & Pivot
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Buka data yang tersimpan atau upload data baru, filter dan pivot berdasarkan metrik apa pun — termasuk
          metrik custom yang kamu buat sendiri.
        </p>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => setCompareMode((v) => !v)}
          className={compareMode ? "btn-primary" : "btn-secondary"}
        >
          {compareMode ? <LayoutGrid className="h-4 w-4" /> : <GitCompareArrows className="h-4 w-4" />}
          {compareMode ? "Kembali ke Tampilan Tunggal" : "Bandingkan Data"}
        </button>
      </div>

      {compareMode ? (
        <div className="mt-8 grid gap-5 xl:grid-cols-[1fr_1fr_360px]">
          <ExplorerPanel title="Data A" onResult={setLeftResult} />
          <ExplorerPanel title="Data B" onResult={setRightResult} />
          <ChangesPanel left={leftResult} right={rightResult} />
        </div>
      ) : (
        <div className="mx-auto mt-8 max-w-4xl">
          <ExplorerPanel title="Data" onResult={setLeftResult} />
        </div>
      )}
    </div>
  );
}
