import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(_request: Request, { params }: { params: Promise<{ postId: string }> }) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { postId } = await params;
  const id = Number(postId);
  if (!db.prepare("SELECT id FROM posts WHERE id = ?").get(id)) return NextResponse.json({ error: "Публикация не найдена" }, { status: 404 });
  const existing = db.prepare("SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?").get(id, me.id);
  if (existing) db.prepare("DELETE FROM post_likes WHERE post_id = ? AND user_id = ?").run(id, me.id);
  else db.prepare("INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)").run(id, me.id);
  const count = db.prepare("SELECT COUNT(*) AS count FROM post_likes WHERE post_id = ?").get(id) as { count: number };
  return NextResponse.json({ liked: !existing, count: count.count });
}
