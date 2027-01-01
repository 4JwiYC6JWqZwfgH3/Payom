"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Chat = {
  id: string;
  name: string;
  username: string;
  initials: string;
  preview: string;
  time: string;
  unread?: number;
  online?: boolean;
  color: string;
};

type Message = {
  id: string;
  text: string;
  mine: boolean;
  time: string;
};

type Profile = {
  name: string;
  username: string;
  status: string;
  color: string;
};

const seedChats: Chat[] = [
  { id: "alina", name: "Алина Морозова", username: "alina", initials: "АМ", preview: "Отлично, созвонимся завтра!", time: "12:42", unread: 2, online: true, color: "#f1a7b8" },
  { id: "team", name: "Команда проекта", username: "team", initials: "КП", preview: "Максим: Добавил макеты", time: "11:18", unread: 5, color: "#9cc8ff" },
  { id: "dmitry", name: "Дмитрий К.", username: "dmitry", initials: "ДК", preview: "Прислал файл", time: "Вчера", color: "#b6d49d" },
];

const seedMessages: Record<string, Message[]> = {
  alina: [
    { id: "1", text: "Привет! Как продвигается наш новый макет?", mine: false, time: "12:34" },
    { id: "2", text: "Привет! Почти готово. Осталось проверить адаптивность.", mine: true, time: "12:36" },
    { id: "3", text: "Отлично, созвонимся завтра!", mine: false, time: "12:42" },
  ],
};

function Icon({ name, size = 20 }: { name: "search" | "edit" | "phone" | "video" | "dots" | "clip" | "smile" | "send" | "link" | "settings" | "close" | "copy" | "plus"; size?: number }) {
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
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.42 1.42-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V20h-2v-.48A1.7 1.7 0 0 0 12.38 18a1.7 1.7 0 0 0-1.88.34l-.06.06-1.42-1.42.06-.06A1.7 1.7 0 0 0 9.4 15a1.7 1.7 0 0 0-1.56-1.03H7v-2h.84A1.7 1.7 0 0 0 9.4 10.94a1.7 1.7 0 0 0-.34-1.88L9 9l1.42-1.42.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 13.39 6.4V6h2v.4A1.7 1.7 0 0 0 16.44 8a1.7 1.7 0 0 0 1.88-.34l.06-.06L19.8 9l-.06.06A1.7 1.7 0 0 0 19.4 10.94a1.7 1.7 0 0 0 1.56 1.03H21v2h-.04A1.7 1.7 0 0 0 19.4 15Z" /></>,
    close: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function Home() {
  const [profile, setProfile] = useState<Profile>({ name: "Ярослав", username: "yaroslav", status: "В сети", color: "#7e83df" });
  const [profileReady, setProfileReady] = useState(false);
  const [activeId, setActiveId] = useState("alina");
  const [chats, setChats] = useState<Chat[]>(seedChats);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [messagesByChat, setMessagesByChat] = useState<Record<string, Message[]>>(seedMessages);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newName, setNewName] = useState("");
  const [copied, setCopied] = useState(false);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem("payom-profile");
      const savedChats = localStorage.getItem("payom-chats");
      const savedMessages = localStorage.getItem("payom-messages");
      if (savedProfile) setProfile(JSON.parse(savedProfile));
      else setProfileOpen(true);
      if (savedChats) setChats(JSON.parse(savedChats));
      if (savedMessages) setMessagesByChat(JSON.parse(savedMessages));
    } finally {
      setProfileReady(true);
    }

    const params = new URLSearchParams(window.location.search);
    const requestedUsername = params.get("to")?.replace(/^@/, "");
    if (requestedUsername) {
      queueMicrotask(() => {
        setNewUsername(requestedUsername);
        setNewChatOpen(true);
      });
    }

    channelRef.current = new BroadcastChannel("payom-demo");
    channelRef.current.onmessage = (event) => {
      if (event.data?.type === "message") {
        const incoming = event.data as { chatId: string; message: Message };
        setMessagesByChat((current) => {
          const next = { ...current, [incoming.chatId]: [...(current[incoming.chatId] ?? []), incoming.message] };
          localStorage.setItem("payom-messages", JSON.stringify(next));
          return next;
        });
      }
    };

    const syncFromStorage = (event: StorageEvent) => {
      if (event.key === "payom-messages" && event.newValue) setMessagesByChat(JSON.parse(event.newValue));
      if (event.key === "payom-chats" && event.newValue) setChats(JSON.parse(event.newValue));
      if (event.key === "payom-profile" && event.newValue) setProfile(JSON.parse(event.newValue));
    };
    window.addEventListener("storage", syncFromStorage);
    return () => {
      window.removeEventListener("storage", syncFromStorage);
      channelRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (profileReady) localStorage.setItem("payom-profile", JSON.stringify(profile));
  }, [profile, profileReady]);

  useEffect(() => {
    if (profileReady) localStorage.setItem("payom-chats", JSON.stringify(chats));
  }, [chats, profileReady]);

  useEffect(() => {
    if (profileReady) localStorage.setItem("payom-messages", JSON.stringify(messagesByChat));
  }, [messagesByChat, profileReady]);

  const activeChat = chats.find((chat) => chat.id === activeId) ?? chats[0];
  const messages = messagesByChat[activeChat.id] ?? [];
  const filteredChats = useMemo(
    () => chats.filter((chat) => `${chat.name} ${chat.username}`.toLowerCase().includes(query.toLowerCase())),
    [query, chats],
  );

  function sendMessage(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    const message: Message = { id: `${Date.now()}-${Math.random()}`, text, mine: true, time: now };
    setMessagesByChat((current) => ({
      ...current,
      [activeChat.id]: [...(current[activeChat.id] ?? []), message],
    }));
    setChats((current) => current.map((chat) => chat.id === activeChat.id ? { ...chat, preview: text, time: now } : chat));
    channelRef.current?.postMessage({
      type: "message",
      chatId: activeChat.id,
      message: { ...message, mine: false },
    });
    setDraft("");
  }

  function createChat(event: FormEvent) {
    event.preventDefault();
    const username = newUsername.trim().replace(/^@/, "").replace(/[^a-zA-Z0-9_.]/g, "").toLowerCase();
    if (!username) return;
    const name = newName.trim() || `@${username}`;
    const existing = chats.find((chat) => chat.username === username);
    if (existing) {
      setActiveId(existing.id);
    } else {
      const id = `chat-${username}-${Date.now()}`;
      const chat: Chat = {
        id,
        name,
        username,
        initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
        preview: "Начните диалог",
        time: "Сейчас",
        online: true,
        color: "#8da5df",
      };
      setChats((current) => [chat, ...current]);
      setActiveId(id);
    }
    setNewUsername("");
    setNewName("");
    setNewChatOpen(false);
  }

  function saveProfile(event: FormEvent) {
    event.preventDefault();
    const username = profile.username.trim().replace(/^@/, "").replace(/[^a-zA-Z0-9_.]/g, "").toLowerCase();
    if (!profile.name.trim() || !username) return;
    setProfile((current) => ({ ...current, name: profile.name.trim(), username }));
    setProfileOpen(false);
  }

  async function copyProfileLink() {
    const url = `${window.location.origin}/?to=${encodeURIComponent(profile.username)}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <header className="sidebar-header">
          <div className="brand">
            <div className="brand-mark">P</div>
            <span>Payom</span>
          </div>
          <button className="icon-button" onClick={() => setNewChatOpen(true)} aria-label="Новый чат"><Icon name="edit" /></button>
        </header>

        <label className="search-box">
          <Icon name="search" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск" />
        </label>

        <div className="chat-list" aria-label="Список чатов">
          {filteredChats.map((chat) => (
            <button key={chat.id} className={`chat-row ${chat.id === activeId ? "active" : ""}`} onClick={() => setActiveId(chat.id)}>
              <div className="avatar" style={{ background: chat.color }}>
                {chat.initials}
                {chat.online && <span className="online-dot" />}
              </div>
              <div className="chat-copy">
                <div className="chat-title-row">
                  <strong>{chat.name}</strong>
                  <time>{chat.time}</time>
                </div>
                <div className="chat-preview-row">
                  <span>{chat.preview}</span>
                  {chat.unread && <b>{chat.unread}</b>}
                </div>
              </div>
            </button>
          ))}
        </div>

        <footer className="profile">
          <button className="avatar profile-avatar" style={{ background: profile.color }} onClick={() => setSettingsOpen(true)} aria-label="Настройки профиля">
            {profile.name.slice(0, 1).toUpperCase()}
          </button>
          <div>
            <strong>{profile.name}</strong>
            <span>@{profile.username}</span>
          </div>
          <button className="icon-button" onClick={() => setSettingsOpen(true)} aria-label="Настройки"><Icon name="settings" /></button>
        </footer>
      </aside>

      <section className="conversation">
        <header className="conversation-header">
          <div className="avatar small-avatar" style={{ background: activeChat.color }}>
            {activeChat.initials}
            {activeChat.online && <span className="online-dot" />}
          </div>
          <div className="conversation-name">
            <strong>{activeChat.name}</strong>
            <span>{activeChat.online ? "В сети" : "был(а) недавно"}</span>
          </div>
          <div className="conversation-actions">
            <button className="icon-button" aria-label="Начать звонок"><Icon name="phone" /></button>
            <button className="icon-button" aria-label="Начать видеозвонок"><Icon name="video" /></button>
            <button className="icon-button" onClick={copyProfileLink} aria-label="Скопировать ссылку"><Icon name={copied ? "copy" : "link"} /></button>
          </div>
        </header>

        <div className="messages">
          <div className="date-divider"><span>Сегодня</span></div>
          {messages.map((message) => (
            <div key={message.id} className={`message-row ${message.mine ? "mine" : ""}`}>
              {!message.mine && <div className="avatar message-avatar" style={{ background: activeChat.color }}>{activeChat.initials}</div>}
              <div className="message-bubble">
                <p>{message.text}</p>
                <time>{message.time}</time>
              </div>
            </div>
          ))}
        </div>

        <form className="composer" onSubmit={sendMessage}>
          <button type="button" className="icon-button" aria-label="Прикрепить файл"><Icon name="clip" /></button>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Напишите сообщение..." />
          <button type="button" className="icon-button" aria-label="Смайлы"><Icon name="smile" /></button>
          <button type="submit" className="send-button" aria-label="Отправить"><Icon name="send" /></button>
        </form>
      </section>

      {newChatOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setNewChatOpen(false)}>
          <form className="modal" onSubmit={createChat}>
            <div className="modal-header">
              <div>
                <span>Новый чат</span>
                <p>Начните разговор по имени пользователя</p>
              </div>
              <button type="button" className="icon-button" onClick={() => setNewChatOpen(false)} aria-label="Закрыть"><Icon name="close" /></button>
            </div>
            <label className="field">
              <span>Имя пользователя</span>
              <div className="username-input"><b>@</b><input value={newUsername} onChange={(event) => setNewUsername(event.target.value)} placeholder="nickname" autoFocus /></div>
            </label>
            <label className="field">
              <span>Название чата</span>
              <input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Необязательно" />
            </label>
            <button type="submit" className="primary-button"><Icon name="plus" size={18} /> Начать чат</button>
          </form>
        </div>
      )}

      {settingsOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setSettingsOpen(false)}>
          <form className="modal" onSubmit={saveProfile}>
            <div className="modal-header">
              <div>
                <span>Настройки</span>
                <p>Профиль и ссылка для друзей</p>
              </div>
              <button type="button" className="icon-button" onClick={() => setSettingsOpen(false)} aria-label="Закрыть"><Icon name="close" /></button>
            </div>
            <div className="profile-preview">
              <div className="avatar" style={{ background: profile.color }}>{profile.name.slice(0, 1).toUpperCase()}</div>
              <div><strong>{profile.name}</strong><span>@{profile.username}</span></div>
            </div>
            <label className="field"><span>Имя</span><input value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} /></label>
            <label className="field"><span>Имя пользователя</span><div className="username-input"><b>@</b><input value={profile.username} onChange={(event) => setProfile((current) => ({ ...current, username: event.target.value }))} /></div></label>
            <label className="field"><span>Статус</span><input value={profile.status} onChange={(event) => setProfile((current) => ({ ...current, status: event.target.value }))} /></label>
            <button type="button" className="secondary-button" onClick={copyProfileLink}><Icon name={copied ? "copy" : "link"} size={18} /> {copied ? "Ссылка скопирована" : "Скопировать ссылку"}</button>
            <button type="submit" className="primary-button">Сохранить</button>
          </form>
        </div>
      )}

      {profileOpen && (
        <div className="modal-backdrop welcome-backdrop">
          <form className="modal" onSubmit={saveProfile}>
            <div className="welcome-mark">P</div>
            <div className="welcome-title"><span>Создайте профиль</span><p>Укажите имя и ник, чтобы поделиться ссылкой</p></div>
            <label className="field"><span>Имя</span><input value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} /></label>
            <label className="field"><span>Имя пользователя</span><div className="username-input"><b>@</b><input value={profile.username} onChange={(event) => setProfile((current) => ({ ...current, username: event.target.value }))} /></div></label>
            <button type="submit" className="primary-button">Продолжить</button>
          </form>
        </div>
      )}
    </main>
  );
}
