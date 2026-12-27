import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { generateOpaqueToken } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

const ForgotSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rl = checkRateLimit(`forgot:${ip}`, 8, 60_000);
  if (!rl.allowed) return jsonError("Too many requests. Please wait.", 429);

  try {
    const body = await req.json();
    const parsed = ForgotSchema.safeParse(body);
    if (!parsed.success) return jsonError("Please enter a valid email address.", 400);

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });

    if (!user) {
      return jsonOk({
        sent: true,
        message: "If an account exists for that email, a reset link has been issued.",
      });
    }

    const token = generateOpaqueToken(24);
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    const emailRes = await sendPasswordResetEmail(user.email, token);

    return jsonOk({
      sent: true,
      emailDelivery: emailRes,
      message: "If an account exists for that email, a reset link has been issued.",
    });
  } catch (err) {
    console.error("[Forgot Password Error]", err);
    return jsonError("Could not process password reset request.", 500);
  }
}
