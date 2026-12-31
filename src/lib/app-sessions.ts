import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./prisma";

/** Sessions of the phone app: a long random token, stored hashed in the Session table. */
const YEAR = 365 * 24 * 3600 * 1000;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const stored = (token: string) => `app:${sha(token)}`;

export const isChallenge = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
export const challengeOf = (verifier: string) => sha(verifier);

export async function createAppSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await prisma!.session.create({ data: { userId, token: stored(token), expiresAt: new Date(Date.now() + YEAR), userAgent: "app" } });
  return token;
}

export async function appSessionUserId(token: string): Promise<string | null> {
  const row = await prisma?.session.findUnique({ where: { token: stored(token) }, select: { userId: true, expiresAt: true } });
  return row && row.expiresAt > new Date() ? row.userId : null;
}

export async function endAppSession(token: string): Promise<void> {
  await prisma?.session.deleteMany({ where: { token: stored(token) } });
}

export const bearer = (headers: Headers) => /^Bearer ([\w-]{20,100})$/.exec(headers.get("authorization") ?? "")?.[1] ?? null;
