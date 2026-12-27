import { Suspense } from "react";
import Link from "next/link";
import { Headphones, Mic, RefreshCw, Sparkles, Type } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ExercisePlayer } from "@/components/ExercisePlayer";
import { requirePageUser } from "@/lib/server-user";

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; topic?: string }>;
}) {
  const user = await requirePageUser();
  const params = await searchParams;

  if (params.mode) {
    return (
      <AppShell user={user}>
        <Suspense fallback={<div className="p-8 text-center">Loading practice...</div>}>
          <ExercisePlayer
            user={user}
            initialTopicSlug={params.topic || "greetings"}
            initialMode={params.mode}
            initialCount={10}
          />
        </Suspense>
      </AppShell>
    );
  }

  const modes = [
    {
      mode: "mistakes",
      title: "Practise Mistakes",
      desc: "Target exercises you previously missed until mastered.",
      icon: RefreshCw,
      color: "bg-amber-50 text-amber-700",
    },
    {
      mode: "listening",
      title: "Listening Mode",
      desc: "Train your ear with normal and slow native pronunciation.",
      icon: Headphones,
      color: "bg-sky-50 text-sky-700",
    },
    {
      mode: "spelling",
      title: "Spelling & Missing Letters",
      desc: "Listen and spell target words accurately letter by letter.",
      icon: Type,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      mode: "speaking",
      title: "Speaking Drills",
      desc: "Speak words and sentences out loud with instant coach feedback.",
      icon: Mic,
      color: "bg-rose-50 text-rose-700",
    },
  ];

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Smart Practice & Revision Hub
          </h1>
          <p className="text-sm text-slate-600">
            Choose a focused training mode or launch unlimited custom drills.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {modes.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.mode}
                href={`/practice?mode=${m.mode}`}
                className="vocaverse-card p-6 flex items-start gap-4 hover:border-brand-400 transition"
              >
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${m.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {m.title}
                  </h2>
                  <p className="text-sm text-slate-600">{m.desc}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 pt-1">
                    <Sparkles className="w-3.5 h-3.5" /> Start 10-question round →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
