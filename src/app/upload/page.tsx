"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarRange,
  Layers,
  RefreshCcw,
  ShoppingBag,
  Sparkles,
  Wallet,
  Wand2,
} from "lucide-react";

import Dropzone from "@/components/upload/Dropzone";
import SpreadsheetPreview from "@/components/upload/SpreadsheetPreview";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import {
  autoDetectMapping,
  buildRawRows,
  parseCsvFile,
  parseCsvText,
  SAMPLE_CSV_TEXT,
  type MappableField,
  type ParsedCsv,
} from "@/lib/csv";
import { aggregateRows } from "@/lib/metrics";
import { formatCurrency, formatDateRangeLabel, formatNumber } from "@/lib/format";
import { findBestComparisonPeriod } from "@/lib/period-matching";
import { generateId, listPeriods, savePeriod } from "@/lib/storage";
import type { ReportPeriod } from "@/lib/types";

export default function UploadPage() {
  const [periods, setPeriods] = useState<ReportPeriod[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedCsv | null>(null);
  const [mapping, setMapping] = useState<Partial<Record<MappableField, string>>>({});
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [savedPeriod, setSavedPeriod] = useState<ReportPeriod | null>(null);
  const [suggestedMatch, setSuggestedMatch] = useState<ReportPeriod | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage on mount
    setPeriods(listPeriods());
  }, []);

  const rows = useMemo(() => (parsed ? buildRawRows(parsed.rows, mapping) : []), [parsed, mapping]);
  const aggregate = useMemo(() => aggregateRows(rows), [rows]);

  const requiredFields: MappableField[] = ["productName", "impressions", "clicks", "spend", "orders", "unitsSold", "revenue"];
  const missingRequired = requiredFields.filter((f) => !mapping[f]);
  const canSave = rows.length > 0 && missingRequired.length === 0 && !!dateStart && !!dateEnd;

  const duplicateOf = useMemo(
    () => (dateStart && dateEnd ? periods.find((p) => p.dateStart === dateStart && p.dateEnd === dateEnd) : undefined),
    [periods, dateStart, dateEnd]
  );

  function applyParsed(result: ParsedCsv, name: string) {
    setParsed(result);
    setMapping(autoDetectMapping(result.headers));
    setFileName(name);
    setSavedPeriod(null);
    setError(null);
    if (result.metadata.periode) {
      setDateStart(result.metadata.periode.start);
      setDateEnd(result.metadata.periode.end);
    }
  }

  async function handleFile(file: File) {
    try {
      const result = await parseCsvFile(file);
      if (result.headers.length === 0) {
        setError("File CSV tidak terbaca. Pastikan baris pertama berisi nama kolom.");
        return;
      }
      applyParsed(result, file.name);
    } catch {
      setError("Gagal membaca file. Pastikan formatnya CSV yang valid.");
    }
  }

  function handleSample() {
    const result = parseCsvText(SAMPLE_CSV_TEXT);
    applyParsed(result, "contoh_data_shopee.csv");
    setDateStart("2026-08-19");
    setDateEnd("2026-09-05");
  }

  function handleReset() {
    setParsed(null);
    setMapping({});
    setFileName(null);
    setDateStart("");
    setDateEnd("");
    setCustomLabel("");
    setSavedPeriod(null);
    setSuggestedMatch(null);
    setError(null);
  }

  function handleSave() {
    if (!canSave) return;
    const period: ReportPeriod = {
      id: duplicateOf?.id ?? generateId("period"),
      label: customLabel.trim() || formatDateRangeLabel(dateStart, dateEnd),
      dateStart,
      dateEnd,
      createdAt: duplicateOf?.createdAt ?? new Date().toISOString(),
      sourceFilename: fileName ?? undefined,
      rows,
    };
    savePeriod(period);
    const updated = listPeriods();
    setPeriods(updated);
    setSavedPeriod(period);
    setSuggestedMatch(findBestComparisonPeriod(period, updated) ?? null);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-200)] bg-[var(--accent-50)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-700)]">
          <Layers className="h-3.5 w-3.5" />
          Upload Data
        </span>
        <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-[var(--foreground)]">
          Upload data mentah iklan Shopee
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Download data performa iklan dari Shopee Ads Manager sesuai periode yang dibutuhkan, lalu upload
          file CSV-nya di sini. Belum punya file? Coba dulu dengan data contoh.
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-6">
        <Dropzone onFile={handleFile} onSample={handleSample} fileName={fileName} />

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-[var(--bad-bg)] px-4 py-3 text-sm font-medium text-[var(--bad)]"
          >
            {error}
          </motion.p>
        )}

        <AnimatePresence>
          {parsed && !savedPeriod && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-6"
            >
              <div className="card p-6">
                <h3 className="font-display flex items-center gap-2 text-base font-bold text-[var(--foreground)]">
                  <CalendarRange className="h-4.5 w-4.5 text-[var(--accent-600)]" />
                  Informasi Periode
                </h3>
                {(parsed.metadata.namaToko || parsed.metadata.periode) && (
                  <p className="mt-1.5 inline-flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--accent-600)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Terdeteksi dari file{parsed.metadata.namaToko ? `: ${parsed.metadata.namaToko}` : ""}
                    {parsed.metadata.periode ? " · tanggal periode terisi otomatis" : ""}
                  </p>
                )}
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <label className="text-sm">
                    <span className="mb-1.5 block font-medium text-[var(--muted)]">Tanggal Mulai</span>
                    <input
                      type="date"
                      value={dateStart}
                      onChange={(e) => setDateStart(e.target.value)}
                      className="focus-ring w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--foreground)]"
                    />
                  </label>
                  <label className="text-sm">
                    <span className="mb-1.5 block font-medium text-[var(--muted)]">Tanggal Akhir</span>
                    <input
                      type="date"
                      value={dateEnd}
                      onChange={(e) => setDateEnd(e.target.value)}
                      className="focus-ring w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--foreground)]"
                    />
                  </label>
                  <label className="text-sm">
                    <span className="mb-1.5 block font-medium text-[var(--muted)]">Label (opsional)</span>
                    <input
                      type="text"
                      placeholder={dateStart && dateEnd ? formatDateRangeLabel(dateStart, dateEnd) : "1-18 Agu 2026"}
                      value={customLabel}
                      onChange={(e) => setCustomLabel(e.target.value)}
                      className="focus-ring w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--foreground)]"
                    />
                  </label>
                </div>

                {duplicateOf && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 rounded-lg bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-700"
                  >
                    Rentang tanggal ini sudah pernah disimpan sebagai &ldquo;{duplicateOf.label}&rdquo;. Menyimpan
                    lagi akan memperbarui data periode itu, bukan membuat entri baru.
                  </motion.p>
                )}
              </div>

              <SpreadsheetPreview
                headers={parsed.headers}
                rows={parsed.rows}
                mapping={mapping}
                onMapChange={(field, header) =>
                  setMapping((m) => {
                    const next = { ...m };
                    if (header === null) delete next[field];
                    else next[field] = header;
                    return next;
                  })
                }
              />

              <div className="card p-6">
                <h3 className="font-display text-base font-bold text-[var(--foreground)]">Ringkasan Data Terbaca</h3>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "Produk Terbaca", value: rows.length, icon: ShoppingBag, format: formatNumber },
                    { label: "Total Spending", value: aggregate.spending, icon: Wallet, format: formatCurrency },
                    { label: "Total Pesanan", value: aggregate.orders, icon: BadgeCheck, format: formatNumber },
                    { label: "Revenue Ads", value: aggregate.revenue, icon: Wallet, format: formatCurrency },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-[var(--border)] p-3.5">
                      <stat.icon className="h-4 w-4 text-[var(--accent-500)]" />
                      <p className="mt-2 font-display text-lg font-bold tabular-nums text-[var(--foreground)]">
                        <AnimatedNumber value={stat.value} format={stat.format} />
                      </p>
                      <p className="text-[11px] font-medium text-[var(--muted)]">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {missingRequired.length > 0 && (
                  <p className="mt-4 text-xs font-medium text-[var(--bad)]">
                    Lengkapi pemetaan kolom wajib sebelum menyimpan: {missingRequired.join(", ")}.
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button type="button" onClick={handleSave} disabled={!canSave} className="btn-primary disabled:cursor-not-allowed disabled:opacity-40">
                    {duplicateOf ? "Perbarui Periode" : "Simpan Periode"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={handleReset} className="btn-secondary">
                    <RefreshCcw className="h-4 w-4" />
                    Mulai Ulang
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {savedPeriod && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="card flex flex-col items-center gap-3 p-10 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 18 }}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--good-bg)] text-[var(--good)]"
              >
                <BadgeCheck className="h-7 w-7" />
              </motion.div>
              <h3 className="font-display text-xl font-bold text-[var(--foreground)]">Periode berhasil disimpan</h3>
              <p className="max-w-sm text-sm text-[var(--muted)]">
                Data <span className="font-semibold text-[var(--foreground)]">{savedPeriod.label}</span> ({rows.length}{" "}
                produk) sudah tersimpan dan siap dibandingkan dengan periode lain.
              </p>

              {suggestedMatch && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex max-w-sm items-center gap-1.5 rounded-full bg-[var(--accent-50)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-700)]"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Pembanding tercocok otomatis: {suggestedMatch.label}
                </motion.p>
              )}

              <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={`/reports?a=${savedPeriod.id}${suggestedMatch ? `&b=${suggestedMatch.id}` : ""}`}
                  className="btn-primary"
                >
                  Bandingkan Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button type="button" onClick={handleReset} className="btn-secondary">
                  Upload Periode Lain
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
