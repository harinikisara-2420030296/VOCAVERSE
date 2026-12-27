"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  Lock,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { AppShell, AppUserSummary } from "./AppShell";
import { CountryEnvironmentScene } from "./CountryEnvironmentScene";
import { CompanionState } from "./CompanionCharacter";
import { getCountryConfig } from "@/lib/countries";

interface DashboardUnit {
  id: string;
  title: string;
  description: string;
  cefrLevel: string;
  lessons: Array<{
    id: string;
    title: string;
    topicSlug: string;
    topicName: string;
    difficulty: string;
    estimatedMins: number;
    xpReward: number;
    coinReward: number;
    locationSlug: string | null;
    completed: boolean;
    unlocked: boolean;
    masteryLevel: string;
    masteryScore: number;
  }>;
}

interface DashboardPayload {
  languageCode: string;
  units: DashboardUnit[];
  dailyGoal: {
    targetMinutes: number;
    minutesDone: number;
    xpEarned: number;
    goalReached: boolean;
  };
  weeklyActivity: Array<{ dateKey: string; minutesDone: number; xpEarned: number }>;
  unreadNotifications: number;
  coach: {
    encouragement: string;
    nextTopicSlug: string;
    recommendedDifficulty: string;
    dueVocabCount: number;
    weakTopics: Array<{
      topicSlug: string;
      topicName: string;
      accuracy: number;
      masteryLevel: string;
    }>;
  };
}

export function DashboardClient({ user }: { user: AppUserSummary }) {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [companionState, setCompanionState] = useState<CompanionState>("IDLE");

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok) setData(d);
      })
      .catch(() => {});
  }, []);

  const langCode = data?.languageCode || user.currentLanguage?.code || "fr";
  const country = getCountryConfig(langCode);
  const displayName = user.profile?.displayName || user.username;

  const dailyPct = data
    ? Math.min(
        100,
        Math.round(
          (data.dailyGoal.minutesDone / Math.max(1, data.dailyGoal.targetMinutes)) *
            100
        )
      )
    : 0;

  return (
    <AppShell
      user={user}
      unreadNotifications={data?.unreadNotifications ?? 0}
    >
      <div className="space-y-8">
        {/* Welcome Hero + Live Companion Room */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          <div className="xl:col-span-5 vocaverse-card p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                {country.name} · {country.cityName}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Welcome back, {displayName}!
              </h1>
              <p className="text-sm text-slate-600">
                Your next language adventure is waiting.
              </p>
              {data?.coach?.encouragement && (
                <div className="rounded-2xl bg-brand-50/80 border border-brand-100 p-3 text-xs font-medium text-brand-900">
                  {data.coach.encouragement}
                </div>
              )}
            </div>

            {/* Daily Goal Progress */}
            <div className="rounded-2xl bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <Target className="w-4 h-4 text-brand-600" />
                  Daily Learning Goal
                </span>
                <span className="text-brand-700">
                  {data?.dailyGoal.minutesDone ?? 0} /{" "}
                  {data?.dailyGoal.targetMinutes ?? 10} min
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all"
                  style={{ width: `${dailyPct}%` }}
                />
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-orange-50 p-3">
                <p className="text-slate-500 font-medium">Streak</p>
                <p className="font-display text-xl font-bold text-orange-700 flex items-center gap-1">
                  <Flame className="w-4 h-4" />
                  {user.streak?.currentStreak ?? 0}d
                </p>
              </div>
              <div className="rounded-2xl bg-indigo-50 p-3">
                <p className="text-slate-500 font-medium">Lessons Done</p>
                <p className="font-display text-xl font-bold text-indigo-700">
                  {user.profile?.lessonsDone ?? 0}
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-3">
                <p className="text-slate-500 font-medium">Accuracy</p>
                <p className="font-display text-xl font-bold text-emerald-700">
                  {Math.round(user.profile?.accuracyAvg ?? 0)}%
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-3">
                <p className="text-slate-500 font-medium">Learning Time</p>
                <p className="font-display text-xl font-bold text-amber-800">
                  {user.profile?.learningMinutes ?? 0}m
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link href="/learn" className="vocaverse-btn-primary flex-1">
                <Play className="w-4 h-4" />
                Continue Learning
              </Link>
              <Link href="/explore" className="vocaverse-btn-secondary">
                <Compass className="w-4 h-4" />
                Explore {country.cityName}
              </Link>
            </div>
          </div>

          <div className="xl:col-span-7 flex flex-col gap-3">
            <CountryEnvironmentScene
              languageCode={langCode}
              seasonalTheme={user.activeTheme?.slug || "classic"}
              outfitSlug={user.characterCustomization?.outfitSlug}
              headphonesSlug={user.characterCustomization?.headphonesSlug}
              lightingSlug={user.roomCustomization?.lightingSlug}
              plantSlug={user.roomCustomization?.plantSlug}
              deskObjectSlug={user.roomCustomization?.deskObjectSlug}
              companionState={companionState}
              userName={displayName}
              topicName={data?.coach?.nextTopicSlug?.replace(/-/g, " ") || country.name}
              reducedMotion={user.settings?.reducedMotion ?? false}
            />
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-bold text-slate-500 mr-1">Companion Mood:</span>
              {(["IDLE", "STUDYING", "CAFE", "LISTENING", "SPEAKING", "BREAK", "TRAVEL"] as CompanionState[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setCompanionState(st)}
                    className={`rounded-full px-2.5 py-1 font-semibold border transition ${
                      companionState === st
                        ? "bg-brand-600 text-white border-brand-600"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* Weak Areas + Weekly Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 vocaverse-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                My Weak Areas & Adaptive Focus
              </h2>
              <Link
                href="/practice?mode=mistakes"
                className="text-xs font-bold text-brand-600 hover:underline"
              >
                Practise Mistakes →
              </Link>
            </div>
            {!data?.coach?.weakTopics?.length ? (
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                No weak areas flagged yet—complete a lesson or topic drill so the
                Adaptive Agent can personalize your path!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.coach.weakTopics.map((w) => (
                  <Link
                    key={w.topicSlug}
                    href={`/learn?topic=${encodeURIComponent(w.topicSlug)}`}
                    className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 hover:bg-amber-50 transition"
                  >
                    <p className="font-bold text-sm text-slate-900">{w.topicName}</p>
                    <div className="flex items-center justify-between text-xs text-slate-600 mt-1">
                      <span>Accuracy: {w.accuracy}%</span>
                      <span className="font-semibold text-amber-700">{w.masteryLevel}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 vocaverse-card p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-600" />
              Weekly Activity
            </h2>
            <div className="flex items-end gap-2 h-28 pt-2">
              {(data?.weeklyActivity?.length
                ? data.weeklyActivity
                : [{ dateKey: "Today", minutesDone: data?.dailyGoal.minutesDone ?? 0, xpEarned: 0 }]
              ).map((day) => {
                const h = Math.min(100, Math.max(12, day.minutesDone * 4));
                return (
                  <div key={day.dateKey} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t-xl bg-brand-500/85 transition-all"
                      style={{ height: `${h}%` }}
                      title={`${day.dateKey}: ${day.minutesDone}m (${day.xpEarned} XP)`}
                    />
                    <span className="text-[10px] font-semibold text-slate-500">
                      {day.dateKey.slice(-2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Connected Learning Path */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {country.name} Learning Path
              </h2>
              <p className="text-sm text-slate-500">
                Step-by-step curriculum mapped to CEFR proficiency levels.
              </p>
            </div>
            <Link href="/tutor" className="vocaverse-btn-secondary">
              <BookOpen className="w-4 h-4" />
              Open Talk to the World
            </Link>
          </div>

          <div className="space-y-6">
            {(data?.units ?? []).map((unit) => (
              <div key={unit.id} className="vocaverse-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700 mb-1">
                      CEFR {unit.cefrLevel}
                    </span>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {unit.title}
                    </h3>
                    <p className="text-xs text-slate-600">{unit.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {unit.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition ${
                        lesson.completed
                          ? "border-emerald-200 bg-emerald-50/40"
                          : lesson.unlocked
                            ? "border-brand-200 bg-white hover:border-brand-400"
                            : "border-slate-200 bg-slate-50 opacity-75"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold uppercase text-slate-400">
                            {lesson.difficulty}
                          </span>
                          {lesson.completed ? (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                              <CheckCircle2 className="w-4 h-4" />
                              Done
                            </span>
                          ) : !lesson.unlocked ? (
                            <Lock className="w-4 h-4 text-slate-400" />
                          ) : (
                            <span className="rounded-full bg-brand-50 px-2 py-0.5 font-bold text-brand-700">
                              {lesson.masteryLevel}
                            </span>
                          )}
                        </div>
                        <h4 className="font-display text-base font-bold text-slate-900">
                          {lesson.title}
                        </h4>
                        <p className="text-xs text-slate-500">{lesson.topicName}</p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-100">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {lesson.estimatedMins}m
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-indigo-600">
                          <Sparkles className="w-3.5 h-3.5" />+{lesson.xpReward} XP
                        </span>
                      </div>

                      <Link
                        href={
                          lesson.unlocked
                            ? `/learn/${lesson.id}`
                            : "#"
                        }
                        aria-disabled={!lesson.unlocked}
                        className={`w-full text-center rounded-xl py-2.5 text-xs font-bold transition ${
                          lesson.unlocked
                            ? "bg-brand-600 text-white hover:bg-brand-700"
                            : "bg-slate-200 text-slate-500 pointer-events-none"
                        }`}
                      >
                        {lesson.completed ? "Practise Again" : lesson.unlocked ? "Start Lesson" : "Locked"}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
