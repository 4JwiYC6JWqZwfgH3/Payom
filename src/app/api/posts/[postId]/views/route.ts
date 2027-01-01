import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: NextRequest, { params }: { params: Promise<{ postId: string }> }) {
  const me = await getSessionUser();
  const { postId } = await params;
  const id = Number(postId);
  const post = db.prepare("SELECT author_id FROM posts WHERE id = ?").get(id) as { author_id: number } | undefined;
  if (!post) return NextResponse.json({ error: "Публикация не найдена" }, { status: 404 });
  if (me?.id !== post.author_id) {
    let viewerKey = me ? `user:${me.id}` : request.cookies.get("payom_viewer")?.value;
    if (!viewerKey) viewerKey = `guest:${randomBytes(24).toString("hex")}`;
    db.prepare("INSERT OR IGNORE INTO post_impressions (post_id, viewer_key) VALUES (?, ?)").run(id, viewerKey);
    const count = db.prepare("SELECT COUNT(*) AS count FROM post_impressions WHERE post_id = ?").get(id) as { count: number };
    const response = NextResponse.json({ count: count.count });
    if (!me && !request.cookies.has("payom_viewer")) {
      response.cookies.set("payom_viewer", viewerKey, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
    }
    return response;
  }
  const count = db.prepare("SELECT COUNT(*) AS count FROM post_impressions WHERE post_id = ?").get(id) as { count: number };
  return NextResponse.json({ count: count.count });
}
