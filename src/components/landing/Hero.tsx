"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, PlayCircle, TrendingDown, TrendingUp } from "lucide-react";

const STATS = [
  { label: "Spending", value: "Rp21.523.255", change: "+85.86%", good: null },
  { label: "Pesanan", value: "153", change: "+28.57%", good: true },
  { label: "CPP", value: "Rp140.675", change: "+44.56%", good: false },
  { label: "ROAS", value: "5.06", change: "-25.43%", good: false },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="blob pointer-events-none absolute -top-32 right-[-10%] h-[32rem] w-[32rem] rounded-full bg-[var(--accent-200)]/40 blur-3xl" />
      <div className="blob pointer-events-none absolute -bottom-40 left-[-10%] h-[28rem] w-[28rem] rounded-full bg-[var(--accent-100)]/60 blur-3xl" style={{ animationDelay: "4s" }} />

      <div className="relative mx-auto grid max-w-7xl gap-16 px-4 pt-16 pb-24 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-200)] bg-[var(--accent-50)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-700)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-500)]" />
            Otomatisasi Report Ads Shopee
          </span>

          <h1 className="font-display mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl">
            Dari data mentah Shopee,
            <br />
            jadi{" "}
            <span className="bg-gradient-to-r from-[var(--accent-600)] to-[var(--accent-400)] bg-clip-text text-transparent">
              report performa
            </span>{" "}
            yang siap dibaca tim.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Upload data iklan Shopee sesuai periode yang dibutuhkan, sistem otomatis menyimpannya,
            membandingkan dengan periode lain, menghasilkan 15 metrik acuan, findings, pivot produk,
            hingga rekomendasi untuk tim Mil Digital, Brand, dan Creative — tanpa spreadsheet manual.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/upload" className="btn-primary text-[15px]">
              Mulai Upload Data
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/reports" className="btn-secondary text-[15px]">
              <PlayCircle className="h-4 w-4" />
              Lihat Contoh Report
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-8 text-sm text-[var(--muted)]">
            <div>
              <p className="font-display text-2xl font-bold text-[var(--foreground)]">15</p>
              <p>Metrik acuan</p>
            </div>
            <div className="h-8 w-px bg-[var(--border)]" />
            <div>
              <p className="font-display text-2xl font-bold text-[var(--foreground)]">3</p>
              <p>Tim terkoneksi</p>
            </div>
            <div className="h-8 w-px bg-[var(--border)]" />
            <div>
              <p className="font-display text-2xl font-bold text-[var(--foreground)]">0</p>
              <p>Spreadsheet manual</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="card relative overflow-hidden p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Perbandingan Periode</p>
                <p className="font-display text-sm font-bold text-[var(--foreground)]">1-18 Agu vs 1-18 Jul 2026</p>
              </div>
              <span className="rounded-full bg-[var(--accent-50)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-700)]">Live</span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {STATS.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.08 }}
                  className="rounded-xl border border-[var(--border)] bg-white/70 p-3.5"
                >
                  <p className="text-[11px] font-medium text-[var(--muted)]">{s.label}</p>
                  <p className="font-display mt-1 text-lg font-bold tabular-nums text-[var(--foreground)]">{s.value}</p>
                  <span
                    className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      s.good === null
                        ? "bg-slate-100 text-slate-600"
                        : s.good
                        ? "bg-[var(--good-bg)] text-[var(--good)]"
                        : "bg-[var(--bad-bg)] text-[var(--bad)]"
                    }`}
                  >
                    {s.change.startsWith("+") ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {s.change}
                  </span>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="mt-4 rounded-xl border border-dashed border-[var(--accent-200)] bg-[var(--accent-50)]/60 p-3.5"
            >
              <p className="text-[11px] font-semibold text-[var(--accent-700)]">Findings otomatis</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                Budget naik agresif +86%, tapi traffic hanya naik 28% — penurunan ROAS terutama karena biaya traffic yang makin mahal, bukan produk sulit terjual.
              </p>
            </motion.div>
          </div>

          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-5 -top-5 hidden rounded-2xl border border-[var(--accent-200)] bg-white px-4 py-3 shadow-[var(--shadow-glow)] sm:block"
          >
            <p className="text-[11px] font-medium text-[var(--muted)]">Produk Winning</p>
            <p className="font-display text-sm font-bold text-[var(--good)]">6 produk stabil</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
