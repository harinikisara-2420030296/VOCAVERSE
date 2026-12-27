"use client";

import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, Loader2, Lock } from "lucide-react";
import { AppShell, AppUserSummary } from "@/components/AppShell";

interface AchievementRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  targetValue: number;
  xpReward: number;
  coinReward: number;
  progressValue: number;
  unlocked: boolean;
  unlockedAt: string | null;
}

export default function AchievementsPage() {
  const [user, setUser] = useState<AppUserSummary | null>(null);
  const [achievements, setAchievements] = useState<AchievementRow[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/achievements").then((r) => (r.ok ? r.json() : null)),
    ]).then(([me, ach]) => {
      if (me?.user) setUser(me.user);
      if (ach?.achievements) setAchievements(ach.achievements);
    });
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-7 h-7 text-brand-600" />
            Achievements & Badges
          </h1>
          <p className="text-sm text-slate-600">
            Track milestones across lessons, streaks, speaking, grammar, and world travel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {achievements.map((a) => {
            const pct = Math.min(
              100,
              Math.round((a.progressValue / Math.max(1, a.targetValue)) * 100)
            );
            return (
              <div
                key={a.id}
                className={`vocaverse-card p-6 space-y-3 ${
                  a.unlocked ? "border-amber-300 bg-amber-50/30" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                    {a.category}
                  </span>
                  {a.unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="w-4 h-4" /> Unlocked
                    </span>
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400" />
                  )}
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {a.name}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">{a.description}</p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>
                      {Math.min(a.progressValue, a.targetValue)} / {a.targetValue}
                    </span>
                    <span>+{a.xpReward} XP · +{a.coinReward} 🪙</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        a.unlocked ? "bg-emerald-500" : "bg-brand-600"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
