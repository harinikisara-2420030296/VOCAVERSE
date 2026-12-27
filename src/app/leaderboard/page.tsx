"use client";

import React, { useEffect, useState } from "react";
import { Flame, Loader2, Trophy } from "lucide-react";
import { AppShell, AppUserSummary } from "@/components/AppShell";

interface LeaderboardRow {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  xp: number;
  streak: number;
  isCurrentUser: boolean;
}

export default function LeaderboardPage() {
  const [user, setUser] = useState<AppUserSummary | null>(null);
  const [scope, setScope] = useState<"weekly" | "monthly" | "alltime" | "friends">("weekly");
  const [entries, setEntries] = useState<LeaderboardRow[]>([]);

  const loadBoard = async (s: string) => {
    const res = await fetch(`/api/leaderboard?scope=${s}`);
    if (res.ok) {
      const d = await res.json();
      setEntries(d.entries ?? []);
    }
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        if (me?.user) setUser(me.user);
      });
    loadBoard(scope);
  }, [scope]);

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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="w-7 h-7 text-amber-500" />
              VocaVerse Leaderboards
            </h1>
            <p className="text-sm text-slate-600">
              Rankings are calculated exclusively from server-verified learning XP.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["weekly", "monthly", "alltime", "friends"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`rounded-full px-4 py-2 text-xs font-bold capitalize border ${
                  scope === s
                    ? "bg-brand-600 text-white border-brand-600"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {s === "alltime" ? "Global All-Time" : s}
              </button>
            ))}
          </div>
        </div>

        <div className="vocaverse-card overflow-hidden">
          {entries.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Complete a lesson to appear on this leaderboard!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {entries.map((row) => (
                <div
                  key={row.userId}
                  className={`flex items-center justify-between px-6 py-4 ${
                    row.isCurrentUser ? "bg-brand-50/70" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="w-8 font-display text-lg font-bold text-slate-500">
                      #{row.rank}
                    </span>
                    <div className="h-10 w-10 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold">
                      {row.displayName[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {row.displayName}{" "}
                        {row.isCurrentUser && (
                          <span className="text-xs text-brand-600">(You)</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">@{row.username}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-bold">
                    <span className="inline-flex items-center gap-1 text-orange-600">
                      <Flame className="w-4 h-4" /> {row.streak}d
                    </span>
                    <span className="rounded-full bg-indigo-50 text-indigo-700 px-3 py-1">
                      {row.xp} XP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
