import { useState } from "react";
import type { UnitRow } from "@/lib/units-data";
import { unitName, unitCategory } from "@/lib/units-data";
import { UnitHoverCard } from "./HoverCard";
import { useI18n } from "@/lib/i18n";

/**
 * A single window/unit on the façade — now a large, legible card with the
 * unit number carved above the sill.
 */
export function Unit({ unit, arched = false, tall = false }: { unit: UnitRow; arched?: boolean; tall?: boolean }) {
  const { lang, t } = useI18n();
  const [hover, setHover] = useState(false);

  const isActive = unit.status === "active";
  const isAvailable = unit.status === "available";
  const isComing = unit.status === "coming";
  const isClosed = unit.status === "closed";

  const name = unitName(unit, lang);
  const initial = name.trim().charAt(0) || "◇";

  return (
    <div
      className="relative flex flex-col items-center"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* Pediment cap above window */}
      <div className="relative h-4 w-[110%] -mb-[1px]">
        <div className="absolute inset-x-2 bottom-0 h-2.5 cornice-relief rounded-sm" />
        {unit.featured && (
          <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
            <span className="gold-shimmer inline-block h-2.5 w-2.5 rotate-45 bg-gold shadow-[0_0_8px_var(--color-gold)]" />
          </div>
        )}
      </div>

      {/* The window itself */}
      <button
        type="button"
        onClick={() => { if (isActive && unit.url && unit.url !== "#") window.open(unit.url, "_blank", "noopener"); }}
        className={[
          "group relative w-full transition-all duration-300",
          tall ? "h-56" : "h-44",
          "window-frame window-mullion-cross",
          arched ? "rounded-t-full" : "",
          hover ? "unit-glow-hover" : "",
          unit.featured ? "unit-glow-featured" : "",
          isActive && unit.url ? "cursor-pointer" : "cursor-default",
        ].join(" ")}
        aria-label={`${t("unit.number")} ${unit.unit_number} — ${isAvailable ? t("unit.available") : name}`}
      >
        {/* Glass interior tint by status */}
        <div
          className={[
            "absolute inset-1 flex flex-col items-center justify-center overflow-hidden px-2",
            arched ? "rounded-t-full" : "rounded-sm",
          ].join(" ")}
          style={{
            background:
              isActive ? "linear-gradient(180deg, oklch(0.4 0.06 240) 0%, oklch(0.22 0.05 260) 100%)"
              : isAvailable ? "linear-gradient(180deg, oklch(0.85 0.02 85) 0%, oklch(0.7 0.03 82) 100%)"
              : isComing ? "linear-gradient(180deg, oklch(0.55 0.09 78) 0%, oklch(0.35 0.06 70) 100%)"
              : "linear-gradient(180deg, oklch(0.25 0.02 260) 0%, oklch(0.15 0.02 260) 100%)",
          }}
        >
          {/* Unit number plate — always visible */}
          <span
            className={[
              "absolute top-2 rounded-sm border px-2 py-0.5 font-display text-[11px] tracking-[0.2em]",
              isAvailable
                ? "border-navy/40 bg-navy/10 text-navy-deep"
                : "border-gold/50 bg-navy-deep/50 text-gold-soft",
            ].join(" ")}
          >
            {unit.unit_number}
          </span>

          {isActive && (
            <div className="relative z-10 flex flex-col items-center pt-4 text-center">
              <div className="font-display text-4xl leading-none gold-text drop-shadow-[0_1px_2px_oklch(0.1_0.02_260/0.8)]">
                {initial}
              </div>
              <div className="mt-1.5 line-clamp-2 max-w-full text-[12px] font-semibold uppercase tracking-wider text-gold-soft">
                {name}
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-widest text-marble/60">{unitCategory(unit, lang)}</div>
            </div>
          )}
          {isAvailable && (
            <div className="flex flex-col items-center gap-1 pt-4 text-center text-navy-deep">
              <span className="font-display text-3xl leading-none">◇</span>
              <span className="text-[11px] font-semibold uppercase tracking-widest">{t("unit.available")}</span>
            </div>
          )}
          {isComing && (
            <div className="flex flex-col items-center pt-4 text-center">
              <span className="font-display text-lg leading-tight text-marble">{t("unit.coming")}</span>
            </div>
          )}
          {isClosed && (
            <div className="flex flex-col items-center pt-4 text-center opacity-70">
              <span className="font-display text-xs uppercase tracking-widest text-marble-shadow">{t("unit.closed")}</span>
            </div>
          )}

          {isActive && (
            <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(circle at 50% 30%, oklch(0.85 0.1 82 / 0.35) 0%, transparent 60%)" }} />
          )}
        </div>

        {/* Sill */}
        <div className="absolute -bottom-1 left-[-6%] right-[-6%] h-2 cornice-relief rounded-sm" />
      </button>

      {/* Balcony rail below sill */}
      <div className="relative -mt-0.5 h-4 w-[115%]">
        <div className="absolute inset-x-1 bottom-0 h-3 balcony-rail rounded-sm" />
        {unit.featured && (
          <div className="absolute left-1/2 -bottom-3 -translate-x-1/2">
            <StatueMini />
          </div>
        )}
      </div>

      {hover && <UnitHoverCard unit={unit} />}
    </div>
  );
}

function StatueMini() {
  return (
    <svg viewBox="0 0 20 40" className="h-8 w-4 opacity-90" aria-hidden="true">
      <defs>
        <linearGradient id="stg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.98 0.005 85)" />
          <stop offset="100%" stopColor="oklch(0.72 0.02 75)" />
        </linearGradient>
      </defs>
      <g fill="url(#stg)" stroke="oklch(0.5 0.02 70 / 0.4)" strokeWidth="0.3">
        <circle cx="10" cy="6" r="3" />
        <path d="M6 10 Q10 8 14 10 L15 24 Q13 27 10 27 Q7 27 5 24 Z" />
        <rect x="7" y="26" width="6" height="10" rx="1" />
        <rect x="5" y="36" width="10" height="2" />
      </g>
    </svg>
  );
}
