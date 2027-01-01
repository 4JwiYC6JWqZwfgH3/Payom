import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(_request: Request, { params }: { params: Promise<{ channelId: string }> }) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { channelId } = await params;
  const id = Number(channelId);
  if (!db.prepare("SELECT id FROM channels WHERE id = ?").get(id)) return NextResponse.json({ error: "Канал не найден" }, { status: 404 });
  const membership = db.prepare("SELECT role FROM channel_members WHERE channel_id = ? AND user_id = ?").get(id, me.id) as { role: string } | undefined;
  if (membership?.role === "admin") return NextResponse.json({ subscribed: true });
  if (membership) db.prepare("DELETE FROM channel_members WHERE channel_id = ? AND user_id = ?").run(id, me.id);
  else db.prepare("INSERT INTO channel_members (channel_id, user_id, role) VALUES (?, ?, 'subscriber')").run(id, me.id);
  const count = db.prepare("SELECT COUNT(*) AS count FROM channel_members WHERE channel_id = ?").get(id) as { count: number };
  return NextResponse.json({ subscribed: !membership, count: count.count });
}
