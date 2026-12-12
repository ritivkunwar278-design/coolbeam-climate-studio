import { EXPOSURE_THRESHOLDS, type ExposureClass } from "@/lib/engine";
import { formatIndex, type CellResult } from "@/lib/exposure-scenario-model";
import { cn } from "@/lib/utils";

export const exposureClassStyle: Record<ExposureClass, string> = {
  Lower: "bg-heat-1",
  Moderate: "bg-heat-3",
  Higher: "bg-heat-5",
};

/** "Sample Cell 1 - Dense Bazaar Block" → ["Sample Cell 1", "Dense Bazaar Block"]. */
export function splitCellName(name: string): [string, string] {
  const [first, ...rest] = name.split(" - ");
  return [first ?? name, rest.join(" - ")];
}

type Props = {
  results: CellResult[];
  selectedId?: string;
  onSelect: (id: string) => void;
};

export function ExposureGrid({ results, selectedId, onSelect }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {results.map((r) => {
        const selected = r.cell.id === selectedId;
        const [code, label] = splitCellName(r.cell.name);
        return (
          <button
            key={r.cell.id}
            type="button"
            aria-pressed={selected}
            aria-label={`${r.cell.name}, index ${formatIndex(r.proposedIndex)}, ${r.proposedClass} relative exposure`}
            onClick={() => onSelect(r.cell.id)}
            className={cn(
              "flex aspect-square min-w-0 cursor-pointer flex-col justify-between rounded-xl p-2 text-left text-heat-foreground outline-hidden transition-all hover:brightness-95 focus-visible:ring-3 focus-visible:ring-ring sm:p-3",
              exposureClassStyle[r.proposedClass],
              selected && "ring-3 ring-primary ring-offset-2 ring-offset-background",
            )}
          >
            <span className="block min-w-0">
              <span className="block text-[10px] font-medium uppercase tracking-wide sm:text-[11px]">{code}</span>
              <span className="block text-xs font-semibold leading-tight sm:text-sm">{label}</span>
            </span>
            <span className="block">
              <span className="block font-mono text-base font-semibold sm:text-xl">
                {formatIndex(r.proposedIndex)}
              </span>
              <span className="block text-[11px] font-medium sm:text-xs">
                {r.proposedClass}
                {r.change < 0 ? ` · −${formatIndex(Math.abs(r.change))}` : ""}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

const legend: { cls: ExposureClass; range: string }[] = [
  { cls: "Lower", range: `under ${EXPOSURE_THRESHOLDS.moderate}` },
  { cls: "Moderate", range: `${EXPOSURE_THRESHOLDS.moderate} to under ${EXPOSURE_THRESHOLDS.higher}` },
  { cls: "Higher", range: `${EXPOSURE_THRESHOLDS.higher} and above` },
];

export function ExposureLegend() {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
      {legend.map((l) => (
        <li key={l.cls} className="flex items-center gap-1.5">
          <span className={cn("size-3 rounded-sm", exposureClassStyle[l.cls])} aria-hidden="true" />
          <span>
            <span className="font-medium text-foreground">{l.cls}</span> {l.range}
          </span>
        </li>
      ))}
    </ul>
  );
}
