// Lapisan penyimpanan sementara berbasis localStorage.
// Fungsi-fungsi di file ini adalah satu-satunya tempat yang tahu DI MANA
// data disimpan. Saat backend PostgreSQL siap, isi fungsi ini tinggal
// diganti menjadi fetch() ke API route tanpa mengubah kode UI yang memanggilnya.

import { formatDateRangeLabel } from "./format";
import { MOCK_PERIODS } from "./mock-data";
import type { CustomMetric, Dataset, ReportPeriod, TeamCommentState, TeamKey } from "./types";

const STORAGE_KEY = "mil-digital:report-periods:v1";
const NOTES_STORAGE_KEY = "mil-digital:comparison-notes:v1";
const DATASETS_KEY = "mil-digital:explorer-datasets:v1";
const METRICS_KEY = "mil-digital:explorer-metrics:v1";

export interface ComparisonNotes {
  findings: string[];
  teamComments: Record<TeamKey, TeamCommentState>;
}

export function comparisonKey(periodAId: string, periodBId: string): string {
  return `${periodAId}__${periodBId}`;
}

function readNotes(): Record<string, ComparisonNotes> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ComparisonNotes>) : {};
  } catch {
    return {};
  }
}

function writeNotes(all: Record<string, ComparisonNotes>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(all));
}

export function getComparisonNotes(key: string): ComparisonNotes | undefined {
  return readNotes()[key];
}

export function saveComparisonNotes(key: string, notes: ComparisonNotes) {
  const all = readNotes();
  all[key] = notes;
  writeNotes(all);
}

function readAll(): ReportPeriod[] {
  if (typeof window === "undefined") return MOCK_PERIODS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PERIODS));
      return MOCK_PERIODS;
    }
    return JSON.parse(raw) as ReportPeriod[];
  } catch {
    return MOCK_PERIODS;
  }
}

function writeAll(periods: ReportPeriod[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(periods));
}

export function listPeriods(): ReportPeriod[] {
  return readAll().sort((a, b) => (a.dateStart < b.dateStart ? 1 : -1));
}

export function getPeriod(id: string): ReportPeriod | undefined {
  return readAll().find((p) => p.id === id);
}

export function savePeriod(period: ReportPeriod) {
  const all = readAll();
  const idx = all.findIndex((p) => p.id === period.id);
  if (idx >= 0) all[idx] = period;
  else all.push(period);
  writeAll(all);
}

export function deletePeriod(id: string) {
  writeAll(readAll().filter((p) => p.id !== id));
}

export function resetToDemoData() {
  writeAll(MOCK_PERIODS);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// --- Data Explorer: uploaded datasets (arbitrary CSV columns) ---

function readDatasets(): Dataset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DATASETS_KEY);
    return raw ? (JSON.parse(raw) as Dataset[]) : [];
  } catch {
    return [];
  }
}

function writeDatasets(datasets: Dataset[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DATASETS_KEY, JSON.stringify(datasets));
}

export function listDatasets(): Dataset[] {
  return readDatasets().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function saveDataset(dataset: Dataset) {
  const all = readDatasets();
  const idx = all.findIndex((d) => d.id === dataset.id);
  if (idx >= 0) all[idx] = dataset;
  else all.push(dataset);
  writeDatasets(all);
}

export function deleteDataset(id: string) {
  writeDatasets(readDatasets().filter((d) => d.id !== id));
}

// Exposes an already-saved report period as an explorable dataset, so the
// Data Explorer can browse data without requiring a separate re-upload.
export function periodToDataset(period: ReportPeriod): Dataset {
  const headers = [
    "Nama Produk",
    "Dilihat",
    "Diklik",
    "Biaya",
    "Pesanan",
    "Pembeli",
    "Produk Terjual",
    "Omzet Penjualan",
  ];
  // Always surface the date range in the label, even when the period has a
  // custom name, so a period stays identifiable by date in dataset pickers
  // (e.g. when comparing periods in Data Explorer).
  const dateRange = formatDateRangeLabel(period.dateStart, period.dateEnd);
  const label = period.label === dateRange ? `${dateRange} (periode)` : `${period.label} · ${dateRange}`;
  return {
    id: `period:${period.id}`,
    label,
    headers,
    rows: period.rows.map((r) => ({
      "Nama Produk": r.productName,
      Dilihat: String(r.impressions),
      Diklik: String(r.clicks),
      Biaya: String(r.spend),
      Pesanan: String(r.orders),
      Pembeli: String(r.buyers),
      "Produk Terjual": String(r.unitsSold),
      "Omzet Penjualan": String(r.revenue),
    })),
    createdAt: period.createdAt,
    sourceFilename: period.sourceFilename,
  };
}

// --- Data Explorer: user-defined derived metrics (formula builder) ---

function readMetrics(): CustomMetric[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(METRICS_KEY);
    return raw ? (JSON.parse(raw) as CustomMetric[]) : [];
  } catch {
    return [];
  }
}

function writeMetrics(metrics: CustomMetric[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
}

export function listCustomMetrics(): CustomMetric[] {
  return readMetrics();
}

export function saveCustomMetric(metric: CustomMetric) {
  const all = readMetrics();
  const idx = all.findIndex((m) => m.id === metric.id);
  if (idx >= 0) all[idx] = metric;
  else all.push(metric);
  writeMetrics(all);
}

export function deleteCustomMetric(id: string) {
  writeMetrics(readMetrics().filter((m) => m.id !== id));
}
