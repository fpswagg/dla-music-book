import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { parseBody } from "@/lib/validation";

const numbers = z.array(z.number().int().min(1).max(99999)).max(1000).default([]);
const input = z.object({ add: numbers, remove: numbers });

/** The phone app sends the changes made offline and gets the account's favourites back, as hymn numbers. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!prisma) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const parsed = await parseBody(request, input);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { add, remove } = parsed.data;

  if (remove.length) await prisma.like.deleteMany({ where: { userId: user.id, song: { index: { in: remove } } } });
  if (add.length) {
    const songs = await prisma.song.findMany({ where: { index: { in: add } }, select: { id: true } });
    await prisma.like.createMany({ data: songs.map((s) => ({ userId: user.id, songId: s.id })), skipDuplicates: true });
  }
  const likes = await prisma.like.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { song: { select: { index: true } } },
  });
  return NextResponse.json({ favorites: likes.map((l) => l.song.index) });
}
