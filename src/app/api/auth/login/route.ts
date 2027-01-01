import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const username = String(body.username ?? "").trim().replace(/^@/, "").toLowerCase();
  const password = String(body.password ?? "");
  const user = db.prepare("SELECT id, name, username, avatar, status, password_hash FROM users WHERE username = ?").get(username) as
    | { id: number; name: string; username: string; avatar: string | null; status: string; password_hash: string }
    | undefined;
  if (!user || !verifyPassword(password, user.password_hash)) {
    return NextResponse.json({ error: "Неверный ник или пароль" }, { status: 401 });
  }
  const token = await createSession(user.id);
  const response = NextResponse.json({ user: { id: user.id, name: user.name, username: user.username, avatar: user.avatar, status: user.status } });
  response.cookies.set("payom_session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return response;
}
