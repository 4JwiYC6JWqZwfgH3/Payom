"use client";

/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import Image from "next/image";
import { Suspense } from "react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/Brand";
import PostsFeed from "@/components/PostsFeed";

type PublicProfile = { id: number; name: string; username: string; avatar: string | null; status: string; bio: string; post_count: number; follower_count: number; following: number; blocked_by_me: number };

function ProfileDetails() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function loadProfile() {
    const [profileResponse, sessionResponse] = await Promise.all([
      fetch(`/api/profiles/${encodeURIComponent(username)}`),
      fetch("/api/auth/session"),
    ]);
    const data = await profileResponse.json();
    const session = await sessionResponse.json();
    if (profileResponse.ok) setProfile(data.profile);
    else setError(data.error ?? "Не удалось открыть профиль");
    setCurrentId(session.user?.id ?? null);
  }

  useEffect(() => { loadProfile(); }, [username]);

  async function toggleFollow() {
    if (!profile) return;
    const response = await fetch(`/api/users/${profile.id}/follow`, { method: "POST" });
    if (response.ok) {
      const data = await response.json();
      setProfile((current) => current ? { ...current, following: Number(data.following), follower_count: data.count } : current);
    }
  }

  async function reportProfile() {
    if (!profile) return;
    const reason = window.prompt("Почему вы хотите пожаловаться на этот профиль?");
    if (!reason?.trim()) return;
    await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: profile.id, reason }) });
  }

  async function blockProfile() {
    if (!profile || !window.confirm(`Заблокировать @${profile.username}?`)) return;
    const response = await fetch(`/api/users/${profile.id}/block`, { method: "POST" });
    if (response.ok) {
      const data = await response.json();
      setProfile((current) => current ? { ...current, blocked_by_me: Number(data.blocked) } : current);
    }
  }

  return (
    <main className="feed-page">
      <PageHeader active="feed" />
      {profile ? (
        <div className="profile-page-content">
          <section className="public-profile-card">
            <div className="public-profile-cover" />
            <div className="public-profile-info">
              <div className="public-profile-avatar">{profile.avatar ? <Image src={profile.avatar} alt="" fill sizes="88px" /> : profile.name.slice(0, 1).toUpperCase()}</div>
              <div className="public-profile-heading"><h1>{profile.name}</h1><span>@{profile.username}</span><p>{profile.bio || profile.status || "На связи в Payom"}</p></div>
              <div className="public-profile-actions">
                {currentId !== null && currentId !== profile.id && <button className="primary-button" onClick={toggleFollow}>{profile.following ? "Вы подписаны" : "Подписаться"}</button>}
                <button className="secondary-button" onClick={reportProfile}>Пожаловаться</button>
                {currentId !== null && currentId !== profile.id && <button className="secondary-button" onClick={blockProfile}>{profile.blocked_by_me ? "Разблокировать" : "Заблокировать"}</button>}
              </div>
              <div className="public-profile-stats"><span><strong>{profile.post_count}</strong> публикаций</span><span><strong>{profile.follower_count}</strong> подписчиков</span></div>
            </div>
          </section>
          <div className="feed-title profile-posts-title"><span>ПРОФИЛЬ</span><h2>Публикации</h2></div>
          <PostsFeed authorId={profile.id} />
        </div>
      ) : <div className="feed-login"><h1>{error || "Загружаем профиль…"}</h1></div>}
    </main>
  );
}

export default function ProfilePage() {
  return <Suspense fallback={<main className="loading-screen"><div className="brand-mark">P</div></main>}><ProfileDetails /></Suspense>;
}
