import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { Header } from "@/components/building/Header";
import { Building } from "@/components/building/Building";
import { fetchTowers, fetchUnits, unitName, unitCategory, type Tower } from "@/lib/units-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Fashion City — Digital Business Towers" },
      { name: "description", content: "Five classical towers, floor by floor: shops, clinics, offices and companies each with their own digital address." },
      { property: "og:title", content: "The Fashion City — Digital Business Towers" },
      { property: "og:description", content: "Explore five classical towers of shops, clinics, offices and companies — every unit with its own address." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <I18nProvider>
      <Page />
    </I18nProvider>
  );
}

function Page() {
  const { t, dir, lang } = useI18n();
  const [towerCode, setTowerCode] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const towers = useQuery({ queryKey: ["towers"], queryFn: fetchTowers });
  const units = useQuery({ queryKey: ["units"], queryFn: () => fetchUnits() });

  const activeTower: Tower | undefined = useMemo(() => {
    const list = towers.data ?? [];
    return list.find((x) => x.code === towerCode) ?? list[0];
  }, [towers.data, towerCode]);

  const towerUnits = useMemo(
    () => (units.data ?? []).filter((u) => u.tower_id === activeTower?.id),
    [units.data, activeTower],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return (units.data ?? []).filter((u) =>
      [u.unit_number, u.name_en, u.name_ar, u.category_en, u.category_ar].join(" ").toLowerCase().includes(q),
    );
  }, [query, units.data]);

  return (
    <div dir={dir} id="top" className="min-h-screen">
      <Header query={query} onQuery={setQuery} />

      {/* Lobby / hero */}
      <section className="relative overflow-hidden border-b border-gold/20 bg-navy-deep text-marble">
        <BlueprintBg />
        <div className="relative mx-auto max-w-5xl px-6 py-16 text-center">
          <div className="mb-2 text-[11px] uppercase tracking-[0.5em] text-gold/80">{t("brand.powered")}</div>
          <h1 className="font-display text-5xl leading-tight tracking-tight text-marble md:text-7xl">
            <span className="gold-text">{t("brand.name")}</span>
          </h1>
          <div className="mx-auto mt-3 h-px w-24 bg-gradient-to-r from-transparent via-gold to-transparent" />
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-marble/80 md:text-lg">
            {t("lobby.subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#building" className="rounded-sm border border-gold bg-gradient-to-b from-gold-soft to-gold px-5 py-2.5 font-display text-sm uppercase tracking-widest text-navy-deep transition hover:brightness-110">
              {t("lobby.enter")}
            </a>
            <a href="#towers" className="rounded-sm border border-gold/40 bg-transparent px-5 py-2.5 font-display text-sm uppercase tracking-widest text-marble transition hover:bg-gold/10">
              {t("lobby.directory")}
            </a>
            <Link to="/shop" className="rounded-sm border border-gold/40 bg-transparent px-5 py-2.5 font-display text-sm uppercase tracking-widest text-marble transition hover:bg-gold/10">
              {lang === "ar" ? "المتجر" : "The Boutique"}
            </Link>
          </div>
        </div>
      </section>

      {/* Search results */}
      {query.trim() && (
        <section className="border-b border-gold/20 bg-navy py-8 text-marble">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="font-display text-xl gold-text">{t("search.results", { n: results.length })}</h2>
            {results.length === 0 ? (
              <p className="mt-2 text-sm text-marble/60">{t("search.none")}</p>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.slice(0, 18).map((u) => {
                  const tw = (towers.data ?? []).find((x) => x.id === u.tower_id);
                  return (
                    <li key={u.id} className="rounded-sm border border-gold/30 bg-navy-deep/60 p-3">
                      <div className="font-display text-sm gold-text">{unitName(u, lang) || t("unit.available")}</div>
                      <div className="mt-1 text-[11px] uppercase tracking-widest text-marble/60">
                        {tw ? (lang === "ar" ? tw.name_ar : tw.name_en) : ""} · {u.unit_number} · {unitCategory(u, lang)}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Tower selector */}
      <section id="towers" className="border-b border-gold/20 bg-navy py-10 text-marble">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center font-display text-2xl gold-text">{t("towers.title")}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(towers.data ?? []).map((tw) => {
              const selected = tw.id === activeTower?.id;
              return (
                <button
                  key={tw.id}
                  onClick={() => setTowerCode(tw.code)}
                  className={[
                    "rounded-sm border p-4 text-start transition",
                    selected ? "border-gold bg-gold/10" : "border-marble/20 hover:border-gold/50",
                  ].join(" ")}
                  style={{ boxShadow: selected ? `0 0 0 1px ${tw.color}` : undefined }}
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded-full" style={{ background: tw.color }} />
                    <span className="font-display text-lg">{lang === "ar" ? tw.name_ar : tw.name_en}</span>
                  </div>
                  <div className="mt-1 text-[11px] uppercase tracking-[0.25em] text-marble/60">
                    {tw.code} · {lang === "ar" ? tw.tagline_ar : tw.tagline_en}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Building */}
      <main id="building" className="py-10">
        {activeTower ? (
          <Building tower={activeTower} units={towerUnits} />
        ) : (
          <p className="text-center text-sm text-navy/60">…</p>
        )}
      </main>

      {/* About / Contact sections */}
      <section id="about" className="border-t border-gold/20 bg-navy-deep py-16 text-marble">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-3xl gold-text">{t("brand.name")}</h2>
          <p className="mt-4 leading-relaxed text-marble/80">{t("lobby.subtitle")}</p>
          <p id="contact" className="mt-6 text-xs uppercase tracking-[0.35em] text-gold/70">{t("brand.powered")}</p>
        </div>
      </section>
    </div>
  );
}

/** Blueprint-grid decorative background behind the lobby hero. */
function BlueprintBg() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-30">
      <div className="absolute inset-0" style={{
        backgroundImage:
          "linear-gradient(oklch(0.74 0.14 78 / 0.15) 1px, transparent 1px)," +
          "linear-gradient(90deg, oklch(0.74 0.14 78 / 0.15) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }} />
      <div className="absolute inset-0" style={{
        background: "radial-gradient(ellipse at 50% 30%, oklch(0.4 0.08 260 / 0.6) 0%, transparent 70%)",
      }} />
    </div>
  );
}
