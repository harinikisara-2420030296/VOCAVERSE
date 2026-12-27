"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Download,
  Heart,
  Loader2,
  RotateCw,
  Search,
  Volume2,
} from "lucide-react";
import { AppShell, AppUserSummary } from "@/components/AppShell";
import { useSpeech } from "@/hooks/useSpeech";

interface VocabItem {
  id: string;
  word: string;
  translation: string;
  phonetic: string;
  partOfSpeech: string;
  topicSlug: string;
  exampleSentence: string;
  exampleTranslation: string;
  saved: boolean;
  isFavourite: boolean;
  masteryScore: number;
  isDue: boolean;
}

export default function VocabularyPage() {
  const [user, setUser] = useState<AppUserSummary | null>(null);
  const [items, setItems] = useState<VocabItem[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const speech = useSpeech(user?.currentLanguage?.speechLang || "fr-FR");

  const loadVocab = async (f = filter, q = search) => {
    const res = await fetch(
      `/api/vocabulary?filter=${encodeURIComponent(f)}&q=${encodeURIComponent(q)}`
    );
    if (res.ok) {
      const data = await res.json();
      setItems(data.items ?? []);
    }
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        if (me?.user) setUser(me.user);
      });
    loadVocab("all", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-brand-600" />
      </div>
    );
  }

  const handleAction = async (
    vocabularyId: string,
    action: "save" | "toggle_favourite" | "review",
    quality?: number
  ) => {
    await fetch("/api/vocabulary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vocabularyId, action, quality }),
    });
    await loadVocab(filter, search);
  };

  const exportCsv = () => {
    const rows = [
      ["Word", "Translation", "Phonetic", "Example", "Mastery"],
      ...items.map((i) => [
        i.word,
        i.translation,
        i.phonetic,
        i.exampleSentence,
        String(i.masteryScore),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vocaverse-vocabulary.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentCard = items[cardIdx % Math.max(1, items.length)];

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-7 h-7 text-brand-600" />
              Personal Vocabulary Notebook
            </h1>
            <p className="text-sm text-slate-600">
              SM-2 spaced repetition remembers tricky words and schedules reviews automatically.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setFlashcardMode(!flashcardMode);
                setFlipped(false);
              }}
              className="vocaverse-btn-primary text-xs"
            >
              <RotateCw className="w-4 h-4" />
              {flashcardMode ? "Notebook View" : "Flashcards & SM-2 Review"}
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="vocaverse-btn-secondary text-xs"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                loadVocab(filter, e.target.value);
              }}
              placeholder="Search words, translations, or topics..."
              className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm"
            />
          </div>
          {["all", "saved", "favourites", "due"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilter(f);
                loadVocab(f, search);
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold capitalize border transition ${
                filter === f
                  ? "bg-brand-600 text-white border-brand-600"
                  : "bg-white text-slate-700 border-slate-200"
              }`}
            >
              {f === "due" ? "Due for Review" : f}
            </button>
          ))}
        </div>

        {flashcardMode && currentCard ? (
          <div className="max-w-lg mx-auto vocaverse-card p-8 text-center space-y-6">
            <p className="text-xs font-bold text-slate-400">
              Card {(cardIdx % items.length) + 1} of {items.length}
            </p>
            <div
              onClick={() => setFlipped(!flipped)}
              className="cursor-pointer rounded-3xl bg-brand-50/80 border-2 border-brand-200 p-10 space-y-3 hover:bg-brand-50 transition"
            >
              <h2 className="font-display text-3xl font-bold text-slate-900">
                {flipped ? currentCard.translation : currentCard.word}
              </h2>
              <p className="text-sm text-slate-600">
                {flipped ? currentCard.exampleTranslation : currentCard.phonetic}
              </p>
              <p className="text-xs text-brand-700 font-semibold pt-2">
                {flipped ? "Tap to flip back" : "Tap card to reveal meaning"}
              </p>
            </div>

            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => speech.speak(currentCard.word, 1.0)}
                className="vocaverse-btn-secondary py-2 px-4 text-xs"
              >
                <Volume2 className="w-4 h-4" /> Listen
              </button>
              <button
                type="button"
                onClick={() => speech.speak(currentCard.word, 0.65)}
                className="vocaverse-btn-secondary py-2 px-4 text-xs"
              >
                Slow
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              {[
                { label: "Hard (1d)", quality: 2, cls: "bg-rose-50 text-rose-700 border-rose-200" },
                { label: "Good", quality: 4, cls: "bg-brand-50 text-brand-700 border-brand-200" },
                { label: "Easy", quality: 5, cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={async () => {
                    await handleAction(currentCard.id, "review", btn.quality);
                    setFlipped(false);
                    setCardIdx((i) => i + 1);
                  }}
                  className={`rounded-2xl border py-2.5 text-xs font-bold ${btn.cls}`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item) => (
              <div key={item.id} className="vocaverse-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-slate-400">
                      {item.topicSlug} · {item.partOfSpeech}
                    </span>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {item.word}
                    </h3>
                    <p className="text-sm font-semibold text-brand-700">
                      {item.translation}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        ({item.phonetic})
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speech.speak(item.word, 1.0)}
                      className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
                      aria-label={`Hear ${item.word}`}
                    >
                      <Volume2 className="w-4 h-4 text-brand-600" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(item.id, "toggle_favourite")}
                      className="p-2 rounded-xl border border-slate-200 hover:bg-rose-50"
                      aria-label="Toggle favourite"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          item.isFavourite
                            ? "fill-rose-500 text-rose-500"
                            : "text-slate-400"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-0.5">
                  <p className="font-semibold text-slate-800">{item.exampleSentence}</p>
                  <p className="text-slate-500">{item.exampleTranslation}</p>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-500">
                    Mastery: {Math.round(item.masteryScore)}%
                  </span>
                  {!item.saved ? (
                    <button
                      type="button"
                      onClick={() => handleAction(item.id, "save")}
                      className="font-bold text-brand-600 hover:underline"
                    >
                      + Save to Notebook
                    </button>
                  ) : (
                    <span className="font-bold text-emerald-600">Saved</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
