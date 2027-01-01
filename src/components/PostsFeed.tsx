"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

type Post = {
  id: number;
  author_id: number;
  channel_id: number | null;
  kind: "text" | "image" | "video" | "audio";
  text: string;
  media_url: string | null;
  location: string | null;
  created_at: string;
  updated_at: string;
  author_name: string;
  author_username: string;
  author_avatar: string | null;
  channel_name: string | null;
  like_count: number;
  comment_count: number;
  view_count: number;
  liked_by_me: number;
};

type Comment = { id: number; text: string; created_at: string; name: string; username: string };

function initials(name: string) {
  return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export default function PostsFeed({ authorId, channelId }: { authorId?: number; channelId?: number }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [commentsFor, setCommentsFor] = useState<number | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [editPost, setEditPost] = useState<Post | null>(null);
  const [editText, setEditText] = useState("");
  const viewedIds = useRef(new Set<number>());

  const loadPosts = useCallback(async () => {
    const params = new URLSearchParams();
    if (authorId) params.set("author", String(authorId));
    if (channelId) params.set("channel", String(channelId));
    const response = await fetch(`/api/posts?${params}`);
    if (response.ok) setPosts((await response.json()).posts);
  }, [authorId, channelId]);

  useEffect(() => {
    fetch("/api/auth/session").then((response) => response.json()).then((data) => setCurrentUserId(data.user?.id ?? null));
    loadPosts();
    const interval = window.setInterval(loadPosts, 4000);
    return () => window.clearInterval(interval);
  }, [loadPosts]);

  async function publish(event: FormEvent) {
    event.preventDefault();
    setError("");
    setPosting(true);
    try {
      let mediaUrl: string | null = null;
      let kind: Post["kind"] = "text";
      if (file) {
        const formData = new FormData();
        formData.set("file", file);
        const upload = await fetch("/api/uploads", { method: "POST", body: formData });
        const uploaded = await upload.json();
        if (!upload.ok) throw new Error(uploaded.error ?? "Не удалось загрузить файл");
        mediaUrl = uploaded.url;
        kind = uploaded.type.startsWith("video/") ? "video" : uploaded.type.startsWith("audio/") ? "audio" : "image";
      }
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: caption, location, mediaUrl, kind, channelId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Не удалось опубликовать");
      setCaption("");
      setLocation("");
      setFile(null);
      const picker = document.getElementById("post-file") as HTMLInputElement | null;
      if (picker) picker.value = "";
      await loadPosts();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Не удалось опубликовать");
    } finally {
      setPosting(false);
    }
  }

  async function toggleLike(post: Post) {
    const response = await fetch(`/api/posts/${post.id}/likes`, { method: "POST" });
    if (response.ok) {
      const result = await response.json();
      setPosts((current) => current.map((item) => item.id === post.id ? { ...item, liked_by_me: Number(result.liked), like_count: result.count } : item));
    }
  }

  async function showComments(postId: number) {
    setCommentsFor(postId);
    const response = await fetch(`/api/posts/${postId}/comments`);
    if (response.ok) setComments((await response.json()).comments);
  }

  async function addComment(event: FormEvent) {
    event.preventDefault();
    if (!commentsFor || !commentText.trim()) return;
    const response = await fetch(`/api/posts/${commentsFor}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: commentText }),
    });
    if (response.ok) {
      setCommentText("");
      await showComments(commentsFor);
      await loadPosts();
    }
  }

  async function recordView(post: Post) {
    if (viewedIds.current.has(post.id)) return;
    viewedIds.current.add(post.id);
    const response = await fetch(`/api/posts/${post.id}/views`, { method: "POST" });
    if (response.ok) {
      const result = await response.json();
      setPosts((current) => current.map((item) => item.id === post.id ? { ...item, view_count: result.count } : item));
    }
  }

  function observePost(node: HTMLElement | null, post: Post) {
    if (!node || viewedIds.current.has(post.id)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        void recordView(post);
        observer.disconnect();
      }
    }, { threshold: 0.6 });
    observer.observe(node);
  }

  async function deletePost(post: Post) {
    if (!window.confirm("Удалить публикацию?")) return;
    const response = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (response.ok) setPosts((current) => current.filter((item) => item.id !== post.id));
  }

  async function saveEdit(event: FormEvent) {
    event.preventDefault();
    if (!editPost) return;
    const response = await fetch(`/api/posts/${editPost.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: editText, location: editPost.location }),
    });
    if (response.ok) {
      setEditPost(null);
      await loadPosts();
    }
  }

  async function reportPost(post: Post) {
    const reason = window.prompt("Почему вы хотите пожаловаться на эту публикацию?");
    if (!reason?.trim()) return;
    await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: post.id, userId: post.author_id, reason }),
    });
  }

  return (
    <div className="feed-column">
      {!authorId && currentUserId !== null && (
        <form className="publish-card" onSubmit={publish}>
          <div className="publish-heading"><div className="publish-orb"><BrandLogo /></div><div><strong>Поделитесь моментом</strong><span>Текст, фото, видео или музыка</span></div></div>
          <textarea value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Что нового?" maxLength={5000} />
          <div className="publish-meta"><input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Добавить место" maxLength={120} /><label className="file-pick" htmlFor="post-file">＋ Медиа</label><input id="post-file" className="hidden-file" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,audio/mpeg,audio/ogg,audio/wav" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></div>
          {file && <div className="selected-file">{file.name}<button type="button" onClick={() => setFile(null)}>Убрать</button></div>}
          {error && <div className="form-error">{error}</div>}
          <button className="primary-button publish-button" disabled={posting}>{posting ? "Публикуем..." : "Опубликовать"}</button>
        </form>
      )}

      {posts.map((post) => (
        <article className="post-card" id={`post-${post.id}`} key={post.id} ref={(node) => observePost(node, post)}>
          <header className="post-head">
            <Link className="post-author-avatar" href={`/profile/${post.author_username}`}>{post.author_avatar ? <Image src={post.author_avatar} alt="" fill sizes="48px" /> : initials(post.author_name)}</Link>
            <div className="post-byline"><Link href={`/profile/${post.author_username}`}><strong>{post.author_name}</strong></Link><span>@{post.author_username}{post.location ? ` · ${post.location}` : ""}</span></div>
            <time>{new Date(post.created_at).toLocaleDateString("ru-RU", { day: "numeric", month: "short" })}</time>
            <details className="post-menu"><summary aria-label="Действия">···</summary><div>{post.author_id === currentUserId ? <><button onClick={() => { setEditPost(post); setEditText(post.text); }}>Редактировать</button><button onClick={() => deletePost(post)}>Удалить</button></> : <button onClick={() => reportPost(post)}>Пожаловаться</button>}</div></details>
          </header>
          {post.text && <p className="post-caption">{post.text}</p>}
          {post.media_url && post.kind === "image" && <a className="post-media" href={post.media_url} target="_blank" rel="noreferrer"><Image src={post.media_url} alt="Медиа публикации" fill sizes="(max-width: 720px) 100vw, 680px" /></a>}
          {post.media_url && post.kind === "video" && <video className="post-video" src={post.media_url} controls playsInline onPlay={() => recordView(post)} />}
          {post.media_url && post.kind === "audio" && <audio className="post-audio" src={post.media_url} controls />}
          {post.channel_name && <Link className="post-channel" href={`/channels/${post.channel_id}`}>Канал · {post.channel_name}</Link>}
          <div className="post-stats"><span>◉ {post.view_count} просмотров</span><span>{post.like_count} отметок · {post.comment_count} комментариев</span></div>
          <div className="post-actions">
            {currentUserId ? <button className={post.liked_by_me ? "liked" : ""} onClick={() => toggleLike(post)}>{post.liked_by_me ? "♥" : "♡"} Нравится</button> : <Link className="post-action-link" href="/">♡ Войти, чтобы отметить</Link>}
            <button onClick={() => showComments(post.id)}>◯ Комментарии</button>
            <button onClick={() => window.navigator.clipboard.writeText(`${window.location.origin}/feed#post-${post.id}`)}>↗ Поделиться</button>
          </div>
          {commentsFor === post.id && (
            <div className="comments-panel">
              <div className="comments-heading"><strong>Комментарии</strong><button onClick={() => setCommentsFor(null)}>Закрыть</button></div>
              <div className="comment-list">{comments.map((comment) => <div key={comment.id} className="comment"><strong>{comment.name} <span>@{comment.username}</span></strong><p>{comment.text}</p></div>)}</div>
              {currentUserId ? <form className="comment-form" onSubmit={addComment}><input value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Написать комментарий..." /><button className="send-button" aria-label="Отправить комментарий">↑</button></form> : <Link className="login-to-comment" href="/">Войдите, чтобы написать комментарий</Link>}
            </div>
          )}
        </article>
      ))}
      {!posts.length && <div className="feed-empty"><div className="empty-logo"><BrandLogo /></div><h2>Пока публикаций нет</h2><p>Создайте первую запись или подпишитесь на канал.</p></div>}
      {editPost && <div className="modal-backdrop"><form className="modal" onSubmit={saveEdit}><div className="modal-header"><div><span>Редактировать публикацию</span></div><button type="button" className="icon-button" onClick={() => setEditPost(null)}>×</button></div><textarea className="edit-textarea" value={editText} onChange={(event) => setEditText(event.target.value)} maxLength={5000} /><button className="primary-button">Сохранить</button></form></div>}
    </div>
  );
}

function BrandLogo() {
  return <Image src="/payom-logo.jpg" alt="Payom" width={52} height={52} className="feed-logo" />;
}
