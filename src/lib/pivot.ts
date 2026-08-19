import { parseNumberLoose } from "./csv";
import { evaluateFormula, formulaColumns, parseFormula } from "./formula";
import type { CustomMetric, Dataset, MetricFormat } from "./types";

export type FilterOp = "contains" | "equals" | "not_equals" | "gt" | "gte" | "lt" | "lte";

export interface FilterRule {
  id: string;
  column: string;
  op: FilterOp;
  value: string;
}

export const FILTER_OPS: { key: FilterOp; label: string }[] = [
  { key: "contains", label: "mengandung" },
  { key: "equals", label: "sama dengan" },
  { key: "not_equals", label: "tidak sama dengan" },
  { key: "gt", label: "lebih besar dari" },
  { key: "gte", label: "lebih besar / sama dengan" },
  { key: "lt", label: "lebih kecil dari" },
  { key: "lte", label: "lebih kecil / sama dengan" },
];

// A column counts as numeric if most of its non-empty sampled values parse
// as numbers — used to auto-populate which columns are pivotable metrics.
export function detectNumericColumns(dataset: Dataset): string[] {
  if (dataset.rows.length === 0) return [];
  const sample = dataset.rows.slice(0, 200);
  return dataset.headers.filter((h) => {
    let numeric = 0;
    let nonEmpty = 0;
    for (const row of sample) {
      const raw = (row[h] ?? "").trim();
      if (!raw || raw === "-") continue;
      nonEmpty++;
      if (/\d/.test(raw)) numeric++;
    }
    return nonEmpty > 0 && numeric / nonEmpty >= 0.8;
  });
}

export function guessFormat(column: string): MetricFormat {
  const c = column.toLowerCase();
  if (/(biaya|omzet|revenue|penjualan|gmv|harga|amount)/.test(c)) return "currency";
  if (/(persentase|rate|acos|efektif|%|tingkat)/.test(c)) return "percent";
  return "number";
}

export function applyFilters(rows: Record<string, string>[], filters: FilterRule[]): Record<string, string>[] {
  const active = filters.filter((f) => f.column && f.value.trim());
  if (active.length === 0) return rows;
  return rows.filter((row) =>
    active.every((f) => {
      const raw = (row[f.column] ?? "").trim();
      const needle = f.value.trim();
      switch (f.op) {
        case "contains":
          return raw.toLowerCase().includes(needle.toLowerCase());
        case "equals":
          return raw.toLowerCase() === needle.toLowerCase();
        case "not_equals":
          return raw.toLowerCase() !== needle.toLowerCase();
        case "gt":
          return parseNumberLoose(raw) > parseNumberLoose(needle);
        case "gte":
          return parseNumberLoose(raw) >= parseNumberLoose(needle);
        case "lt":
          return parseNumberLoose(raw) < parseNumberLoose(needle);
        case "lte":
          return parseNumberLoose(raw) <= parseNumberLoose(needle);
        default:
          return true;
      }
    })
  );
}

export interface PivotMetricDef {
  key: string; // base column name, or "custom:<metricId>"
  label: string;
  format: MetricFormat;
  kind: "column" | "custom";
}

// Only offer custom metrics whose formula references columns that actually
// exist in this dataset (a "CPM" formula built for one dataset may not
// apply to another with different headers).
export function buildMetricDefs(
  dataset: Dataset,
  numericColumns: string[],
  customMetrics: CustomMetric[]
): PivotMetricDef[] {
  const base: PivotMetricDef[] = numericColumns.map((c) => ({
    key: c,
    label: c,
    format: guessFormat(c),
    kind: "column",
  }));
  const custom: PivotMetricDef[] = customMetrics
    .filter((m) => {
      try {
        const node = parseFormula(m.formula);
        return formulaColumns(node).every((c) => numericColumns.includes(c));
      } catch {
        return false;
      }
    })
    .map((m) => ({ key: `custom:${m.id}`, label: m.name, format: m.format, kind: "custom" as const }));
  return [...base, ...custom];
}

export interface PivotRow {
  group: string;
  count: number;
  metrics: Record<string, number>; // metric key (column name or "custom:<id>") -> aggregated value
}

// Groups rows by `groupBy`, sums each base numeric column per group, then
// evaluates custom-metric formulas against those group sums (not per-row —
// that's what makes ratio metrics like CPM correct at the aggregate level).
export function computePivot(
  rows: Record<string, string>[],
  groupBy: string,
  baseColumns: string[],
  customMetrics: CustomMetric[]
): PivotRow[] {
  const groups = new Map<string, Record<string, string>[]>();
  for (const row of rows) {
    const key = (row[groupBy] ?? "").trim() || "(kosong)";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(row);
  }

  const parsedMetrics = customMetrics
    .map((m) => {
      try {
        return { metric: m, node: parseFormula(m.formula) };
      } catch {
        return null;
      }
    })
    .filter((x): x is { metric: CustomMetric; node: ReturnType<typeof parseFormula> } => x !== null);

  const out: PivotRow[] = [];
  for (const [group, groupRows] of groups) {
    const sums: Record<string, number> = {};
    for (const col of baseColumns) {
      sums[col] = groupRows.reduce((acc, r) => acc + parseNumberLoose(r[col]), 0);
    }
    const metrics: Record<string, number> = { ...sums };
    for (const { metric, node } of parsedMetrics) {
      try {
        metrics[`custom:${metric.id}`] = evaluateFormula(node, (col) => sums[col] ?? 0);
      } catch {
        metrics[`custom:${metric.id}`] = NaN;
      }
    }
    out.push({ group, count: groupRows.length, metrics });
  }
  return out;
}
