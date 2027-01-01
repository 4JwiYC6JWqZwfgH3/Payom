import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ channelId: string }> }) {
  const me = await getSessionUser();
  const { channelId } = await params;
  const channel = db.prepare(`
    SELECT c.id, c.name, c.username, c.description, c.owner_id, c.created_at,
      (SELECT COUNT(*) FROM channel_members cm WHERE cm.channel_id = c.id) AS subscriber_count,
      (SELECT COUNT(*) FROM posts p WHERE p.channel_id = c.id) AS post_count,
      (SELECT COALESCE(SUM((SELECT COUNT(*) FROM post_impressions v WHERE v.post_id = p.id)), 0) FROM posts p WHERE p.channel_id = c.id) AS view_count,
      EXISTS(SELECT 1 FROM channel_members cm WHERE cm.channel_id = c.id AND cm.user_id = ?) AS subscribed,
      EXISTS(SELECT 1 FROM channel_members cm WHERE cm.channel_id = c.id AND cm.user_id = ? AND cm.role = 'admin') AS is_admin
    FROM channels c WHERE c.id = ? OR c.username = ?
  `).get(me?.id ?? 0, me?.id ?? 0, Number(channelId) || -1, channelId);
  if (!channel) return NextResponse.json({ error: "Канал не найден" }, { status: 404 });
  return NextResponse.json({ channel });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ channelId: string }> }) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { channelId } = await params;
  const id = Number(channelId);
  const admin = db.prepare("SELECT 1 FROM channel_members WHERE channel_id = ? AND user_id = ? AND role = 'admin'").get(id, me.id);
  if (!admin) return NextResponse.json({ error: "Настраивать канал может только администратор" }, { status: 403 });
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const description = String(body.description ?? "").trim().slice(0, 1000);
  if (name.length < 2) return NextResponse.json({ error: "Название слишком короткое" }, { status: 400 });
  db.prepare("UPDATE channels SET name = ?, description = ? WHERE id = ?").run(name, description, id);
  return NextResponse.json({ ok: true });
}
