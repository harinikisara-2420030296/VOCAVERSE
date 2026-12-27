"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Mic, MicOff, Send, Volume2 } from "lucide-react";
import { AppShell, AppUserSummary } from "@/components/AppShell";
import { CompanionCharacter, CompanionState } from "@/components/CompanionCharacter";
import { useSpeech } from "@/hooks/useSpeech";
import { audioEngine } from "@/lib/audio";

interface SpeakingPrompt {
  phrase: string;
  translation: string;
  phonetic: string;
  type: string;
}

interface SpeakingEval {
  isAcceptable: boolean;
  score: number;
  feedback: string;
  pronunciationTip: string;
  missingWords: string[];
  xpAwarded: number;
}

export default function SpeakingStudioPage() {
  const [user, setUser] = useState<AppUserSummary | null>(null);
  const [prompts, setPrompts] = useState<SpeakingPrompt[]>([]);
  const [speechLang, setSpeechLang] = useState("fr-FR");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [spokenInput, setSpokenInput] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState<SpeakingEval | null>(null);

  const speech = useSpeech(speechLang);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/speaking").then((r) => (r.ok ? r.json() : null)),
    ]).then(([me, sp]) => {
      if (me?.user) setUser(me.user);
      if (sp?.prompts) setPrompts(sp.prompts);
      if (sp?.speechLang) setSpeechLang(sp.speechLang);
    });
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-brand-600" />
      </div>
    );
  }

  const activePrompt = prompts[selectedIdx] ?? {
    phrase: "Bonjour !",
    translation: "Hello!",
    phonetic: "bohn-zhoor",
    type: "word",
  };

  const evaluateSpeech = async (textToCheck: string) => {
    setEvaluating(true);
    setResult(null);
    const res = await fetch("/api/speaking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        expectedText: activePrompt.phrase,
        recognizedText: textToCheck,
        provider: speech.sttSupported ? "web-speech-api" : "manual-transcript",
      }),
    });
    const data = await res.json();
    setEvaluating(false);
    if (data.ok) {
      setResult(data);
      audioEngine.playSfx(data.isAcceptable ? "correct" : "incorrect");
    }
  };

  const companionMood: CompanionState = result
    ? result.isAcceptable
      ? "CORRECT"
      : "INCORRECT"
    : speech.listening
      ? "SPEAKING_PRACTICE"
      : "PRONUNCIATION";

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Speaking & Pronunciation Studio
          </h1>
          <p className="text-sm text-slate-600">
            Hear native pronunciation at normal or slow speed, repeat aloud, and get coach feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 vocaverse-card p-6 flex flex-col items-center">
            <CompanionCharacter
              state={companionMood}
              languageCode={user.currentLanguage?.code || "fr"}
              outfitSlug={user.characterCustomization?.outfitSlug}
              headphonesSlug={user.characterCustomization?.headphonesSlug}
              userName={user.profile?.displayName || user.username}
              topicName="Pronunciation"
            />
          </div>

          <div className="lg:col-span-8 vocaverse-card p-6 md:p-8 space-y-5">
            <div className="flex flex-wrap gap-2">
              {prompts.map((p, idx) => (
                <button
                  key={p.phrase}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    setResult(null);
                    setSpokenInput("");
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold border transition ${
                    selectedIdx === idx
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {p.phrase}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-brand-50/70 border border-brand-100 p-6 space-y-2">
              <span className="text-[11px] font-bold uppercase text-brand-700">
                {activePrompt.type}
              </span>
              <h2 className="font-display text-3xl font-bold text-slate-900">
                {activePrompt.phrase}
              </h2>
              <p className="text-sm text-slate-600">
                <strong>Meaning:</strong> {activePrompt.translation} ·{" "}
                <strong>Phonetic:</strong> {activePrompt.phonetic}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => speech.speak(activePrompt.phrase, 1.0)}
                  className="vocaverse-btn-secondary py-2 px-4 text-xs"
                >
                  <Volume2 className="w-4 h-4 text-brand-600" />
                  Normal Speed
                </button>
                <button
                  type="button"
                  onClick={() => speech.speak(activePrompt.phrase, 0.65)}
                  className="vocaverse-btn-secondary py-2 px-4 text-xs"
                >
                  Slow (0.65x)
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    speech.listening
                      ? speech.stopListening()
                      : speech.startListening((txt) => {
                          setSpokenInput(txt);
                          evaluateSpeech(txt);
                        })
                  }
                  className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white transition ${
                    speech.listening
                      ? "bg-rose-600 animate-pulse"
                      : "bg-brand-600 hover:bg-brand-700"
                  }`}
                >
                  {speech.listening ? (
                    <>
                      <MicOff className="w-4 h-4" /> Stop Microphone
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" /> Record Pronunciation
                    </>
                  )}
                </button>
                {!speech.sttSupported && (
                  <span className="text-xs text-amber-700">
                    Speech recognition is unavailable in this browser—type what you practiced below to compare!
                  </span>
                )}
              </div>

              {speech.speechError && (
                <p className="text-xs text-amber-700">{speech.speechError}</p>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={spokenInput}
                  onChange={(e) => setSpokenInput(e.target.value)}
                  placeholder="Recognized speech appears here (or type manually)..."
                  className="flex-1 rounded-2xl border border-slate-200 px-4 py-2.5 text-sm"
                />
                <button
                  type="button"
                  disabled={evaluating || !spokenInput.trim()}
                  onClick={() => evaluateSpeech(spokenInput)}
                  className="vocaverse-btn-primary"
                >
                  {evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Compare
                </button>
              </div>
            </div>

            {result && (
              <div
                className={`rounded-2xl border p-4 space-y-2 ${
                  result.isAcceptable
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                    : "bg-amber-50 border-amber-200 text-amber-950"
                }`}
              >
                <div className="flex items-center justify-between font-bold text-sm">
                  <span>Word Match Score: {result.score}%</span>
                  <span>+{result.xpAwarded} XP</span>
                </div>
                <p className="text-xs">{result.feedback}</p>
                <p className="text-xs text-slate-700">
                  <strong>Tip:</strong> {result.pronunciationTip}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
