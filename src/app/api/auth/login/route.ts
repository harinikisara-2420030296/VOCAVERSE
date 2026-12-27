import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { createSession, setSessionCookie, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

const LoginSchema = z.object({
  emailOrUsername: z.string().trim().min(2),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rl.allowed) return jsonError("Too many login attempts. Please wait a minute.", 429);

  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Please enter your email/username and password.", 400);
    }

    const { emailOrUsername, password, rememberMe } = parsed.data;
    const normalized = emailOrUsername.toLowerCase();

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: normalized }, { username: emailOrUsername }],
      },
    });

    if (!user || !user.passwordHash || !user.isActive) {
      return jsonError("Invalid credentials.", 401);
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return jsonError("Invalid credentials.", 401);
    }

    const session = await createSession(user.id, {
      userAgent: req.headers.get("user-agent") ?? undefined,
      ipAddress: ip,
      rememberMe,
    });
    await setSessionCookie(session.jwt, session.expiresAt);

    return jsonOk({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        onboardingCompleted: user.onboardingCompleted,
        emailVerified: Boolean(user.emailVerified),
      },
      redirectTo: user.onboardingCompleted ? "/dashboard" : "/onboarding",
    });
  } catch (err) {
    console.error("[Login Error]", err);
    return jsonError("Unable to sign in right now.", 500);
  }
}
