import { Unit } from "./Unit";
import type { UnitRow } from "@/lib/units-data";
import { useI18n } from "@/lib/i18n";

/**
 * A single floor of the façade. Holds 1–4 units, centred and spaced so the
 * composition stays symmetrical whatever the count.
 */
export function Floor({
  floor,
  units,
  isGround = false,
  isTop = false,
}: {
  floor: number;
  units: UnitRow[];
  isGround?: boolean;
  isTop?: boolean;
}) {
  const { t } = useI18n();

  const label = isGround ? t("floor.ground") : t("floor.n", { n: floor });
  const category = floor <= 3 ? t("floor.commercial") : t("floor.admin");

  // Artistic widths: fewer units → wider, grander windows.
  const maxWidth = { 1: "34%", 2: "62%", 3: "82%", 4: "100%" }[Math.min(units.length, 4) as 1 | 2 | 3 | 4] ?? "100%";

  return (
    <section className="scroll-fade-in relative" aria-label={`${label} — ${category}`}>
      <div className="facade-panel relative">
        {/* Floor number carved on the left side */}
        <div className="pointer-events-none absolute inset-y-0 left-2 flex items-center">
          <span className="font-display text-[11px] uppercase tracking-[0.3em] text-navy/40" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
            {label} · {category}
          </span>
        </div>

        <div className="px-12 py-8">
          <div
            className="mx-auto grid"
            style={{
              maxWidth,
              gridTemplateColumns: `repeat(${Math.max(units.length, 1)}, minmax(0, 1fr))`,
              gap: "2rem",
            }}
          >
            {units.map((unit) => (
              <div key={unit.id} className="relative flex flex-col items-stretch">
                {!isGround && <div className="mx-auto mb-1 h-2.5 w-[115%] capital-ionic rounded-sm" />}
                <Unit unit={unit} arched={isGround} tall={isTop || isGround} />
                <div className="mx-auto mt-1 h-1.5 w-[60%] column-classical rounded-sm opacity-60" />
              </div>
            ))}
          </div>
        </div>

        {/* Full-width columns behind windows */}
        <ColumnRow count={Math.max(units.length, 1) + 1} />

        {/* Cornice below the floor */}
        <div className="cornice-relief h-3" />
      </div>
    </section>
  );
}

function ColumnRow({ count }: { count: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-8 bottom-3 top-2 flex justify-between">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="w-1.5 column-classical opacity-25" />
      ))}
    </div>
  );
}
