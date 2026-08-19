"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Lightbulb, Plus, RefreshCcw, Trash2 } from "lucide-react";

export default function FindingsPanel({
  findings,
  onChange,
  onRegenerate,
}: {
  findings: string[];
  onChange: (findings: string[]) => void;
  onRegenerate: () => void;
}) {
  const [regenerating, setRegenerating] = useState(false);

  function handleRegenerate() {
    setRegenerating(true);
    onRegenerate();
    setTimeout(() => setRegenerating(false), 500);
  }

  function updateAt(idx: number, value: string) {
    const next = [...findings];
    next[idx] = value;
    onChange(next);
  }

  function removeAt(idx: number) {
    onChange(findings.filter((_, i) => i !== idx));
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display flex items-center gap-2 text-base font-bold text-[var(--foreground)]">
          <Lightbulb className="h-4.5 w-4.5 text-[var(--accent-600)]" />
          Findings
        </h3>
        <button type="button" onClick={handleRegenerate} className="btn-secondary text-xs">
          <motion.span animate={regenerating ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: 0.5 }}>
            <RefreshCcw className="h-3.5 w-3.5" />
          </motion.span>
          Generate Ulang
        </button>
      </div>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Disusun otomatis dari data, bisa diedit atau ditambah sesuai kebutuhan analis.
      </p>

      <div className="mt-4 flex flex-col gap-2.5">
        <AnimatePresence initial={false}>
          {findings.map((text, i) => (
            <motion.div
              key={i}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="group flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--accent-50)]/30 p-3.5"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-500)]" />
              <textarea
                value={text}
                onChange={(e) => updateAt(i, e.target.value)}
                rows={2}
                className="focus-ring w-full resize-none bg-transparent text-sm leading-relaxed text-[var(--foreground)] outline-none"
              />
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="mt-0.5 shrink-0 rounded-md p-1 text-[var(--muted)] opacity-0 transition-opacity hover:bg-[var(--bad-bg)] hover:text-[var(--bad)] group-hover:opacity-100"
                aria-label="Hapus finding"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => onChange([...findings, ""])}
          className="focus-ring flex items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--accent-200)] py-2.5 text-sm font-medium text-[var(--accent-600)] transition-colors hover:bg-[var(--accent-50)]"
        >
          <Plus className="h-4 w-4" />
          Tambah Finding
        </button>
      </div>
    </div>
  );
}
