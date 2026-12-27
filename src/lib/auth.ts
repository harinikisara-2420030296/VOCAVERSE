import crypto from "crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { getAuthSecret } from "./env";

export const SESSION_COOKIE_NAME = "vocaverse_session";
const SESSION_DURATION_DAYS = 14;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export async function createSession(
  userId: string,
  meta?: { userAgent?: string; ipAddress?: string; rememberMe?: boolean }
) {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const days = meta?.rememberMe ? 30 : SESSION_DURATION_DAYS;
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  const dbSession = await prisma.authSession.create({
    data: {
      userId,
      tokenHash,
      userAgent: meta?.userAgent?.slice(0, 255),
      ipAddress: meta?.ipAddress?.slice(0, 64),
      expiresAt,
    },
  });

  const jwt = await new SignJWT({
    sid: dbSession.id,
    sub: userId,
    t: rawToken,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getAuthSecret());

  return { jwt, expiresAt, sessionId: dbSession.id };
}

export async function setSessionCookie(jwt: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getAuthenticatedUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const verified = await jwtVerify(token, getAuthSecret());
    const payload = verified.payload as {
      sid?: string;
      sub?: string;
      t?: string;
    };

    if (!payload.sid || !payload.sub || !payload.t) return null;

    const tokenHash = hashToken(payload.t);
    const session = await prisma.authSession.findFirst({
      where: {
        id: payload.sid,
        userId: payload.sub,
        tokenHash,
        expiresAt: { gt: new Date() },
      },
      include: {
        user: {
          include: {
            profile: true,
            settings: true,
            streak: true,
            heartBalance: true,
            characterCustomization: true,
            roomCustomization: true,
            onboardingPreference: true,
            languages: {
              where: { isCurrent: true },
              include: { language: true },
            },
            userThemes: {
              where: { isActive: true },
              include: { theme: true },
            },
          },
        },
      },
    });

    if (!session || !session.user.isActive) return null;
    return session.user;
  } catch {
    return null;
  }
}

export async function revokeCurrentSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      const verified = await jwtVerify(token, getAuthSecret());
      const sid = (verified.payload as { sid?: string }).sid;
      if (sid) {
        await prisma.authSession.deleteMany({ where: { id: sid } });
      }
    }
  } catch {
    // ignore invalid token during logout
  } finally {
    await clearSessionCookie();
  }
}
