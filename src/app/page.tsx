"use client";

import { FormEvent, useMemo, useState } from "react";

type Chat = {
  id: number;
  name: string;
  initials: string;
  preview: string;
  time: string;
  unread?: number;
  online?: boolean;
  color: string;
};

type Message = {
  id: number;
  text: string;
  mine: boolean;
  time: string;
};

const chats: Chat[] = [
  { id: 1, name: "Алина Морозова", initials: "АМ", preview: "Отлично, созвонимся завтра!", time: "12:42", unread: 2, online: true, color: "#f1a7b8" },
  { id: 2, name: "Команда проекта", initials: "КП", preview: "Максим: Добавил макеты", time: "11:18", unread: 5, color: "#9cc8ff" },
  { id: 3, name: "Дмитрий К.", initials: "ДК", preview: "Прислал файл", time: "Вчера", color: "#b6d49d" },
  { id: 4, name: "София", initials: "С", preview: "Спасибо за помощь!", time: "Вчера", color: "#d3b1ee" },
  { id: 5, name: "Роман Петров", initials: "РП", preview: "Посмотришь вечером?", time: "Пн", color: "#ffc58a" },
];

const initialMessages: Message[] = [
  { id: 1, text: "Привет! Как продвигается наш новый макет?", mine: false, time: "12:34" },
  { id: 2, text: "Привет! Почти готово. Осталось проверить адаптивность.", mine: true, time: "12:36" },
  { id: 3, text: "Здорово. Можешь прислать финальную версию сегодня?", mine: false, time: "12:38" },
  { id: 4, text: "Да, конечно. После обеда пришлю всё в один архив.", mine: true, time: "12:40" },
  { id: 5, text: "Отлично, созвонимся завтра!", mine: false, time: "12:42" },
];

function Icon({ name, size = 20 }: { name: "search" | "edit" | "phone" | "video" | "dots" | "clip" | "smile" | "send"; size?: number }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92Z" />,
    video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3Z" /></>,
    dots: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
    clip: <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />,
    smile: <><circle cx="12" cy="12" r="9" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function Home() {
  const [activeId, setActiveId] = useState(1);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState(initialMessages);

  const activeChat = chats.find((chat) => chat.id === activeId) ?? chats[0];
  const filteredChats = useMemo(
    () => chats.filter((chat) => chat.name.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  function sendMessage(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { id: Date.now(), text, mine: true, time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) },
    ]);
    setDraft("");
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <header className="sidebar-header">
          <div className="brand">
            <div className="brand-mark">P</div>
            <span>Payom</span>
          </div>
          <button className="icon-button" aria-label="Новый чат"><Icon name="edit" /></button>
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
          <div className="avatar profile-avatar">Я</div>
          <div>
            <strong>Ярослав</strong>
            <span>В сети</span>
          </div>
          <button className="icon-button" aria-label="Настройки"><Icon name="dots" /></button>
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
            <button className="icon-button" aria-label="Еще"><Icon name="dots" /></button>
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
    </main>
  );
}
