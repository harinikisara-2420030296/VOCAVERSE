"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Loader2, Save, Settings as SettingsIcon, Trash2 } from "lucide-react";
import { AppShell, AppUserSummary } from "@/components/AppShell";
import { LANGUAGES, SEASONAL_THEMES } from "@/lib/countries";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AppUserSummary | null>(null);
  const [languageCode, setLanguageCode] = useState("fr");
  const [seasonalTheme, setSeasonalTheme] = useState("classic");
  const [dailyTargetMinutes, setDailyTargetMinutes] = useState(10);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [soundEffectsEnabled, setSoundEffectsEnabled] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.45);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [heartSystemEnabled, setHeartSystemEnabled] = useState(true);
  const [leaderboardVisible, setLeaderboardVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.user) return;
        setUser(d.user);
        setLanguageCode(d.user.currentLanguage?.code || "fr");
        setSeasonalTheme(d.user.activeTheme?.slug || "classic");
        setDailyTargetMinutes(d.user.onboardingPreference?.dailyTargetMinutes || 10);
        setMusicEnabled(Boolean(d.user.settings?.musicEnabled));
        setSoundEffectsEnabled(d.user.settings?.soundEffectsEnabled ?? true);
        setMusicVolume(d.user.settings?.musicVolume ?? 0.45);
        setReducedMotion(Boolean(d.user.settings?.reducedMotion));
        setHeartSystemEnabled(d.user.settings?.heartSystemEnabled ?? true);
        setLeaderboardVisible(d.user.settings?.leaderboardVisible ?? true);
      });
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-brand-600" />
      </div>
    );
  }

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        languageCode,
        seasonalTheme,
        dailyTargetMinutes,
        musicEnabled,
        soundEffectsEnabled,
        musicVolume,
        reducedMotion,
        heartSystemEnabled,
        leaderboardVisible,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setNotice("Settings saved and persisted to PostgreSQL!");
      router.refresh();
    }
  };

  const requestBrowserNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotice("Browser notifications are not supported on this device.");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotice(
      perm === "granted"
        ? "Browser notifications enabled!"
        : "Browser notification permission was denied; you will still receive in-app notifications."
    );
  };

  const deleteAccount = async () => {
    if (!confirm("Permanently delete your VocaVerse account and all progress?")) return;
    const res = await fetch("/api/account", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <AppShell user={user}>
      <form onSubmit={saveSettings} className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <SettingsIcon className="w-7 h-7 text-brand-600" />
              Settings & Preferences
            </h1>
            <p className="text-sm text-slate-600">
              Adjust your language world, seasonal theme, audio, accessibility, and privacy.
            </p>
          </div>
        </div>

        {notice && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800">
            {notice}
          </div>
        )}

        <div className="vocaverse-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">Learning & World</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Active Language & Country Room
              </label>
              <select
                value={languageCode}
                onChange={(e) => setLanguageCode(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.countryName} · {l.roomTitle})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Seasonal Theme
              </label>
              <select
                value={seasonalTheme}
                onChange={(e) => setSeasonalTheme(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm"
              >
                {SEASONAL_THEMES.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Daily Learning Goal (minutes)
              </label>
              <select
                value={dailyTargetMinutes}
                onChange={(e) => setDailyTargetMinutes(Number(e.target.value))}
                className="w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm"
              >
                {[5, 10, 15, 20, 30].map((m) => (
                  <option key={m} value={m}>
                    {m} minutes / day
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="vocaverse-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">Audio, Accessibility & Privacy</h2>
          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between">
              <span>Background study music</span>
              <input
                type="checkbox"
                checked={musicEnabled}
                onChange={(e) => setMusicEnabled(e.target.checked)}
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Sound effects</span>
              <input
                type="checkbox"
                checked={soundEffectsEnabled}
                onChange={(e) => setSoundEffectsEnabled(e.target.checked)}
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Music volume ({Math.round(musicVolume * 100)}%)</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={musicVolume}
                onChange={(e) => setMusicVolume(Number(e.target.value))}
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Reduced motion animations</span>
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Heart challenge system enabled</span>
              <input
                type="checkbox"
                checked={heartSystemEnabled}
                onChange={(e) => setHeartSystemEnabled(e.target.checked)}
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Show my profile on public leaderboards</span>
              <input
                type="checkbox"
                checked={leaderboardVisible}
                onChange={(e) => setLeaderboardVisible(e.target.checked)}
              />
            </label>
          </div>

          <button
            type="button"
            onClick={requestBrowserNotifications}
            className="vocaverse-btn-secondary text-xs"
          >
            <Bell className="w-4 h-4" /> Enable Browser Notifications
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button type="submit" disabled={saving} className="vocaverse-btn-primary">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save All Settings
          </button>

          <button
            type="button"
            onClick={deleteAccount}
            className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="w-4 h-4" /> Delete Account
          </button>
        </div>
      </form>
    </AppShell>
  );
}
