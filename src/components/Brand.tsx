import Image from "next/image";
import Link from "next/link";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`payom-logo ${className}`}>
      <Image src="/payom-logo.jpg" alt="Payom" fill sizes="64px" priority />
    </span>
  );
}

export function PageHeader({ active }: { active: "messages" | "feed" | "channels" }) {
  return (
    <header className="page-header">
      <Link className="page-brand" href="/"><BrandMark /><span>Payom</span></Link>
      <nav className="page-nav" aria-label="Основная навигация">
        <Link className={active === "messages" ? "selected" : ""} href="/">Сообщения</Link>
        <Link className={active === "feed" ? "selected" : ""} href="/feed">Публикации</Link>
        <Link className={active === "channels" ? "selected" : ""} href="/channels">Каналы</Link>
      </nav>
    </header>
  );
}
