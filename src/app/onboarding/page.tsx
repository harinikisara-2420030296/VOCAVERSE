"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from "lucide-react";
import { VocaVerseLogo } from "@/components/VocaVerseLogo";
import { CountryEnvironmentScene } from "@/components/CountryEnvironmentScene";
import {
  getCountryConfig,
  HEADPHONE_OPTIONS,
  LANGUAGES,
  OUTFIT_CATALOG,
  SEASONAL_THEMES,
  SeasonalThemeSlug,
} from "@/lib/countries";

const TOTAL_STEPS = 12;

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [targetLanguageCode, setTargetLanguageCode] = useState("fr");
  const [nativeLanguage, setNativeLanguage] = useState("English");
  const [proficiency, setProficiency] = useState<"beginner" | "basic" | "intermediate" | "advanced">("beginner");
  const [dailyTargetMinutes, setDailyTargetMinutes] = useState(10);
  const [learningPurpose, setLearningPurpose] = useState("travel");
  const [preferredDifficulty, setPreferredDifficulty] = useState<"gentle" | "standard" | "challenging">("standard");
  const [countryEnvironment, setCountryEnvironment] = useState("fr");
  const [seasonalTheme, setSeasonalTheme] = useState<SeasonalThemeSlug>("classic");
  const [companionOutfit, setCompanionOutfit] = useState("paris-beret");
  const [companionHeadphones, setCompanionHeadphones] = useState("sky-blue");

  useEffect(() => {
    fetch("/api/onboarding")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const pref = data?.preference;
        if (!pref) return;
        if (pref.targetLanguageCode) setTargetLanguageCode(pref.targetLanguageCode);
        if (pref.nativeLanguage) setNativeLanguage(pref.nativeLanguage);
        if (pref.proficiency) setProficiency(pref.proficiency);
        if (pref.dailyTargetMinutes) setDailyTargetMinutes(pref.dailyTargetMinutes);
        if (pref.learningPurpose) setLearningPurpose(pref.learningPurpose);
        if (pref.preferredDifficulty) setPreferredDifficulty(pref.preferredDifficulty);
        if (pref.countryEnvironment) setCountryEnvironment(pref.countryEnvironment);
        if (pref.seasonalTheme) setSeasonalTheme(pref.seasonalTheme);
        if (pref.companionOutfit) setCompanionOutfit(pref.companionOutfit);
        if (pref.companionHeadphones) setCompanionHeadphones(pref.companionHeadphones);
      })
      .catch(() => {});
  }, []);

  const selectedCountry = getCountryConfig(targetLanguageCode);

  const selectLanguage = (code: string) => {
    const c = getCountryConfig(code);
    setTargetLanguageCode(code);
    setCountryEnvironment(code);
    setCompanionOutfit(c.defaultOutfit);
  };

  const finishOnboarding = async (startLessonNow: boolean) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetLanguageCode,
          nativeLanguage,
          proficiency,
          dailyTargetMinutes,
          learningPurpose,
          preferredDifficulty,
          countryEnvironment,
          seasonalTheme,
          companionOutfit,
          companionHeadphones,
          completedSteps: 12,
          finalize: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not save onboarding preferences.");
        setSaving(false);
        return;
      }
      router.push(startLessonNow ? "/learn" : "/dashboard");
      router.refresh();
    } catch {
      setError("Network error while saving onboarding.");
      setSaving(false);
    }
  };

  const stepTitles = [
    "Welcome to VocaVerse",
    "Choose the language to learn",
    "Select your native / explanation language",
    "Your current proficiency",
    "Set your daily learning target",
    "What is your main learning purpose?",
    "Select preferred learning difficulty",
    "Choose your country-inspired room",
    "Pick your seasonal theme",
    "Customize your learning companion",
    "Preview your living learning room",
    "Start your first lesson!",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef6ff] via-white to-[#fdf2f8] py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header & Progress Bar */}
        <div className="flex items-center justify-between gap-4">
          <VocaVerseLogo size="sm" />
          <div className="flex-1 max-w-md">
            <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
              <span>Step {step} of {TOTAL_STEPS}</span>
              <span>{Math.round((step / TOTAL_STEPS) * 100)}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-300"
                style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="vocaverse-card p-6 md:p-8 space-y-6">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-slate-900">
              {stepTitles[step - 1]}
            </h1>
          </div>

          {error && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <p className="text-slate-600 leading-relaxed">
                Welcome to <strong>VocaVerse — Learn. Speak. Explore.</strong>{" "}
                We&apos;ll personalize your animated companion, your country-inspired
                room, and your AI-guided curriculum in just 12 quick steps.
              </p>
              <CountryEnvironmentScene
                languageCode={targetLanguageCode}
                seasonalTheme={seasonalTheme}
                companionState="IDLE"
                compact
              />
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => selectLanguage(lang.code)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${
                    targetLanguageCode === lang.code
                      ? "border-brand-600 bg-brand-50 shadow-sm"
                      : "border-slate-200 bg-white hover:border-brand-300"
                  }`}
                >
                  <p className="text-xs font-bold text-slate-400">{lang.countryCode} · {lang.countryName}</p>
                  <p className="font-display text-lg font-bold text-slate-900 mt-0.5">{lang.name}</p>
                  <p className="text-xs text-slate-600">{lang.nativeName}</p>
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {["English", "Hindi", "Spanish", "French", "German", "Japanese", "Korean", "Arabic", "Portuguese"].map(
                (nat) => (
                  <button
                    key={nat}
                    type="button"
                    onClick={() => setNativeLanguage(nat)}
                    className={`rounded-2xl border-2 p-4 font-semibold text-sm transition ${
                      nativeLanguage === nat
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-slate-200 hover:border-brand-300"
                    }`}
                  >
                    {nat}
                  </button>
                )
              )}
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: "beginner", title: "Complete Beginner", desc: "Start from zero with gentle step-by-step explanations." },
                { id: "basic", title: "Basic", desc: "Know a few greetings and simple words." },
                { id: "intermediate", title: "Intermediate", desc: "Can hold short conversations and read everyday phrases." },
                { id: "advanced", title: "Advanced", desc: "Focus on fluency, nuance, and rapid conversation." },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProficiency(p.id as typeof proficiency)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${
                    proficiency === p.id
                      ? "border-brand-600 bg-brand-50"
                      : "border-slate-200 hover:border-brand-300"
                  }`}
                >
                  <p className="font-bold text-slate-900">{p.title}</p>
                  <p className="text-xs text-slate-600 mt-1">{p.desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[5, 10, 15, 20, 30].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDailyTargetMinutes(mins)}
                  className={`rounded-2xl border-2 p-4 text-center transition ${
                    dailyTargetMinutes === mins
                      ? "border-brand-600 bg-brand-50 text-brand-800"
                      : "border-slate-200 hover:border-brand-300"
                  }`}
                >
                  <p className="font-display text-2xl font-bold">{mins}</p>
                  <p className="text-xs text-slate-600">min / day</p>
                </button>
              ))}
            </div>
          )}

          {step === 6 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { id: "travel", label: "Travel & Cafés", icon: "✈️" },
                { id: "education", label: "Education & Study", icon: "🎓" },
                { id: "career", label: "Career Growth", icon: "💼" },
                { id: "conversation", label: "Conversation", icon: "💬" },
                { id: "entertainment", label: "Culture & Media", icon: "🎬" },
                { id: "personal", label: "Personal Interest", icon: "✨" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setLearningPurpose(p.id)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${
                    learningPurpose === p.id
                      ? "border-brand-600 bg-brand-50"
                      : "border-slate-200 hover:border-brand-300"
                  }`}
                >
                  <span className="text-xl">{p.icon}</span>
                  <p className="font-bold text-sm text-slate-900 mt-1">{p.label}</p>
                </button>
              ))}
            </div>
          )}

          {step === 7 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: "gentle", title: "Gentle Pace", desc: "More hints & slower introductions." },
                { id: "standard", title: "Balanced Adaptive", desc: "Adapts smoothly to your accuracy." },
                { id: "challenging", title: "Intensive", desc: "Faster progression & fewer hints." },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setPreferredDifficulty(d.id as typeof preferredDifficulty)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${
                    preferredDifficulty === d.id
                      ? "border-brand-600 bg-brand-50"
                      : "border-slate-200 hover:border-brand-300"
                  }`}
                >
                  <p className="font-bold text-slate-900">{d.title}</p>
                  <p className="text-xs text-slate-600 mt-1">{d.desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 8 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {LANGUAGES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCountryEnvironment(c.code)}
                  className={`rounded-2xl border-2 p-3.5 text-left transition ${
                    countryEnvironment === c.code
                      ? "border-brand-600 bg-brand-50"
                      : "border-slate-200 hover:border-brand-300"
                  }`}
                >
                  <p className="font-bold text-sm text-slate-900">{c.roomTitle}</p>
                  <p className="text-xs text-slate-500">{c.cityName} · {c.landmarkName}</p>
                </button>
              ))}
            </div>
          )}

          {step === 9 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SEASONAL_THEMES.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => setSeasonalTheme(t.slug)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${
                    seasonalTheme === t.slug
                      ? "border-brand-600 bg-brand-50"
                      : "border-slate-200 hover:border-brand-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-900">{t.name}</p>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200">
                      {t.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{t.description}</p>
                </button>
              ))}
            </div>
          )}

          {step === 10 && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500 mb-2">
                  Choose Companion Outfit
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {OUTFIT_CATALOG.filter((o) => o.price === 0).map((o) => (
                    <button
                      key={o.slug}
                      type="button"
                      onClick={() => setCompanionOutfit(o.slug)}
                      className={`rounded-xl border-2 p-3 text-left text-xs font-semibold transition ${
                        companionOutfit === o.slug
                          ? "border-brand-600 bg-brand-50"
                          : "border-slate-200"
                      }`}
                    >
                      <span
                        className="inline-block w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: o.topColor }}
                      />
                      {o.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-500 mb-2">
                  Headphones Style
                </p>
                <div className="flex flex-wrap gap-2">
                  {HEADPHONE_OPTIONS.filter((h) => h.price === 0).map((h) => (
                    <button
                      key={h.slug}
                      type="button"
                      onClick={() => setCompanionHeadphones(h.slug)}
                      className={`rounded-xl border-2 px-4 py-2 text-xs font-semibold ${
                        companionHeadphones === h.slug
                          ? "border-brand-600 bg-brand-50"
                          : "border-slate-200"
                      }`}
                    >
                      {h.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 11 && (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Here is your personalized{" "}
                <strong>{getCountryConfig(countryEnvironment).roomTitle}</strong>{" "}
                paired with{" "}
                <strong>{SEASONAL_THEMES.find((t) => t.slug === seasonalTheme)?.name}</strong>!
              </p>
              <CountryEnvironmentScene
                languageCode={countryEnvironment}
                seasonalTheme={seasonalTheme}
                outfitSlug={companionOutfit}
                headphonesSlug={companionHeadphones}
                companionState="STUDYING"
                topicName={`${selectedCountry.name} Adventure`}
              />
            </div>
          )}

          {step === 12 && (
            <div className="space-y-4 text-center py-4">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <Sparkles className="w-7 h-7" />
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Your {selectedCountry.name} journey is ready!
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Daily goal: <strong>{dailyTargetMinutes} minutes</strong> · Level:{" "}
                <strong className="capitalize">{proficiency}</strong> · Explanations in{" "}
                <strong>{nativeLanguage}</strong>.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => finishOnboarding(true)}
                  className="vocaverse-btn-primary px-6 py-3.5"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Save & Start First Lesson
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => finishOnboarding(false)}
                  className="vocaverse-btn-secondary px-6 py-3.5"
                >
                  <Check className="w-4 h-4" />
                  Save & Open Dashboard
                </button>
              </div>
            </div>
          )}

          {/* Step Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1 || saving}
              className="vocaverse-btn-secondary px-4 py-2.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {step < TOTAL_STEPS && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                className="vocaverse-btn-primary px-5 py-2.5"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
