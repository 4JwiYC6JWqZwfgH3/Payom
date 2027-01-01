"use client";

import { useEffect, useState } from "react";
import { BrandMark, PageHeader } from "@/components/Brand";
import PostsFeed from "@/components/PostsFeed";

export default function FeedPage() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/auth/session").then((response) => response.json()).then((data) => setLoggedIn(Boolean(data.user)));
  }, []);

  if (loggedIn === null) return <main className="loading-screen"><BrandMark /></main>;
  return <main className="feed-page"><PageHeader active="feed" /><div className="feed-layout"><div className="feed-title"><span>ВАША ЛЕНТА</span><h1>Моменты и истории</h1><p>Фото, видео и музыка от пользователей и каналов Payom.</p></div><PostsFeed /></div></main>;
}
