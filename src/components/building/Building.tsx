import { Floor } from "./Floor";
import { useI18n } from "@/lib/i18n";
import type { Tower, UnitRow } from "@/lib/units-data";
import { groupByFloor } from "@/lib/units-data";

/**
 * The full building for one tower. Roof/cornice on top, upper floors, ornate
 * ground floor with the grand entrance, base plinth at the bottom.
 */
export function Building({ tower, units }: { tower: Tower; units: UnitRow[] }) {
  const { t, lang } = useI18n();
  const byFloor = groupByFloor(units);
  const towerName = lang === "ar" ? tower.name_ar : tower.name_en;
  const upper = [7, 6, 5, 4, 3, 2, 1].filter((f) => (byFloor[f] ?? []).length > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12" style={{ ["--tower" as string]: tower.color }}>
      <Roof title={towerName} code={tower.code} color={tower.color} />

      <div className="marble-surface relative overflow-hidden border-x-4 border-marble-shadow">
        {upper.map((f, i) => (
          <div key={f} id={`floor-${f}`}>
            <Floor floor={f} units={byFloor[f] ?? []} isTop={i === 0} />
          </div>
        ))}

        <div id="floor-0">
          <Floor floor={0} units={byFloor[0] ?? []} isGround />
          <GrandEntrance title={towerName} />
        </div>
      </div>

      <Plinth />

      <p className="mt-6 text-center text-[11px] uppercase tracking-[0.35em] text-navy/50">
        {t("footer.expansion")}
      </p>
    </div>
  );
}

function Roof({ title, code, color }: { title: string; code: string; color: string }) {
  return (
    <div className="relative">
      {/* Central pediment with lettering */}
      <div className="relative mx-auto h-24 w-[70%]">
        <div className="pediment-triangle absolute inset-x-0 bottom-0 h-full" />
        <div className="absolute inset-x-0 bottom-2 flex items-center justify-center">
          <span className="font-display text-lg tracking-[0.3em] text-navy-deep/70">{title} · {code}</span>
        </div>
      </div>
      {/* Upper frieze — decorative cornice with rosettes tinted by the tower */}
      <div className="cornice-relief relative flex h-10 items-center justify-around border-x-4 border-marble-shadow px-8">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-4 w-4 rounded-full border border-gold/40 bg-gradient-to-b from-marble to-marble-shadow shadow-[inset_0_1px_2px_oklch(1_0_0/0.6),0_1px_2px_oklch(0.4_0.02_70/0.3)]">
            <div className="mx-auto mt-1 h-2 w-2 rounded-full" style={{ background: color }} />
          </div>
        ))}
      </div>
      {/* Attic story with statues */}
      <div className="relative h-14 border-x-4 border-marble-shadow facade-panel">
        <div className="absolute inset-x-0 top-0 flex justify-between px-4">
          <StatueLg /><StatueLg /><StatueLg /><StatueLg /><StatueLg /><StatueLg />
        </div>
        <div className="cornice-relief absolute inset-x-0 bottom-0 h-3" />
      </div>
    </div>
  );
}

function GrandEntrance({ title }: { title: string }) {
  return (
    <div className="relative mx-auto w-[46%] pb-6">
      <div className="mx-auto h-8 w-[80%]">
        <div className="pediment-triangle h-full" />
      </div>
      <div className="cornice-relief -mt-1 h-3 rounded-sm" />
      <div
        className="relative mt-1 h-40 w-full overflow-hidden rounded-t-[9rem] border-4 border-marble-shadow"
        style={{
          background: "linear-gradient(180deg, oklch(0.35 0.04 260) 0%, oklch(0.15 0.03 260) 100%)",
          boxShadow: "inset 0 4px 12px oklch(0 0 0 / 0.5), 0 0 0 1px oklch(0.74 0.14 78 / 0.3)",
        }}
      >
        <div className="absolute inset-x-6 bottom-0 top-12 flex gap-1">
          <div className="flex-1 rounded-t-[6rem] border border-gold/30" style={{ background: "linear-gradient(180deg, oklch(0.3 0.03 30) 0%, oklch(0.18 0.02 30) 100%)" }} />
          <div className="flex-1 rounded-t-[6rem] border border-gold/30" style={{ background: "linear-gradient(180deg, oklch(0.3 0.03 30) 0%, oklch(0.18 0.02 30) 100%)" }} />
        </div>
        <div className="absolute left-1/2 top-0 h-6 w-10 -translate-x-1/2 rounded-b-sm capital-ionic">
          <div className="mx-auto mt-1.5 h-3 w-3 rounded-full bg-gradient-to-b from-gold-soft to-gold" />
        </div>
        <div className="absolute inset-x-8 top-3 rounded-sm border border-gold/50 bg-navy-deep/60 py-1 text-center font-display text-[11px] tracking-[0.3em] gold-text">
          {title}
        </div>
      </div>
      <div className="pointer-events-none absolute -left-6 bottom-8"><StatueLg /></div>
      <div className="pointer-events-none absolute -right-6 bottom-8"><StatueLg /></div>
    </div>
  );
}

function Plinth() {
  return (
    <div className="relative">
      <div className="cornice-relief h-3" />
      <div className="marble-surface h-6 border-x-4 border-marble-shadow" />
      <div className="h-4 border-x-4 border-marble-shadow" style={{ background: "linear-gradient(180deg, oklch(0.7 0.02 75) 0%, oklch(0.5 0.02 70) 100%)" }} />
      <div className="h-3 border-x-4 border-b-4 border-marble-shadow" style={{ background: "linear-gradient(180deg, oklch(0.55 0.02 70) 0%, oklch(0.35 0.02 70) 100%)" }} />
    </div>
  );
}

function StatueLg() {
  return (
    <svg viewBox="0 0 20 56" className="h-14 w-5" aria-hidden="true">
      <defs>
        <linearGradient id="stgl" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.98 0.005 85)" />
          <stop offset="100%" stopColor="oklch(0.7 0.02 75)" />
        </linearGradient>
      </defs>
      <g fill="url(#stgl)" stroke="oklch(0.45 0.02 70 / 0.5)" strokeWidth="0.3">
        <circle cx="10" cy="6" r="3" />
        <path d="M6 10 Q10 8 14 10 L15 30 Q13 34 10 34 Q7 34 5 30 Z" />
        <rect x="7" y="33" width="6" height="16" rx="1" />
        <rect x="4" y="49" width="12" height="3" />
        <rect x="3" y="52" width="14" height="3" />
      </g>
    </svg>
  );
}
