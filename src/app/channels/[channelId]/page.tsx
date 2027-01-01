"use client";

/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Suspense } from "react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/Brand";
import PostsFeed from "@/components/PostsFeed";

type Channel = { id: number; name: string; username: string; description: string; owner_id: number; subscriber_count: number; post_count: number; view_count: number; subscribed: number; is_admin: number };

function ChannelDetails() {
  const { channelId } = useParams<{ channelId: string }>();
  const [channel, setChannel] = useState<Channel | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function load() {
    const response = await fetch(`/api/channels/${encodeURIComponent(channelId)}`);
    if (response.ok) {
      const data = await response.json();
      setChannel(data.channel);
      setName(data.channel.name);
      setDescription(data.channel.description);
    }
  }
  useEffect(() => {
    load();
    fetch("/api/auth/session").then((response) => response.json()).then((data) => setSignedIn(Boolean(data.user)));
    const interval = window.setInterval(load, 5000);
    return () => window.clearInterval(interval);
  }, [channelId]);

  async function toggleSubscribe() {
    if (!channel) return;
    const response = await fetch(`/api/channels/${channel.id}/subscribe`, { method: "POST" });
    if (response.ok) { await load(); }
  }

  async function saveSettings(event: FormEvent) {
    event.preventDefault();
    if (!channel) return;
    const response = await fetch(`/api/channels/${channel.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    if (response.ok) { setSettingsOpen(false); await load(); }
  }

  return <main className="feed-page"><PageHeader active="channels" />{channel ? <div className="feed-layout channel-detail-layout"><section className="channel-hero"><div className="channel-avatar channel-avatar-large">{channel.name.slice(0, 1).toUpperCase()}</div><div className="channel-detail-title"><span>@{channel.username}</span><h1>{channel.name}</h1><p>{channel.description || "Добро пожаловать в канал Payom."}</p></div><div className="channel-detail-buttons">{channel.is_admin ? <button className="secondary-button" onClick={() => setSettingsOpen(true)}>Настройки канала</button> : signedIn ? <button className="primary-button" onClick={toggleSubscribe}>{channel.subscribed ? "Вы подписаны" : "Подписаться"}</button> : <Link className="secondary-button" href="/">Войти, чтобы подписаться</Link>}</div>{channel.is_admin && <div className="channel-admin-stats"><span><strong>{channel.subscriber_count}</strong> подписчиков</span><span><strong>{channel.post_count}</strong> публикаций</span><span><strong>{channel.view_count}</strong> просмотров</span></div>}</section><PostsFeed channelId={channel.id} />{settingsOpen && <div className="modal-backdrop"><form className="modal" onSubmit={saveSettings}><div className="modal-header"><div><span>Настройки канала</span><p>Владелец: @{channel.username}</p></div><button type="button" className="icon-button" onClick={() => setSettingsOpen(false)}>×</button></div><label className="field"><span>Название</span><input value={name} onChange={(event) => setName(event.target.value)} /></label><label className="field"><span>Описание</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} /></label><button className="primary-button">Сохранить</button></form></div>}</div> : <div className="feed-login"><h1>Канал не найден</h1></div>}</main>;
}

export default function ChannelPage() {
  return <Suspense fallback={<main className="loading-screen"><div className="brand-mark">P</div></main>}><ChannelDetails /></Suspense>;
}
