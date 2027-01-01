import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const username = String(body.username ?? "").trim().replace(/^@/, "").replace(/[^a-zA-Z0-9_.]/g, "").toLowerCase();
  const password = String(body.password ?? "");
  if (name.length < 2 || username.length < 3 || password.length < 6) {
    return NextResponse.json({ error: "Заполните имя, ник и пароль не короче 6 символов" }, { status: 400 });
  }
  const exists = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
  if (exists) return NextResponse.json({ error: "Этот ник уже занят" }, { status: 409 });

  const result = db.prepare("INSERT INTO users (name, username, password_hash) VALUES (?, ?, ?)").run(name, username, hashPassword(password));
  const userId = Number(result.lastInsertRowid);
  const token = await createSession(userId);
  const response = NextResponse.json({ user: { id: userId, name, username, status: "В сети", avatar: null, bio: "" } });
  response.cookies.set("payom_session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return response;
}
