import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { awardXpAndCoins } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const [items, inventory, purchases] = await Promise.all([
    prisma.shopItem.findMany({ where: { isActive: true }, orderBy: { priceCoins: "asc" } }),
    prisma.userInventory.findMany({ where: { userId: user.id } }),
    prisma.purchase.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { shopItem: true },
    }),
  ]);

  const invMap = new Map(inventory.map((i) => [i.shopItemId, i]));

  return jsonOk({
    coins: user.profile?.coins ?? 0,
    items: items.map((item) => ({
      ...item,
      owned: !item.isConsumable && invMap.has(item.id),
      quantity: invMap.get(item.id)?.quantity ?? 0,
      equipped: invMap.get(item.id)?.isEquipped ?? false,
    })),
    recentPurchases: purchases,
  });
}

const PurchaseSchema = z.object({
  shopItemId: z.string().min(4),
  idempotencyKey: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const body = await req.json();
  const parsed = PurchaseSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid purchase request", 400);

  const item = await prisma.shopItem.findUnique({
    where: { id: parsed.data.shopItemId },
  });
  if (!item || !item.isActive) return jsonError("Item not found", 404);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const profile = await tx.userProfile.findUnique({ where: { userId: user.id } });
      if (!profile) throw new Error("Profile not found");

      if (profile.coins < item.priceCoins) {
        throw new Error(`INSUFFICIENT_COINS:${profile.coins}:${item.priceCoins}`);
      }

      const existingInv = await tx.userInventory.findUnique({
        where: { userId_shopItemId: { userId: user.id, shopItemId: item.id } },
      });

      if (!item.isConsumable && existingInv) {
        throw new Error("ALREADY_OWNED");
      }

      await awardXpAndCoins(tx, {
        userId: user.id,
        xp: 0,
        coins: -item.priceCoins,
        reason: `Purchased ${item.name}`,
        referenceId: item.id,
        idempotencyKey: parsed.data.idempotencyKey
          ? `purchase:${parsed.data.idempotencyKey}`
          : undefined,
      });

      await tx.purchase.create({
        data: {
          userId: user.id,
          shopItemId: item.id,
          pricePaid: item.priceCoins,
          idempotencyKey: parsed.data.idempotencyKey,
        },
      });

      await tx.userInventory.upsert({
        where: { userId_shopItemId: { userId: user.id, shopItemId: item.id } },
        update: { quantity: { increment: 1 } },
        create: {
          userId: user.id,
          shopItemId: item.id,
          quantity: 1,
          isEquipped: !item.isConsumable,
        },
      });

      // Apply consumable or cosmetic effect immediately
      if (item.slug === "streak-freeze") {
        await tx.streak.updateMany({
          where: { userId: user.id },
          data: { freezeCount: { increment: 1 } },
        });
      } else if (item.slug === "heart-refill") {
        await tx.heartBalance.updateMany({
          where: { userId: user.id },
          data: { currentHearts: 5 },
        });
      } else if (item.slug === "xp-boost") {
        await awardXpAndCoins(tx, {
          userId: user.id,
          xp: 25,
          coins: 0,
          reason: "Double XP Potion activated",
        });
      } else if (item.metadata && typeof item.metadata === "object") {
        const meta = item.metadata as Record<string, string>;
        if (meta.outfitSlug || meta.headphonesSlug) {
          await tx.characterCustomization.upsert({
            where: { userId: user.id },
            update: {
              ...(meta.outfitSlug ? { outfitSlug: meta.outfitSlug } : {}),
              ...(meta.headphonesSlug ? { headphonesSlug: meta.headphonesSlug } : {}),
            },
            create: {
              userId: user.id,
              outfitSlug: meta.outfitSlug || "paris-beret",
              headphonesSlug: meta.headphonesSlug || "sky-blue",
            },
          });
        }
        if (meta.plantSlug || meta.lightingSlug) {
          await tx.roomCustomization.upsert({
            where: { userId: user.id },
            update: {
              ...(meta.plantSlug ? { plantSlug: meta.plantSlug } : {}),
              ...(meta.lightingSlug ? { lightingSlug: meta.lightingSlug } : {}),
            },
            create: {
              userId: user.id,
              plantSlug: meta.plantSlug || "lavender-pot",
              lightingSlug: meta.lightingSlug || "warm-lamp",
            },
          });
        }
      }

      const updatedProfile = await tx.userProfile.findUnique({
        where: { userId: user.id },
      });
      return { remainingCoins: updatedProfile?.coins ?? 0 };
    });

    return jsonOk({ purchased: true, itemName: item.name, ...result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "ALREADY_OWNED") {
      return jsonError("You already own this item.", 409);
    }
    if (msg.startsWith("INSUFFICIENT_COINS")) {
      return jsonError("Not enough coins for this item.", 400);
    }
    console.error("[Shop Purchase Error]", err);
    return jsonError("Could not complete purchase.", 500);
  }
}
