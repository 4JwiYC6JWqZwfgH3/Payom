import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(_request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { userId } = await params;
  const targetId = Number(userId);
  if (!targetId || targetId === me.id || !db.prepare("SELECT id FROM users WHERE id = ?").get(targetId)) {
    return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
  }
  const blocked = db.prepare(`
    SELECT 1 FROM user_blocks
    WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)
  `).get(me.id, targetId, targetId, me.id);
  if (blocked) return NextResponse.json({ error: "Подписка недоступна" }, { status: 403 });
  const existing = db.prepare("SELECT 1 FROM user_follows WHERE follower_id = ? AND followed_id = ?").get(me.id, targetId);
  if (existing) db.prepare("DELETE FROM user_follows WHERE follower_id = ? AND followed_id = ?").run(me.id, targetId);
  else db.prepare("INSERT INTO user_follows (follower_id, followed_id) VALUES (?, ?)").run(me.id, targetId);
  const count = db.prepare("SELECT COUNT(*) AS count FROM user_follows WHERE followed_id = ?").get(targetId) as { count: number };
  return NextResponse.json({ following: !existing, count: count.count });
}
