"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Globe,
  Headphones,
  MessageSquare,
  Mic,
  Sparkles,
  Trophy,
} from "lucide-react";
import { VocaVerseLogo } from "@/components/VocaVerseLogo";
import { CountryEnvironmentScene } from "@/components/CountryEnvironmentScene";
import { LANGUAGES, SEASONAL_THEMES, SeasonalThemeSlug } from "@/lib/countries";

export default function LandingPage() {
  const [previewLang, setPreviewLang] = useState("fr");
  const [previewTheme, setPreviewTheme] = useState<SeasonalThemeSlug>("classic");

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef6ff] via-white to-[#f8fafc]">
      {/* Navbar */}
      <header className="max-w-7xl mx-auto px-4 md:px-8 py-5 flex items-center justify-between">
        <VocaVerseLogo size="md" showTagline />
        <div className="flex items-center gap-3">
          <Link href="/login" className="vocaverse-btn-secondary px-4 py-2.5">
            Log in
          </Link>
          <Link href="/signup" className="vocaverse-btn-primary px-5 py-2.5">
            Start Exploring
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-100/80 border border-brand-200 px-3.5 py-1.5 text-xs font-bold text-brand-800">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            Learn a language. Live the experience. Explore the world.
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
            Explore languages inside a{" "}
            <span className="text-brand-600">living illustrated world.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Meet your animated VocaVerse companion. Choose French and step into a
            Parisian loft overlooking the Eiffel Tower. Choose Hindi and sip chai
            in Jaipur. Practice speaking, step-by-step grammar, cafés, and AI
            conversations tailored to your level.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/signup" className="vocaverse-btn-primary px-6 py-3.5 text-base">
              Create Free Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/login" className="vocaverse-btn-secondary px-6 py-3.5 text-base">
              I already have an account
            </Link>
          </div>

          {/* Interactive World Switcher Preview */}
          <div className="pt-3 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Preview World Transformation
            </p>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.slice(0, 6).map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setPreviewLang(l.code)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
                    previewLang === l.code
                      ? "bg-brand-600 text-white border-brand-600 shadow-sm"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {l.countryCode} · {l.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {SEASONAL_THEMES.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => setPreviewTheme(t.slug)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition ${
                    previewTheme === t.slug
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white/80 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <CountryEnvironmentScene
            languageCode={previewLang}
            seasonalTheme={previewTheme}
            companionState={previewLang === "fr" ? "CAFE" : "STUDYING"}
            userName="Traveler"
            topicName="Interactive World Preview"
          />
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            icon: Compass,
            title: "10 Country-Inspired Worlds",
            desc: "Every language transforms room architecture, window landmarks, outfits, drinks, and travel locations from Paris to Jaipur and Kyoto.",
          },
          {
            icon: MessageSquare,
            title: "Talk to the World AI Tutor",
            desc: "Practice ordering coffee, booking hotels, and shopping with level-adapted AI locals who gently explain mistakes.",
          },
          {
            icon: Mic,
            title: "Speaking, Listening & Spelling",
            desc: "Hear phrases at normal or slow speed, speak aloud with speech recognition, and build spelling & sentence fluency.",
          },
          {
            icon: Headphones,
            title: "Step-by-Step Grammar",
            desc: "Beginner-friendly breakdowns for connectors, articles, verbs, placement, common mistakes, and real-life examples.",
          },
          {
            icon: Globe,
            title: "Unlimited Custom Practice",
            desc: "Pick 5, 10, 15, 20, or custom question quantities and generate fresh topic variations anytime.",
          },
          {
            icon: Trophy,
            title: "Persistent Gamified Progression",
            desc: "Earn server-verified XP, Coins, Streaks, Achievements, unlock outfits & room items in the Shop, and track SM-2 vocabulary mastery.",
          },
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="vocaverse-card p-6 space-y-3">
              <div className="h-11 w-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {f.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
