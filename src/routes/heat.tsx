import { createFileRoute } from "@tanstack/react-router";
import { HeatGrid, HeatLegend } from "@/components/coolbeam/heat-grid";
import { useScenario } from "@/components/coolbeam/scenario-context";
import { PageHeader, Panel, PanelTitle, RangeField, Segmented } from "@/components/coolbeam/ui-bits";
import { Button } from "@/components/ui/button";
import { conditionOptions, formatNumber, formatTemp, heatLabel, MAX_COOLING } from "@/lib/heat-model";

const description =
  "Select a city zone, adjust tree canopy, cool roofs and reflective paving, and see the illustrative effect on surface temperature.";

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

function HeatPage() {
  const s = useScenario();
  const current = s.results.find((r) => r.zone.id === s.selectedId) ?? s.results[0];
  if (!current) return null;
  const { zone, plan } = current;

  return (
    <div>
      <PageHeader eyebrow="Heat Intelligence" title="Test cooling measures zone by zone">
        Choose a zone on the grid, then move the sliders to see how each measure changes its
        surface temperature and the city average.
      </PageHeader>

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
