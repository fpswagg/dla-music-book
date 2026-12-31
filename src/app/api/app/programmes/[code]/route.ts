import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getSetlist } from "@/lib/setlists";

/** A programme for the phone app: hymn numbers only, the app already has the words. */
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const s = await getSetlist({ code });
  if (!s || (!s.shared && s.ownerId !== (await getCurrentUser())?.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    code: s.code,
    title: s.title,
    date: s.date,
    notes: s.notes,
    items: s.items.map((it) => ({ label: it.label, note: it.note, stanzas: it.stanzas, index: it.song?.index ?? null })),
  });
}
