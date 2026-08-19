import type {
  AggregateMetrics,
  MetricComparisonRow,
  MetricDef,
  ProductComparisonRow,
  ProductStatus,
  RawAdRow,
  ReportPeriod,
} from "./types";

export const METRIC_DEFS: MetricDef[] = [
  { key: "spending", label: "Spending", format: "currency", direction: "neutral", helpText: "Total biaya iklan yang dikeluarkan pada periode ini." },
  { key: "impressions", label: "Iklan Dilihat", format: "number", direction: "neutral", helpText: "Jumlah total tayangan (impression) iklan." },
  { key: "cpm", label: "Biaya iklan dilihat (per-1000 impression)", format: "currency", direction: "down", helpText: "CPM = Spending / Impressions x 1000. Semakin rendah semakin efisien." },
  { key: "clicks", label: "Jumlah Klik", format: "number", direction: "neutral", helpText: "Jumlah total klik pada iklan." },
  { key: "ctr", label: "% Klik", format: "percent", direction: "up", helpText: "CTR = Klik / Iklan Dilihat. Menunjukkan daya tarik kreatif & relevansi iklan." },
  { key: "cpc", label: "Biaya per Klik", format: "currency", direction: "down", helpText: "CPC = Spending / Klik." },
  { key: "orders", label: "Pesanan", format: "number", direction: "up", helpText: "Jumlah pesanan (konversi) dari iklan." },
  { key: "conversionRate", label: "% Pesanan", format: "percent", direction: "up", helpText: "Conversion rate = Pesanan / Klik." },
  { key: "cpp", label: "Biaya per Pesanan", format: "currency", direction: "down", helpText: "CPP = Spending / Pesanan. Cost per purchase." },
  { key: "unitsSold", label: "Produk Terjual", format: "number", direction: "up", helpText: "Jumlah unit produk yang terjual dari iklan." },
  { key: "ordersPerBuyer", label: "Pesanan/Orang", format: "decimal", direction: "up", helpText: "Rata-rata jumlah pesanan per pembeli unik." },
  { key: "revenue", label: "Revenue Ads", format: "currency", direction: "up", helpText: "Total omzet penjualan yang dihasilkan dari iklan." },
  { key: "avgOrderValue", label: "Rata-rata per Transaksi", format: "currency", direction: "up", helpText: "Revenue Ads / Pesanan." },
  { key: "avgProductPrice", label: "Rata-rata harga produk terjual", format: "currency", direction: "neutral", helpText: "Revenue Ads / Produk Terjual." },
  { key: "roas", label: "ROAS", format: "decimal", direction: "up", helpText: "Return on Ad Spend = Revenue Ads / Spending." },
];

const EMPTY_METRICS: AggregateMetrics = {
  spending: 0,
  impressions: 0,
  cpm: 0,
  clicks: 0,
  ctr: 0,
  cpc: 0,
  orders: 0,
  conversionRate: 0,
  cpp: 0,
  unitsSold: 0,
  ordersPerBuyer: 0,
  revenue: 0,
  avgOrderValue: 0,
  avgProductPrice: 0,
  roas: 0,
};

function safeDiv(a: number, b: number): number {
  return b === 0 ? 0 : a / b;
}

export function aggregateRows(rows: RawAdRow[]): AggregateMetrics {
  if (rows.length === 0) return { ...EMPTY_METRICS };

  const spending = rows.reduce((s, r) => s + r.spend, 0);
  const impressions = rows.reduce((s, r) => s + r.impressions, 0);
  const clicks = rows.reduce((s, r) => s + r.clicks, 0);
  const orders = rows.reduce((s, r) => s + r.orders, 0);
  const buyers = rows.reduce((s, r) => s + r.buyers, 0);
  const unitsSold = rows.reduce((s, r) => s + r.unitsSold, 0);
  const revenue = rows.reduce((s, r) => s + r.revenue, 0);

  return {
    spending,
    impressions,
    cpm: safeDiv(spending, impressions) * 1000,
    clicks,
    ctr: safeDiv(clicks, impressions),
    cpc: safeDiv(spending, clicks),
    orders,
    conversionRate: safeDiv(orders, clicks),
    cpp: safeDiv(spending, orders),
    unitsSold,
    ordersPerBuyer: safeDiv(orders, buyers),
    revenue,
    avgOrderValue: safeDiv(revenue, orders),
    avgProductPrice: safeDiv(revenue, unitsSold),
    roas: safeDiv(revenue, spending),
  };
}

export function changePct(a: number, b: number): number | null {
  if (b === 0) return a === 0 ? 0 : null;
  return (a - b) / b;
}

export function compareMetrics(a: AggregateMetrics, b: AggregateMetrics): MetricComparisonRow[] {
  return METRIC_DEFS.map((def) => {
    const valueA = a[def.key];
    const valueB = b[def.key];
    const pct = changePct(valueA, valueB);
    let isGood: boolean | null = null;
    if (pct !== null && def.direction !== "neutral") {
      isGood = def.direction === "up" ? pct >= 0 : pct <= 0;
    }
    return {
      key: def.key,
      label: def.label,
      format: def.format,
      direction: def.direction,
      valueA,
      valueB,
      changePct: pct,
      isGood,
    };
  });
}

function groupByProduct(rows: RawAdRow[]): Map<string, RawAdRow[]> {
  const map = new Map<string, RawAdRow[]>();
  for (const row of rows) {
    const list = map.get(row.productName) ?? [];
    list.push(row);
    map.set(row.productName, list);
  }
  return map;
}

function resolveStatus(cppChangePct: number | null, ordersChangePct: number | null, isNew: boolean, isLost: boolean): ProductStatus {
  if (isLost) return "lost";
  if (isNew) return "new";
  if (cppChangePct === null || ordersChangePct === null) return "stable";
  if (cppChangePct <= 0.1 && ordersChangePct >= 0) return "winning";
  if (cppChangePct > 0.5 || (cppChangePct > 0.25 && ordersChangePct < 0)) return "danger";
  if (cppChangePct > 0.15) return "watch";
  return "stable";
}

export function buildProductComparison(periodA: ReportPeriod, periodB: ReportPeriod): ProductComparisonRow[] {
  const groupedA = groupByProduct(periodA.rows);
  const groupedB = groupByProduct(periodB.rows);
  const allNames = new Set<string>([...groupedA.keys(), ...groupedB.keys()]);

  const result: ProductComparisonRow[] = [];
  for (const productName of allNames) {
    const rowsA = groupedA.get(productName);
    const rowsB = groupedB.get(productName);
    const a = rowsA ? aggregateRows(rowsA) : null;
    const b = rowsB ? aggregateRows(rowsB) : null;
    const isNew = !!a && !b;
    const isLost = !a && !!b;

    const cppChangePct = a && b ? changePct(a.cpp, b.cpp) : null;
    const cpmChangePct = a && b ? changePct(a.cpm, b.cpm) : null;
    const ordersChangePct = a && b ? changePct(a.orders, b.orders) : null;
    const roasChangePct = a && b ? changePct(a.roas, b.roas) : null;

    result.push({
      productName,
      isNew,
      isLost,
      status: resolveStatus(cppChangePct, ordersChangePct, isNew, isLost),
      a,
      b,
      cpmChangePct,
      cppChangePct,
      ordersChangePct,
      roasChangePct,
    });
  }
  return result;
}

export const STATUS_LABEL: Record<ProductStatus, string> = {
  winning: "Winning",
  watch: "Perlu Diawasi",
  danger: "Perlu Aksi",
  stable: "Stabil",
  new: "Produk Baru",
  lost: "Berhenti Tayang",
};
