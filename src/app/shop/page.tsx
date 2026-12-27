"use client";

import React, { useEffect, useState } from "react";
import { Check, Loader2, ShoppingBag, Sparkles } from "lucide-react";
import { AppShell, AppUserSummary } from "@/components/AppShell";
import { audioEngine } from "@/lib/audio";

interface ShopItemRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  priceCoins: number;
  isConsumable: boolean;
  owned: boolean;
  quantity: number;
}

export default function ShopPage() {
  const [user, setUser] = useState<AppUserSummary | null>(null);
  const [items, setItems] = useState<ShopItemRow[]>([]);
  const [coins, setCoins] = useState(0);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  const loadShop = async () => {
    const [meRes, shopRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/shop"),
    ]);
    if (meRes.ok) {
      const me = await meRes.json();
      setUser(me.user);
    }
    if (shopRes.ok) {
      const s = await shopRes.json();
      setItems(s.items ?? []);
      setCoins(s.coins ?? 0);
    }
  };

  useEffect(() => {
    loadShop();
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-brand-600" />
      </div>
    );
  }

  const purchase = async (item: ShopItemRow) => {
    setBuyingId(item.id);
    setNotice(null);
    const res = await fetch("/api/shop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shopItemId: item.id,
        idempotencyKey: `${user.id}:${item.id}:${Date.now()}`,
      }),
    });
    const data = await res.json();
    setBuyingId(null);
    if (res.ok && data.ok) {
      audioEngine.playSfx("celebrate");
      setCoins(data.remainingCoins);
      setNotice({ text: `Purchased ${item.name}!`, ok: true });
      await loadShop();
    } else {
      audioEngine.playSfx("incorrect");
      setNotice({ text: data.error || "Purchase failed.", ok: false });
    }
  };

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-7 h-7 text-brand-600" />
              VocaVerse Shop
            </h1>
            <p className="text-sm text-slate-600">
              Spend earned coins on streak freezes, heart refills, outfits, headphones, and room decor.
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-3 text-sm font-bold text-amber-900">
            🪙 Balance: {coins} Coins
          </div>
        </div>

        {notice && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
              notice.ok
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => {
            const canAfford = coins >= item.priceCoins;
            return (
              <div
                key={item.id}
                className="vocaverse-card p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-bold uppercase text-brand-700">
                      {item.category}
                    </span>
                    <span className="font-bold text-amber-700">
                      🪙 {item.priceCoins}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {item.name}
                  </h2>
                  <p className="text-xs text-slate-600">{item.description}</p>
                  {item.quantity > 0 && (
                    <p className="text-[11px] font-bold text-emerald-700">
                      In Inventory: {item.quantity}
                    </p>
                  )}
                </div>

                {item.owned ? (
                  <button
                    type="button"
                    disabled
                    className="w-full rounded-2xl bg-emerald-50 border border-emerald-200 py-2.5 text-xs font-bold text-emerald-700 inline-flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Owned
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford || buyingId === item.id}
                    onClick={() => purchase(item)}
                    className="vocaverse-btn-primary w-full py-2.5 text-xs"
                  >
                    {buyingId === item.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    {canAfford ? `Buy for ${item.priceCoins} Coins` : "Not Enough Coins"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
