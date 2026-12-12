import { formatTemp, heatLabel, heatLevels, type HeatLevel, type ZoneResult } from "@/lib/heat-model";
import { cn } from "@/lib/utils";

export const heatClass: Record<HeatLevel, string> = {
  1: "bg-heat-1",
  2: "bg-heat-2",
  3: "bg-heat-3",
  4: "bg-heat-4",
  5: "bg-heat-5",
};

type Props = {
  results: ZoneResult[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  compact?: boolean;
};

export function HeatGrid({ results, selectedId, onSelect, compact = false }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {results.map((r) => {
        const selected = r.zone.id === selectedId;
        const body = (
          <>
            <span className={cn("block font-semibold leading-tight", compact ? "text-xs" : "text-xs sm:text-sm")}>
              {r.zone.name}
            </span>
            <span className="block">
              <span className={cn("block font-mono font-semibold", compact ? "text-sm" : "text-base sm:text-xl")}>
                {formatTemp(r.projected)}
              </span>
              {!compact ? (
                <span className="block text-[11px] font-medium sm:text-xs">
                  {heatLabel(r.level)}
                  {r.cooling > 0 ? ` · −${r.cooling.toFixed(1)}°C` : ""}
                </span>
              ) : null}
            </span>
          </>
        );
        const cls = cn(
          "flex aspect-square min-w-0 flex-col justify-between rounded-xl p-2 text-left text-heat-foreground transition-all sm:p-3",
          heatClass[r.level],
        );
        return onSelect ? (
          <button
            key={r.zone.id}
            type="button"
            aria-pressed={selected}
            aria-label={`${r.zone.name}, ${formatTemp(r.projected)}, ${heatLabel(r.level)} risk`}
            onClick={() => onSelect(r.zone.id)}
            className={cn(
              cls,
              "cursor-pointer outline-hidden hover:brightness-95 focus-visible:ring-3 focus-visible:ring-ring",
              selected && "ring-3 ring-primary ring-offset-2 ring-offset-background",
            )}
          >
            {body}
          </button>
        ) : (
          <div key={r.zone.id} className={cls}>
            {body}
          </div>
        );
      })}
    </div>
  );
}

export function HeatLegend() {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
      {heatLevels.map((l) => (
        <li key={l.level} className="flex items-center gap-1.5">
          <span className={cn("size-3 rounded-sm", heatClass[l.level])} aria-hidden="true" />
          <span>
            <span className="font-medium text-foreground">{l.label}</span> {l.range}
          </span>
        </li>
      ))}
    </ul>
  );
}
