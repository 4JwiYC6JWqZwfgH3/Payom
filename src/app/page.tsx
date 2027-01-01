/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BrandMark } from "@/components/Brand";

type User = { id: number; name: string; username: string; avatar: string | null; status: string; bio: string };
type Chat = { id: number; user_id: number; name: string; username: string; avatar: string | null; status: string; preview: string | null; updated_at: string | null };
type Message = { id: number; text: string; sender_id: number; created_at: string; sender_name: string; sender_username: string };

function Icon({ name, size = 20 }: { name: "search" | "edit" | "phone" | "video" | "dots" | "clip" | "smile" | "send" | "link" | "settings" | "close" | "logout" | "copy"; size?: number }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92Z" />,
    video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3Z" /></>,
    dots: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
    clip: <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />,
    smile: <><circle cx="12" cy="12" r="9" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.54.54l2-2a5 5 0 0 0-7.07-7.07l-1.15 1.15" /><path d="M14 11a5 5 0 0 0-7.54-.54l-2 2a5 5 0 0 0 7.07 7.07l1.15-1.15" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.42 1.42-.06-.06a1.7 1.7 0 0 0-1.88-.34A1.7 1.7 0 0 0 15.41 20H14v-2h1.41A1.7 1.7 0 0 0 16.44 16.5a1.7 1.7 0 0 0-.34-1.88L16.04 14l1.42-1.42.06.06A1.7 1.7 0 0 0 19.4 12.3a1.7 1.7 0 0 0 1.56-1.03H22v-2h-1.04A1.7 1.7 0 0 0 19.4 8.24a1.7 1.7 0 0 0-.34-1.88L19 6.3l-1.42-1.42-.06.06A1.7 1.7 0 0 0 15.64 5a1.7 1.7 0 0 0-1.03-1.56V2h-2v1.44A1.7 1.7 0 0 0 11.58 5a1.7 1.7 0 0 0-1.88-.34L9.64 4.6 8.22 6l.06.06A1.7 1.7 0 0 0 8.62 7.94 1.7 1.7 0 0 0 7.06 9H6v2h1.06A1.7 1.7 0 0 0 8.62 12a1.7 1.7 0 0 0-.34 1.88L8.22 14l1.42 1.42.06-.06A1.7 1.7 0 0 0 11.58 15a1.7 1.7 0 0 0 1.03 1.56V18H14v2h-1.41A1.7 1.7 0 0 0 11.56 21.56 1.7 1.7 0 0 0 10.5 23h3a1.7 1.7 0 0 0 1.06-1.44A1.7 1.7 0 0 0 16.5 20H19.4Z" /></>,
    close: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /></>,
    copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function initials(name: string) {
  return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [searchUsers, setSearchUsers] = useState<User[]>([]);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileViewOpen, setProfileViewOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileUsername, setProfileUsername] = useState("");
  const [profileStatus, setProfileStatus] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const knownMessageIds = useRef<Set<number>>(new Set());

  async function loadSession() {
    const response = await fetch("/api/auth/session");
    const data = await response.json();
    setUser(data.user);
    setLoading(false);
  }

  async function loadChats() {
    const response = await fetch("/api/chats");
    if (!response.ok) return;
    const data = await response.json();
    setChats(data.chats);
    setActiveChatId((current) => current ?? data.chats[0]?.id ?? null);
  }

  async function loadMessages(chatId: number) {
    const response = await fetch(`/api/chats/${chatId}/messages`);
    if (!response.ok) return;
    const data = await response.json();
    const incoming = (data.messages as Message[]).filter(
      (message) =>
        message.sender_id !== user?.id &&
        !knownMessageIds.current.has(message.id),
    );
    if (knownMessageIds.current.size > 0 && incoming.length && document.hidden && notificationsEnabled) {
      incoming.forEach((message) => {
        new Notification(message.sender_name || "Payom", {
          body: message.text,
          tag: `chat-${chatId}`,
        });
      });
    }
    data.messages.forEach((message: Message) => knownMessageIds.current.add(message.id));
    setMessages(data.messages);
  }

  useEffect(() => {
    loadSession();
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    if ("Notification" in window) {
      setNotificationsEnabled(Notification.permission === "granted");
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    loadChats();
    const interval = window.setInterval(loadChats, 3000);
    return () => window.clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!activeChatId) return;
    loadMessages(activeChatId);
    const interval = window.setInterval(() => loadMessages(activeChatId), 1500);
    return () => window.clearInterval(interval);
  }, [activeChatId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  useEffect(() => {
    if (!user) return;
    setProfileName(user.name);
    setProfileUsername(user.username);
    setProfileStatus(user.status);
    setProfileBio(user.bio ?? "");
    setProfileAvatar(user.avatar);
  }, [user]);

  useEffect(() => {
    if (!newChatOpen || !query.trim()) {
      setSearchUsers([]);
      return;
    }
    const timeout = window.setTimeout(async () => {
      const response = await fetch(`/api/users?q=${encodeURIComponent(query)}`);
      if (response.ok) setSearchUsers((await response.json()).users);
    }, 180);
    return () => window.clearTimeout(timeout);
  }, [query, newChatOpen]);

  useEffect(() => {
    if (!user) return;
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("to")?.replace(/^@/, "");
    if (requested) {
      setNewChatOpen(true);
      setQuery(requested);
    }
  }, [user]);

  async function submitAuth(event: FormEvent) {
    event.preventDefault();
    setAuthError("");
    const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(authMode === "login"
        ? { username, password }
        : { name, username, password }),
    });
    const data = await response.json();
    if (!response.ok) {
      setAuthError(data.error ?? "Не удалось войти");
      return;
    }
    setUser(data.user);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setChats([]);
    setActiveChatId(null);
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!activeChatId) return;
    const text = draft.trim();
    if (!text) return;
    const response = await fetch(`/api/chats/${activeChatId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (response.ok) {
      setDraft("");
      await loadMessages(activeChatId);
      await loadChats();
    }
  }

  async function openChat(target: User) {
    const response = await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: target.id }),
    });
    if (!response.ok) return;
    const data = await response.json();
    setActiveChatId(data.chatId);
    setNewChatOpen(false);
    setQuery("");
    await loadChats();
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: profileName, username: profileUsername, status: profileStatus, bio: profileBio, avatar: profileAvatar }),
    });
    const data = await response.json();
    if (response.ok) {
      setUser(data.user);
      setSettingsOpen(false);
    }
  }

  async function copyProfileLink() {
    if (!user) return;
    await navigator.clipboard.writeText(`${window.location.origin}/profile/${encodeURIComponent(user.username)}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function enableNotifications() {
    if (!("Notification" in window)) return;
    const permission = await Notification.requestPermission();
    setNotificationsEnabled(permission === "granted");
  }

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? chats[0];

  if (loading) {
    return <main className="loading-screen"><BrandMark /></main>;
  }

  if (!user) {
    return (
      <main className="auth-screen">
        <form className="auth-card" onSubmit={submitAuth}>
          <div className="brand auth-brand"><BrandMark /><span>Payom</span></div>
          <h1>{authMode === "login" ? "С возвращением" : "Создайте аккаунт"}</h1>
          <p>{authMode === "login" ? "Войдите, чтобы открыть сообщения" : "Придумайте ник и начните общаться"}</p>
          {authMode === "register" && (
            <label className="field"><span>Имя</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Ваше имя" /></label>
          )}
          <label className="field"><span>Имя пользователя</span><div className="username-input"><b>@</b><input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="nickname" /></div></label>
          <label className="field"><span>Пароль</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Не менее 6 символов" /></label>
          {authError && <div className="form-error">{authError}</div>}
          <button type="submit" className="primary-button">{authMode === "login" ? "Войти" : "Создать аккаунт"}</button>
          <button type="button" className="auth-switch" onClick={() => { setAuthError(""); setAuthMode(authMode === "login" ? "register" : "login"); }}>
            {authMode === "login" ? "Нет аккаунта? Зарегистрироваться" : "Уже есть аккаунт? Войти"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <header className="sidebar-header">
          <div className="brand"><BrandMark /><span>Payom</span></div>
          <button className="icon-button" onClick={() => setNewChatOpen(true)} aria-label="Новый чат"><Icon name="edit" /></button>
        </header>
        <label className="search-box"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск" /></label>
        <nav className="sidebar-nav" aria-label="Разделы Payom">
          <Link className="sidebar-nav-active" href="/">Сообщения</Link>
          <Link href="/feed">Публикации</Link>
          <Link href="/channels">Каналы</Link>
        </nav>
        <div className="chat-list">
          {chats.filter((chat) => `${chat.name} ${chat.username}`.toLowerCase().includes(query.toLowerCase())).map((chat) => (
            <button key={chat.id} className={`chat-row ${chat.id === activeChatId ? "active" : ""}`} onClick={() => setActiveChatId(chat.id)}>
              <div className="avatar" style={{ background: "#8da5df" }}>{initials(chat.name)}<span className="online-dot" /></div>
              <div className="chat-copy">
                <div className="chat-title-row"><strong>{chat.name}</strong><time>{chat.updated_at ? "Новое" : ""}</time></div>
                <div className="chat-preview-row"><span>{chat.preview ?? `@${chat.username}`}</span></div>
              </div>
            </button>
          ))}
          {!chats.length && <div className="empty-chats">Нажмите на карандаш и найдите друга по @нику</div>}
        </div>
        <footer className="profile">
          <button className="avatar profile-avatar" onClick={() => setSettingsOpen(true)}>{user.avatar ? <Image src={user.avatar} alt="" fill sizes="48px" /> : initials(user.name)}</button>
          <div><strong>{user.name}</strong><span>@{user.username}</span></div>
          <button className="icon-button" onClick={() => setSettingsOpen(true)} aria-label="Настройки"><Icon name="settings" /></button>
        </footer>
      </aside>

      <section className="conversation">
        {activeChat ? (
          <>
            <header className="conversation-header">
              <div className="avatar small-avatar">{initials(activeChat.name)}<span className="online-dot" /></div>
              <button className="conversation-name conversation-profile-button" onClick={() => setProfileViewOpen(true)}><strong>{activeChat.name}</strong><span>@{activeChat.username}</span></button>
              <div className="conversation-actions">
                <button className="icon-button" aria-label="Позвонить"><Icon name="phone" /></button>
                <button className="icon-button" aria-label="Видеозвонок"><Icon name="video" /></button>
                <button className="icon-button" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/profile/${encodeURIComponent(activeChat.username)}`)} aria-label="Скопировать профиль собеседника"><Icon name="link" /></button>
              </div>
            </header>
            <div className="messages">
              <div className="date-divider"><span>Сообщения</span></div>
              {messages.map((message) => (
                <div key={message.id} className={`message-row ${message.sender_id === user.id ? "mine" : ""}`}>
                  {message.sender_id !== user.id && <div className="avatar message-avatar">{initials(activeChat.name)}</div>}
                  <div className="message-bubble"><p>{message.text}</p><time>{new Date(message.created_at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</time></div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
            <form className="composer" onSubmit={sendMessage}>
              <button type="button" className="icon-button" aria-label="Файл"><Icon name="clip" /></button>
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Напишите сообщение..." />
              <button type="button" className="icon-button" aria-label="Смайлы"><Icon name="smile" /></button>
              <button type="submit" className="send-button" aria-label="Отправить"><Icon name="send" /></button>
            </form>
          </>
        ) : (
          <div className="empty-conversation"><BrandMark /><h2>Выберите чат</h2><p>Найдите друга по @нику или поделитесь своей ссылкой</p></div>
        )}
      </section>

      {newChatOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setNewChatOpen(false)}>
          <div className="modal">
            <div className="modal-header"><div><span>Новый чат</span><p>Поиск по имени или @нику</p></div><button className="icon-button" onClick={() => setNewChatOpen(false)}><Icon name="close" /></button></div>
            <label className="search-box modal-search"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="@nickname" autoFocus /></label>
            <div className="user-results">
              {searchUsers.map((target) => (
                <button key={target.id} className="user-result" onClick={() => openChat(target)}>
                  <div className="avatar">{initials(target.name)}</div><div><strong>{target.name}</strong><span>@{target.username}</span></div>
                </button>
              ))}
              {query && !searchUsers.length && <p className="empty-result">Пользователи не найдены</p>}
            </div>
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSettingsOpen(false)}>
          <form className="modal" onSubmit={saveProfile}>
            <div className="modal-header"><div><span>Настройки профиля</span><p>Измените данные аккаунта</p></div><button type="button" className="icon-button" onClick={() => setSettingsOpen(false)}><Icon name="close" /></button></div>
            <label className="field"><span>Имя</span><input value={profileName} onChange={(event) => setProfileName(event.target.value)} /></label>
            <label className="field"><span>Имя пользователя</span><div className="username-input"><b>@</b><input value={profileUsername} onChange={(event) => setProfileUsername(event.target.value)} /></div></label>
            <label className="field"><span>Статус</span><input value={profileStatus} onChange={(event) => setProfileStatus(event.target.value)} /></label>
            <label className="field"><span>О себе</span><textarea value={profileBio} onChange={(event) => setProfileBio(event.target.value)} maxLength={500} /></label>
            <label className="field"><span>Фото профиля</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={async (event) => { const selected = event.target.files?.[0]; if (!selected) return; const form = new FormData(); form.set("file", selected); const response = await fetch("/api/uploads", { method: "POST", body: form }); const data = await response.json(); if (response.ok) setProfileAvatar(data.url); else setAuthError(data.error ?? "Не удалось загрузить фото"); }} /></label>
            <button type="button" className="secondary-button" onClick={enableNotifications}>{notificationsEnabled ? "Уведомления включены" : "Включить уведомления"}</button>
            <button type="button" className="secondary-button" onClick={copyProfileLink}><Icon name={copied ? "copy" : "link"} size={18} />{copied ? "Ссылка скопирована" : "Скопировать публичную ссылку"}</button>
            <button type="submit" className="primary-button">Сохранить</button>
            <button type="button" className="logout-button" onClick={logout}><Icon name="logout" size={18} />Выйти из аккаунта</button>
          </form>
        </div>
      )}

      {profileViewOpen && activeChat && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setProfileViewOpen(false)}>
          <div className="modal profile-modal">
            <div className="profile-cover"><div className="avatar profile-large">{initials(activeChat.name)}<span className="online-dot" /></div></div>
            <div className="profile-modal-name"><strong>{activeChat.name}</strong><span>@{activeChat.username}</span></div>
            <div className="profile-actions">
              <button className="profile-action"><Icon name="phone" /><span>Звонок</span></button>
              <button className="profile-action"><Icon name="video" /><span>Видео</span></button>
              <button className="profile-action" onClick={copyProfileLink}><Icon name="link" /><span>Ссылка</span></button>
            </div>
            <button className="primary-button" onClick={() => setProfileViewOpen(false)}>Закрыть</button>
          </div>
        </div>
      )}
    </main>
  );
}

