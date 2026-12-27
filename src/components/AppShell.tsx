"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  Heart,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Mic,
  RefreshCw,
  Settings,
  ShoppingBag,
  Sparkles,
  Trophy,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { VocaVerseLogo } from "./VocaVerseLogo";
import { getCountryConfig } from "@/lib/countries";
import { audioEngine } from "@/lib/audio";

export interface AppUserSummary {
  id: string;
  username: string;
  email: string;
  profile: {
    fullName: string;
    displayName: string;
    totalXp: number;
    coins: number;
    lessonsDone: number;
    wordsLearned: number;
    accuracyAvg: number;
    learningMinutes: number;
    avatarUrl?: string | null;
  } | null;
  streak: { currentStreak: number; longestStreak: number; freezeCount: number } | null;
  heartBalance: { currentHearts: number; maxHearts: number } | null;
  settings: {
    musicEnabled: boolean;
    soundEffectsEnabled: boolean;
    musicVolume: number;
    selectedTrack: string;
    reducedMotion: boolean;
    companionVisible: boolean;
    heartSystemEnabled: boolean;
    leaderboardVisible: boolean;
  } | null;
  characterCustomization: {
    outfitSlug: string;
    headphonesSlug: string;
  } | null;
  roomCustomization: {
    lightingSlug: string;
    plantSlug: string;
    deskObjectSlug: string;
  } | null;
  currentLanguage: { code: string; name: string; speechLang: string } | null;
  activeTheme: { slug: string; name: string } | null;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/learn", label: "Learn", icon: GraduationCap },
  { href: "/explore", label: "Explore World", icon: Compass },
  { href: "/practice", label: "Practice", icon: RefreshCw },
  { href: "/speaking", label: "Speaking", icon: Mic },
  { href: "/vocabulary", label: "Vocabulary", icon: BookOpen },
  { href: "/tutor", label: "AI Tutor", icon: MessageSquare },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/achievements", label: "Achievements", icon: Award },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/profile", label: "Profile", icon: UserIcon },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  user,
  unreadNotifications = 0,
  children,
}: {
  user: AppUserSummary;
  unreadNotifications?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(user.settings?.musicEnabled ?? false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<
    Array<{ id: string; title: string; message: string; readAt: string | null }>
  >([]);
  const [unreadCount, setUnreadCount] = useState(unreadNotifications);

  const langConfig = getCountryConfig(user.currentLanguage?.code);

  useEffect(() => {
    audioEngine.setSfxEnabled(user.settings?.soundEffectsEnabled ?? true);
    audioEngine.setVolume(user.settings?.musicVolume ?? 0.45);
  }, [user.settings]);

  const toggleMusic = async () => {
    const next = !musicOn;
    setMusicOn(next);
    if (next) {
      audioEngine.startMusic(user.settings?.selectedTrack || "country-ambience");
    } else {
      audioEngine.stopMusic();
    }
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ musicEnabled: next }),
    }).catch(() => {});
  };

  const openNotifications = async () => {
    const nextOpen = !notifOpen;
    setNotifOpen(nextOpen);
    if (nextOpen) {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications ?? []);
      }
      if (unreadCount > 0) {
        setUnreadCount(0);
        await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ markAllRead: true }),
        }).catch(() => {});
      }
    }
  };

  const handleLogout = async () => {
    audioEngine.stopMusic();
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#f5f8ff]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="px-5 py-5 border-b border-slate-100">
          <Link href="/dashboard">
            <VocaVerseLogo size="md" showTagline />
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-brand-50 text-brand-700 shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl z-10">
            <div className="px-4 py-4 border-b border-slate-100 flex items-center justify-between">
              <VocaVerseLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? "bg-brand-50 text-brand-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              href="/settings"
              className="inline-flex items-center gap-2 rounded-full bg-brand-50 border border-brand-200 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100 transition"
            >
              <span>{langConfig.countryCode}</span>
              <span>{langConfig.name}</span>
            </Link>
          </div>

          {/* Gamification Stats & Controls */}
          <div className="flex items-center gap-2 md:gap-3 flex-wrap justify-end">
            <div
              className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-bold text-orange-700"
              title="Daily Streak"
            >
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span>{user.streak?.currentStreak ?? 0}</span>
            </div>

            <div
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-700"
              title="Total XP"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>{user.profile?.totalXp ?? 0} XP</span>
            </div>

            <div
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800"
              title="Coins"
            >
              <span>🪙</span>
              <span>{user.profile?.coins ?? 0}</span>
            </div>

            <div
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-700"
              title="Hearts"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>{user.heartBalance?.currentHearts ?? 5}</span>
            </div>

            {/* Music Toggle */}
            <button
              type="button"
              onClick={toggleMusic}
              className={`p-2 rounded-full border transition ${
                musicOn
                  ? "bg-brand-600 text-white border-brand-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
              aria-label={musicOn ? "Mute background music" : "Play background music"}
              title={musicOn ? "Music On" : "Music Off"}
            >
              {musicOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={openNotifications}
                className="relative p-2 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center px-1">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl bg-white border border-slate-200 shadow-xl p-3 z-40">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-400 hover:text-slate-700"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center">
                        You are all caught up!
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl bg-slate-50 p-2.5 text-xs"
                        >
                          <p className="font-semibold text-slate-800">{n.title}</p>
                          <p className="text-slate-600 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/profile"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
            >
              <span className="h-5 w-5 rounded-full bg-brand-600 text-white flex items-center justify-center text-[11px]">
                {(user.profile?.displayName || user.username)[0]?.toUpperCase()}
              </span>
              <span>{user.profile?.displayName || user.username}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
