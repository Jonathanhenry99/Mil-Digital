"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Bot, Megaphone, PenLine, Palette, Users, Wand2 } from "lucide-react";
import { TEAM_META, generateTeamSuggestion } from "@/lib/team-suggestions";
import type { MetricComparisonRow, ProductComparisonRow, TeamCommentState, TeamKey } from "@/lib/types";

const TEAM_ICON: Record<TeamKey, typeof Users> = {
  mil_digital: Users,
  brand: Megaphone,
  creative: Palette,
};

const TEAM_ORDER: TeamKey[] = ["mil_digital", "brand", "creative"];

export default function TeamCommentsPanel({
  comments,
  onChange,
  metricRows,
  products,
}: {
  comments: Record<TeamKey, TeamCommentState>;
  onChange: (team: TeamKey, state: TeamCommentState) => void;
  metricRows: MetricComparisonRow[];
  products: ProductComparisonRow[];
}) {
  return (
    <div className="flex flex-col gap-5">
      {TEAM_ORDER.map((team, i) => (
        <TeamCard
          key={team}
          team={team}
          state={comments[team]}
          onChange={(s) => onChange(team, s)}
          metricRows={metricRows}
          products={products}
          delay={i * 0.08}
        />
      ))}
    </div>
  );
}

function TeamCard({
  team,
  state,
  onChange,
  metricRows,
  products,
  delay,
}: {
  team: TeamKey;
  state: TeamCommentState;
  onChange: (state: TeamCommentState) => void;
  metricRows: MetricComparisonRow[];
  products: ProductComparisonRow[];
  delay: number;
}) {
  const meta = TEAM_META[team];
  const Icon = TEAM_ICON[team];
  const [generating, setGenerating] = useState(false);

  function handleGenerate() {
    setGenerating(true);
    setTimeout(() => {
      const text = generateTeamSuggestion(team, metricRows, products);
      onChange({ ...state, mode: "ai", content: text });
      setGenerating(false);
    }, 450);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay }}
      className="card flex flex-col gap-4 p-6 lg:flex-row lg:items-stretch lg:gap-6"
    >
      <div className="flex shrink-0 flex-row items-start gap-3 lg:w-64 lg:flex-col">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-500)] to-[var(--accent-700)] text-white shadow-[var(--shadow-glow)]">
          <Icon className="h-4.5 w-4.5" />
        </span>
        <div className="flex-1">
          <h3 className="font-display text-sm font-bold text-[var(--foreground)]">{meta.title}</h3>
          <p className="text-xs text-[var(--muted)]">{meta.description}</p>
        </div>

        <div className="hidden w-full flex-col gap-2 lg:mt-2 lg:flex">
          <div className="flex rounded-full bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onChange({ ...state, mode: "ai" })}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 transition-colors ${
                state.mode === "ai" ? "bg-white text-[var(--accent-700)] shadow-sm" : "text-[var(--muted)]"
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              AI
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...state, mode: "manual" })}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 transition-colors ${
                state.mode === "manual" ? "bg-white text-[var(--accent-700)] shadow-sm" : "text-[var(--muted)]"
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Manual
            </button>
          </div>
          {state.mode === "ai" && (
            <button type="button" onClick={handleGenerate} className="btn-primary justify-center text-xs">
              <motion.span animate={generating ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: 0.5 }}>
                <Wand2 className="h-3.5 w-3.5" />
              </motion.span>
              {generating ? "Menyusun..." : state.content ? "Generate Ulang" : "Generate Suggestion"}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <div className="flex rounded-full bg-slate-100 p-1 text-xs font-semibold lg:hidden">
          <button
            type="button"
            onClick={() => onChange({ ...state, mode: "ai" })}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 transition-colors ${
              state.mode === "ai" ? "bg-white text-[var(--accent-700)] shadow-sm" : "text-[var(--muted)]"
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            AI Suggestion
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...state, mode: "manual" })}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 transition-colors ${
              state.mode === "manual" ? "bg-white text-[var(--accent-700)] shadow-sm" : "text-[var(--muted)]"
            }`}
          >
            <PenLine className="h-3.5 w-3.5" />
            Tulis Manual
          </button>
        </div>

        <textarea
          value={state.content}
          onChange={(e) => onChange({ ...state, content: e.target.value })}
          placeholder={state.mode === "ai" ? "Klik \"Generate Suggestion\" untuk draf otomatis..." : "Tulis catatan analisis di sini..."}
          rows={5}
          className="focus-ring w-full flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--accent-50)]/20 p-3.5 text-sm leading-relaxed whitespace-pre-line text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]/70"
        />

        {state.mode === "ai" && (
          <button type="button" onClick={handleGenerate} className="btn-primary self-start text-xs lg:hidden">
            <motion.span animate={generating ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: 0.5 }}>
              <Wand2 className="h-3.5 w-3.5" />
            </motion.span>
            {generating ? "Menyusun..." : state.content ? "Generate Ulang" : "Generate Suggestion"}
          </button>
        )}
      </div>
    </motion.div>
  );
}
