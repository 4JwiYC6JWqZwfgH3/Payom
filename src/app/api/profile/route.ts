import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(request: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const username = String(body.username ?? "").trim().replace(/^@/, "").replace(/[^a-zA-Z0-9_.]/g, "").toLowerCase();
  const status = String(body.status ?? "").trim();
  const bio = body.bio === undefined ? me.bio : String(body.bio).trim().slice(0, 500);
  const avatar = body.avatar === undefined ? me.avatar : body.avatar ? String(body.avatar).slice(0, 300) : null;
  if (name.length < 2 || username.length < 3) return NextResponse.json({ error: "Некорректное имя или ник" }, { status: 400 });
  if (avatar && !/^\/uploads\/[a-zA-Z0-9-]+\.(jpg|png|webp)$/.test(avatar)) {
    return NextResponse.json({ error: "Некорректный адрес фото профиля" }, { status: 400 });
  }
  const exists = db.prepare("SELECT id FROM users WHERE username = ? AND id != ?").get(username, me.id);
  if (exists) return NextResponse.json({ error: "Этот ник уже занят" }, { status: 409 });
  db.prepare("UPDATE users SET name = ?, username = ?, status = ?, bio = ?, avatar = ? WHERE id = ?").run(name, username, status || "В сети", bio, avatar, me.id);
  return NextResponse.json({ user: { ...me, name, username, status: status || "В сети", bio, avatar } });
}
