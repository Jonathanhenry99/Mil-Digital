// Bentuk data di sini meniru rancangan tabel PostgreSQL di masa depan
// (lihat src/lib/db/schema.sql). Saat ini disimpan di localStorage lewat
// src/lib/storage.ts, tapi shape-nya sudah 1:1 dengan kolom tabel DB
// supaya nanti tinggal ganti data access layer-nya saja.

export interface RawAdRow {
  id: string;
  productName: string;
  impressions: number;
  clicks: number;
  spend: number;
  orders: number;
  buyers: number;
  unitsSold: number;
  revenue: number;
}

export interface ReportPeriod {
  id: string;
  label: string;
  dateStart: string; // ISO date
  dateEnd: string; // ISO date
  createdAt: string; // ISO datetime
  sourceFilename?: string;
  rows: RawAdRow[];
}

export type MetricKey =
  | "spending"
  | "impressions"
  | "cpm"
  | "clicks"
  | "ctr"
  | "cpc"
  | "orders"
  | "conversionRate"
  | "cpp"
  | "unitsSold"
  | "ordersPerBuyer"
  | "revenue"
  | "avgOrderValue"
  | "avgProductPrice"
  | "roas";

export type MetricFormat = "currency" | "number" | "percent" | "decimal";

export type MetricDirection = "up" | "down" | "neutral";

export interface MetricDef {
  key: MetricKey;
  label: string;
  format: MetricFormat;
  direction: MetricDirection;
  helpText: string;
}

export interface AggregateMetrics {
  spending: number;
  impressions: number;
  cpm: number;
  clicks: number;
  ctr: number;
  cpc: number;
  orders: number;
  conversionRate: number;
  cpp: number;
  unitsSold: number;
  ordersPerBuyer: number;
  revenue: number;
  avgOrderValue: number;
  avgProductPrice: number;
  roas: number;
}

export interface MetricComparisonRow {
  key: MetricKey;
  label: string;
  format: MetricFormat;
  direction: MetricDirection;
  valueA: number;
  valueB: number;
  changePct: number | null;
  isGood: boolean | null;
}

export type ProductStatus = "winning" | "watch" | "danger" | "stable" | "new" | "lost";

export interface ProductComparisonRow {
  productName: string;
  isNew: boolean;
  isLost: boolean;
  status: ProductStatus;
  a: AggregateMetrics | null;
  b: AggregateMetrics | null;
  cpmChangePct: number | null;
  cppChangePct: number | null;
  ordersChangePct: number | null;
  roasChangePct: number | null;
}

export type TeamKey = "mil_digital" | "brand" | "creative";

export interface TeamCommentState {
  team: TeamKey;
  mode: "ai" | "manual";
  content: string;
}

// Data Explorer: a generic tabular dataset (any CSV columns, not just the
// 8 mapped ad-performance fields) that the pivot/explorer tool can browse.
export interface Dataset {
  id: string;
  label: string;
  headers: string[];
  rows: Record<string, string>[];
  createdAt: string;
  sourceFilename?: string;
}

// A user-defined derived metric, e.g. name "CPM", formula "[Biaya] / [Dilihat] * 1000".
export interface CustomMetric {
  id: string;
  name: string;
  formula: string;
  format: MetricFormat;
}
