"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Compass, Lock, MapPin, Sparkles, Star } from "lucide-react";
import { AppShell, AppUserSummary } from "./AppShell";
import { CountryEnvironmentScene } from "./CountryEnvironmentScene";
import { CompanionState } from "./CompanionCharacter";
import {
  getCountryConfig,
  OUTFIT_CATALOG,
  ROOM_CUSTOMIZATION_OPTIONS,
  SEASONAL_THEMES,
} from "@/lib/countries";
import { audioEngine } from "@/lib/audio";

interface LocationRow {
  id: string;
  slug: string;
  orderIndex: number;
  name: string;
  subtitle: string;
  sceneType: string;
  description: string;
  requiredXp: number;
  rewardXp: number;
  rewardCoins: number;
  status: string;
  starsEarned: number;
}

export function ExploreClient({ user }: { user: AppUserSummary }) {
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [activeLoc, setActiveLoc] = useState<LocationRow | null>(null);
  const [langCode, setLangCode] = useState(user.currentLanguage?.code || "fr");
  const [themeSlug, setThemeSlug] = useState(user.activeTheme?.slug || "classic");
  const [outfitSlug, setOutfitSlug] = useState(
    user.characterCustomization?.outfitSlug || getCountryConfig(langCode).defaultOutfit
  );
  const [lightingSlug, setLightingSlug] = useState(
    user.roomCustomization?.lightingSlug || "warm-lamp"
  );
  const [plantSlug, setPlantSlug] = useState(
    user.roomCustomization?.plantSlug || "lavender-pot"
  );
  const [notice, setNotice] = useState<string | null>(null);

  const loadLocations = async (code: string) => {
    const res = await fetch(`/api/locations?language=${code}`);
    if (res.ok) {
      const data = await res.json();
      setLocations(data.locations ?? []);
      if (data.locations?.length) {
        setActiveLoc(data.locations[0]);
      }
    }
  };

  useEffect(() => {
    loadLocations(langCode);
  }, [langCode]);

  const country = getCountryConfig(langCode);

  const sceneToCompanionState = (sceneType?: string): CompanionState => {
    if (sceneType === "cafe" || sceneType === "bakery" || sceneType === "restaurant")
      return "CAFE";
    if (sceneType === "shopping") return "SHOPPING";
    if (sceneType === "street" || sceneType === "station" || sceneType === "landmark")
      return "TRAVEL";
    return "IDLE";
  };

  const completeLocationChallenge = async (loc: LocationRow) => {
    const res = await fetch("/api/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locationId: loc.id, completedChallenge: true }),
    });
    const data = await res.json();
    if (data.ok) {
      audioEngine.playSfx("unlock");
      setNotice(
        data.rewardGranted
          ? `Completed ${loc.name}! +${loc.rewardXp} XP and +${loc.rewardCoins} Coins earned.`
          : `Revisited ${loc.name}!`
      );
      loadLocations(langCode);
    } else {
      setNotice(data.error || "Could not complete location.");
    }
  };

  const saveCustomization = async (patch: Record<string, string>) => {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    setNotice("Environment & companion look saved!");
  };

  return (
    <AppShell user={user}>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <Compass className="w-7 h-7 text-brand-600" />
              Explore {country.countryName} — {country.cityName}
            </h1>
            <p className="text-sm text-slate-600">
              Travel through interactive locations, customize your room, and celebrate every milestone.
            </p>
          </div>
          {notice && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-800">
              {notice}
            </div>
          )}
        </div>

        {/* Live Interactive Scene */}
        <CountryEnvironmentScene
          languageCode={langCode}
          seasonalTheme={themeSlug}
          outfitSlug={outfitSlug}
          headphonesSlug={user.characterCustomization?.headphonesSlug}
          lightingSlug={lightingSlug}
          plantSlug={plantSlug}
          deskObjectSlug={user.roomCustomization?.deskObjectSlug}
          companionState={sceneToCompanionState(activeLoc?.sceneType)}
          userName={user.profile?.displayName || user.username}
          topicName={activeLoc?.name || country.roomTitle}
          sceneLabel={
            activeLoc
              ? `${activeLoc.name} · ${activeLoc.subtitle}`
              : country.roomTitle
          }
          reducedMotion={user.settings?.reducedMotion ?? false}
        />

        {/* Selected Location Interactive Panel */}
        {activeLoc && (
          <div className="vocaverse-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase text-brand-700">
                Location #{activeLoc.orderIndex} · {activeLoc.status}
              </span>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {activeLoc.name}
              </h2>
              <p className="text-sm text-slate-600">{activeLoc.description}</p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href={`/learn?topic=${activeLoc.sceneType === "cafe" ? "ordering-coffee" : activeLoc.sceneType === "shopping" ? "shopping" : "greetings"}`}
                className="vocaverse-btn-secondary"
              >
                Practice Scene Vocab
              </Link>
              <Link href="/tutor" className="vocaverse-btn-secondary">
                Talk with Local AI
              </Link>
              <button
                type="button"
                disabled={activeLoc.status === "LOCKED"}
                onClick={() => completeLocationChallenge(activeLoc)}
                className="vocaverse-btn-primary"
              >
                <Sparkles className="w-4 h-4" />
                {activeLoc.status === "COMPLETED"
                  ? "Revisit Scene"
                  : `Complete (+${activeLoc.rewardXp} XP)`}
              </button>
            </div>
          </div>
        )}

        {/* Adventure Location Map */}
        <div className="vocaverse-card p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Country Travel Journey
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {locations.map((loc) => {
              const locked = loc.status === "LOCKED";
              const completed = loc.status === "COMPLETED";
              const isSelected = activeLoc?.id === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => !locked && setActiveLoc(loc)}
                  className={`rounded-2xl border-2 p-4 text-left transition flex flex-col justify-between gap-2 ${
                    isSelected
                      ? "border-brand-600 bg-brand-50/60 shadow-sm"
                      : locked
                        ? "border-slate-200 bg-slate-50 opacity-70 cursor-not-allowed"
                        : "border-slate-200 bg-white hover:border-brand-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-slate-500">
                      <MapPin className="w-3.5 h-3.5" /> #{loc.orderIndex}
                    </span>
                    {completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : locked ? (
                      <Lock className="w-4 h-4 text-slate-400" />
                    ) : (
                      <Star className="w-4 h-4 text-amber-400" />
                    )}
                  </div>
                  <div>
                    <p className="font-display font-bold text-slate-900">{loc.name}</p>
                    <p className="text-xs text-slate-500">{loc.subtitle}</p>
                  </div>
                  <p className="text-[11px] font-bold text-indigo-600">
                    {locked
                      ? `Requires ${loc.requiredXp} XP`
                      : `Reward: +${loc.rewardXp} XP · +${loc.rewardCoins} 🪙`}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Outfit, Room & Seasonal Customizer */}
        <div className="vocaverse-card p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Customize World, Seasonal Theme & Companion
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2">
              <p className="font-bold uppercase text-slate-500">Seasonal Theme</p>
              <div className="flex flex-wrap gap-2">
                {SEASONAL_THEMES.map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => {
                      setThemeSlug(t.slug);
                      saveCustomization({ seasonalTheme: t.slug });
                    }}
                    className={`rounded-xl border px-3 py-2 font-semibold ${
                      themeSlug === t.slug
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-slate-200"
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-bold uppercase text-slate-500">Companion Outfit</p>
              <div className="flex flex-wrap gap-2">
                {OUTFIT_CATALOG.filter((o) => o.price === 0).map((o) => (
                  <button
                    key={o.slug}
                    type="button"
                    onClick={() => {
                      setOutfitSlug(o.slug);
                      saveCustomization({ outfitSlug: o.slug });
                    }}
                    className={`rounded-xl border px-3 py-2 font-semibold ${
                      outfitSlug === o.slug
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-slate-200"
                    }`}
                  >
                    {o.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-bold uppercase text-slate-500">Room Lighting & Plants</p>
              <div className="flex flex-wrap gap-2">
                {ROOM_CUSTOMIZATION_OPTIONS.lighting.map((l) => (
                  <button
                    key={l.slug}
                    type="button"
                    onClick={() => {
                      setLightingSlug(l.slug);
                      saveCustomization({ lightingSlug: l.slug });
                    }}
                    className={`rounded-xl border px-3 py-1.5 font-semibold ${
                      lightingSlug === l.slug
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-slate-200"
                    }`}
                  >
                    {l.name}
                  </button>
                ))}
                {ROOM_CUSTOMIZATION_OPTIONS.plants.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => {
                      setPlantSlug(p.slug);
                      saveCustomization({ plantSlug: p.slug });
                    }}
                    className={`rounded-xl border px-3 py-1.5 font-semibold ${
                      plantSlug === p.slug
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-slate-200"
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-slate-500">Quick Switch Language World:</span>
            {["fr", "hi", "ja", "ko", "es", "de", "it", "pt", "en", "zh"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  const cfg = getCountryConfig(c);
                  setLangCode(c);
                  setOutfitSlug(cfg.defaultOutfit);
                  saveCustomization({ languageCode: c, outfitSlug: cfg.defaultOutfit });
                }}
                className={`rounded-full px-3 py-1 font-bold border ${
                  langCode === c
                    ? "bg-brand-600 text-white border-brand-600"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {getCountryConfig(c).name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
