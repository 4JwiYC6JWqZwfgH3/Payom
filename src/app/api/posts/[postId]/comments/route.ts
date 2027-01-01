import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;
  const comments = db.prepare(`
    SELECT c.id, c.post_id, c.text, c.created_at, u.id AS user_id, u.name, u.username, u.avatar
    FROM post_comments c JOIN users u ON u.id = c.user_id
    WHERE c.post_id = ? ORDER BY c.created_at ASC LIMIT 200
  `).all(Number(postId));
  return NextResponse.json({ comments });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ postId: string }> }) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { postId } = await params;
  const id = Number(postId);
  if (!db.prepare("SELECT id FROM posts WHERE id = ?").get(id)) return NextResponse.json({ error: "Публикация не найдена" }, { status: 404 });
  const body = await request.json();
  const text = String(body.text ?? "").trim();
  if (!text || text.length > 1500) return NextResponse.json({ error: "Комментарий пуст или слишком длинный" }, { status: 400 });
  const result = db.prepare("INSERT INTO post_comments (post_id, user_id, text) VALUES (?, ?, ?)").run(id, me.id, text);
  return NextResponse.json({ id: Number(result.lastInsertRowid), text, user: me }, { status: 201 });
}
