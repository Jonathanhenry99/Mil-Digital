"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Table2 } from "lucide-react";
import { MAPPABLE_FIELDS, type MappableField } from "@/lib/csv";

const PREVIEW_ROW_LIMIT = 40;

export default function SpreadsheetPreview({
  headers,
  rows,
  mapping,
  onMapChange,
}: {
  headers: string[];
  rows: Record<string, string>[];
  mapping: Partial<Record<MappableField, string>>;
  onMapChange: (field: MappableField, header: string | null) => void;
}) {
  const mappedCount = MAPPABLE_FIELDS.filter((f) => f.required && mapping[f.key]).length;
  const requiredCount = MAPPABLE_FIELDS.filter((f) => f.required).length;
  const visibleRows = rows.slice(0, PREVIEW_ROW_LIMIT);

  function fieldForHeader(header: string): MappableField | undefined {
    const entry = (Object.entries(mapping) as [MappableField, string][]).find(([, h]) => h === header);
    return entry?.[0];
  }

  function handleSelect(header: string, value: string) {
    const prevField = fieldForHeader(header);
    if (value === "") {
      if (prevField) onMapChange(prevField, null);
      return;
    }
    onMapChange(value as MappableField, header);
  }

  return (
    <div className="card p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display flex items-center gap-2 text-base font-bold text-[var(--foreground)]">
            <Table2 className="h-4.5 w-4.5 text-[var(--accent-600)]" />
            Preview Data
          </h3>
          <p className="mt-0.5 text-sm text-[var(--muted)]">
            Cocokkan setiap kolom di header tabel dengan field yang dibutuhkan sistem.
          </p>
        </div>
        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            mappedCount === requiredCount ? "bg-[var(--good-bg)] text-[var(--good)]" : "bg-amber-50 text-amber-600"
          }`}
        >
          {mappedCount < requiredCount && <AlertTriangle className="h-3.5 w-3.5" />}
          {mappedCount}/{requiredCount} field wajib terpetakan
        </span>
      </div>

      <div className="mt-4 max-h-[440px] overflow-auto rounded-xl border border-[var(--border)]">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              {headers.map((header) => {
                const field = fieldForHeader(header);
                const fieldDef = field ? MAPPABLE_FIELDS.find((f) => f.key === field) : undefined;
                return (
                  <th
                    key={header}
                    className={`sticky top-0 z-10 min-w-[170px] border-b-2 border-r border-[var(--border)] bg-[var(--accent-50)]/90 px-3 py-2.5 text-left backdrop-blur last:border-r-0 ${
                      fieldDef ? "border-b-[var(--accent-500)]" : "border-b-transparent"
                    }`}
                  >
                    <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]" title={header}>
                      {header}
                    </p>
                    <select
                      value={field ?? ""}
                      onChange={(e) => handleSelect(header, e.target.value)}
                      className={`focus-ring mt-1.5 w-full rounded-md border bg-white px-1.5 py-1 text-[11px] font-semibold outline-none ${
                        fieldDef
                          ? "border-[var(--accent-300)] text-[var(--accent-700)]"
                          : "border-[var(--border)] text-[var(--muted)]"
                      }`}
                    >
                      <option value="">— Tidak digunakan —</option>
                      {MAPPABLE_FIELDS.map((f) => (
                        <option key={f.key} value={f.key}>
                          {f.label}
                          {f.required ? " *" : ""}
                        </option>
                      ))}
                    </select>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, i) => (
              <motion.tr
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(i * 0.015, 0.4) }}
                className="even:bg-[var(--accent-50)]/30"
              >
                {headers.map((header) => (
                  <td
                    key={header}
                    className="max-w-[220px] truncate whitespace-nowrap border-r border-b border-[var(--border)] px-3 py-2 tabular-nums text-[var(--foreground)] last:border-r-0"
                    title={row[header]}
                  >
                    {row[header] || <span className="text-[var(--muted)]">—</span>}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-2.5 text-xs text-[var(--muted)]">
        {rows.length > PREVIEW_ROW_LIMIT
          ? `Menampilkan ${PREVIEW_ROW_LIMIT} dari ${rows.length} baris. Semua baris tetap dihitung di ringkasan.`
          : `Menampilkan seluruh ${rows.length} baris.`}
      </p>
    </div>
  );
}
