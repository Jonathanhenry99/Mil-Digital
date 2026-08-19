import { formatChangePct, formatCurrency } from "./format";
import type { MetricComparisonRow, ProductComparisonRow } from "./types";

function pct(row: MetricComparisonRow | undefined): number {
  return row?.changePct ?? 0;
}

function get(rows: MetricComparisonRow[], key: string) {
  return rows.find((r) => r.key === key)!;
}

export function generateFindings(rows: MetricComparisonRow[], products: ProductComparisonRow[]): string[] {
  const findings: string[] = [];

  const spending = get(rows, "spending");
  const cpm = get(rows, "cpm");
  const ctr = get(rows, "ctr");
  const cpc = get(rows, "cpc");
  const orders = get(rows, "orders");
  const conversionRate = get(rows, "conversionRate");
  const cpp = get(rows, "cpp");
  const revenue = get(rows, "revenue");
  const roas = get(rows, "roas");

  const spendPct = pct(spending);
  const orderPct = pct(orders);
  const revenuePct = pct(revenue);

  if (Math.abs(spendPct) >= 0.1) {
    findings.push(
      `Budget ${spendPct >= 0 ? "dinaikkan" : "diturunkan"} cukup agresif hingga ${formatChangePct(spendPct)}, tetapi Pesanan hanya ${orderPct >= 0 ? "naik" : "turun"} ${formatChangePct(Math.abs(orderPct))}.`
    );
  }

  const cpmPct = pct(cpm);
  const cpcPct = pct(cpc);
  if (Math.abs(cpmPct) >= 0.05 || Math.abs(cpcPct) >= 0.05) {
    findings.push(
      `Penyebab utama ada di biaya untuk mendapatkan traffic yang semakin ${cpmPct >= 0 ? "mahal" : "murah"}: CPM ${cpmPct >= 0 ? "naik" : "turun"} ${formatChangePct(Math.abs(cpmPct))} dan CPC ${cpcPct >= 0 ? "naik" : "turun"} ${formatChangePct(Math.abs(cpcPct))}, ditambah CTR ${pct(ctr) >= 0 ? "naik" : "turun"} sedikit.`
    );
  }

  const convPct = pct(conversionRate);
  if (Math.abs(convPct) <= 0.1) {
    findings.push(
      `Setelah orang berhasil masuk ke halaman produk, funnel-nya tetap sehat: conversion rate stabil di kisaran ${(conversionRate.valueA * 100).toFixed(2)}% (perubahan ${formatChangePct(convPct)}), sementara Pesanan tetap ${orderPct >= 0 ? "naik" : "turun"} ${formatChangePct(Math.abs(orderPct))}.`
    );
  } else {
    findings.push(
      `Conversion rate ${convPct >= 0 ? "membaik" : "melemah"} ${formatChangePct(Math.abs(convPct))} — funnel dari klik ke pesanan ${convPct >= 0 ? "makin efektif" : "perlu dicek, kemungkinan ada masalah di halaman produk atau relevansi audiens"}.`
    );
  }

  const cppPct = pct(cpp);
  const roasPct = pct(roas);
  if (Math.abs(cppPct) >= 0.05) {
    findings.push(
      `Biaya per Pesanan (CPP) ${cppPct >= 0 ? "naik menjadi" : "turun menjadi"} ${formatCurrency(cpp.valueA)} (${formatChangePct(cppPct)}). Revenue ${revenuePct >= 0 ? "masih naik" : "turun"} ${formatChangePct(Math.abs(revenuePct))}, tetapi ${revenuePct < spendPct ? "tidak bisa mengejar kenaikan budget" : "sejalan dengan kenaikan budget"}, sehingga ROAS ${roasPct >= 0 ? "naik" : "turun"} dari ${roas.valueB.toFixed(2)} ke ${roas.valueA.toFixed(2)}.`
    );
  }

  const dangerProducts = products.filter((p) => p.status === "danger" && !p.isNew && !p.isLost);
  if (dangerProducts.length > 0) {
    const names = dangerProducts.slice(0, 3).map((p) => p.productName).join(", ");
    findings.push(
      `${dangerProducts.length} produk mengalami kenaikan CPP signifikan tanpa diimbangi kenaikan Pesanan: ${names}. Produk-produk ini butuh evaluasi kreatif/bidding atau dipertimbangkan untuk dihentikan sementara.`
    );
  }

  const winningProducts = products.filter((p) => p.status === "winning" && !p.isNew);
  if (winningProducts.length > 0) {
    const names = winningProducts.slice(0, 3).map((p) => p.productName).join(", ");
    findings.push(
      `Di tengah kenaikan biaya, ${winningProducts.length} produk masih winning dengan CPP terjaga: ${names}. Produk-produk ini aman diprioritaskan untuk tambahan budget.`
    );
  }

  const newProducts = products.filter((p) => p.isNew);
  if (newProducts.length > 0) {
    const best = newProducts.reduce((a, b) => ((a.a?.roas ?? 0) > (b.a?.roas ?? 0) ? a : b));
    findings.push(
      `Produk baru "${best.productName}" menunjukkan ROAS ${best.a ? best.a.roas.toFixed(2) : "-"}, layak dipantau sebagai kandidat penambahan budget berikutnya.`
    );
  }

  return findings;
}
