import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ postId: string }> }) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { postId } = await params;
  const post = db.prepare("SELECT author_id FROM posts WHERE id = ?").get(Number(postId)) as { author_id: number } | undefined;
  if (!post) return NextResponse.json({ error: "Публикация не найдена" }, { status: 404 });
  if (post.author_id !== me.id) return NextResponse.json({ error: "Можно редактировать только свою публикацию" }, { status: 403 });
  const body = await request.json();
  const text = String(body.text ?? "").trim();
  const location = body.location ? String(body.location).slice(0, 120) : null;
  if (text.length > 5000) return NextResponse.json({ error: "Текст слишком длинный" }, { status: 400 });
  db.prepare("UPDATE posts SET text = ?, location = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(text, location, Number(postId));
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ postId: string }> }) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { postId } = await params;
  const result = db.prepare("DELETE FROM posts WHERE id = ? AND author_id = ?").run(Number(postId), me.id);
  if (!result.changes) return NextResponse.json({ error: "Публикация не найдена или нет доступа" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
