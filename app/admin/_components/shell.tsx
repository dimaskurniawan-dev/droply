"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronRight, ChevronsUpDown, Layers2, Menu, PanelLeftClose, PanelLeftOpen, ShieldCheck, Store, X } from "lucide-react";
import { navigation } from "./nav";

export function AdminShell({ name, children }: { name: string; children: ReactNode }) {
  const path = usePathname();
  const index = Math.max(0, navigation.findIndex(item => item.href === path || (item.href !== "/admin" && path.startsWith(item.href + "/"))));
  const [compact, setCompact] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    try { setCompact(localStorage.getItem("droply.admin.compact") === "1"); } catch { /* Storage is optional. */ }
    const desktop = matchMedia("(min-width: 801px)");
    const close = () => { if (desktop.matches) drawer.current?.close(); };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  function toggleSidebar() {
    setCompact(!compact);
    try { localStorage.setItem("droply.admin.compact", compact ? "0" : "1"); } catch { /* Keep in-memory preference. */ }
  }
  function sidebar(mobile: boolean) {
    return <>
      <div className="ad-brand-row"><Link href="/admin" aria-label="Droply Admin" className="ad-brand">
        <Layers2 aria-hidden="true" /><span>droply</span></Link>
        {mobile ? <button className="ad-icon" aria-label="Tutup navigasi" onClick={() => drawer.current?.close()}><X /></button> :
          <span className="ad-brand-tag">Admin</span>}
      </div>
      <nav aria-label="Menu admin" className="ad-side-nav">
        <span className="ad-caption">Workspace</span>
        <div className="ad-nav-items"><i className="ad-indicator" style={{ transform: `translateY(${index * 44}px)` }} />
        {navigation.map(({ href, label, icon: Icon }, i) => <Link href={href} key={href} title={label} aria-label={label}
          aria-current={i === index ? "page" : undefined} onClick={() => { if (mobile) drawer.current?.close(); }}>
          <Icon size={18} aria-hidden="true" /><span>{label}</span></Link>)}</div>
      </nav>
      <div className="ad-side-bottom">
        <Link href="/" className="ad-store-link" title="Lihat storefront" aria-label="Lihat storefront"><Store size={17} /><span>Lihat storefront</span><ArrowUpRight size={14} /></Link>
        <Link href="/account" className="ad-identity" aria-label={`Akun ${name}`} title={name}>
          <span className="ad-avatar">{Array.from(name)[0]?.toLocaleUpperCase("id")}</span><span className="ad-identity-text"><strong>{name}</strong><small>Administrator</small></span><ChevronsUpDown size={14} />
        </Link>
      </div>
    </>;
  }

  return <div className={`ad-app${compact ? " ad-compact" : ""}`}>
    <a className="skip-link" href="#admin-content">Lewati ke konten admin</a>
    <aside className="ad-sidebar">{sidebar(false)}</aside>
    <dialog className="ad-drawer" ref={drawer} aria-label="Navigasi workspace"
      onClick={e => { if (e.target === drawer.current) drawer.current.close(); }} onClose={() => menuButton.current?.focus()}>
      <div>{sidebar(true)}</div>
    </dialog>
    <div className="ad-main-column">
      <header className="ad-topbar"><div className="ad-crumb">
        <button onClick={toggleSidebar} className="ad-icon ad-collapse" aria-label={compact ? "Perluas sidebar" : "Ringkas sidebar"} aria-expanded={!compact}>
          {compact ? <PanelLeftOpen /> : <PanelLeftClose />}</button>
        <button ref={menuButton} className="ad-icon ad-hamburger" aria-label="Buka navigasi" onClick={() => drawer.current?.showModal()}><Menu /></button>
        <span className="ad-crumb-root">Workspace</span><ChevronRight size={13} /><strong>{navigation[index].label}</strong>
      </div><span className="ad-access"><ShieldCheck size={15} />Akses admin</span></header>
      <main id="admin-content" tabIndex={-1} className="ad-content">{children}</main>
    </div>
  </div>;
}
