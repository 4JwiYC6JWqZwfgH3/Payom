import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const me = await getSessionUser();
  if (!me) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const query = (request.nextUrl.searchParams.get("q") ?? "").replace(/^@/, "").toLowerCase();
  if (!query) return NextResponse.json({ users: [] });
  const users = db.prepare(`
    SELECT id, name, username, avatar, status
    FROM users
    WHERE id != ? AND (lower(username) LIKE ? OR lower(name) LIKE ?)
    ORDER BY username LIMIT 20
  `).all(me.id, `%${query}%`, `%${query}%`);
  return NextResponse.json({ users });
}
