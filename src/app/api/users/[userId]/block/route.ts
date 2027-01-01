import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(_request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { userId } = await params;
  const blockedId = Number(userId);
  if (!blockedId || blockedId === me.id || !db.prepare("SELECT id FROM users WHERE id = ?").get(blockedId)) {
    return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
  }
  const existing = db.prepare("SELECT 1 FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?").get(me.id, blockedId);
  if (existing) db.prepare("DELETE FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?").run(me.id, blockedId);
  else db.prepare("INSERT INTO user_blocks (blocker_id, blocked_id) VALUES (?, ?)").run(me.id, blockedId);
  return NextResponse.json({ blocked: !existing });
}
