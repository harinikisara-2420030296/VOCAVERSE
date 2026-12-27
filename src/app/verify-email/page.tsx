"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { VocaVerseLogo } from "@/components/VocaVerseLogo";

function VerifyContent() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [status, setStatus] = useState<"loading" | "ok" | "err">("loading");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    if (!token) {
      setStatus("err");
      setMessage("Missing verification token.");
      return;
    }
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          setStatus("ok");
          setMessage("Your email is verified! Ready to explore VocaVerse.");
        } else {
          setStatus("err");
          setMessage(data.error || "Verification failed.");
        }
      })
      .catch(() => {
        setStatus("err");
        setMessage("Network error during verification.");
      });
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#eef6ff] p-4">
      <div className="vocaverse-card w-full max-w-md p-8 text-center space-y-4">
        <div className="flex justify-center">
          <VocaVerseLogo size="md" />
        </div>
        {status === "loading" && <Loader2 className="w-10 h-10 animate-spin text-brand-600 mx-auto" />}
        {status === "ok" && <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />}
        {status === "err" && <XCircle className="w-10 h-10 text-rose-500 mx-auto" />}
        <p className="text-sm font-medium text-slate-700">{message}</p>
        <Link href="/dashboard" className="vocaverse-btn-primary w-full">
          Continue to VocaVerse
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Verifying...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
