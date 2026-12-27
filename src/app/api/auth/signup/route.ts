import { NextRequest } from "next/server";
import { z } from "zod";
import { bootstrapUserDefaults, jsonError, jsonOk } from "@/lib/api-utils";
import {
  createSession,
  generateOpaqueToken,
  hashPassword,
  setSessionCookie,
} from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

const SignupSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Username may only contain letters, numbers, and _"),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128),
  acceptTerms: z.literal(true),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rl = checkRateLimit(`signup:${ip}`, 10, 60_000);
  if (!rl.allowed) return jsonError("Too many signup attempts. Please wait a minute.", 429);

  try {
    const body = await req.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid signup details", 400);
    }

    const { fullName, username, email, password } = parsed.data;

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existing) {
      return jsonError(
        existing.email === email
          ? "An account with this email already exists."
          : "This username is already taken.",
        409
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        onboardingCompleted: false,
      },
    });

    await bootstrapUserDefaults({ userId: user.id, fullName, username });

    const verifyToken = generateOpaqueToken(24);
    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        token: verifyToken,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const emailRes = await sendVerificationEmail(email, verifyToken, fullName);

    const session = await createSession(user.id, {
      userAgent: req.headers.get("user-agent") ?? undefined,
      ipAddress: ip,
    });
    await setSessionCookie(session.jwt, session.expiresAt);

    return jsonOk(
      {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          onboardingCompleted: user.onboardingCompleted,
        },
        emailVerification: emailRes,
        redirectTo: "/onboarding",
      },
      201
    );
  } catch (err) {
    console.error("[Signup Error]", err);
    return jsonError("Could not complete signup. Ensure database is connected.", 500);
  }
}
