import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  const me = await getSessionUser();
  const { username: rawUsername } = await params;
  const username = rawUsername.replace(/^@/, "").toLowerCase();
  const profile = db.prepare(`
    SELECT u.id, u.name, u.username, u.avatar, u.status, u.bio, u.created_at,
      (SELECT COUNT(*) FROM posts p WHERE p.author_id = u.id) AS post_count,
      (SELECT COUNT(*) FROM user_follows f WHERE f.followed_id = u.id) AS follower_count,
      EXISTS(SELECT 1 FROM user_follows f WHERE f.follower_id = ? AND f.followed_id = u.id) AS following,
      EXISTS(SELECT 1 FROM user_blocks b WHERE b.blocker_id = ? AND b.blocked_id = u.id) AS blocked_by_me
    FROM users u WHERE u.username = ?
  `).get(me?.id ?? 0, me?.id ?? 0, username);
  if (!profile) return NextResponse.json({ error: "Профиль не найден" }, { status: 404 });
  return NextResponse.json({ profile });
}
