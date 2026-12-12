"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ActionLink, Brand } from "./ui";
import "../auth/auth.css";

const links = [
  ["Kategori", "#kategori"],
  ["Produk unggulan", "#produk"],
  ["Affiliate", "#affiliate"],
  ["Bantuan", "/help"],
] as const;

export function Header({ signedIn = false }: { signedIn?: boolean }) {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => header.current?.classList.toggle("is-scrolled", window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  return <header className="header" ref={header}>
    <div className="shell nav-bar" onClick={event => {
      if ((event.target as Element).closest("a")) setOpen(false);
    }}>
      <Brand />
      <nav aria-label="Navigasi utama" id="main-nav" className={open ? "nav-links is-open" : "nav-links"}>
        {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <div className="nav-actions">
        <a className="auth-nav-link" href={signedIn ? "/account" : "/login"}>{signedIn ? "Akun saya" : "Masuk"}</a>
        <ActionLink href="#produk" tone="neutral">Lihat koleksi</ActionLink>
        <button className="icon-button menu-toggle" type="button" ref={toggle} aria-controls="main-nav"
          aria-expanded={open} aria-label={open ? "Tutup menu" : "Buka menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </div>
  </header>;
}
