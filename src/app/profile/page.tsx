"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, ShieldCheck, Sparkles, User as UserIcon } from "lucide-react";
import { AppShell, AppUserSummary } from "@/components/AppShell";
import { CountryEnvironmentScene } from "@/components/CountryEnvironmentScene";

export default function ProfilePage() {
  const [user, setUser] = useState<AppUserSummary | null>(null);
  const [diagnostics, setDiagnostics] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
        if (d?.diagnostics) setDiagnostics(d.diagnostics);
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
        <div className="vocaverse-card p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-display text-2xl font-bold">
              {(user.profile?.displayName || user.username)[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                {user.profile?.fullName || user.username}
              </h1>
              <p className="text-sm text-slate-500">
                @{user.username} · {user.email}
              </p>
              <p className="text-xs font-bold text-brand-700 mt-1">
                Active Language: {user.currentLanguage?.name || "French"}
              </p>
            </div>
          </div>

          <Link href="/settings" className="vocaverse-btn-secondary">
            <UserIcon className="w-4 h-4" /> Edit Preferences & Account
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: "Total XP", val: user.profile?.totalXp ?? 0 },
            { label: "Coins", val: user.profile?.coins ?? 0 },
            { label: "Streak", val: `${user.streak?.currentStreak ?? 0} days` },
            { label: "Lessons", val: user.profile?.lessonsDone ?? 0 },
            { label: "Words Saved", val: user.profile?.wordsLearned ?? 0 },
          ].map((s) => (
            <div key={s.label} className="vocaverse-card p-4 text-center">
              <p className="text-xs text-slate-500 font-semibold">{s.label}</p>
              <p className="font-display text-2xl font-bold text-slate-900 mt-1">
                {s.val}
              </p>
            </div>
          ))}
        </div>

        <CountryEnvironmentScene
          languageCode={user.currentLanguage?.code || "fr"}
          seasonalTheme={user.activeTheme?.slug || "classic"}
          outfitSlug={user.characterCustomization?.outfitSlug}
          headphonesSlug={user.characterCustomization?.headphonesSlug}
          lightingSlug={user.roomCustomization?.lightingSlug}
          plantSlug={user.roomCustomization?.plantSlug}
          deskObjectSlug={user.roomCustomization?.deskObjectSlug}
          companionState="ACHIEVEMENT"
          userName={user.profile?.displayName || user.username}
          compact
        />

        {diagnostics && (
          <div className="vocaverse-card p-5 space-y-2 text-xs">
            <p className="font-bold text-slate-700 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-brand-600" />
              Platform Integration Status
            </p>
            <div className="flex flex-wrap gap-3 text-slate-600">
              <span>
                AI Provider: <strong>{String(diagnostics.aiProvider)}</strong> (
                {diagnostics.aiConfigured ? "Live API Key Active" : "Curated Fallback Active"})
              </span>
              <span>
                Google OAuth: {diagnostics.googleOAuthConfigured ? "Configured" : "Not Configured"}
              </span>
              <span>
                Email Delivery: {diagnostics.emailConfigured ? "Resend Active" : "Fallback Logged"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                Database Persistence Active
              </span>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
