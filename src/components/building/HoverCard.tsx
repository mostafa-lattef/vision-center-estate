import type { Unit } from "@/lib/units-data";
import { useI18n } from "@/lib/i18n";

export function UnitHoverCard({ unit }: { unit: Unit }) {
  const { t, lang, dir } = useI18n();
  const available = unit.status === "available";
  const coming = unit.status === "coming";
  const closed = unit.status === "closed";

  return (
    <div
      dir={dir}
      className="pointer-events-none absolute left-1/2 top-full z-50 mt-3 w-64 -translate-x-1/2 rounded-md border border-gold/40 bg-card/95 p-4 text-card-foreground shadow-2xl backdrop-blur-sm"
      style={{ boxShadow: "0 20px 40px -10px oklch(0.15 0.05 265 / 0.4), 0 0 0 1px oklch(0.74 0.14 78 / 0.3)" }}
    >
      <div className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-gold/40 bg-card" />
      {available ? (
        <>
          <div className="font-display text-lg gold-text">{t("unit.available")}</div>
          <div className="mt-1 text-xs text-muted-foreground">
            {t("unit.floor")}: {unit.floor === 0 ? t("floor.ground") : t("floor.n", { n: unit.floor })}
          </div>
          <button className="mt-3 w-full rounded-sm border border-gold bg-gradient-to-b from-gold-soft to-gold px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-navy-deep">
            {t("unit.reserve")}
          </button>
        </>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-display text-lg leading-tight text-foreground">{unit.name[lang]}</div>
              <div className="mt-0.5 text-[11px] uppercase tracking-widest text-muted-foreground">
                {unit.categoryLabel[lang]}
              </div>
            </div>
            {unit.featured && (
              <span className="rounded-sm border border-gold bg-gold/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">★ {t("unit.featured")}</span>
            )}
          </div>
          <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground">
            <span>{t("unit.floor")}: {unit.floor === 0 ? t("floor.ground") : unit.floor}</span>
            {unit.rating && <span>{t("unit.rating")}: {unit.rating.toFixed(1)} ★</span>}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-foreground/80">{unit.description[lang]}</p>
          {coming && <div className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-gold">{t("unit.coming")}</div>}
          {closed && <div className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-destructive">{t("unit.closed")}</div>}
          {!coming && !closed && (
            <div className="mt-3 border-t border-border pt-2 text-center text-[11px] font-semibold uppercase tracking-widest gold-text">
              {t("unit.visit")}
            </div>
          )}
        </>
      )}
    </div>
  );
}
