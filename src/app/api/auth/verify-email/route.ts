import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";

const VerifySchema = z.object({
  token: z.string().min(10),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid verification token.", 400);

    const record = await prisma.emailVerificationToken.findUnique({
      where: { token: parsed.data.token },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return jsonError("This verification link is invalid or has expired.", 400);
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { emailVerified: new Date() },
      }),
      prisma.emailVerificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return jsonOk({ verified: true });
  } catch (err) {
    console.error("[Verify Email Error]", err);
    return jsonError("Could not verify email.", 500);
  }
}
