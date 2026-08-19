import type { RawAdRow, ReportPeriod } from "./types";

let rowIdCounter = 0;
function row(productName: string, impressions: number, clicks: number, spend: number, orders: number, unitsSold: number, revenue: number, buyers: number): RawAdRow {
  rowIdCounter += 1;
  return { id: `row-${rowIdCounter}`, productName, impressions, clicks, spend, orders, unitsSold, revenue, buyers };
}

const AUGUST_ROWS: RawAdRow[] = [
  row("ONYCHA - Pleated Shirt", 53340, 2240, 1671868, 22, 23, 10867142, 22),
  row("ONYCHA - Pleated Shirt In Beige", 29505, 1121, 835848, 9, 9, 5015088, 9),
  row("ONYCHA - Asymmetric Wrap Wide Leg Pants", 30613, 918, 1848000, 14, 15, 5544000, 14),
  row("ONYCHA - Essential Striped Jogger Pants", 29383, 1028, 1301322, 11, 11, 6506610, 11),
  row("ONYCHA - Buckle 15 Pants In Denim Blue", 28867, 1039, 1143492, 12, 12, 7775746, 12),
  row("ONYCHA - Barrel Pants With Buckle Belt", 22293, 869, 926490, 10, 10, 6022185, 10),
  row("ONYCHA - Oversized Cotton Blazer", 83654, 2175, 4350000, 15, 16, 7830000, 15),
  row("ONYCHA - Basic Rib Tank Top", 50750, 2436, 1218000, 21, 21, 9744000, 21),
  row("ONYCHA - Wide Collar Linen Shirt", 68280, 2117, 3175000, 13, 14, 7937500, 13),
  row("ONYCHA - Cargo Parachute Pants", 164878, 6400, 5053235, 26, 28, 41694254, 26),
];

const JULY_ROWS: RawAdRow[] = [
  row("ONYCHA - Pleated Shirt", 37963, 2088, 976662, 18, 18, 12324965, 18),
  row("ONYCHA - Pleated Shirt In Beige", 17630, 705, 476000, 7, 8, 3236800, 7),
  row("ONYCHA - Asymmetric Wrap Wide Leg Pants", 8847, 265, 326325, 5, 5, 2121113, 5),
  row("ONYCHA - Essential Striped Jogger Pants", 25760, 1082, 875835, 9, 10, 5255010, 9),
  row("ONYCHA - Buckle 15 Pants In Denim Blue", 21103, 823, 704000, 8, 8, 9068800, 8),
  row("ONYCHA - Barrel Pants With Buckle Belt", 24273, 995, 801000, 9, 9, 9607000, 9),
  row("ONYCHA - Oversized Cotton Blazer", 108801, 3264, 3355000, 19, 20, 10065000, 19),
  row("ONYCHA - Basic Rib Tank Top", 60000, 3120, 1200000, 24, 24, 15460285, 24),
  row("ONYCHA - Wide Collar Linen Shirt", 83062, 3559, 2865660, 20, 20, 11462640, 20),
];

export const MOCK_PERIODS: ReportPeriod[] = [
  {
    id: "period-2026-08-01-18",
    label: "1-18 Agu 2026",
    dateStart: "2026-08-01",
    dateEnd: "2026-08-18",
    createdAt: "2026-08-19T09:00:00.000Z",
    sourceFilename: "shopee_ads_1-18agu2026.csv",
    rows: AUGUST_ROWS,
  },
  {
    id: "period-2026-07-01-18",
    label: "1-18 Jul 2026",
    dateStart: "2026-07-01",
    dateEnd: "2026-07-18",
    createdAt: "2026-07-19T09:00:00.000Z",
    sourceFilename: "shopee_ads_1-18jul2026.csv",
    rows: JULY_ROWS,
  },
];
