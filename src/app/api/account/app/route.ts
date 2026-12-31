import { NextResponse } from "next/server";
import { bearer, challengeOf, createAppSession, endAppSession } from "@/lib/app-sessions";
import { consumeToken } from "@/lib/auth-tokens";
import { prisma } from "@/lib/prisma";

/** POST { code, verifier }: the phone app exchanges its one-time code for a session. */
export async function POST(request: Request) {
  if (!prisma) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const { code, verifier } = (await request.json().catch(() => ({}))) as { code?: unknown; verifier?: unknown };
  if (typeof code !== "string" || typeof verifier !== "string") return NextResponse.json({ error: "INVALID" }, { status: 400 });
  const value = await consumeToken("app", code);
  const [challenge, email] = value ? [value.slice(0, 64), value.slice(65)] : [];
  if (!email || challenge !== challengeOf(verifier)) return NextResponse.json({ error: "INVALID" }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.banned) return NextResponse.json({ error: "INVALID" }, { status: 400 });
  return NextResponse.json({ token: await createAppSession(user.id), name: user.displayName });
}

/** DELETE: signs the phone app out. */
export async function DELETE(request: Request) {
  const token = bearer(request.headers);
  if (token) await endAppSession(token);
  return NextResponse.json({ ok: true });
}
