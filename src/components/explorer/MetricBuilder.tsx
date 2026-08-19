"use client";

import { useState } from "react";
import { Plus, Sigma, Trash2, X } from "lucide-react";
import { formulaColumns, parseFormula } from "@/lib/formula";
import { deleteCustomMetric, generateId, saveCustomMetric } from "@/lib/storage";
import type { CustomMetric, MetricFormat } from "@/lib/types";

const FORMAT_OPTIONS: { key: MetricFormat; label: string }[] = [
  { key: "number", label: "Angka" },
  { key: "currency", label: "Mata Uang (Rp)" },
  { key: "percent", label: "Persen (%)" },
  { key: "decimal", label: "Desimal" },
];

export default function MetricBuilder({
  numericColumns,
  customMetrics,
  onMetricsChange,
}: {
  numericColumns: string[];
  customMetrics: CustomMetric[];
  onMetricsChange: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [formula, setFormula] = useState("");
  const [format, setFormat] = useState<MetricFormat>("number");
  const [error, setError] = useState<string | null>(null);

  function insertColumn(col: string) {
    setFormula((f) => `${f}${f && !/[\s(+\-*/]$/.test(f) ? " " : ""}[${col}]`);
  }

  function handleSave() {
    setError(null);
    if (!name.trim()) {
      setError("Nama metrik tidak boleh kosong.");
      return;
    }
    try {
      const node = parseFormula(formula);
      const missing = formulaColumns(node).filter((c) => !numericColumns.includes(c));
      if (missing.length > 0) {
        setError(`Kolom tidak ditemukan di data ini: ${missing.join(", ")}.`);
        return;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Formula tidak valid.");
      return;
    }
    saveCustomMetric({ id: generateId("metric"), name: name.trim(), formula, format });
    setName("");
    setFormula("");
    setFormat("number");
    onMetricsChange();
  }

  return (
    <div className="rounded-xl border border-[var(--border)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="focus-ring flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold text-[var(--accent-700)] hover:bg-[var(--accent-50)]/60"
      >
        <span className="flex items-center gap-2">
          <Sigma className="h-4 w-4" />
          Tambah Metrics
        </span>
        {open ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </button>

      {open && (
        <div className="flex flex-col gap-3 border-t border-[var(--border)] px-4 py-4">
          {customMetrics.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-semibold text-[var(--muted)]">Metrik tersimpan</p>
              <div className="flex flex-wrap gap-1.5">
                {customMetrics.map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-50)] px-2.5 py-1 text-xs font-medium text-[var(--accent-700)]"
                    title={m.formula}
                  >
                    {m.name}
                    <button
                      type="button"
                      onClick={() => {
                        deleteCustomMetric(m.id);
                        onMetricsChange();
                      }}
                      className="text-[var(--accent-500)] hover:text-[var(--bad)]"
                      aria-label={`Hapus metrik ${m.name}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <label className="text-xs font-semibold text-[var(--muted)]">Nama Metrik</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="mis. CPM"
                className="focus-ring mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--muted)]">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as MetricFormat)}
                className="focus-ring mt-1 w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none sm:w-40"
              >
                {FORMAT_OPTIONS.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--muted)]">
              Formula (klik kolom di bawah untuk menyisipkan, seperti fungsi Excel)
            </label>
            <input
              value={formula}
              onChange={(e) => setFormula(e.target.value)}
              placeholder="[Biaya] / [Dilihat] * 1000"
              className="focus-ring mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 font-mono text-sm outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {numericColumns.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => insertColumn(col)}
                className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--foreground)] hover:border-[var(--accent-400)] hover:text-[var(--accent-700)]"
              >
                {col}
              </button>
            ))}
          </div>

          {error && <p className="text-xs font-medium text-[var(--bad)]">{error}</p>}

          <button type="button" onClick={handleSave} className="btn-primary self-start text-xs">
            <Plus className="h-3.5 w-3.5" />
            Simpan Metrik
          </button>
        </div>
      )}
    </div>
  );
}
