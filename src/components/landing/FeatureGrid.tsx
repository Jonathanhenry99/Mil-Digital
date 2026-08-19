"use client";

import { motion } from "framer-motion";
import { BarChart4, Bot, Database, ListFilter, Sparkles, Users } from "lucide-react";

const FEATURES = [
  {
    icon: BarChart4,
    title: "15 Metrik Acuan",
    desc: "Spending, CPM, CTR, CPC, Pesanan, CPP, ROAS, dan metrik lain yang selalu jadi acuan tim dihitung otomatis dari data mentah.",
  },
  {
    icon: Sparkles,
    title: "Findings Otomatis",
    desc: "Engine analisis membaca pola perubahan metrik dan menuliskan penyebabnya — bukan cuma angka naik-turun.",
  },
  {
    icon: ListFilter,
    title: "Pivot Produk Interaktif",
    desc: "Urutkan produk berdasarkan CPM, CPP, atau metrik lain untuk temukan produk yang perlu dibenahi atau masih winning.",
  },
  {
    icon: Users,
    title: "Rekomendasi 3 Tim",
    desc: "Saran khusus untuk Mil Digital, Brand, dan Creative — pakai AI suggestion atau isi manual oleh analis.",
  },
  {
    icon: Bot,
    title: "AI Suggestion",
    desc: "Satu klik untuk menghasilkan draf rekomendasi per tim berdasarkan data aktual, tetap bisa diedit bebas.",
  },
  {
    icon: Database,
    title: "Siap Konek PostgreSQL",
    desc: "Struktur data sudah dirancang mengikuti skema database — tinggal disambungkan saat backend siap.",
  },
];

export default function FeatureGrid() {
  return (
    <section className="relative overflow-hidden bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-sm font-semibold uppercase tracking-wide text-[var(--accent-600)]"
          >
            Fitur Utama
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.05 }}
            className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl"
          >
            Semua yang dulu manual, sekarang otomatis
          </motion.h2>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              whileHover={{ y: -4 }}
              className="card p-6 transition-shadow duration-300 hover:shadow-[var(--shadow-glow)]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-50)] text-[var(--accent-600)]">
                <f.icon className="h-5 w-5" strokeWidth={2.2} />
              </div>
              <h3 className="font-display mt-4 text-base font-bold text-[var(--foreground)]">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
