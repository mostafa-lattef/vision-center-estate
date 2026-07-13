import { Unit } from "./Unit";
import { unitsOnFloor, UNITS_PER_FLOOR } from "@/lib/units-data";
import { useI18n } from "@/lib/i18n";

/**
 * A single floor of the façade. Renders classical columns between windows,
 * a cornice below, and a floor label carved into the wall on the side.
 */
export function Floor({ floor, isGround = false, isTop = false }: { floor: number; isGround?: boolean; isTop?: boolean }) {
  const { t, lang } = useI18n();
  const units = unitsOnFloor(floor);
  const slots = Array.from({ length: UNITS_PER_FLOOR }, (_, i) => units.find((u) => u.slot === i));

  const label = isGround ? t("floor.ground") : t("floor.n", { n: floor });
  const category = floor <= 3 ? t("floor.commercial") : t("floor.admin");

  return (
    <section
      className="scroll-fade-in relative"
      aria-label={`${label} — ${category}`}
    >
      {/* Facade wall */}
      <div className="facade-panel relative">
        {/* Floor number carved on the left side */}
        <div className="pointer-events-none absolute inset-y-0 left-2 flex items-center">
          <span className="font-display text-[10px] uppercase tracking-[0.3em] text-navy/40" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
            {label} · {category}
          </span>
        </div>

        {/* Columns + windows grid */}
        <div className="grid px-10 py-6" style={{ gridTemplateColumns: `repeat(${UNITS_PER_FLOOR}, minmax(0, 1fr))`, gap: "0.75rem" }}>
          {slots.map((unit, i) => (
            <div key={i} className="relative flex flex-col items-stretch">
              {/* Column capital above (only on upper floors) */}
              {!isGround && (
                <div className="mx-auto mb-1 h-2 w-[115%] capital-ionic rounded-sm" />
              )}

              {unit ? (
                <Unit
                  unit={unit}
                  arched={isGround}
                  tall={isTop || isGround}
                />
              ) : (
                <div className="h-24" />
              )}

              {/* Column shaft between floors (visual only, below the sill) */}
              <div className="mx-auto mt-1 h-1 w-[70%] column-classical rounded-sm opacity-60" />
            </div>
          ))}
        </div>

        {/* Full-width columns behind windows */}
        <ColumnRow count={UNITS_PER_FLOOR + 1} />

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
        <div key={i} className="w-1.5 column-classical opacity-30" />
      ))}
    </div>
  );
}
