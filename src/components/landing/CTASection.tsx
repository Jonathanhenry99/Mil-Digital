"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--accent-600)] to-[var(--accent-900)] px-8 py-16 text-center sm:px-16"
      >
        <div className="blob pointer-events-none absolute -top-20 -left-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="blob pointer-events-none absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" style={{ animationDelay: "3s" }} />

        <h2 className="font-display relative text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Siap ganti spreadsheet manual dengan report otomatis?
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
          Upload data periode pertama sekarang, dan lihat langsung bagaimana findings serta pivot produk tersusun otomatis.
        </p>
        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[var(--accent-700)] shadow-lg transition-transform hover:-translate-y-0.5 hover:shadow-xl"
          >
            Mulai Upload Data
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/reports"
            className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
          >
            Lihat Contoh Report
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
