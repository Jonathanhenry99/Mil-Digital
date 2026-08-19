"use client";

import { motion } from "framer-motion";
import { FileSpreadsheet, Sparkles, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

export default function Dropzone({
  onFile,
  onSample,
  fileName,
}: {
  onFile: (file: File) => void;
  onSample: () => void;
  fileName: string | null;
}) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <motion.div
      layout
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
      onClick={() => inputRef.current?.click()}
      className={`card relative flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden border-2 border-dashed px-8 py-14 text-center transition-all duration-200 ${
        dragActive
          ? "border-[var(--accent-500)] bg-[var(--accent-50)] scale-[1.01]"
          : "border-[var(--accent-200)] hover:border-[var(--accent-400)] hover:bg-[var(--accent-50)]/40"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = "";
        }}
      />

      <motion.div
        animate={dragActive ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
        className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent-500)] to-[var(--accent-700)] text-white shadow-[var(--shadow-glow)]"
      >
        {fileName ? <FileSpreadsheet className="h-7 w-7" /> : <UploadCloud className="h-7 w-7" />}
      </motion.div>

      <div>
        <p className="font-display text-base font-bold text-[var(--foreground)]">
          {fileName ? fileName : "Tarik & lepas file CSV di sini"}
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {fileName ? "Klik untuk mengganti file" : "atau klik untuk memilih file dari komputer"}
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSample();
        }}
        className="btn-secondary mt-2 text-xs"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Gunakan Data Contoh
      </button>
    </motion.div>
  );
}
