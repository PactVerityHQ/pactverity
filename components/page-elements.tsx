import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "./site-shell";

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="site-frame">
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageHero({ index, label, title, intro, aside, className }: {
  index: string;
  label: string;
  title: string;
  intro: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`page-hero shell${className ? ` ${className}` : ""}`}>
      <div className="page-hero-main">
        <p className="section-index">{index} / {label}</p>
        <h1>{title}</h1>
        <p className="page-intro">{intro}</p>
      </div>
      {aside ?? (
        <div className="page-hero-aside">
          <span>Project status</span><strong>Live public MVP</strong><i aria-hidden="true" />
          <span>PVTY token</span><strong>Live on Solana</strong>
        </div>
      )}
    </section>
  );
}

export function StatusBanner({ children, tone = "lime" }: { children: ReactNode; tone?: "lime" | "blue" | "dark" }) {
  return <div className={`status-banner status-banner-${tone}`}>{children}</div>;
}

export function SectionTitle({ index, title, text }: { index: string; title: string; text?: string }) {
  return (
    <div className="content-section-title">
      <p className="section-index">{index}</p>
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}

export function NextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="text-link" href={href}>{children}<span aria-hidden="true">→</span></Link>;
}
