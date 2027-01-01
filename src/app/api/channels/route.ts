import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const me = await getSessionUser();
  const viewerId = me?.id ?? 0;
  const channels = db.prepare(`
    SELECT c.id, c.name, c.username, c.description, c.owner_id, c.created_at,
      (SELECT COUNT(*) FROM channel_members cm WHERE cm.channel_id = c.id) AS subscriber_count,
      EXISTS(SELECT 1 FROM channel_members cm WHERE cm.channel_id = c.id AND cm.user_id = ?) AS subscribed,
      (SELECT COUNT(*) FROM posts p WHERE p.channel_id = c.id) AS post_count
    FROM channels c ORDER BY c.created_at DESC LIMIT 100
  `).all(viewerId);
  return NextResponse.json({ channels });
}

export async function POST(request: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const username = String(body.username ?? "").trim().replace(/^@/, "").replace(/[^a-zA-Z0-9_.]/g, "").toLowerCase();
  const description = String(body.description ?? "").trim().slice(0, 1000);
  if (name.length < 2 || username.length < 3) return NextResponse.json({ error: "Укажите название и ник канала" }, { status: 400 });
  if (db.prepare("SELECT id FROM channels WHERE username = ?").get(username)) return NextResponse.json({ error: "Этот ник канала занят" }, { status: 409 });
  const result = db.prepare("INSERT INTO channels (name, username, description, owner_id) VALUES (?, ?, ?, ?)").run(name, username, description, me.id);
  const channelId = Number(result.lastInsertRowid);
  db.prepare("INSERT INTO channel_members (channel_id, user_id, role) VALUES (?, ?, 'admin')").run(channelId, me.id);
  return NextResponse.json({ id: channelId, name, username, description }, { status: 201 });
}
