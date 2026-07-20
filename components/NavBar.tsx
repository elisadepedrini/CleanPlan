"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const VOCI = [
  { href: "/", label: "Calendario", icona: "bi-calendar" },
  { href: "/appartamenti", label: "Appartamenti", icona: "bi-house" },
  { href: "/soggiorni", label: "Soggiorni", icona: "bi-suitcase-lg" },
  { href: "/statistiche", label: "Statistiche", icona: "bi-graph-up" },
];

function eAttiva(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavBar({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();

  if (variant === "desktop") {
    return (
      <nav className="hidden items-center gap-1 sm:flex">
        {VOCI.map((voce) => {
          const attiva = eAttiva(pathname, voce.href);
          return (
            <Link
              key={voce.href}
              href={voce.href}
              aria-current={attiva ? "page" : undefined}
              className={[
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                attiva ? "bg-accent/15 text-accent-hover" : "text-ink-soft hover:text-ink",
              ].join(" ")}
            >
              <i className={`bi ${voce.icona} text-base`} aria-hidden="true" />
              {voce.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="glass-card fixed inset-x-3 bottom-3 z-40 flex h-16 items-center justify-around sm:hidden">
      {VOCI.map((voce) => {
        const attiva = eAttiva(pathname, voce.href);
        return (
          <Link
            key={voce.href}
            href={voce.href}
            aria-current={attiva ? "page" : undefined}
            className={[
              "flex flex-1 flex-col items-center gap-0.5 py-1 text-[11px] font-medium transition-colors",
              attiva ? "text-accent-hover" : "text-ink-soft",
            ].join(" ")}
          >
            <i className={`bi ${voce.icona} text-xl leading-none`} aria-hidden="true" />
            {voce.label}
          </Link>
        );
      })}
    </nav>
  );
}
