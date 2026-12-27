import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { bootstrapUserDefaults } from "@/lib/api-utils";
import { createSession, setSessionCookie } from "@/lib/auth";
import { getAppUrl, isGoogleOAuthConfigured } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const appUrl = getAppUrl();
  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(new URL("/login?error=OAuth+not+configured", appUrl));
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const cookieStore = await cookies();
  const storedState = cookieStore.get("vocaverse_oauth_state")?.value;
  cookieStore.delete("vocaverse_oauth_state");

  if (!code || !state || state !== storedState) {
    return NextResponse.redirect(new URL("/login?error=Invalid+OAuth+state", appUrl));
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${appUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL("/login?error=Google+token+exchange+failed", appUrl));
    }

    const tokens = await tokenRes.json();
    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!profileRes.ok) {
      return NextResponse.redirect(new URL("/login?error=Google+profile+fetch+failed", appUrl));
    }

    const googleUser = (await profileRes.json()) as {
      id: string;
      email: string;
      name?: string;
      picture?: string;
      verified_email?: boolean;
    };

    const email = googleUser.email.toLowerCase();
    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId: googleUser.id }, { email }] },
    });

    if (!user) {
      const baseUsername = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").slice(0, 18) || "learner";
      const suffix = Math.floor(100 + Math.random() * 900);
      const username = `${baseUsername}_${suffix}`;
      const fullName = googleUser.name || baseUsername;

      user = await prisma.user.create({
        data: {
          email,
          username,
          googleId: googleUser.id,
          emailVerified: googleUser.verified_email ? new Date() : null,
          onboardingCompleted: false,
        },
      });
      await bootstrapUserDefaults({ userId: user.id, fullName, username });
      if (googleUser.picture) {
        await prisma.userProfile.update({
          where: { userId: user.id },
          data: { avatarUrl: googleUser.picture },
        });
      }
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: googleUser.id,
          emailVerified: user.emailVerified ?? new Date(),
        },
      });
    }

    const session = await createSession(user.id, {
      userAgent: req.headers.get("user-agent") ?? undefined,
      rememberMe: true,
    });
    await setSessionCookie(session.jwt, session.expiresAt);

    return NextResponse.redirect(
      new URL(user.onboardingCompleted ? "/dashboard" : "/onboarding", appUrl)
    );
  } catch (err) {
    console.error("[Google OAuth Error]", err);
    return NextResponse.redirect(new URL("/login?error=OAuth+error", appUrl));
  }
}
