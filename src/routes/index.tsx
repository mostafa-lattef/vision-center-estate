import { createFileRoute } from "@tanstack/react-router";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { Header } from "@/components/building/Header";
import { Building } from "@/components/building/Building";

export const Route = createFileRoute("/")({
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
  const { t, dir } = useI18n();
  return (
    <div dir={dir} id="top" className="min-h-screen">
      <Header />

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
            <a href="#floor-1" className="rounded-sm border border-gold/40 bg-transparent px-5 py-2.5 font-display text-sm uppercase tracking-widest text-marble transition hover:bg-gold/10">
              {t("lobby.directory")}
            </a>
          </div>
        </div>
      </section>

      {/* Building */}
      <main id="building" className="py-10">
        <Building />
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
