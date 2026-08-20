"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Database, ListFilter, Plus, Trash2, UploadCloud } from "lucide-react";
import { parseCsvFile } from "@/lib/csv";
import { formatDateRangeLabel } from "@/lib/format";
import {
  applyFilters,
  buildMetricDefs,
  detectNumericColumns,
  computePivot,
  FILTER_OPS,
  type FilterOp,
  type FilterRule,
  type PivotMetricDef,
  type PivotRow,
} from "@/lib/pivot";
import { generateId, listCustomMetrics, listDatasets, listPeriods, periodToDataset, saveDataset } from "@/lib/storage";
import type { CustomMetric, Dataset } from "@/lib/types";
import MetricBuilder from "./MetricBuilder";
import PivotResultTable from "./PivotResultTable";

export interface ExplorerResult {
  dataset: Dataset | undefined;
  groupBy: string;
  pivotRows: PivotRow[];
  metrics: PivotMetricDef[];
}

const PREFERRED_GROUP_HINTS = ["nama produk", "nama iklan", "produk", "iklan", "kategori", "category", "status"];
const PREFERRED_METRIC_HINTS = ["biaya", "dilihat", "diklik", "pesanan", "omzet", "spend", "impression", "click", "order", "revenue"];

function loadAllDatasets(): Dataset[] {
  return [...listDatasets(), ...listPeriods().map(periodToDataset)];
}

function pickDefaultGroupBy(dataset: Dataset): string {
  const normalized = dataset.headers.map((h) => ({ raw: h, norm: h.toLowerCase() }));
  const hit = normalized.find((h) => PREFERRED_GROUP_HINTS.some((hint) => h.norm.includes(hint)));
  return hit?.raw ?? dataset.headers[0] ?? "";
}

function pickDefaultMetrics(defs: PivotMetricDef[]): string[] {
  const preferred = defs.filter((d) => PREFERRED_METRIC_HINTS.some((hint) => d.label.toLowerCase().includes(hint)));
  const pool = preferred.length > 0 ? preferred : defs;
  return pool.slice(0, 5).map((d) => d.key);
}

export default function ExplorerPanel({
  title,
  onResult,
}: {
  title: string;
  onResult?: (result: ExplorerResult) => void;
}) {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [customMetrics, setCustomMetrics] = useState<CustomMetric[]>([]);
  const [datasetId, setDatasetId] = useState("");
  const [groupBy, setGroupBy] = useState("");
  const [filters, setFilters] = useState<FilterRule[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const all = loadAllDatasets();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage on mount
    setDatasets(all);
    setCustomMetrics(listCustomMetrics());
    if (all.length > 0) {
      setDatasetId(all[0].id);
      setGroupBy(pickDefaultGroupBy(all[0]));
    }
  }, []);

  const dataset = datasets.find((d) => d.id === datasetId);
  const periodDatasets = useMemo(() => datasets.filter((d) => d.id.startsWith("period:")), [datasets]);
  const uploadDatasets = useMemo(() => datasets.filter((d) => !d.id.startsWith("period:")), [datasets]);

  const numericColumns = useMemo(() => (dataset ? detectNumericColumns(dataset) : []), [dataset]);
  const metricDefs = useMemo(
    () => (dataset ? buildMetricDefs(dataset, numericColumns, customMetrics) : []),
    [dataset, numericColumns, customMetrics]
  );

  useEffect(() => {
    if (!dataset) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting selection when the chosen dataset changes
    setSelectedKeys(pickDefaultMetrics(buildMetricDefs(dataset, detectNumericColumns(dataset), listCustomMetrics())));
    setFilters([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datasetId]);

  const filteredRows = useMemo(() => (dataset ? applyFilters(dataset.rows, filters) : []), [dataset, filters]);
  const pivotRows = useMemo(
    () => (dataset && groupBy ? computePivot(filteredRows, groupBy, numericColumns, customMetrics) : []),
    [dataset, filteredRows, groupBy, numericColumns, customMetrics]
  );
  const selectedMetrics = useMemo(
    () => metricDefs.filter((m) => selectedKeys.includes(m.key)),
    [metricDefs, selectedKeys]
  );

  useEffect(() => {
    onResult?.({ dataset, groupBy, pivotRows, metrics: selectedMetrics });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataset, groupBy, pivotRows, selectedMetrics]);

  function refreshMetrics() {
    setCustomMetrics(listCustomMetrics());
  }

  async function handleUpload(file: File) {
    setUploadError(null);
    try {
      const parsed = await parseCsvFile(file);
      if (parsed.headers.length === 0) {
        setUploadError("File tidak terbaca sebagai tabel CSV.");
        return;
      }
      const id = generateId("dataset");
      const baseName = file.name.replace(/\.csv$/i, "");
      // Mirror the main Upload page: if the CSV carries a detectable Shopee
      // "Periode" row, name the dataset by that date range instead of the
      // raw filename, so it stays identifiable when picking periods to compare.
      const label = parsed.metadata.periode
        ? `${formatDateRangeLabel(parsed.metadata.periode.start, parsed.metadata.periode.end)} · ${baseName}`
        : baseName;
      const newDataset: Dataset = {
        id,
        label,
        headers: parsed.headers,
        rows: parsed.rows,
        createdAt: new Date().toISOString(),
        sourceFilename: file.name,
      };
      saveDataset(newDataset);
      const all = loadAllDatasets();
      setDatasets(all);
      setDatasetId(id);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Gagal membaca file.");
    }
  }

  function addFilter() {
    if (!dataset) return;
    setFilters((f) => [...f, { id: generateId("filter"), column: dataset.headers[0] ?? "", op: "contains", value: "" }]);
  }

  function updateFilter(id: string, patch: Partial<FilterRule>) {
    setFilters((f) => f.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)));
  }

  function removeFilter(id: string) {
    setFilters((f) => f.filter((rule) => rule.id !== id));
  }

  function toggleMetric(key: string) {
    setSelectedKeys((keys) => (keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]));
  }

  return (
    <div className="card flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display flex items-center gap-2 text-sm font-bold text-[var(--foreground)]">
          <Database className="h-4 w-4 text-[var(--accent-600)]" />
          {title}
        </h3>
      </div>

      {datasets.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--border)] px-4 py-8 text-center text-sm text-[var(--muted)]">
          Belum ada data tersimpan atau di-upload.
          <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary text-xs">
            <UploadCloud className="h-3.5 w-3.5" />
            Upload CSV
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[var(--muted)]">Sumber Data</label>
              <select
                value={datasetId}
                onChange={(e) => setDatasetId(e.target.value)}
                className="focus-ring mt-1 w-full truncate rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none"
              >
                {periodDatasets.length > 0 && (
                  <optgroup label="Periode Tersimpan">
                    {periodDatasets.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </optgroup>
                )}
                {uploadDatasets.length > 0 && (
                  <optgroup label="Dataset Upload Manual">
                    {uploadDatasets.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--muted)]">Kelompokkan Berdasarkan</label>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value)}
                className="focus-ring mt-1 w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none"
              >
                {dataset?.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary self-start text-xs">
            <UploadCloud className="h-3.5 w-3.5" />
            Upload Dataset Baru
          </button>
          {uploadError && <p className="text-xs font-medium text-[var(--bad)]">{uploadError}</p>}

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
                <ListFilter className="h-3.5 w-3.5" />
                Filter
              </p>
              <button type="button" onClick={addFilter} className="focus-ring flex items-center gap-1 text-xs font-semibold text-[var(--accent-600)] hover:underline">
                <Plus className="h-3 w-3" />
                Tambah Filter
              </button>
            </div>
            {filters.map((rule) => (
              <div key={rule.id} className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border)] p-2">
                <select
                  value={rule.column}
                  onChange={(e) => updateFilter(rule.id, { column: e.target.value })}
                  className="focus-ring min-w-0 flex-1 rounded-md border border-[var(--border)] bg-white px-2 py-1.5 text-xs outline-none"
                >
                  {dataset?.headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
                <select
                  value={rule.op}
                  onChange={(e) => updateFilter(rule.id, { op: e.target.value as FilterOp })}
                  className="focus-ring rounded-md border border-[var(--border)] bg-white px-2 py-1.5 text-xs outline-none"
                >
                  {FILTER_OPS.map((op) => (
                    <option key={op.key} value={op.key}>
                      {op.label}
                    </option>
                  ))}
                </select>
                <input
                  value={rule.value}
                  onChange={(e) => updateFilter(rule.id, { value: e.target.value })}
                  placeholder="nilai"
                  className="focus-ring min-w-0 flex-1 rounded-md border border-[var(--border)] px-2 py-1.5 text-xs outline-none"
                />
                <button type="button" onClick={() => removeFilter(rule.id)} className="rounded-md p-1 text-[var(--muted)] hover:bg-[var(--bad-bg)] hover:text-[var(--bad)]" aria-label="Hapus filter">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <MetricBuilder numericColumns={numericColumns} customMetrics={customMetrics} onMetricsChange={refreshMetrics} />

          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-semibold text-[var(--muted)]">Tampilkan Metrik</p>
            <div className="flex flex-wrap gap-1.5">
              {metricDefs.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => toggleMetric(m.key)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    selectedKeys.includes(m.key)
                      ? "bg-[var(--accent-600)] text-white"
                      : "border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--accent-400)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <PivotResultTable rows={pivotRows} groupLabel={groupBy} metrics={selectedMetrics} />
        </>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
