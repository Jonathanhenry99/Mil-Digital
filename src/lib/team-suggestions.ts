import { formatChangePct, formatCurrency } from "./format";
import type { MetricComparisonRow, ProductComparisonRow, TeamKey } from "./types";

function pct(rows: MetricComparisonRow[], key: string): number {
  return rows.find((r) => r.key === key)?.changePct ?? 0;
}

export const TEAM_META: Record<TeamKey, { title: string; description: string; accent: string }> = {
  mil_digital: {
    title: "Tim Mil Digital",
    description: "Strategi budget, bidding, dan efisiensi media buying.",
    accent: "blue",
  },
  brand: {
    title: "Tim Brand",
    description: "Implikasi harga, positioning, dan portofolio produk.",
    accent: "indigo",
  },
  creative: {
    title: "Tim Creative",
    description: "Refresh materi iklan dan arah konten.",
    accent: "sky",
  },
};

export function generateTeamSuggestion(
  team: TeamKey,
  rows: MetricComparisonRow[],
  products: ProductComparisonRow[]
): string {
  const cpmPct = pct(rows, "cpm");
  const roasPct = pct(rows, "roas");
  const spendPct = pct(rows, "spending");

  const danger = products.filter((p) => p.status === "danger" && !p.isNew);
  const winning = products.filter((p) => p.status === "winning" && !p.isNew);
  const newcomers = products.filter((p) => p.isNew);

  if (team === "mil_digital") {
    const lines: string[] = [];
    lines.push(
      `Efisiensi ${roasPct >= 0 ? "membaik" : "menurun"} (ROAS ${formatChangePct(roasPct)}) di tengah ${spendPct >= 0 ? "kenaikan" : "penurunan"} budget ${formatChangePct(Math.abs(spendPct))}.`
    );
    if (danger.length > 0) {
      lines.push(
        `Prioritaskan efisiensi: pause atau turunkan bidding untuk ${danger.slice(0, 3).map((p) => p.productName).join(", ")} — CPP naik ${danger[0].cppChangePct !== null ? formatChangePct(danger[0].cppChangePct) : ""} tanpa kenaikan Pesanan sebanding.`
      );
    }
    if (winning.length > 0) {
      lines.push(
        `Tambahkan budget bertahap ke produk winning: ${winning.slice(0, 3).map((p) => p.productName).join(", ")} — CPP masih terjaga di kisaran sehat.`
      );
    }
    if (newcomers.length > 0) {
      lines.push(`Pantau performa produk baru (${newcomers.map((p) => p.productName).join(", ")}) selama masa learning phase sebelum menaikkan budget lebih jauh.`);
    }
    lines.push(`Rekomendasi: fokus efisiensi CPM/CPP dulu sebelum menambah budget baru, karena kenaikan biaya traffic (CPM ${formatChangePct(cpmPct)}) adalah pendorong utama turunnya ROAS.`);
    return bulletize(lines);
  }

  if (team === "brand") {
    const lines: string[] = [];
    if (danger.length > 0) {
      lines.push(
        `Produk dengan CPP tinggi (${danger.slice(0, 2).map((p) => p.productName).join(", ")}) perlu dievaluasi dari sisi harga & value proposition — pertimbangkan bundling, diskon terbatas, atau reposisi harga agar tetap kompetitif saat biaya iklan naik.`
      );
    }
    if (winning.length > 0) {
      lines.push(
        `Produk winning (${winning.slice(0, 2).map((p) => p.productName).join(", ")}) bisa dijadikan hero product untuk campaign berikutnya karena terbukti efisien walau kompetisi lelang meningkat.`
      );
    }
    lines.push(`Biaya per Pesanan rata-rata sekarang ${formatCurrency(rows.find((r) => r.key === "cpp")?.valueA ?? 0)} — pastikan margin produk masih sehat terhadap CPP ini sebelum menambah budget iklan.`);
    return bulletize(lines);
  }

  const lines: string[] = [];
  if (danger.length > 0) {
    lines.push(
      `CPM naik ${formatChangePct(cpmPct)} pada beberapa produk (${danger.slice(0, 2).map((p) => p.productName).join(", ")}) — indikasi kreatif mulai fatigue atau kompetisi lelang meningkat. Sarankan refresh materi (thumbnail, video, copy) untuk produk-produk ini.`
    );
  }
  if (winning.length > 0) {
    lines.push(`Pertahankan gaya kreatif pada produk winning (${winning.slice(0, 2).map((p) => p.productName).join(", ")}) — CTR & CPP masih sehat, jadikan referensi format untuk produk lain.`);
  }
  if (newcomers.length > 0) {
    lines.push(`Siapkan variasi kreatif tambahan untuk produk baru (${newcomers.map((p) => p.productName).join(", ")}) agar algoritma punya lebih banyak opsi di masa learning phase.`);
  }
  lines.push("Rekomendasi: uji A/B minimal 2 variasi kreatif baru pada produk dengan CPM tertinggi dalam 1-2 minggu ke depan.");
  return bulletize(lines);
}

function bulletize(lines: string[]): string {
  return lines.map((line) => `• ${line}`).join("\n\n");
}
