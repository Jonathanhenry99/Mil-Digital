import Papa from "papaparse";
import type { RawAdRow } from "./types";

export type MappableField =
  | "productName"
  | "impressions"
  | "clicks"
  | "spend"
  | "orders"
  | "buyers"
  | "unitsSold"
  | "revenue";

export const MAPPABLE_FIELDS: { key: MappableField; label: string; required: boolean }[] = [
  { key: "productName", label: "Nama Produk / Iklan", required: true },
  { key: "impressions", label: "Iklan Dilihat (Impressions)", required: true },
  { key: "clicks", label: "Jumlah Klik", required: true },
  { key: "spend", label: "Biaya / Spending", required: true },
  { key: "orders", label: "Pesanan / Konversi", required: true },
  { key: "buyers", label: "Jumlah Pembeli", required: false },
  { key: "unitsSold", label: "Produk Terjual", required: true },
  { key: "revenue", label: "Omzet Penjualan / Revenue", required: true },
];

const ALIASES: Record<MappableField, string[]> = {
  productName: ["nama produk", "nama iklan", "product name", "ad name", "produk", "iklan", "nama"],
  impressions: ["dilihat", "iklan dilihat", "impression", "impressions", "views", "jumlah dilihat"],
  clicks: ["diklik", "jumlah klik", "klik", "clicks", "click"],
  spend: ["biaya", "spending", "biaya iklan", "cost", "spend", "total biaya"],
  orders: ["pesanan", "konversi", "orders", "conversion", "jumlah pesanan"],
  buyers: ["pembeli", "buyers", "jumlah pembeli", "pembeli unik"],
  unitsSold: ["produk terjual", "unit terjual", "units sold", "jumlah produk terjual"],
  revenue: ["omzet penjualan", "revenue", "revenue ads", "penjualan dari iklan", "omzet", "omset penjualan"],
};

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function autoDetectMapping(headers: string[]): Partial<Record<MappableField, string>> {
  const normalized = headers.map((h) => ({ raw: h, norm: normalizeHeader(h) }));
  const mapping: Partial<Record<MappableField, string>> = {};

  for (const field of MAPPABLE_FIELDS) {
    const aliases = ALIASES[field.key];
    const exact = normalized.find((h) => aliases.includes(h.norm));
    if (exact) {
      mapping[field.key] = exact.raw;
      continue;
    }
    const partial = normalized.find((h) => aliases.some((a) => h.norm.includes(a) || a.includes(h.norm)));
    if (partial) mapping[field.key] = partial.raw;
  }
  return mapping;
}

export function parseNumberLoose(value: string | number | undefined | null): number {
  if (value === undefined || value === null) return 0;
  if (typeof value === "number") return value;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "-") return 0;

  // Keep digits, dot, comma and minus only (strips "Rp", "%", spaces, etc).
  const cleaned = trimmed.replace(/[^\d.,-]/g, "");
  if (!cleaned || cleaned === "-") return 0;

  // Numbers can arrive as "21523255", "21,523,255", "21.523.255" (ID thousands)
  // or "21.523.255,50" / "21,523,255.50" (decimals). Figure out which
  // separator is the decimal point by looking at whichever comes last.
  const commaIdx = cleaned.lastIndexOf(",");
  const dotIdx = cleaned.lastIndexOf(".");
  let normalized: string;
  if (commaIdx > -1 && dotIdx > -1) {
    normalized = commaIdx > dotIdx ? cleaned.replace(/\./g, "").replace(",", ".") : cleaned.replace(/,/g, "");
  } else if (commaIdx > -1) {
    const fractionLen = cleaned.length - commaIdx - 1;
    normalized = fractionLen === 3 ? cleaned.replace(/,/g, "") : cleaned.replace(",", ".");
  } else if (dotIdx > -1) {
    const dotCount = (cleaned.match(/\./g) || []).length;
    const fractionLen = cleaned.length - dotIdx - 1;
    normalized = dotCount > 1 || fractionLen === 3 ? cleaned.replace(/\./g, "") : cleaned;
  } else {
    normalized = cleaned;
  }

  const num = Number(normalized);
  return Number.isFinite(num) ? num : 0;
}

export interface ParsedCsv {
  headers: string[];
  rows: Record<string, string>[];
  metadata: CsvMetadata;
}

export interface CsvMetadata {
  namaToko?: string;
  periode?: { start: string; end: string };
}

function parseIndoDate(value: string): string | null {
  const m = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
}

// Real Shopee Ads Manager exports don't start with the data header —
// they lead with a title line plus "Username,...", "Nama Toko,...",
// "Periode,..." metadata rows and a blank line before the real table.
// This finds where the actual header row starts (first line with a lot
// of columns) and pulls the useful bits out of the metadata along the way.
function extractTabularCsv(rawText: string): { csv: string; metadata: CsvMetadata } {
  const text = rawText.replace(/^﻿/, "");
  const lines = text.split(/\r\n|\n|\r/);
  const metadata: CsvMetadata = {};
  let headerIdx = -1;
  const maxScan = Math.min(lines.length, 20);

  for (let i = 0; i < maxScan; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    if (/^Nama Toko,/i.test(line)) {
      metadata.namaToko = line.split(",").slice(1).join(",").trim();
      continue;
    }
    if (/^Periode,/i.test(line)) {
      const value = line.split(",").slice(1).join(",").trim();
      const parts = value.split("-").map((s) => s.trim());
      if (parts.length === 2) {
        const start = parseIndoDate(parts[0]);
        const end = parseIndoDate(parts[1]);
        if (start && end) metadata.periode = { start, end };
      }
      continue;
    }

    const commaCount = (line.match(/,/g) || []).length;
    if (commaCount >= 5 && headerIdx === -1) headerIdx = i;
  }

  if (headerIdx === -1) headerIdx = 0;
  return { csv: lines.slice(headerIdx).join("\n"), metadata };
}

export function parseCsvText(rawText: string): ParsedCsv {
  const { csv, metadata } = extractTabularCsv(rawText);
  const result = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true });
  return { headers: result.meta.fields ?? [], rows: result.data, metadata };
}

export function parseCsvFile(file: File): Promise<ParsedCsv> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(parseCsvText(String(reader.result ?? "")));
      } catch (err) {
        reject(err instanceof Error ? err : new Error("Gagal membaca file."));
      }
    };
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsText(file);
  });
}

export const SAMPLE_CSV_TEXT = `Nama Produk,Dilihat,Diklik,Biaya,Pesanan,Pembeli,Produk Terjual,Omzet Penjualan
ONYCHA - Pleated Shirt,61200,2650,1980000,26,26,27,12850000
ONYCHA - Pleated Shirt In Beige,33800,1290,960000,11,11,11,5760000
ONYCHA - Asymmetric Wrap Wide Leg Pants,35400,1080,2150000,16,16,17,6420000
ONYCHA - Essential Striped Jogger Pants,31200,1150,1420000,12,12,13,7100000
ONYCHA - Buckle 15 Pants In Denim Blue,30500,1180,1260000,13,13,13,8540000
ONYCHA - Barrel Pants With Buckle Belt,24100,940,1010000,11,11,11,6580000
ONYCHA - Oversized Cotton Blazer,91200,2340,4780000,16,16,17,8600000
ONYCHA - Basic Rib Tank Top,54300,2610,1340000,23,23,23,10720000
ONYCHA - Wide Collar Linen Shirt,74500,2280,3490000,14,14,15,8720000
ONYCHA - Cargo Parachute Pants,178500,6900,5560000,28,28,30,45860000
`;

export function buildRawRows(
  rows: Record<string, string>[],
  mapping: Partial<Record<MappableField, string>>
): RawAdRow[] {
  return rows
    .map((r, idx) => {
      const productName = mapping.productName ? String(r[mapping.productName] ?? "").trim() : "";
      if (!productName) return null;
      const get = (field: MappableField) => (mapping[field] ? parseNumberLoose(r[mapping[field] as string]) : 0);
      const orders = get("orders");
      return {
        id: `row-${idx}-${productName}`,
        productName,
        impressions: get("impressions"),
        clicks: get("clicks"),
        spend: get("spend"),
        orders,
        buyers: mapping.buyers ? get("buyers") : orders,
        unitsSold: get("unitsSold"),
        revenue: get("revenue"),
      } as RawAdRow;
    })
    .filter((r): r is RawAdRow => r !== null);
}
