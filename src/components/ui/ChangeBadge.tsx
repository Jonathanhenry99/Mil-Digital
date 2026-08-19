"use client";

import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { formatChangePct } from "@/lib/format";

export default function ChangeBadge({
  value,
  isGood,
  digits = 2,
}: {
  value: number | null;
  isGood: boolean | null;
  digits?: number;
}) {
  if (value === null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
        <Minus className="h-3 w-3" /> baru
      </span>
    );
  }

  const isFlat = Math.abs(value) < 0.0005;
  const tone = isFlat ? "neutral" : isGood === null ? "neutral" : isGood ? "good" : "bad";

  const toneClasses = {
    good: "bg-[var(--good-bg)] text-[var(--good)]",
    bad: "bg-[var(--bad-bg)] text-[var(--bad)]",
    neutral: "bg-slate-100 text-slate-600",
  }[tone];

  const Icon = isFlat ? Minus : value > 0 ? ArrowUp : ArrowDown;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${toneClasses}`}>
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {formatChangePct(value, digits)}
    </span>
  );
}
