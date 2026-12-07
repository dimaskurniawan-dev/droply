import { ArrowRight, Layers2 } from "lucide-react";
import type { ReactNode } from "react";

export function Brand() {
  return <a className="brand" href="#beranda" aria-label="Droply, kembali ke beranda">
    <Layers2 aria-hidden="true" strokeWidth={2.8} />droply
  </a>;
}

export function ActionLink({ href, children, tone = "primary" }: {
  href: string;
  children: ReactNode;
  tone?: "primary" | "neutral";
}) {
  return <a href={href} className={`action action--${tone}`} data-magnetic>
    {children}<ArrowRight size={16} aria-hidden="true" />
  </a>;
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <span className="section-label">{children}</span>;
}
