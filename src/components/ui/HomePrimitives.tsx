import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`eh-container ${className}`}>{children}</div>;
}

export function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="eh-section-header">
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </header>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className="eh-badge">{children}</span>;
}

export function Button({ children, href, onClick, type = "button" }: { children: ReactNode; href?: string; onClick?: () => void; type?: "button" | "submit" }) {
  if (href) return <a className="eh-primary-button" href={href}>{children}</a>;
  return <button className="eh-primary-button" type={type} onClick={onClick}>{children}</button>;
}
