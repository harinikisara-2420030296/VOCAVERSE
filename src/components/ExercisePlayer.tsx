"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  SkipForward,
  Sparkles,
  Volume2,
  XCircle,
} from "lucide-react";
import { AppUserSummary } from "./AppShell";
import { CompanionCharacter, CompanionState } from "./CompanionCharacter";
import { useSpeech } from "@/hooks/useSpeech";
import { audioEngine } from "@/lib/audio";
import type { TutorExplanation } from "@/lib/ai/schemas";

interface ClientExercise {
  id: string;
  questionType: string;
  question: string;
  topicSlug: string;
  difficulty: string;
  promptData?: {
    audioText?: string;
    passage?: string;
    dialogueLines?: Array<{ speaker: string; text: string }>;
    scrambledWords?: string[];
    pairs?: Array<{ left: string; right: string }>;
    imageEmoji?: string;
    imageLabel?: string;
    maskedWord?: string;
    brokenSentence?: string;
    targetWord?: string;
  };
  options?: string[];
  pronunciation?: string;
  xpReward: number;
}

interface StartResponse {
  sessionId: string;
  lessonTitle: string;
  topicSlug: string;
  difficulty: string;
  languageCode: string;
  speechLang: string;
  grammarGuide: TutorExplanation | null;
  sourceMode: string;
  exercises: ClientExercise[];
}

interface AnswerFeedback {
  isCorrect: boolean;
  nearMatch?: boolean;
  correctAnswer: string;
  translation: string;
  explanation: string;
  pronunciation?: string;
  xpAwarded: number;
  heartsRemaining: number;
}

interface CompletionSummary {
  accuracy: number;
  isPerfect: boolean;
  xpEarned: number;
  bonusXp: number;
  coinsEarned: number;
  correctCount: number;
  incorrectCount: number;
  streak: number;
  unlockedLocationName?: string | null;
  newlyUnlockedAchievements?: Array<{ name: string }>;
}

export function ExercisePlayer({
  user,
  initialLessonId,
  initialTopicSlug,
  initialMode = "standard",
  initialCount = 10,
}: {
  user: AppUserSummary;
  initialLessonId?: string;
  initialTopicSlug?: string;
  initialMode?: string;
  initialCount?: number;
}) {
  const [sessionData, setSessionData] = useState<StartResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerInput, setAnswerInput] = useState("");
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);

  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [completion, setCompletion] = useState<CompletionSummary | null>(null);
  const [showGrammarModal, setShowGrammarModal] = useState(false);
  const [difficultyOverride, setDifficultyOverride] = useState<string | undefined>(undefined);
  const [questionCount, setQuestionCount] = useState(initialCount);
  const [customCountInput, setCustomCountInput] = useState(String(initialCount));

  const startTimeRef = useRef<number>(Date.now());
  const questionStartRef = useRef<number>(Date.now());

  const speech = useSpeech(sessionData?.speechLang || user.currentLanguage?.speechLang || "fr-FR");

  const startRound = async (opts?: {
    mode?: string;
    count?: number;
    difficulty?: string;
  }) => {
    setLoading(true);
    setError(null);
    setCompletion(null);
    setFeedback(null);
    setCurrentIdx(0);
    setAnswerInput("");
    setSelectedWords([]);
    setMatchedPairs({});
    setSelectedLeft(null);

    try {
      const res = await fetch("/api/lessons/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: initialLessonId,
          topicSlug: sessionData?.topicSlug || initialTopicSlug,
          difficulty: opts?.difficulty ?? difficultyOverride,
          questionCount: opts?.count ?? questionCount,
          mode: opts?.mode ?? initialMode,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not start lesson.");
        setLoading(false);
        return;
      }
      setSessionData(data);
      startTimeRef.current = Date.now();
      questionStartRef.current = Date.now();
      setLoading(false);
    } catch {
      setError("Network error while loading exercises.");
      setLoading(false);
    }
  };

  useEffect(() => {
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLessonId, initialTopicSlug]);

  const currentExercise = sessionData?.exercises[currentIdx];

  const getEffectiveAnswer = (): string => {
    if (!currentExercise) return "";
    if (currentExercise.questionType === "word_arrangement") {
      return selectedWords.join(" ");
    }
    if (currentExercise.questionType === "matching" && currentExercise.promptData?.pairs) {
      return currentExercise.promptData.pairs
        .map((p) => `${p.left}=${matchedPairs[p.left] || ""}`)
        .join("|");
    }
    return answerInput;
  };

  const handleCheck = async () => {
    if (!sessionData || !currentExercise || feedback) return;
    const submitted = getEffectiveAnswer().trim();
    if (!submitted) return;

    setChecking(true);
    try {
      const res = await fetch("/api/lessons/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionData.sessionId,
          exerciseId: currentExercise.id,
          submittedAnswer: submitted,
          responseTimeMs: Date.now() - questionStartRef.current,
        }),
      });
      const data = await res.json();
      setChecking(false);
      if (data.ok) {
        setFeedback(data);
        audioEngine.playSfx(data.isCorrect ? "correct" : "incorrect");
      }
    } catch {
      setChecking(false);
    }
  };

  const handleNext = async () => {
    if (!sessionData) return;
    if (currentIdx + 1 < sessionData.exercises.length) {
      setCurrentIdx((i) => i + 1);
      setFeedback(null);
      setAnswerInput("");
      setSelectedWords([]);
      setMatchedPairs({});
      setSelectedLeft(null);
      speech.setTranscript("");
      questionStartRef.current = Date.now();
    } else {
      const res = await fetch("/api/lessons/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionData.sessionId,
          durationSeconds: Math.max(15, Math.round((Date.now() - startTimeRef.current) / 1000)),
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setCompletion(data);
        audioEngine.playSfx("celebrate");
      }
    }
  };

  const companionMood: CompanionState = completion
    ? "LESSON_COMPLETED"
    : feedback
      ? feedback.isCorrect
        ? "CORRECT"
        : "INCORRECT"
      : currentExercise?.questionType === "listening"
        ? "LISTENING"
        : currentExercise?.questionType === "speaking" ||
            currentExercise?.questionType === "word_pronunciation"
          ? "SPEAKING_PRACTICE"
          : "STUDYING";

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        <p className="text-sm font-semibold text-slate-600">
          Preparing your personalized exercises...
        </p>
      </div>
    );
  }

  if (error || !sessionData) {
    return (
      <div className="vocaverse-card p-8 max-w-lg mx-auto text-center space-y-4">
        <p className="text-sm font-semibold text-rose-600">{error || "Unable to load lesson."}</p>
        <Link href="/dashboard" className="vocaverse-btn-primary">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  if (completion) {
    return (
      <div className="max-w-3xl mx-auto vocaverse-card p-8 space-y-6 text-center">
        <div className="flex justify-center">
          <CompanionCharacter
            state="LESSON_COMPLETED"
            languageCode={sessionData.languageCode}
            outfitSlug={user.characterCustomization?.outfitSlug}
            headphonesSlug={user.characterCustomization?.headphonesSlug}
            userName={user.profile?.displayName || user.username}
            size="md"
          />
        </div>

        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            {completion.isPerfect ? "Perfect Round!" : "Lesson Complete!"}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Topic: <strong className="capitalize">{sessionData.topicSlug.replace(/-/g, " ")}</strong>
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-indigo-50 p-4">
            <p className="text-xs text-slate-500">XP Earned</p>
            <p className="font-display text-2xl font-bold text-indigo-700">+{completion.xpEarned}</p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4">
            <p className="text-xs text-slate-500">Coins</p>
            <p className="font-display text-2xl font-bold text-amber-700">+{completion.coinsEarned}</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-4">
            <p className="text-xs text-slate-500">Accuracy</p>
            <p className="font-display text-2xl font-bold text-emerald-700">{completion.accuracy}%</p>
          </div>
          <div className="rounded-2xl bg-orange-50 p-4">
            <p className="text-xs text-slate-500">Streak</p>
            <p className="font-display text-2xl font-bold text-orange-700">{completion.streak}d</p>
          </div>
        </div>

        {completion.unlockedLocationName && (
          <div className="rounded-2xl bg-brand-50 border border-brand-200 p-3 text-xs font-bold text-brand-800">
            New Travel Location Unlocked: {completion.unlockedLocationName}!
          </div>
        )}

        {completion.newlyUnlockedAchievements && completion.newlyUnlockedAchievements.length > 0 && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold text-amber-800">
            Achievement Unlocked: {completion.newlyUnlockedAchievements.map((a) => a.name).join(", ")}
          </div>
        )}

        {/* Unlimited More Practice Controls */}
        <div className="rounded-2xl bg-slate-50 p-4 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Keep Going on This Topic
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {[5, 10, 15, 20].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setQuestionCount(n);
                  startRound({ mode: "more_practice", count: n });
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold hover:border-brand-500"
              >
                +{n} Fresh Questions
              </button>
            ))}
            <div className="inline-flex items-center gap-1">
              <input
                type="number"
                min={1}
                max={50}
                value={customCountInput}
                onChange={(e) => setCustomCountInput(e.target.value)}
                className="w-16 rounded-xl border border-slate-200 px-2 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const n = Math.max(1, Math.min(50, Number(customCountInput) || 10));
                  setQuestionCount(n);
                  startRound({ mode: "more_practice", count: n });
                }}
                className="rounded-xl bg-brand-600 text-white px-3 py-1.5 text-xs font-bold"
              >
                Custom
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => startRound({ mode: "more_practice" })}
            className="vocaverse-btn-primary"
          >
            <RefreshCw className="w-4 h-4" />
            More Practice
          </button>
          <button
            type="button"
            onClick={() => startRound({ mode: "mistakes" })}
            className="vocaverse-btn-secondary"
          >
            Review Mistakes
          </button>
          <button
            type="button"
            onClick={() => startRound({ mode: "speaking" })}
            className="vocaverse-btn-secondary"
          >
            <Mic className="w-4 h-4" />
            Practise Speaking
          </button>
          <Link href="/dashboard" className="vocaverse-btn-secondary">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(
    ((currentIdx + (feedback ? 1 : 0)) / sessionData.exercises.length) * 100
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Exit Lesson
        </Link>

        <div className="flex-1 max-w-md">
          <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-1">
            <span>{sessionData.lessonTitle}</span>
            <span>
              Question {currentIdx + 1} / {sessionData.exercises.length}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-600 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {sessionData.grammarGuide && (
            <button
              type="button"
              onClick={() => setShowGrammarModal(!showGrammarModal)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-800"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Grammar Guide
            </button>
          )}
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            {sessionData.sourceMode.startsWith("ai:") ? "Live AI" : "Curated"}
          </span>
        </div>
      </div>

      {/* Step-by-Step Grammar Guide Drawer */}
      {showGrammarModal && sessionData.grammarGuide && (
        <div className="vocaverse-card p-6 border-amber-200 bg-amber-50/40 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Grammar Deep Dive: {sessionData.grammarGuide.wordOrConcept}
            </h2>
            <button
              type="button"
              onClick={() => setShowGrammarModal(false)}
              className="text-xs font-bold text-slate-500"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-white p-3">
              <p className="font-bold text-slate-500">Meaning</p>
              <p className="text-slate-800 mt-0.5">{sessionData.grammarGuide.meaning}</p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="font-bold text-slate-500">When to Use</p>
              <p className="text-slate-800 mt-0.5">{sessionData.grammarGuide.whenToUse}</p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="font-bold text-slate-500">Sentence Placement</p>
              <p className="text-slate-800 mt-0.5">{sessionData.grammarGuide.sentencePlacement}</p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="font-bold text-slate-500">Pronunciation & Spelling</p>
              <p className="text-slate-800 mt-0.5">
                {sessionData.grammarGuide.pronunciation} ·{" "}
                <span className="font-mono">{sessionData.grammarGuide.spelling}</span>
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-white p-3 space-y-1.5 text-xs">
            <p className="font-bold text-slate-500">Examples</p>
            {sessionData.grammarGuide.examples.map((ex, i) => (
              <p key={i} className="text-slate-800">
                <strong>{ex.target}</strong> — {ex.translation}
              </p>
            ))}
          </div>
          <div className="text-xs text-slate-700">
            <strong>Common Mistakes:</strong> {sessionData.grammarGuide.commonMistakes.join(" · ")}
          </div>
        </div>
      )}

      {/* Main Question + Companion Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 flex justify-center">
          <CompanionCharacter
            state={companionMood}
            languageCode={sessionData.languageCode}
            outfitSlug={user.characterCustomization?.outfitSlug}
            headphonesSlug={user.characterCustomization?.headphonesSlug}
            userName={user.profile?.displayName || user.username}
            topicName={sessionData.topicSlug.replace(/-/g, " ")}
            minimizable
          />
        </div>

        <div className="lg:col-span-8 vocaverse-card p-6 md:p-8 space-y-5">
          {currentExercise && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-brand-50 px-3 py-1 font-bold uppercase text-brand-700">
                  {currentExercise.questionType.replace(/_/g, " ")}
                </span>
                <span className="font-bold text-indigo-600">
                  +{currentExercise.xpReward} XP · {currentExercise.difficulty}
                </span>
              </div>

              <h2 className="font-display text-xl md:text-2xl font-bold text-slate-900">
                {currentExercise.question}
              </h2>

              {/* Reading Passage */}
              {currentExercise.promptData?.passage && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm font-medium text-slate-800">
                  {currentExercise.promptData.passage}
                </div>
              )}

              {/* Dialogue Prompt */}
              {currentExercise.promptData?.dialogueLines && (
                <div className="space-y-2 rounded-2xl bg-slate-50 p-4">
                  {currentExercise.promptData.dialogueLines.map((line, i) => (
                    <p key={i} className="text-sm">
                      <strong className="text-brand-700">{line.speaker}:</strong>{" "}
                      {line.text}
                    </p>
                  ))}
                </div>
              )}

              {/* Image Vocabulary Visual */}
              {currentExercise.promptData?.imageEmoji && (
                <div className="flex items-center justify-center rounded-2xl bg-brand-50/50 py-6 text-6xl">
                  {currentExercise.promptData.imageEmoji}
                </div>
              )}

              {/* Audio Playback Controls (Listening / Spelling / Speaking / Pronunciation) */}
              {(currentExercise.promptData?.audioText ||
                currentExercise.questionType === "listening" ||
                currentExercise.questionType === "spelling" ||
                currentExercise.questionType === "speaking" ||
                currentExercise.questionType === "word_pronunciation") && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speech.speak(
                        currentExercise.promptData?.audioText ||
                          currentExercise.promptData?.targetWord ||
                          currentExercise.question,
                        1.0
                      )
                    }
                    className="vocaverse-btn-secondary py-2 px-4 text-xs"
                  >
                    <Volume2 className="w-4 h-4 text-brand-600" />
                    Play Audio
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speech.speak(
                        currentExercise.promptData?.audioText ||
                          currentExercise.promptData?.targetWord ||
                          currentExercise.question,
                        0.65
                      )
                    }
                    className="vocaverse-btn-secondary py-2 px-4 text-xs"
                  >
                    Slow (0.65x)
                  </button>
                </div>
              )}

              {/* Interactive Answer UI per Exercise Type */}
              {currentExercise.options && currentExercise.options.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentExercise.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => setAnswerInput(opt)}
                      className={`rounded-2xl border-2 p-4 text-left text-sm font-semibold transition ${
                        answerInput === opt
                          ? "border-brand-600 bg-brand-50 text-brand-900"
                          : "border-slate-200 bg-white hover:border-brand-300"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : currentExercise.questionType === "word_arrangement" &&
                currentExercise.promptData?.scrambledWords ? (
                <div className="space-y-4">
                  <div className="min-h-[54px] rounded-2xl border-2 border-dashed border-slate-300 p-3 flex flex-wrap gap-2">
                    {selectedWords.length === 0 && (
                      <span className="text-xs text-slate-400">
                        Tap words below in order...
                      </span>
                    )}
                    {selectedWords.map((w, idx) => (
                      <button
                        key={`${w}-${idx}`}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() =>
                          setSelectedWords((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded-xl bg-brand-600 text-white px-3 py-1.5 text-sm font-semibold"
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentExercise.promptData.scrambledWords.map((w, idx) => (
                      <button
                        key={`${w}-tile-${idx}`}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => setSelectedWords((prev) => [...prev, w])}
                        className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold hover:bg-slate-50"
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              ) : currentExercise.questionType === "matching" &&
                currentExercise.promptData?.pairs ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    {currentExercise.promptData.pairs.map((p) => (
                      <button
                        key={p.left}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => setSelectedLeft(p.left)}
                        className={`w-full rounded-xl border-2 p-3 text-left text-sm font-semibold ${
                          selectedLeft === p.left
                            ? "border-brand-600 bg-brand-50"
                            : matchedPairs[p.left]
                              ? "border-emerald-300 bg-emerald-50"
                              : "border-slate-200"
                        }`}
                      >
                        {p.left}
                        {matchedPairs[p.left] && (
                          <span className="block text-[11px] text-emerald-700">
                            → {matchedPairs[p.left]}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {[...currentExercise.promptData.pairs]
                      .reverse()
                      .map((p) => (
                        <button
                          key={p.right}
                          type="button"
                          disabled={Boolean(feedback) || !selectedLeft}
                          onClick={() => {
                            if (!selectedLeft) return;
                            setMatchedPairs((prev) => ({
                              ...prev,
                              [selectedLeft]: p.right,
                            }));
                            setSelectedLeft(null);
                          }}
                          className="w-full rounded-xl border-2 border-slate-200 p-3 text-left text-sm font-semibold hover:border-brand-400"
                        >
                          {p.right}
                        </button>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {(currentExercise.questionType === "speaking" ||
                    currentExercise.questionType === "word_pronunciation") && (
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          speech.listening
                            ? speech.stopListening()
                            : speech.startListening((txt) => setAnswerInput(txt))
                        }
                        className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-white transition ${
                          speech.listening
                            ? "bg-rose-600 animate-pulse"
                            : "bg-brand-600 hover:bg-brand-700"
                        }`}
                      >
                        {speech.listening ? (
                          <>
                            <MicOff className="w-4 h-4" /> Stop Recording
                          </>
                        ) : (
                          <>
                            <Mic className="w-4 h-4" /> Tap to Speak
                          </>
                        )}
                      </button>
                      {speech.speechError && (
                        <p className="text-xs text-amber-700">{speech.speechError}</p>
                      )}
                    </div>
                  )}

                  <input
                    type="text"
                    disabled={Boolean(feedback)}
                    value={answerInput}
                    onChange={(e) => setAnswerInput(e.target.value)}
                    placeholder="Type your answer..."
                    className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-medium focus:border-brand-500 focus:outline-none"
                  />
                </div>
              )}

              {/* Feedback Banner */}
              {feedback && (
                <div
                  className={`rounded-2xl border p-4 space-y-2 ${
                    feedback.isCorrect
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-amber-50 border-amber-200 text-amber-950"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {feedback.isCorrect ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          Great job! +{feedback.xpAwarded} XP
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-amber-600" />
                          Let&apos;s review this together
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => speech.speak(feedback.correctAnswer, 1.0)}
                      className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-xs font-bold shadow-sm"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Hear
                    </button>
                  </div>
                  {!feedback.isCorrect && (
                    <p className="text-xs">
                      <strong>Correct answer:</strong> {feedback.correctAnswer}
                    </p>
                  )}
                  <p className="text-xs">{feedback.explanation}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  {!feedback && (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                    >
                      <SkipForward className="w-3.5 h-3.5" /> Skip
                    </button>
                  )}
                  <select
                    aria-label="Change difficulty"
                    value={difficultyOverride || sessionData.difficulty}
                    onChange={(e) => {
                      setDifficultyOverride(e.target.value);
                      startRound({ difficulty: e.target.value });
                    }}
                    className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 bg-white"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="elementary">Elementary</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                {!feedback ? (
                  <button
                    type="button"
                    disabled={checking || !getEffectiveAnswer().trim()}
                    onClick={handleCheck}
                    className="vocaverse-btn-primary"
                  >
                    {checking ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    Check Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="vocaverse-btn-primary"
                  >
                    {currentIdx + 1 < sessionData.exercises.length
                      ? "Continue"
                      : "Finish Round"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
