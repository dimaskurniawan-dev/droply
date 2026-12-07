import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function PageHeading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <header className="ad-page-heading"><div><h1>{title}</h1><p>{description}</p></div>{action}</header>;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "blue" | "green" }) {
  return <span className={`ad-badge ad-badge--${tone}`}><i aria-hidden="true" />{children}</span>;
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return <div className="ad-empty"><div className="ad-empty-icon"><Icon size={24} aria-hidden="true" /></div>
    <h3>{title}</h3><p>{children}</p></div>;
}

export function PanelTitle({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return <h2 className="ad-panel-title"><Icon size={16} aria-hidden="true" />{children}</h2>;
}
