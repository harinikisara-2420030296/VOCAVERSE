"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";
import { VocaVerseLogo } from "@/components/VocaVerseLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [fallbackLink, setFallbackLink] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setFallbackLink(null);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    setStatus(data.message || "Reset instructions sent.");
    if (data.emailDelivery?.previewUrl) {
      setFallbackLink(data.emailDelivery.previewUrl);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#eef6ff] p-4">
      <div className="vocaverse-card w-full max-w-md p-8 space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <VocaVerseLogo size="md" />
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Forgot your password?
          </h1>
          <p className="text-sm text-slate-500">
            Enter your account email and we&apos;ll issue a secure reset link.
          </p>
        </div>

        {status && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 space-y-1">
            <p>{status}</p>
            {fallbackLink && (
              <p className="break-all font-mono text-[11px]">
                Dev fallback link:{" "}
                <Link href={fallbackLink} className="underline font-bold">
                  {fallbackLink}
                </Link>
              </p>
            )}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-brand-500 focus:outline-none"
          />
          <button type="submit" disabled={loading} className="vocaverse-btn-primary w-full">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            Send Reset Link
          </button>
        </form>

        <p className="text-center text-xs text-slate-600">
          <Link href="/login" className="font-bold text-brand-600 hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
