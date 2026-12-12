import { createFileRoute } from "@tanstack/react-router";
import { ExposureGrid, ExposureLegend } from "@/components/coolbeam/exposure-grid";
import { HeatGrid, HeatLegend } from "@/components/coolbeam/heat-grid";
import { useScenario } from "@/components/coolbeam/scenario-context";
import { PageHeader, Panel, PanelTitle, RangeField, Segmented } from "@/components/coolbeam/ui-bits";
import { Button } from "@/components/ui/button";
import { formatIndex, INCREASE_LIMITS } from "@/lib/exposure-scenario-model";
import { conditionOptions, formatNumber, formatTemp, heatLabel, MAX_COOLING } from "@/lib/heat-model";

const description =
  "Select a sample cell, raise tree canopy and cool-roof coverage, and see the illustrative Heat Exposure Index respond.";

export const Route = createFileRoute("/heat")({
  head: () => ({
    meta: [
      { title: "Heat Intelligence — CoolBeam AI" },
      { name: "description", content: description },
      { property: "og:title", content: "Heat Intelligence — CoolBeam AI" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HeatPage,
});

function ResultRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <dt className="min-w-0 text-sm text-muted-foreground">{label}</dt>
      <dd
        className={
          strong
            ? "shrink-0 font-mono text-lg font-semibold text-primary"
            : "shrink-0 font-mono text-sm font-semibold text-foreground"
        }
      >
        {value}
      </dd>
    </div>
  );
}

function proposedHint(existing: number, proposed: number, increase: number): string {
  const capped = existing + increase > 100 ? " (capped at 100%)" : "";
  return `Existing ${existing}% → proposed ${proposed}%${capped}`;
}

function HeatPage() {
  const s = useScenario();
  const current = s.results.find((r) => r.zone.id === s.selectedId) ?? s.results[0];
  const cell = s.cellResults.find((r) => r.cell.id === s.cellId) ?? s.cellResults[0];
  if (!current || !cell) return null;
  const { zone, plan } = current;

  return (
    <div>
      <PageHeader eyebrow="Heat Intelligence" title="Test cooling measures cell by cell">
        Choose a cell on the grid, then move the sliders to see how more tree canopy and cool
        roofs change its Heat Exposure Index.
      </PageHeader>

      <h2 className="mb-4 text-xl font-semibold tracking-tight text-foreground">Heat Exposure Index</h2>
      <div className="mb-12 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
        <Panel>
          <PanelTitle
            title="Neighbourhood cell grid"
            hint="Nine sample cells scored 0 to 100. Select one to test a scenario."
          />
          <ExposureGrid results={s.cellResults} selectedId={cell.cell.id} onSelect={s.selectCell} />
          <ExposureLegend />
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Illustrative screening index for comparing cells. It is not a measured temperature or a
            validated physical climate model.
          </p>
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelTitle
              title={cell.cell.name}
              hint={`Existing: ${cell.cell.treeCanopy}% tree canopy · ${cell.cell.coolRoofCoverage}% cool roofs`}
              badge={false}
            />
            <div className="space-y-5">
              <RangeField
                id="tree-canopy-increase"
                label="Tree canopy increase"
                value={cell.increase.treeCanopy}
                min={0}
                max={INCREASE_LIMITS.treeCanopy}
                unit=" pts"
                hint={proposedHint(cell.cell.treeCanopy, cell.proposed.treeCanopy, cell.increase.treeCanopy)}
                onChange={(v) => s.setIncrease(cell.cell.id, { treeCanopy: v })}
              />
              <RangeField
                id="cool-roof-increase"
                label="Cool-roof coverage increase"
                value={cell.increase.coolRoofCoverage}
                min={0}
                max={INCREASE_LIMITS.coolRoofCoverage}
                unit=" pts"
                hint={proposedHint(
                  cell.cell.coolRoofCoverage,
                  cell.proposed.coolRoofCoverage,
                  cell.increase.coolRoofCoverage,
                )}
                onChange={(v) => s.setIncrease(cell.cell.id, { coolRoofCoverage: v })}
              />
            </div>
            <div className="mt-6">
              <Button type="button" variant="outline" onClick={() => s.resetCell(cell.cell.id)}>
                Reset to baseline
              </Button>
            </div>
          </Panel>

          <Panel>
            <PanelTitle title="Index results" hint="Sample screening output, not a forecast." />
            <dl className="divide-y" data-testid="index-results">
              <ResultRow label="Baseline index" value={formatIndex(cell.baselineIndex)} />
              <ResultRow label="Proposed index" value={formatIndex(cell.proposedIndex)} strong />
              <ResultRow
                label="Change"
                value={cell.change < 0 ? `−${formatIndex(Math.abs(cell.change))}` : formatIndex(cell.change)}
              />
              <ResultRow
                label="Relative exposure"
                value={
                  cell.baselineClass === cell.proposedClass
                    ? cell.proposedClass
                    : `${cell.baselineClass} → ${cell.proposedClass}`
                }
              />
            </dl>
          </Panel>
        </div>
      </div>

      <h2 className="mb-4 text-xl font-semibold tracking-tight text-foreground">Surface temperature sample</h2>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
        <Panel>
          <PanelTitle title="City heat grid" hint="Nine sample zones. Select one to edit its plan." />
          <div className="mb-4">
            <Segmented
              label="Weather conditions"
              value={s.conditions}
              options={conditionOptions}
              onChange={s.setConditions}
            />
          </div>
          <HeatGrid results={s.results} selectedId={current.zone.id} onSelect={s.select} />
          <HeatLegend />
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelTitle
              title={zone.name}
              hint={`${zone.landUse} · ${zone.canopy}% canopy · ${formatNumber(zone.residents)} residents`}
              badge={false}
            />
            <div className="space-y-5">
              <RangeField
                id="canopy"
                label="Added tree canopy"
                value={plan.canopy}
                min={0}
                max={30}
                unit=" pts"
                hint="Percentage points of extra canopy cover."
                onChange={(v) => s.updatePlan(zone.id, { canopy: v })}
              />
              <RangeField
                id="cool-roofs"
                label="Cool roofs"
                value={plan.coolRoofs}
                min={0}
                max={100}
                step={5}
                unit="%"
                hint={`Share of roofs converted. Roofs cover ${Math.round(zone.roofShare * 100)}% of this zone.`}
                onChange={(v) => s.updatePlan(zone.id, { coolRoofs: v })}
              />
              <RangeField
                id="cool-pavement"
                label="Reflective paving"
                value={plan.coolPavement}
                min={0}
                max={100}
                step={5}
                unit="%"
                hint={`Share of paving treated. Paving covers ${Math.round(zone.pavedShare * 100)}% of this zone.`}
                onChange={(v) => s.updatePlan(zone.id, { coolPavement: v })}
              />
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button type="button" onClick={() => s.applyToAll(plan)}>
                Apply to all zones
              </Button>
              <Button type="button" variant="outline" onClick={() => s.resetZone(zone.id)}>
                Reset zone
              </Button>
              <Button type="button" variant="ghost" onClick={s.resetAll}>
                Reset all
              </Button>
            </div>
          </Panel>

          <Panel>
            <PanelTitle title="Results" hint="Sample model output, not a forecast." />
            <dl className="divide-y" data-testid="zone-results">
              <ResultRow label="Baseline surface temperature" value={formatTemp(current.baseline)} />
              <ResultRow label="Projected surface temperature" value={formatTemp(current.projected)} strong />
              <ResultRow
                label={`Cooling achieved (max ${MAX_COOLING}°C)`}
                value={`−${current.cooling.toFixed(1)}°C`}
              />
              <ResultRow
                label="Heat risk"
                value={
                  current.baselineLevel === current.level
                    ? heatLabel(current.level)
                    : `${heatLabel(current.baselineLevel)} → ${heatLabel(current.level)}`
                }
              />
            </dl>
            <div className="mt-4 rounded-xl bg-secondary p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-strong">City-wide</p>
              <dl className="divide-y divide-border/70" data-testid="city-results">
                <ResultRow
                  label="Average temperature"
                  value={`${formatTemp(s.summary.avgBaseline)} → ${formatTemp(s.summary.avgProjected)}`}
                />
                <ResultRow
                  label="Zones at high or extreme risk"
                  value={`${s.summary.highRiskZones} of ${s.results.length}`}
                />
                <ResultRow
                  label="Residents in those zones"
                  value={formatNumber(s.summary.highRiskResidents)}
                />
              </dl>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
