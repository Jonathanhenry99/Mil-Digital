"use client";

import { motion } from "framer-motion";
import { FileUp, GitCompareArrows, Lightbulb, Save } from "lucide-react";

const STEPS = [
  {
    icon: FileUp,
    title: "Upload Data Mentah",
    desc: "Download data iklan Shopee sesuai periode yang dibutuhkan, lalu upload CSV-nya langsung ke sistem.",
  },
  {
    icon: Save,
    title: "Tersimpan Otomatis",
    desc: "Data per periode tersimpan rapi, siap dicari dan dibandingkan kapan saja dengan periode lain.",
  },
  {
    icon: GitCompareArrows,
    title: "Bandingkan 2 Periode",
    desc: "Pilih periode saat ini vs pembanding — sistem hitung otomatis 15 metrik acuan & pivot per produk.",
  },
  {
    icon: Lightbulb,
    title: "Insight & Rekomendasi",
    desc: "Findings otomatis plus saran untuk tim Mil Digital, Brand, dan Creative — bisa AI atau input manual.",
  },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-sm font-semibold uppercase tracking-wide text-[var(--accent-600)]"
        >
          Alur Kerja
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.05 }}
          className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl"
        >
          Empat langkah, tanpa spreadsheet
        </motion.h2>
      </div>

      <div className="relative mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="pointer-events-none absolute left-0 right-0 top-9 hidden h-px bg-gradient-to-r from-transparent via-[var(--accent-200)] to-transparent lg:block" />
        {STEPS.map((step, i) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="group relative"
          >
            <div className="card relative z-10 h-full p-6 transition-shadow duration-300 hover:shadow-[var(--shadow-glow)]">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-500)] to-[var(--accent-700)] text-white shadow-[var(--shadow-glow)] transition-transform duration-300 group-hover:scale-110">
                <step.icon className="h-5 w-5" strokeWidth={2.2} />
              </div>
              <p className="mt-4 text-xs font-bold text-[var(--accent-500)]">Langkah {i + 1}</p>
              <h3 className="font-display mt-1 text-base font-bold text-[var(--foreground)]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{step.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
