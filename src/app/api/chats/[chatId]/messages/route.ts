import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ chatId: string }> },
) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { chatId } = await params;
  const id = Number(chatId);
  const member = db.prepare("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?").get(id, me.id);
  if (!member) return NextResponse.json({ error: "Доступ запрещен" }, { status: 403 });
  const blocked = db.prepare(`
    SELECT 1 FROM chat_members other
    JOIN user_blocks b ON (b.blocker_id = ? AND b.blocked_id = other.user_id) OR (b.blocker_id = other.user_id AND b.blocked_id = ?)
    WHERE other.chat_id = ? AND other.user_id != ?
  `).get(me.id, me.id, id, me.id);
  if (blocked) return NextResponse.json({ error: "Чат недоступен" }, { status: 403 });
  const messages = db.prepare(`
    SELECT m.id, m.text, m.sender_id, m.created_at,
      u.name AS sender_name, u.username AS sender_username
    FROM messages m
    JOIN users u ON u.id = m.sender_id
    WHERE m.chat_id = ?
    ORDER BY m.id ASC
  `).all(id);
  return NextResponse.json({ messages });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ chatId: string }> },
) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const { chatId } = await params;
  const id = Number(chatId);
  const member = db.prepare("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?").get(id, me.id);
  if (!member) return NextResponse.json({ error: "Доступ запрещен" }, { status: 403 });
  const blocked = db.prepare(`
    SELECT 1 FROM chat_members other
    JOIN user_blocks b ON (b.blocker_id = ? AND b.blocked_id = other.user_id) OR (b.blocker_id = other.user_id AND b.blocked_id = ?)
    WHERE other.chat_id = ? AND other.user_id != ?
  `).get(me.id, me.id, id, me.id);
  if (blocked) return NextResponse.json({ error: "Чат недоступен" }, { status: 403 });
  const body = await request.json();
  const text = String(body.text ?? "").trim();
  if (!text || text.length > 4000) return NextResponse.json({ error: "Пустое или слишком длинное сообщение" }, { status: 400 });
  const result = db.prepare("INSERT INTO messages (chat_id, sender_id, text) VALUES (?, ?, ?)").run(id, me.id, text);
  return NextResponse.json({
    message: {
      id: Number(result.lastInsertRowid),
      text,
      sender_id: me.id,
      created_at: new Date().toISOString(),
      sender_name: me.name,
      sender_username: me.username,
    },
  });
}
