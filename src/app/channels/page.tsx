"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/Brand";

type Channel = { id: number; name: string; username: string; description: string; owner_id: number; subscriber_count: number; subscribed: number; post_count: number };

export default function ChannelsPage() {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function loadChannels() {
    const response = await fetch("/api/channels");
    if (response.ok) setChannels((await response.json()).channels);
  }
  useEffect(() => {
    loadChannels();
    fetch("/api/auth/session").then((response) => response.json()).then((data) => setSignedIn(Boolean(data.user)));
  }, []);

  async function createChannel(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, description }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error); return; }
    router.push(`/channels/${data.id}`);
  }

  async function toggleSubscribe(channel: Channel) {
    const response = await fetch(`/api/channels/${channel.id}/subscribe`, { method: "POST" });
    if (response.ok) {
      const data = await response.json();
      setChannels((current) => current.map((item) => item.id === channel.id ? { ...item, subscribed: Number(data.subscribed), subscriber_count: data.count } : item));
    }
  }

  return (
    <main className="feed-page">
      <PageHeader active="channels" />
      <div className="feed-layout channel-layout">
        <div className="feed-title"><span>СООБЩЕСТВА PAYOM</span><h1>Каналы</h1><p>Публикуйте новости и делитесь видео с подписчиками.</p></div>
        {signedIn ? <button className="primary-button create-channel-button" onClick={() => setCreateOpen(true)}>＋ Создать канал</button> : <Link className="primary-button create-channel-button" href="/">Войти, чтобы создать канал</Link>}
        <div className="channel-grid">
          {channels.map((channel) => (
            <article key={channel.id} className="channel-card">
              <Link className="channel-card-main" href={`/channels/${channel.id}`}><div className="channel-avatar">{channel.name.slice(0, 1).toUpperCase()}</div><h2>{channel.name}</h2><span>@{channel.username}</span><p>{channel.description || "Канал Payom"}</p><div className="channel-card-stats"><span>{channel.subscriber_count} подписчиков</span><span>{channel.post_count} публикаций</span></div></Link>
              {signedIn ? <button className={channel.subscribed ? "secondary-button" : "primary-button"} onClick={() => toggleSubscribe(channel)}>{channel.subscribed ? "Вы подписаны" : "Подписаться"}</button> : <Link className="secondary-button channel-login-link" href="/">Войти, чтобы подписаться</Link>}
            </article>
          ))}
          {!channels.length && <div className="feed-empty"><h2>Каналов пока нет</h2><p>Создайте свой или пригласите друзей.</p></div>}
        </div>
      </div>
      {createOpen && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setCreateOpen(false)}><form className="modal" onSubmit={createChannel}><div className="modal-header"><div><span>Создать канал</span><p>Управление публикациями останется у вас</p></div><button type="button" className="icon-button" onClick={() => setCreateOpen(false)}>×</button></div><label className="field"><span>Название</span><input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} /></label><label className="field"><span>Ник канала</span><div className="username-input"><b>@</b><input value={username} onChange={(event) => setUsername(event.target.value)} required minLength={3} /></div></label><label className="field"><span>Описание</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} /></label>{error && <div className="form-error">{error}</div>}<button className="primary-button">Создать</button></form></div>}
    </main>
  );
}
