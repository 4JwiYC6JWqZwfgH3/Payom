import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const body = await request.json();
  const reason = String(body.reason ?? "").trim().slice(0, 500);
  const targetUserId = body.userId ? Number(body.userId) : null;
  const postId = body.postId ? Number(body.postId) : null;
  if (!reason || (!targetUserId && !postId)) return NextResponse.json({ error: "Укажите объект жалобы и причину" }, { status: 400 });
  if (targetUserId && !db.prepare("SELECT id FROM users WHERE id = ?").get(targetUserId)) return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
  if (postId && !db.prepare("SELECT id FROM posts WHERE id = ?").get(postId)) return NextResponse.json({ error: "Публикация не найдена" }, { status: 404 });
  db.prepare("INSERT INTO reports (reporter_id, target_user_id, post_id, reason) VALUES (?, ?, ?, ?)").run(me.id, targetUserId, postId, reason);
  return NextResponse.json({ ok: true }, { status: 201 });
}
