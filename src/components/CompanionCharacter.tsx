"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, MessageCircle } from "lucide-react";
import {
  getCountryConfig,
  HEADPHONE_OPTIONS,
  OUTFIT_CATALOG,
} from "@/lib/countries";

export type CompanionState =
  | "IDLE"
  | "STUDYING"
  | "THINKING"
  | "LISTENING"
  | "SPEAKING"
  | "CORRECT"
  | "INCORRECT"
  | "LESSON_COMPLETED"
  | "BREAK"
  | "SLEEPING"
  | "SPEAKING_PRACTICE"
  | "ACHIEVEMENT"
  | "TRAVEL"
  | "SHOPPING"
  | "CAFE"
  | "PRONUNCIATION";

interface CompanionCharacterProps {
  state?: CompanionState;
  languageCode?: string;
  outfitSlug?: string;
  headphonesSlug?: string;
  userName?: string;
  topicName?: string;
  dialogueOverride?: string | null;
  reducedMotion?: boolean;
  minimizable?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function getContextualDialogue(params: {
  state: CompanionState;
  languageCode: string;
  userName: string;
  topicName?: string;
}): string {
  const country = getCountryConfig(params.languageCode);
  const name = params.userName || "Explorer";
  const topic = params.topicName || country.name;

  switch (params.state) {
    case "STUDYING":
      return `Let's dive into ${topic} together, ${name}!`;
    case "THINKING":
      return `Take your time, ${name}—think about the pattern.`;
    case "LISTENING":
      return `Listen closely to the ${country.name} pronunciation!`;
    case "SPEAKING":
      return `Repeat after me in ${country.name}—you sound great!`;
    case "CORRECT":
      return `Magnifique, ${name}! You nailed that!`;
    case "INCORRECT":
      return `No worries, ${name}—every mistake helps you grow. Let's check why!`;
    case "LESSON_COMPLETED":
      return `Woohoo, ${name}! Lesson complete! You're ready for the next stop in ${country.cityName}!`;
    case "BREAK":
      return `Enjoying a warm ${country.drinkLabel} break with you, ${name}.`;
    case "SLEEPING":
      return `Zzz... Resting after a great ${country.name} study session.`;
    case "SPEAKING_PRACTICE":
      return `I'm listening carefully, ${name}! Tap the mic and speak clearly.`;
    case "ACHIEVEMENT":
      return `Badge unlocked, ${name}! Let's celebrate your milestone!`;
    case "TRAVEL":
      return `Next stop in ${country.countryName}: let's explore ${country.cityName}!`;
    case "SHOPPING":
      return `Ooh, let's practice prices and colors while shopping!`;
    case "CAFE":
      return `${country.greeting} Let's practice ordering at a ${country.countryName} café!`;
    case "PRONUNCIATION":
      return `Watch the rhythm and try saying each syllable slowly, ${name}.`;
    case "IDLE":
    default:
      return `${country.greeting} ${name}, ready for today's ${country.name} adventure?`;
  }
}

export function CompanionCharacter({
  state = "IDLE",
  languageCode = "fr",
  outfitSlug,
  headphonesSlug = "sky-blue",
  userName = "Explorer",
  topicName,
  dialogueOverride,
  reducedMotion = false,
  minimizable = false,
  size = "md",
  className = "",
}: CompanionCharacterProps) {
  const [minimized, setMinimized] = useState(false);
  const [blink, setBlink] = useState(false);

  const country = getCountryConfig(languageCode);
  const outfit =
    OUTFIT_CATALOG.find((o) => o.slug === outfitSlug) ??
    OUTFIT_CATALOG.find((o) => o.slug === country.defaultOutfit) ??
    OUTFIT_CATALOG[0];
  const headphones =
    HEADPHONE_OPTIONS.find((h) => h.slug === headphonesSlug) ??
    HEADPHONE_OPTIONS[0];

  // Natural blinking loop (respects SLEEPING & reducedMotion)
  useEffect(() => {
    if (reducedMotion || state === "SLEEPING") return;
    const interval = setInterval(() => {
      setBlink(true);
      const t = setTimeout(() => setBlink(false), 160);
      return () => clearTimeout(t);
    }, 3600);
    return () => clearInterval(interval);
  }, [reducedMotion, state]);

  const dialogue =
    dialogueOverride ??
    getContextualDialogue({ state, languageCode, userName, topicName });

  const widthClass =
    size === "sm" ? "w-28 h-32" : size === "lg" ? "w-52 h-60" : "w-40 h-48";

  const isCelebrating =
    state === "CORRECT" ||
    state === "LESSON_COMPLETED" ||
    state === "ACHIEVEMENT";
  const isSpeaking = state === "SPEAKING" || state === "PRONUNCIATION";
  const isListening =
    state === "LISTENING" || state === "SPEAKING_PRACTICE";
  const hasCup = state === "BREAK" || state === "CAFE";
  const hasTablet = state === "STUDYING" || state === "IDLE";
  const isSleeping = state === "SLEEPING";

  if (minimized) {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="inline-flex items-center gap-2 rounded-full bg-white/95 border border-brand-200 px-3.5 py-2 text-xs font-semibold text-brand-700 shadow-sm hover:bg-brand-50 transition"
          aria-label="Show learning companion"
        >
          <Eye className="w-3.5 h-3.5" />
          Show Companion
        </button>
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {minimizable && (
        <button
          type="button"
          onClick={() => setMinimized(true)}
          className="absolute -top-2 right-0 z-20 inline-flex items-center gap-1 rounded-full bg-white/90 border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
          aria-label="Minimize learning companion"
        >
          <EyeOff className="w-3 h-3" />
          Hide
        </button>
      )}

      {/* Contextual Dialogue Bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={dialogue}
          initial={reducedMotion ? undefined : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.25 }}
          className="mb-2 max-w-[260px] rounded-2xl bg-white/95 border border-slate-200/90 px-3.5 py-2.5 text-xs font-medium text-slate-700 shadow-sm relative"
        >
          <div className="flex items-start gap-2">
            <MessageCircle className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
            <span>{dialogue}</span>
          </div>
          <span className="mt-1 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700">
            {state.replace(/_/g, " ")}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Animated SVG Character (Consistent Face Identity + Swappable Outfits & Headphones) */}
      <motion.div
        className={`relative ${widthClass} select-none`}
        animate={
          reducedMotion
            ? undefined
            : isCelebrating
              ? { y: [0, -10, 0, -6, 0], rotate: [0, -2, 2, 0] }
              : state === "TRAVEL"
                ? { x: [0, 4, 0, -4, 0], y: [0, -3, 0] }
                : state === "INCORRECT"
                  ? { rotate: [0, -3, 2, 0] }
                  : isSleeping
                    ? { y: [0, 2, 0] }
                    : { y: [0, -3, 0] }
        }
        transition={{
          duration: isCelebrating ? 1.1 : 3.2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        role="img"
        aria-label={`VocaVerse companion in ${state.toLowerCase()} state wearing ${outfit.name}`}
      >
        <svg viewBox="0 0 220 250" className="w-full h-full drop-shadow-md">
          {/* Celebration Confetti */}
          {isCelebrating && (
            <g>
              <circle cx="28" cy="40" r="4" fill="#fbbf24" />
              <circle cx="192" cy="44" r="4" fill="#f43f5e" />
              <rect x="42" y="20" width="6" height="6" rx="1" fill="#38bdf8" transform="rotate(20 42 20)" />
              <rect x="172" y="24" width="6" height="6" rx="1" fill="#34d399" transform="rotate(-25 172 24)" />
            </g>
          )}

          {/* Listening Sound Waves */}
          {isListening && (
            <g stroke={headphones.color} strokeWidth="3" fill="none" opacity="0.85">
              <path d="M 30 92 Q 20 105 30 118" />
              <path d="M 20 84 Q 6 105 20 126" />
              <path d="M 190 92 Q 200 105 190 118" />
              <path d="M 200 84 Q 214 105 200 126" />
            </g>
          )}

          {/* Thinking Bubble */}
          {state === "THINKING" && (
            <g fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5">
              <circle cx="164" cy="56" r="4" />
              <circle cx="176" cy="42" r="6" />
              <ellipse cx="192" cy="24" rx="15" ry="10" />
              <text x="186" y="28" fontSize="11" fill="#145ef5" fontWeight="bold" stroke="none">?</text>
            </g>
          )}

          {/* Sleeping Zzz */}
          {isSleeping && (
            <g fill="#6366f1" fontWeight="bold" fontFamily="sans-serif">
              <text x="158" y="54" fontSize="14">Z</text>
              <text x="172" y="40" fontSize="18">Z</text>
            </g>
          )}

          {/* Back Long Dark Flowing Hair */}
          <motion.path
            d="M 55 82 C 42 128, 42 182, 56 210 C 78 220, 142 220, 164 210 C 178 182, 178 128, 165 82 C 154 44, 66 44, 55 82 Z"
            fill="#1f1b2e"
            animate={reducedMotion ? undefined : { skewX: [0, 1.2, 0, -1.2, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Neck */}
          <rect x="98" y="136" width="24" height="22" rx="10" fill="#fbd7c4" />

          {/* Outfit Torso & Sleeves (Adapts per country/shop selection) */}
          <path
            d="M 62 162 C 62 148, 158 148, 158 162 L 170 236 L 50 236 Z"
            fill={outfit.topColor}
          />
          {/* Outfit Collar / Accent Pattern */}
          <path
            d="M 88 153 L 110 176 L 132 153 Z"
            fill="#ffffff"
            opacity="0.9"
          />
          <rect x="74" y="186" width="72" height="7" rx="3.5" fill={outfit.accentColor} opacity="0.9" />
          <rect x="70" y="204" width="80" height="5" rx="2.5" fill={outfit.accentColor} opacity="0.6" />

          {/* Headphone Band */}
          <path
            d="M 58 100 C 58 46, 162 46, 162 100"
            fill="none"
            stroke={headphones.trim}
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Headphone Ear Cups */}
          <rect x="46" y="88" width="16" height="32" rx="8" fill={headphones.color} stroke={headphones.trim} strokeWidth="2.5" />
          <rect x="158" y="88" width="16" height="32" rx="8" fill={headphones.color} stroke={headphones.trim} strokeWidth="2.5" />

          {/* Consistent Face Base (Never changes between countries) */}
          <ellipse cx="110" cy="100" rx="44" ry="46" fill="#fde0cf" />
          {/* Rosy Cheeks */}
          <ellipse cx="82" cy="112" rx="8" ry="4.5" fill="#fda4af" opacity="0.55" />
          <ellipse cx="138" cy="112" rx="8" ry="4.5" fill="#fda4af" opacity="0.55" />

          {/* Front Bangs / Hair Framing */}
          <path
            d="M 65 90 C 66 54, 154 54, 155 90 C 142 74, 122 68, 110 78 C 98 68, 78 74, 65 90 Z"
            fill="#28223a"
          />

          {/* Hats / Hair Accessories */}
          {outfit.hat === "beret" && (
            <g>
              <ellipse cx="116" cy="54" rx="42" ry="15" fill={outfit.accentColor} transform="rotate(-10 116 54)" />
              <line x1="120" y1="39" x2="122" y2="33" stroke={outfit.accentColor} strokeWidth="4" strokeLinecap="round" />
            </g>
          )}
          {outfit.hat === "ribbon" && (
            <g transform="translate(142, 62)">
              <path d="M0 0 L-10 -6 L-10 6 Z" fill="#fb7185" />
              <path d="M0 0 L10 -6 L10 6 Z" fill="#fb7185" />
              <circle cx="0" cy="0" r="3.5" fill="#be123c" />
            </g>
          )}
          {outfit.hat === "santa" && (
            <g>
              <path d="M 74 58 Q 110 18 148 58 Z" fill="#dc2626" />
              <rect x="70" y="53" width="80" height="10" rx="5" fill="#ffffff" />
              <circle cx="148" cy="36" r="7" fill="#ffffff" />
            </g>
          )}

          {/* Eyebrows */}
          <path d="M 80 86 Q 90 82 98 86" fill="none" stroke="#28223a" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 122 86 Q 130 82 140 86" fill="none" stroke="#28223a" strokeWidth="2.5" strokeLinecap="round" />

          {/* Eyes (Blink / Sleeping / Thinking / Happy) */}
          {isSleeping || blink ? (
            <g stroke="#28223a" strokeWidth="3" fill="none" strokeLinecap="round">
              <path d="M 81 100 Q 90 105 99 100" />
              <path d="M 121 100 Q 130 105 139 100" />
            </g>
          ) : isCelebrating ? (
            <g stroke="#28223a" strokeWidth="3" fill="none" strokeLinecap="round">
              <path d="M 81 102 Q 90 92 99 102" />
              <path d="M 121 102 Q 130 92 139 102" />
            </g>
          ) : (
            <g>
              <circle cx={state === "THINKING" ? 91 : 90} cy={state === "THINKING" ? 96 : 100} r="6.5" fill="#1e1b2e" />
              <circle cx={state === "THINKING" ? 131 : 130} cy={state === "THINKING" ? 96 : 100} r="6.5" fill="#1e1b2e" />
              <circle cx="88" cy="97" r="2.2" fill="#ffffff" />
              <circle cx="128" cy="97" r="2.2" fill="#ffffff" />
            </g>
          )}

          {/* Nose */}
          <path d="M 109 106 Q 112 110 108 112" fill="none" stroke="#e2a88e" strokeWidth="2" strokeLinecap="round" />

          {/* Mouth (Speaking / Happy / Confused / Neutral) */}
          {isSpeaking ? (
            <motion.ellipse
              cx="110"
              cy="124"
              rx="6"
              ry="4.5"
              fill="#be123c"
              animate={reducedMotion ? undefined : { ry: [2.5, 6, 3, 5.5] }}
              transition={{ duration: 0.45, repeat: Infinity }}
            />
          ) : state === "INCORRECT" ? (
            <path d="M 102 125 Q 110 121 118 125" fill="none" stroke="#9f1239" strokeWidth="2.5" strokeLinecap="round" />
          ) : isCelebrating ? (
            <path d="M 98 120 Q 110 134 122 120 Z" fill="#be123c" />
          ) : (
            <path d="M 101 122 Q 110 129 119 122" fill="none" stroke="#9f1239" strokeWidth="2.5" strokeLinecap="round" />
          )}

          {/* Hands & Contextual Props */}
          {hasCup && (
            <g transform="translate(132, 174)">
              <rect x="0" y="10" width="24" height="24" rx="5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
              <path d="M 24 16 C 32 16, 32 28, 24 28" fill="none" stroke="#cbd5e1" strokeWidth="2.5" />
              <path d="M 7 6 Q 5 0 9 -4" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
              <path d="M 15 6 Q 13 0 17 -4" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
          {hasTablet && !hasCup && (
            <g transform="translate(76, 184)">
              <rect x="0" y="0" width="68" height="44" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
              <rect x="5" y="5" width="58" height="34" rx="3" fill="#eff6ff" />
              <text x="16" y="26" fontSize="11" fill="#145ef5" fontWeight="bold">
                {country.greeting.slice(0, 8)}
              </text>
            </g>
          )}
          {state === "SHOPPING" && (
            <g transform="translate(142, 180)">
              <rect x="0" y="8" width="26" height="30" rx="4" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
              <path d="M 6 8 C 6 0, 20 0, 20 8" fill="none" stroke="#d97706" strokeWidth="2" />
            </g>
          )}
        </svg>
      </motion.div>
    </div>
  );
}
