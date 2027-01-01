import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const me = await getSessionUser();
  const viewerId = me?.id ?? 0;
  const author = Number(request.nextUrl.searchParams.get("author")) || null;
  const channel = Number(request.nextUrl.searchParams.get("channel")) || null;
  const rows = db.prepare(`
    SELECT p.id, p.author_id, p.channel_id, p.kind, p.text, p.media_url, p.location, p.created_at, p.updated_at,
      u.name AS author_name, u.username AS author_username, u.avatar AS author_avatar,
      c.name AS channel_name, c.username AS channel_username,
      (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id) AS like_count,
      (SELECT COUNT(*) FROM post_comments cm WHERE cm.post_id = p.id) AS comment_count,
      (SELECT COUNT(*) FROM post_impressions v WHERE v.post_id = p.id) AS view_count,
      EXISTS(SELECT 1 FROM post_likes l WHERE l.post_id = p.id AND l.user_id = ?) AS liked_by_me
    FROM posts p
    JOIN users u ON u.id = p.author_id
    LEFT JOIN channels c ON c.id = p.channel_id
    WHERE (? IS NULL OR p.author_id = ?)
      AND (? IS NULL OR p.channel_id = ?)
      AND NOT EXISTS (
        SELECT 1 FROM user_blocks b
        WHERE (b.blocker_id = ? AND b.blocked_id = p.author_id)
           OR (b.blocker_id = p.author_id AND b.blocked_id = ?)
      )
    ORDER BY p.created_at DESC
    LIMIT 100
  `).all(viewerId, author, author, channel, channel, viewerId, viewerId);
  return NextResponse.json({ posts: rows });
}

export async function POST(request: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const body = await request.json();
  const text = String(body.text ?? "").trim();
  const kind = String(body.kind ?? "text");
  const mediaUrl = body.mediaUrl ? String(body.mediaUrl) : null;
  const location = body.location ? String(body.location).slice(0, 120) : null;
  const channelId = body.channelId ? Number(body.channelId) : null;
  if (!["text", "image", "video", "audio"].includes(kind) || (!text && !mediaUrl) || text.length > 5000) {
    return NextResponse.json({ error: "Добавьте текст или медиафайл для публикации" }, { status: 400 });
  }
  if (channelId) {
    const membership = db.prepare("SELECT role FROM channel_members WHERE channel_id = ? AND user_id = ?").get(channelId, me.id) as { role: string } | undefined;
    if (!membership || membership.role !== "admin") return NextResponse.json({ error: "Публиковать в канал может только администратор" }, { status: 403 });
  }
  const result = db.prepare(
    "INSERT INTO posts (author_id, channel_id, kind, text, media_url, location) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(me.id, channelId, kind, text, mediaUrl, location);
  return NextResponse.json({ id: Number(result.lastInsertRowid) }, { status: 201 });
}
