import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/auth", () => ({
  getAuthenticatedUser: vi.fn().mockResolvedValue(null),
  hashPassword: vi.fn(),
  verifyPassword: vi.fn(),
  createSession: vi.fn(),
  setSessionCookie: vi.fn(),
  clearSessionCookie: vi.fn(),
  revokeCurrentSession: vi.fn(),
}));

import { GET as getDashboard } from "@/app/api/dashboard/route";
import { POST as startLesson } from "@/app/api/lessons/start/route";
import { POST as postShop } from "@/app/api/shop/route";
import { POST as postSignup } from "@/app/api/auth/signup/route";
import { invokeStructuredAI } from "@/lib/ai/provider";
import { TutorExplanationSchema } from "@/lib/ai/schemas";

describe("API Route Security & Validation", () => {
  it("blocks unauthenticated requests to protected endpoints with 401", async () => {
    const dashRes = await getDashboard();
    expect(dashRes.status).toBe(401);

    const lessonReq = new NextRequest("http://localhost:3000/api/lessons/start", {
      method: "POST",
      body: JSON.stringify({ topicSlug: "greetings", questionCount: 5 }),
    });
    const lessonRes = await startLesson(lessonReq);
    expect(lessonRes.status).toBe(401);

    const shopReq = new NextRequest("http://localhost:3000/api/shop", {
      method: "POST",
      body: JSON.stringify({ shopItemId: "item-1" }),
    });
    const shopRes = await postShop(shopReq);
    expect(shopRes.status).toBe(401);
  });

  it("rejects invalid signup payloads with 400", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        fullName: "A",
        username: "bad user!",
        email: "not-an-email",
        password: "123",
        acceptTerms: false,
      }),
    });
    const res = await postSignup(req);
    expect(res.status).toBe(400);
  });

  it("falls back cleanly when AI provider key is not configured", async () => {
    const result = await invokeStructuredAI({
      agentName: "test_tutor",
      systemPrompt: "Test",
      userPrompt: "Test",
      schema: TutorExplanationSchema,
    });
    expect(result.ok).toBe(false);
    expect(result.source).toBe("fallback");
  });
});
