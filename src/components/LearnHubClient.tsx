"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, Loader2, Play, Sparkles } from "lucide-react";
import { AppShell, AppUserSummary } from "./AppShell";
import { ExercisePlayer } from "./ExercisePlayer";
import { CURRICULUM_TOPICS } from "@/lib/curriculum/fallback-bank";
import type { TutorExplanation } from "@/lib/ai/schemas";

export function LearnHubClient({ user }: { user: AppUserSummary }) {
  const params = useSearchParams();
  const initialTopic = params.get("topic") || "";
  const initialMode = params.get("mode") || "standard";

  const [selectedTopic, setSelectedTopic] = useState(initialTopic);
  const [questionCount, setQuestionCount] = useState(10);
  const [customCount, setCustomCount] = useState("10");
  const [started, setStarted] = useState(Boolean(initialTopic));

  const [conceptInput, setConceptInput] = useState("et / mais / parce que");
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorGuide, setTutorGuide] = useState<TutorExplanation | null>(null);

  useEffect(() => {
    if (initialTopic) {
      setSelectedTopic(initialTopic);
      setStarted(true);
    }
  }, [initialTopic]);

  const askGrammarTutor = async (concept: string) => {
    setTutorLoading(true);
    const res = await fetch("/api/curriculum", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ concept }),
    });
    const data = await res.json();
    setTutorLoading(false);
    if (data.ok && data.guide) {
      setTutorGuide(data.guide);
    }
  };

  return (
    <AppShell user={user}>
      {started ? (
        <ExercisePlayer
          user={user}
          initialTopicSlug={selectedTopic || "greetings"}
          initialMode={initialMode}
          initialCount={questionCount}
        />
      ) : (
        <div className="space-y-8">
          <div className="vocaverse-card p-6 md:p-8 space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Choose Your Topic & Practice Quantity
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Pick any topic below and choose how many questions you want to practice.
              </p>
            </div>

            {/* Question Quantity Controls */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Question Quantity
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: "Quick (5)", count: 5 },
                  { label: "Standard (10)", count: 10 },
                  { label: "Extended (15)", count: 15 },
                  { label: "Intensive (20)", count: 20 },
                ].map((opt) => (
                  <button
                    key={opt.count}
                    type="button"
                    onClick={() => {
                      setQuestionCount(opt.count);
                      setCustomCount(String(opt.count));
                    }}
                    className={`rounded-2xl border-2 px-4 py-2 text-xs font-bold transition ${
                      questionCount === opt.count
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-slate-200 bg-white hover:border-brand-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                <div className="inline-flex items-center gap-2 ml-2">
                  <span className="text-xs font-semibold text-slate-500">Custom:</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={customCount}
                    onChange={(e) => {
                      setCustomCount(e.target.value);
                      const v = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                      setQuestionCount(v);
                    }}
                    className="w-16 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Topic Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CURRICULUM_TOPICS.map((t) => (
                <div
                  key={t.slug}
                  className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition ${
                    selectedTopic === t.slug
                      ? "border-brand-600 bg-brand-50/40"
                      : "border-slate-200 bg-white hover:border-brand-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                      <span>{t.category}</span>
                      <span>CEFR {t.cefrLevel}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 mt-1">
                      {t.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopic(t.slug);
                      setStarted(true);
                    }}
                    className="vocaverse-btn-primary py-2 text-xs w-full"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Practice {questionCount} Questions
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Step-by-Step Grammar Tutor */}
          <div className="vocaverse-card p-6 md:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-brand-600" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                Step-by-Step Grammar Explorer
              </h2>
            </div>
            <p className="text-sm text-slate-600">
              Ask VocaVerse&apos;s Language Tutor to explain any small word, connector, pronoun,
              or grammar pattern step by step with pronunciation and 3+ examples.
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={conceptInput}
                onChange={(e) => setConceptInput(e.target.value)}
                placeholder="e.g. connectors, Je voudrais, pronouns..."
                className="flex-1 min-w-[220px] rounded-2xl border border-slate-200 px-4 py-2.5 text-sm"
              />
              <button
                type="button"
                disabled={tutorLoading}
                onClick={() => askGrammarTutor(conceptInput)}
                className="vocaverse-btn-primary"
              >
                {tutorLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Explain Step by Step
              </button>
            </div>

            {tutorGuide && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3 text-sm">
                <h3 className="font-display text-lg font-bold text-brand-800">
                  {tutorGuide.wordOrConcept} — {tutorGuide.meaning}
                </h3>
                <p><strong>When to use:</strong> {tutorGuide.whenToUse}</p>
                <p><strong>Sentence placement:</strong> {tutorGuide.sentencePlacement}</p>
                <p><strong>Pronunciation & Spelling:</strong> {tutorGuide.pronunciation} ({tutorGuide.spelling})</p>
                <div className="space-y-1">
                  <strong>Examples:</strong>
                  {tutorGuide.examples.map((ex, i) => (
                    <p key={i} className="text-xs bg-white rounded-xl p-2.5 border border-slate-100">
                      <strong>{ex.target}</strong> → {ex.translation}
                    </p>
                  ))}
                </div>
                <p className="text-xs text-amber-800">
                  <strong>Watch out:</strong> {tutorGuide.commonMistakes.join(" · ")}
                </p>
                <p className="text-xs text-emerald-800">
                  <strong>Real-life usage:</strong> {tutorGuide.realLifeUsage}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
