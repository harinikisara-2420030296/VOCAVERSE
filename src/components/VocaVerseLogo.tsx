"use client";

import React, { useState } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  showTagline?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 36,
  md: 44,
  lg: 64,
};

export function VocaVerseLogo({
  size = "md",
  showWordmark = true,
  showTagline = false,
  className = "",
}: LogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const px = SIZE_MAP[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {!imgFailed ? (
        <img
          src="/images/vocaverse-logo.webp"
          alt="VocaVerse Logo"
          width={px}
          height={px}
          onError={() => setImgFailed(true)}
          className="rounded-xl object-contain shrink-0"
          style={{ width: px, height: px }}
        />
      ) : (
        <div
          title="Upload your exact VocaVerse logo to public/images/vocaverse-logo.webp"
          className="flex items-center justify-center rounded-xl border-2 border-dashed border-brand-400 bg-brand-50 text-brand-700 font-display font-bold text-xs px-1 text-center shrink-0"
          style={{ width: px, height: px }}
        >
          VV
        </div>
      )}
      {showWordmark && (
        <div className="leading-tight">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900">
            Voca<span className="text-brand-600">Verse</span>
          </span>
          {showTagline && (
            <p className="text-xs font-medium text-slate-500">
              Learn. Speak. Explore.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
