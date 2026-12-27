"use client";

import React, { useEffect, useState } from "react";
import {
  HelpCircle,
  Languages,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
} from "lucide-react";
import { AppShell, AppUserSummary } from "@/components/AppShell";
import { CompanionCharacter } from "@/components/CompanionCharacter";
import { useSpeech } from "@/hooks/useSpeech";
import { audioEngine } from "@/lib/audio";

interface Scenario {
  slug: string;
  name: string;
  character: string;
  icon: string;
}

interface ConvMessage {
  id: string;
  sender: string;
  content: string;
  translation?: string | null;
  correction?: string | null;
  grammarTip?: string | null;
  source: string;
}

interface ConvSession {
  id: string;
  scenarioSlug: string;
  scenarioName: string;
  mode: string;
  character: string;
  messages: ConvMessage[];
}

export default function TutorConversationPage() {
  const [user, setUser] = useState<AppUserSummary | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [activeSession, setActiveSession] = useState<ConvSession | null>(null);
  const [mode, setMode] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [hintText, setHintText] = useState<string | null>(null);

  const speech = useSpeech(user?.currentLanguage?.speechLang || "fr-FR");

  const startScenario = async (slug: string, selectedMode = mode) => {
    setSending(true);
    setHintText(null);
    const res = await fetch("/api/conversation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "start",
        scenarioSlug: slug,
        mode: selectedMode,
      }),
    });
    const data = await res.json();
    setSending(false);
    if (data.ok && data.session) {
      setActiveSession(data.session);
    }
  };

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/conversation").then((r) => (r.ok ? r.json() : null)),
    ]).then(([me, conv]) => {
      if (me?.user) setUser(me.user);
      if (conv?.scenarios) setScenarios(conv.scenarios);
      if (conv?.sessions?.length > 0) {
        setActiveSession(conv.sessions[0]);
      } else if (conv?.scenarios?.length > 0) {
        startScenario(conv.scenarios[0].slug, "beginner");
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-brand-600" />
      </div>
    );
  }

  const sendMessage = async (text: string) => {
    if (!activeSession || !text.trim()) return;
    setSending(true);
    setInput("");
    const res = await fetch("/api/conversation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "message",
        sessionId: activeSession.id,
        message: text.trim(),
        mode,
      }),
    });
    const data = await res.json();
    setSending(false);
    if (data.ok) {
      audioEngine.playSfx("correct");
      setActiveSession((prev) =>
        prev
          ? {
              ...prev,
              messages: [...prev.messages, data.userMessage, data.aiMessage],
            }
          : prev
      );
      if (data.hint) setHintText(data.hint);
    }
  };

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-7 h-7 text-brand-600" />
              Talk to the World — AI Roleplay
            </h1>
            <p className="text-sm text-slate-600">
              Speak or type with local characters in real-life scenarios.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(["beginner", "intermediate", "advanced"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  if (activeSession) startScenario(activeSession.scenarioSlug, m);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize border ${
                  mode === m
                    ? "bg-brand-600 text-white border-brand-600"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Scenario Sidebar + Companion */}
          <div className="lg:col-span-4 space-y-4">
            <div className="vocaverse-card p-5 flex justify-center">
              <CompanionCharacter
                state={sending ? "THINKING" : "CAFE"}
                languageCode={user.currentLanguage?.code || "fr"}
                outfitSlug={user.characterCustomization?.outfitSlug}
                headphonesSlug={user.characterCustomization?.headphonesSlug}
                userName={user.profile?.displayName || user.username}
                topicName={activeSession?.scenarioName || "Real-Life Conversation"}
                size="sm"
              />
            </div>

            <div className="vocaverse-card p-4 space-y-2">
              <p className="text-xs font-bold uppercase text-slate-500 px-1">
                Scenarios
              </p>
              {scenarios.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => startScenario(s.slug, mode)}
                  className={`w-full rounded-2xl p-3 text-left text-xs font-semibold flex items-center gap-2.5 transition ${
                    activeSession?.scenarioSlug === s.slug
                      ? "bg-brand-50 text-brand-800 border border-brand-200"
                      : "hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <span className="text-base">{s.icon}</span>
                  <div>
                    <p className="font-bold">{s.name}</p>
                    <p className="text-[11px] text-slate-500">{s.character}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Workspace */}
          <div className="lg:col-span-8 vocaverse-card p-5 md:p-6 flex flex-col min-h-[540px]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {activeSession?.scenarioName || "Select a scenario"}
                </h2>
                <p className="text-xs text-slate-500">
                  Speaking with: {activeSession?.character} · Mode: {mode}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowTranslations(!showTranslations)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                >
                  <Languages className="w-3.5 h-3.5" />
                  {showTranslations ? "Hide Translations" : "Translate"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setHintText(
                      hintText ||
                        "Try greeting politely and saying what you would like to order or ask."
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
                >
                  <HelpCircle className="w-3.5 h-3.5" /> Hint
                </button>
              </div>
            </div>

            {hintText && (
              <div className="mt-3 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
                <strong>Hint:</strong> {hintText}
              </div>
            )}

            <div className="flex-1 overflow-y-auto py-4 space-y-4 max-h-[380px]">
              {(activeSession?.messages ?? []).map((msg) => {
                const isAi = msg.sender === "AI";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isAi ? "items-start" : "items-end"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm space-y-1.5 ${
                        isAi
                          ? "bg-slate-100 text-slate-900"
                          : "bg-brand-600 text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold">{msg.content}</p>
                        {isAi && (
                          <button
                            type="button"
                            onClick={() => speech.speak(msg.content, 1.0)}
                            className="p-1 rounded-lg hover:bg-white/70 shrink-0"
                            aria-label="Repeat audio"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-brand-700" />
                          </button>
                        )}
                      </div>
                      {isAi && showTranslations && msg.translation && (
                        <p className="text-xs text-slate-600 border-t border-slate-200/70 pt-1">
                          {msg.translation}
                        </p>
                      )}
                      {isAi && msg.correction && (
                        <p className="text-xs bg-amber-50 text-amber-900 rounded-xl p-2 mt-1">
                          <strong>Gentle Tip:</strong> {msg.correction}
                        </p>
                      )}
                      {isAi && msg.grammarTip && (
                        <p className="text-[11px] text-brand-800 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> {msg.grammarTip}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="pt-3 border-t border-slate-100 flex items-center gap-2"
            >
              <button
                type="button"
                onClick={() =>
                  speech.listening
                    ? speech.stopListening()
                    : speech.startListening((txt) => setInput(txt))
                }
                className={`p-3 rounded-2xl border transition ${
                  speech.listening
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
                aria-label="Voice input"
              >
                {speech.listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type or speak your response..."
                className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="vocaverse-btn-primary py-3"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
