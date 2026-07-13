import { useState } from "react";
import { useI18n } from "@/lib/i18n";

export function Header() {
  const { t, lang, toggle } = useI18n();
  const [q, setQ] = useState("");

  const nav = [
    { key: "nav.home", href: "#top" },
    { key: "nav.shops", href: "#floor-1" },
    { key: "nav.offices", href: "#floor-5" },
    { key: "nav.clinics", href: "#floor-4" },
    { key: "nav.companies", href: "#floor-7" },
    { key: "nav.about", href: "#about" },
    { key: "nav.contact", href: "#contact" },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-gold/30 bg-navy-deep/95 text-marble backdrop-blur-md">
      {/* Top gilded bar */}
      <div className="h-1 w-full" style={{ background: "var(--gradient-gold)" }} />
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        {/* Logo mark */}
        <a href="#top" className="flex items-center gap-3">
          <LogoMark />
          <div className="leading-tight">
            <div className="font-display text-xl tracking-wide gold-text">{t("brand.name")}</div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-marble/60">{t("brand.tagline")}</div>
          </div>
        </a>

        {/* Search */}
        <form
          onSubmit={(e) => { e.preventDefault(); /* future: route to /search?q= */ }}
          className="ms-auto hidden flex-1 max-w-xl items-center gap-2 rounded-sm border border-gold/40 bg-navy/60 px-3 py-2 md:flex"
        >
          <SearchIcon />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("search.placeholder")}
            className="flex-1 bg-transparent text-sm text-marble placeholder:text-marble/40 focus:outline-none"
          />
          <button type="submit" className="rounded-sm border border-gold bg-gradient-to-b from-gold-soft to-gold px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy-deep">
            {t("search.button")}
          </button>
        </form>

        {/* Language switch */}
        <button
          onClick={toggle}
          className="rounded-sm border border-gold/50 px-3 py-1.5 font-display text-sm tracking-wider text-marble transition hover:bg-gold/20"
          aria-label="Switch language"
        >
          {lang === "en" ? "العربية" : "English"}
        </button>
      </div>

      {/* Nav */}
      <nav className="border-t border-gold/20 bg-navy-deep/80">
        <ul className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 text-[12px] uppercase tracking-[0.25em] text-marble/80">
          {nav.map((n) => (
            <li key={n.key}>
              <a href={n.href} className="transition hover:text-gold">{t(n.key)}</a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile search */}
      <form className="flex items-center gap-2 border-t border-gold/20 bg-navy-deep/80 px-4 py-2 md:hidden">
        <SearchIcon />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("search.placeholder")}
          className="flex-1 bg-transparent text-sm text-marble placeholder:text-marble/40 focus:outline-none"
        />
      </form>
    </header>
  );
}

function LogoMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
      <defs>
        <linearGradient id="lgold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.88 0.1 82)" />
          <stop offset="100%" stopColor="oklch(0.6 0.12 70)" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#lgold)" strokeWidth="1.5">
        {/* Pediment */}
        <path d="M6 20 L24 6 L42 20" />
        <line x1="4" y1="20" x2="44" y2="20" />
        {/* Columns */}
        <line x1="10" y1="22" x2="10" y2="40" />
        <line x1="18" y1="22" x2="18" y2="40" />
        <line x1="30" y1="22" x2="30" y2="40" />
        <line x1="38" y1="22" x2="38" y2="40" />
        {/* Base */}
        <line x1="4" y1="42" x2="44" y2="42" />
        <line x1="2" y1="44" x2="46" y2="44" />
      </g>
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3-3" />
    </svg>
  );
}
