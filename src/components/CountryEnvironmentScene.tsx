"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  getCountryConfig,
  getSeasonalConfig,
  SeasonalThemeSlug,
} from "@/lib/countries";
import { CompanionCharacter, CompanionState } from "./CompanionCharacter";

interface CountryEnvironmentSceneProps {
  languageCode?: string;
  seasonalTheme?: SeasonalThemeSlug | string;
  outfitSlug?: string;
  headphonesSlug?: string;
  lightingSlug?: string;
  plantSlug?: string;
  deskObjectSlug?: string;
  companionState?: CompanionState;
  userName?: string;
  topicName?: string;
  dialogueOverride?: string | null;
  reducedMotion?: boolean;
  sceneLabel?: string;
  compact?: boolean;
}

function CountryWindowLandmark({ code }: { code: string }) {
  switch (code) {
    case "fr":
      return (
        <g>
          {/* Eiffel Tower Silhouette + Parisian Rooftops */}
          <path d="M 105 135 L 122 50 L 128 50 L 145 135 Z" fill="#475569" opacity="0.82" />
          <path d="M 114 105 L 136 105 M 118 82 L 132 82" stroke="#f8fafc" strokeWidth="2" />
          <path d="M 115 135 Q 125 118 135 135" fill="#cfe3f8" />
          <rect x="20" y="108" width="55" height="32" fill="#94a3b8" opacity="0.55" />
          <rect x="165" y="102" width="55" height="38" fill="#94a3b8" opacity="0.55" />
        </g>
      );
    case "hi":
      return (
        <g>
          {/* Indian Architectural Arches & Domes */}
          <path d="M 40 135 L 40 85 Q 75 55 110 85 L 110 135 Z" fill="#fb923c" opacity="0.7" />
          <path d="M 115 135 L 115 72 Q 150 40 185 72 L 185 135 Z" fill="#ea580c" opacity="0.78" />
          <circle cx="150" cy="48" r="8" fill="#fde047" />
          <circle cx="65" cy="52" r="14" fill="#fef08a" opacity="0.9" />
        </g>
      );
    case "ja":
      return (
        <g>
          {/* Mount Fuji & Cherry Blossoms */}
          <path d="M 45 135 L 115 58 L 185 135 Z" fill="#64748b" opacity="0.78" />
          <path d="M 94 81 L 115 58 L 136 81 Q 122 87 115 80 Q 106 87 94 81 Z" fill="#ffffff" />
          <circle cx="48" cy="60" r="12" fill="#fbcfe8" />
          <circle cx="64" cy="54" r="10" fill="#f9a8d4" />
          <circle cx="176" cy="58" r="11" fill="#fbcfe8" />
        </g>
      );
    case "ko":
      return (
        <g>
          {/* Seoul Night Skyline & N Seoul Tower */}
          <rect x="30" y="96" width="28" height="44" fill="#312e81" />
          <rect x="64" y="84" width="32" height="56" fill="#4338ca" />
          <rect x="148" y="92" width="36" height="48" fill="#312e81" />
          <line x1="120" y1="36" x2="120" y2="135" stroke="#c4b5fd" strokeWidth="5" />
          <ellipse cx="120" cy="66" rx="16" ry="7" fill="#f472b6" />
          <circle cx="175" cy="46" r="10" fill="#fef08a" />
        </g>
      );
    case "es":
      return (
        <g>
          {/* Barcelona Sun & Mosaic Towers */}
          <circle cx="175" cy="48" r="16" fill="#f59e0b" />
          <rect x="65" y="72" width="16" height="68" rx="6" fill="#c2410c" opacity="0.8" />
          <rect x="92" y="54" width="20" height="86" rx="8" fill="#ea580c" opacity="0.85" />
          <rect x="122" y="74" width="16" height="66" rx="6" fill="#c2410c" opacity="0.8" />
        </g>
      );
    case "de":
      return (
        <g>
          {/* Alpine Peaks & Pines */}
          <path d="M 20 135 L 78 65 L 132 135 Z" fill="#475569" opacity="0.7" />
          <path d="M 95 135 L 155 55 L 210 135 Z" fill="#334155" opacity="0.8" />
          <path d="M 139 76 L 155 55 L 171 76 Z" fill="#ffffff" />
          <path d="M 42 135 L 55 102 L 68 135 Z" fill="#15803d" />
        </g>
      );
    case "it":
      return (
        <g>
          {/* Roman Arches & Cypress */}
          <rect x="52" y="80" width="118" height="58" rx="6" fill="#d97706" opacity="0.72" />
          <path d="M 65 135 L 65 108 Q 75 96 85 108 L 85 135 Z" fill="#93c5fd" />
          <path d="M 101 135 L 101 108 Q 111 96 121 108 L 121 135 Z" fill="#93c5fd" />
          <path d="M 137 135 L 137 108 Q 147 96 157 108 L 157 135 Z" fill="#93c5fd" />
        </g>
      );
    case "pt":
      return (
        <g>
          {/* Lisbon Coast & Yellow Tram */}
          <rect x="20" y="114" width="190" height="24" fill="#2563eb" opacity="0.55" />
          <rect x="78" y="88" width="66" height="34" rx="8" fill="#eab308" />
          <rect x="86" y="94" width="18" height="14" rx="2" fill="#e0f2fe" />
          <rect x="110" y="94" width="18" height="14" rx="2" fill="#e0f2fe" />
        </g>
      );
    case "en":
      return (
        <g>
          {/* Big Ben Tower & Soft London Clouds */}
          <rect x="108" y="54" width="26" height="84" fill="#b45309" opacity="0.82" />
          <path d="M 105 54 L 121 32 L 137 54 Z" fill="#475569" />
          <circle cx="121" cy="68" r="8" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
          <ellipse cx="62" cy="54" rx="20" ry="10" fill="#ffffff" opacity="0.85" />
        </g>
      );
    case "zh":
    default:
      return (
        <g>
          {/* Pagoda & Glowing Red Lanterns */}
          <path d="M 88 100 L 152 100 L 142 84 L 98 84 Z" fill="#991b1b" />
          <path d="M 96 80 L 144 80 L 134 66 L 106 66 Z" fill="#b91c1c" />
          <rect x="104" y="100" width="32" height="35" fill="#7f1d1d" opacity="0.8" />
          <circle cx="52" cy="56" r="10" fill="#ef4444" />
          <circle cx="182" cy="56" r="10" fill="#ef4444" />
        </g>
      );
  }
}

function SeasonalOverlay({
  theme,
  reducedMotion,
}: {
  theme: string;
  reducedMotion: boolean;
}) {
  if (theme === "christmas") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Festive Fairy Lights Bar */}
        <div className="flex justify-around pt-1 px-4">
          {["#ef4444", "#22c55e", "#fbbf24", "#ef4444", "#22c55e", "#fbbf24", "#ef4444"].map(
            (c, i) => (
              <span
                key={i}
                className="h-2.5 w-2.5 rounded-full shadow-sm"
                style={{ backgroundColor: c }}
              />
            )
          )}
        </div>
        {/* Snowflakes */}
        {[12, 28, 44, 62, 78, 90].map((left, idx) => (
          <motion.span
            key={idx}
            className="absolute text-white/90 text-sm select-none"
            style={{ left: `${left}%`, top: -10 }}
            animate={
              reducedMotion
                ? undefined
                : { y: [0, 260], x: [0, idx % 2 === 0 ? 12 : -12] }
            }
            transition={{
              duration: 5 + idx * 0.7,
              repeat: Infinity,
              ease: "linear",
              delay: idx * 0.5,
            }}
          >
            ❄
          </motion.span>
        ))}
      </div>
    );
  }

  if (theme === "garden") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[18, 42, 72, 85].map((left, idx) => (
          <motion.span
            key={idx}
            className="absolute text-base select-none"
            style={{ left: `${left}%`, top: `${18 + idx * 14}%` }}
            animate={
              reducedMotion
                ? undefined
                : { y: [0, -14, 0], x: [0, 10, 0] }
            }
            transition={{
              duration: 4 + idx * 0.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {idx % 2 === 0 ? "🦋" : "🌸"}
          </motion.span>
        ))}
      </div>
    );
  }

  if (theme === "ocean") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-sky-500/10">
        {[15, 35, 65, 82].map((left, idx) => (
          <motion.span
            key={idx}
            className="absolute text-sky-500/70 text-sm select-none"
            style={{ left: `${left}%`, bottom: 8 }}
            animate={reducedMotion ? undefined : { y: [0, -220], opacity: [0.8, 0] }}
            transition={{
              duration: 4.5 + idx * 0.8,
              repeat: Infinity,
              delay: idx * 0.7,
            }}
          >
            {idx === 1 ? "🐠" : "🫧"}
          </motion.span>
        ))}
      </div>
    );
  }

  if (theme === "space") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-indigo-950/15">
        {[
          { left: "10%", top: "12%", icon: "✦" },
          { left: "30%", top: "8%", icon: "🪐" },
          { left: "78%", top: "14%", icon: "✦" },
          { left: "88%", top: "28%", icon: "✨" },
        ].map((item, idx) => (
          <motion.span
            key={idx}
            className="absolute text-amber-300 text-sm select-none"
            style={{ left: item.left, top: item.top }}
            animate={reducedMotion ? undefined : { opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.5 + idx * 0.5, repeat: Infinity }}
          >
            {item.icon}
          </motion.span>
        ))}
      </div>
    );
  }

  return null;
}

export function CountryEnvironmentScene({
  languageCode = "fr",
  seasonalTheme = "classic",
  outfitSlug,
  headphonesSlug = "sky-blue",
  lightingSlug = "warm-lamp",
  plantSlug = "lavender-pot",
  deskObjectSlug = "notebook-coffee",
  companionState = "IDLE",
  userName = "Explorer",
  topicName,
  dialogueOverride,
  reducedMotion = false,
  sceneLabel,
  compact = false,
}: CountryEnvironmentSceneProps) {
  const country = getCountryConfig(languageCode);
  const seasonal = getSeasonalConfig(seasonalTheme);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-slate-200/80 shadow-card ${
        compact ? "p-4" : "p-5 md:p-6"
      }`}
      style={{
        background: `linear-gradient(180deg, ${country.palette.wallTop} 0%, ${country.palette.wallBottom} 76%, ${country.palette.floor} 76%, ${country.palette.floor} 100%)`,
      }}
    >
      {/* Top Room Header Badge */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 shadow-sm">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: country.palette.accent }}
          />
          <span>
            {sceneLabel || `${country.roomTitle} · ${country.cityName}`}
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
          <span>{seasonal.name}</span>
        </div>
      </div>

      {/* Room Interior Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        {/* Left Wall: Poster & Window Scenery */}
        <div className="md:col-span-5 flex flex-col gap-3">
          {/* Framed Window with Country Landmark */}
          <div
            className="rounded-2xl border-4 overflow-hidden shadow-inner"
            style={{
              borderColor: country.palette.trim,
              backgroundColor:
                seasonalTheme === "space"
                  ? "#0f172a"
                  : country.palette.windowSky,
            }}
          >
            <svg viewBox="0 0 230 140" className="w-full h-32 md:h-36">
              <CountryWindowLandmark code={country.code} />
              {/* Window Mullion Bars */}
              <line x1="115" y1="0" x2="115" y2="140" stroke={country.palette.trim} strokeWidth="4" opacity="0.7" />
              <line x1="0" y1="70" x2="230" y2="70" stroke={country.palette.trim} strokeWidth="3" opacity="0.55" />
            </svg>
          </div>

          {/* Country Poster + Plant & Desk Props */}
          <div className="flex items-center justify-between gap-2">
            <div
              className="rounded-xl border-2 bg-white/95 px-3 py-2 text-center shadow-sm"
              style={{ borderColor: country.palette.accent }}
            >
              <p className="text-[10px] font-bold tracking-widest text-slate-500">
                {country.countryCode}
              </p>
              <p
                className="font-display text-xs font-bold"
                style={{ color: country.palette.accent }}
              >
                {country.posterTitle}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-white/85 px-3 py-2 text-xs font-medium text-slate-700 shadow-sm">
              <span>
                {plantSlug === "bonsai-mini"
                  ? "🪴 Bonsai"
                  : plantSlug === "monstera-leaf"
                    ? "🌿 Monstera"
                    : "💐 Lavender"}
              </span>
              <span className="text-slate-300">|</span>
              <span>
                {lightingSlug === "neon-cloud"
                  ? "☁️ Neon"
                  : lightingSlug === "fairy-lights"
                    ? "✨ Fairy"
                    : "💡 Lamp"}
              </span>
            </div>
          </div>
        </div>

        {/* Center/Right: Companion Character at Cozy Desk */}
        <div className="md:col-span-7 flex flex-col items-center">
          <CompanionCharacter
            state={companionState}
            languageCode={country.code}
            outfitSlug={outfitSlug}
            headphonesSlug={headphonesSlug}
            userName={userName}
            topicName={topicName}
            dialogueOverride={dialogueOverride}
            reducedMotion={reducedMotion}
            size={compact ? "sm" : "md"}
          />

          {/* Cozy Wooden Study Desk Surface */}
          <div className="mt-[-10px] w-full max-w-sm rounded-2xl bg-amber-900/90 px-4 py-2.5 text-amber-50 shadow-md flex items-center justify-between text-xs">
            <span>
              {deskObjectSlug === "globe-books"
                ? "🌍 World Globe & Lexicon"
                : deskObjectSlug === "polaroid-camera"
                  ? "📷 Travel Camera & Notes"
                  : `📓 Study Notebook`}
            </span>
            <span className="font-semibold text-amber-200">
              ☕ {country.drinkLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Seasonal Ambience Overlay */}
      <SeasonalOverlay theme={seasonalTheme} reducedMotion={reducedMotion} />
    </div>
  );
}
