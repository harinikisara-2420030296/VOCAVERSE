import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk, requireAuthUser } from "@/lib/api-utils";
import { clearSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const UpdateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  displayName: z.string().trim().min(1).max(40).optional(),
  bio: z.string().trim().max(240).optional(),
  timezone: z.string().trim().max(64).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  const body = await req.json();
  const parsed = UpdateProfileSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid profile data", 400);

  const profile = await prisma.userProfile.update({
    where: { userId: user.id },
    data: parsed.data,
  });

  return jsonOk({ profile });
}

export async function DELETE() {
  const user = await requireAuthUser();
  if (!user) return jsonError("Unauthorized", 401);

  await prisma.user.delete({ where: { id: user.id } });
  await clearSessionCookie();
  return jsonOk({ deleted: true });
}
