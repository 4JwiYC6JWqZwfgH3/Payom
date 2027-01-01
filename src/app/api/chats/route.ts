import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const chats = db.prepare(`
    SELECT c.id,
      u.id AS user_id,
      u.name,
      u.username,
      u.avatar,
      u.status,
      (SELECT text FROM messages m WHERE m.chat_id = c.id ORDER BY m.id DESC LIMIT 1) AS preview,
      (SELECT created_at FROM messages m WHERE m.chat_id = c.id ORDER BY m.id DESC LIMIT 1) AS updated_at
    FROM chats c
    JOIN chat_members cm ON cm.chat_id = c.id
    JOIN chat_members other_cm ON other_cm.chat_id = c.id AND other_cm.user_id != ?
    JOIN users u ON u.id = other_cm.user_id
    WHERE cm.user_id = ?
      AND NOT EXISTS (
        SELECT 1 FROM user_blocks b
        WHERE (b.blocker_id = ? AND b.blocked_id = u.id)
           OR (b.blocker_id = u.id AND b.blocked_id = ?)
      )
    ORDER BY updated_at DESC, c.id DESC
  `).all(me.id, me.id, me.id, me.id) as Array<{ id: number; user_id: number; name: string; username: string; avatar: string | null; status: string; preview: string | null; updated_at: string | null }>;
  return NextResponse.json({ chats });
}

export async function POST(request: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const body = await request.json();
  const otherId = Number(body.userId);
  if (!otherId || otherId === me.id) return NextResponse.json({ error: "Выберите другого пользователя" }, { status: 400 });
  const other = db.prepare("SELECT id FROM users WHERE id = ?").get(otherId);
  if (!other) return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
  const blocked = db.prepare(`
    SELECT 1 FROM user_blocks
    WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)
  `).get(me.id, otherId, otherId, me.id);
  if (blocked) return NextResponse.json({ error: "Нельзя начать чат: один из пользователей заблокировал другого" }, { status: 403 });

  const existing = db.prepare(`
    SELECT c.id
    FROM chats c
    JOIN chat_members a ON a.chat_id = c.id AND a.user_id = ?
    JOIN chat_members b ON b.chat_id = c.id AND b.user_id = ?
  `).get(me.id, otherId) as { id: number } | undefined;
  if (existing) return NextResponse.json({ chatId: existing.id });

  const chat = db.prepare("INSERT INTO chats DEFAULT VALUES").run();
  const chatId = Number(chat.lastInsertRowid);
  const member = db.prepare("INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)");
  member.run(chatId, me.id);
  member.run(chatId, otherId);
  return NextResponse.json({ chatId });
}
