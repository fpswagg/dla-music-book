import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { appSessionUserId, bearer } from "@/lib/app-sessions";
import { prisma } from "@/lib/prisma";
import { isAuthConfigured, isMockMode } from "@/lib/config";
import { getMockCurrentUser } from "@/lib/mock/provider";

export type AppUser = {
  id: string;
  displayName: string;
  role: "USER" | "CONTRIBUTOR" | "ADMIN";
  email?: string;
  emailVerified?: boolean;
  image?: string | null;
};

/** Signed-in user for this request (deduplicated per request), or null. */
export const getCurrentUser = cache(async (): Promise<AppUser | null> => {
  if (isMockMode()) {
    const mock = getMockCurrentUser();
    return { id: mock.id, displayName: mock.displayName, role: mock.role as AppUser["role"] };
  }

  if (!prisma || !isAuthConfigured()) return null;

  // The phone app sends its own token; the website uses the cookie.
  const token = bearer(await headers());
  const id = token ? await appSessionUserId(token) : ((await auth().catch(() => null))?.user as { id?: string } | undefined)?.id;
  if (!id) return null;
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u || u.banned) return null;

  return {
    id: u.id,
    displayName: u.displayName,
    role: u.role,
    email: u.email,
    emailVerified: u.emailVerified,
    image: u.image ?? null,
  };
});

export async function requireAuth(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin(): Promise<AppUser> {
  const user = await requireAuth();
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}

/** Admins and contributors (choir directors, musicians): may submit scores and recordings. */
export const canContribute = (user: AppUser | null | undefined) => user?.role === "ADMIN" || user?.role === "CONTRIBUTOR";

export async function requireContributor(): Promise<AppUser> {
  const user = await requireAuth();
  if (!canContribute(user)) throw new Error("FORBIDDEN");
  return user;
}
