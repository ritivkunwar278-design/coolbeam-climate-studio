import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, Panel, PanelTitle, RangeField, Segmented } from "@/components/coolbeam/ui-bits";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  buildingTypes,
  calculateCarbon,
  gridMixes,
  measureSavings,
  type CarbonInput,
} from "@/lib/carbon-model";
import { formatNumber } from "@/lib/heat-model";

const description =
  "Estimate a building's cooling energy and emissions and see how cool roofs, shading and efficient cooling reduce them. Illustrative figures.";

export const Route = createFileRoute("/carbon")({
  head: () => ({
    meta: [
      { title: "Carbon Optimizer — CoolBeam AI" },
      { name: "description", content: description },
      { property: "og:title", content: "Carbon Optimizer — CoolBeam AI" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CarbonPage,
});

const initial: CarbonInput = {
  floorArea: 5000,
  buildingType: "office",
  gridMix: "mixed",
  coolRoof: false,
  shading: false,
  efficientCooling: false,
  setpoint: 0,
};

const toggles = [
  { key: "coolRoof", label: "Cool roof", saving: measureSavings.coolRoof },
  { key: "shading", label: "Tree and façade shading", saving: measureSavings.shading },
  { key: "efficientCooling", label: "High-efficiency cooling", saving: measureSavings.efficientCooling },
] as const;

function Bar({ label, tonnes, max }: { label: string; tonnes: number; max: number }) {
  const width = max > 0 ? Math.max(2, (tonnes / max) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 text-muted-foreground">{label}</span>
        <span className="shrink-0 font-mono font-semibold text-foreground">{tonnes.toFixed(1)} tCO₂e</span>
      </div>
      <div className="mt-1.5 h-3 rounded-full bg-secondary">
        <div className="h-3 rounded-full bg-primary transition-all" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function CarbonPage() {
  const [input, setInput] = useState<CarbonInput>(initial);
  const result = calculateCarbon(input);
  const set = (patch: Partial<CarbonInput>) => setInput((prev) => ({ ...prev, ...patch }));

  return (
    <div>
      <PageHeader eyebrow="Carbon Optimizer" title="Estimate cooling emissions for a building">
        An early version of the calculator. It uses sample energy and grid factors until real data
        sources are connected.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <Panel>
          <PanelTitle title="Building" badge={false} />
          <div className="space-y-5">
            <div>
              <Label htmlFor="floor-area">Floor area (m²)</Label>
              <Input
                id="floor-area"
                type="number"
                inputMode="numeric"
                min={0}
                step={100}
                value={Number.isFinite(input.floorArea) ? input.floorArea : ""}
                onChange={(e) => set({ floorArea: e.target.value === "" ? 0 : Number(e.target.value) })}
                className="mt-2"
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-foreground">Building type</p>
              <Segmented
                label="Building type"
                value={input.buildingType}
                options={buildingTypes}
                onChange={(v) => set({ buildingType: v })}
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-foreground">Electricity supply</p>
              <Segmented
                label="Electricity supply"
                value={input.gridMix}
                options={gridMixes}
                onChange={(v) => set({ gridMix: v })}
              />
            </div>
          </div>

          <h3 className="mb-3 mt-8 text-base font-semibold text-foreground">Measures</h3>
          <ul className="divide-y">
            {toggles.map((t) => (
              <li key={t.key} className="flex items-center justify-between gap-3 py-3">
                <Label htmlFor={t.key} className="min-w-0 font-normal">
                  <span className="block font-medium text-foreground">{t.label}</span>
                  <span className="block text-xs text-muted-foreground">
                    About {Math.round(t.saving * 100)}% less cooling energy
                  </span>
                </Label>
                <Switch
                  id={t.key}
                  checked={input[t.key]}
                  onCheckedChange={(checked) => set({ [t.key]: checked })}
                />
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <RangeField
              id="setpoint"
              label="Raise thermostat setting"
              value={input.setpoint}
              min={0}
              max={3}
              unit="°C"
              hint={`About ${Math.round(measureSavings.setpointPerDegree * 100)}% less cooling energy per degree.`}
              onChange={(v) => set({ setpoint: v })}
            />
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelTitle title="Estimated yearly emissions" hint="From cooling only." />
            <div className="space-y-4" data-testid="carbon-results">
              <Bar label="Today" tonnes={result.baselineTonnes} max={result.baselineTonnes} />
              <Bar label="With selected measures" tonnes={result.optimisedTonnes} max={result.baselineTonnes} />
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-accent p-4">
                <p className="text-sm text-accent-foreground">Carbon avoided per year</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-accent-foreground" data-testid="carbon-saved">
                  {result.savedTonnes.toFixed(1)} tCO₂e
                </p>
                <p className="text-sm text-accent-foreground">{result.savedPercent.toFixed(0)}% lower</p>
              </div>
              <div className="rounded-xl bg-secondary p-4">
                <p className="text-sm text-muted-foreground">Cooling energy per year</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
                  {formatNumber(result.optimisedKwh)} kWh
                </p>
                <p className="text-sm text-muted-foreground">Today {formatNumber(result.baselineKwh)} kWh</p>
              </div>
            </div>
          </Panel>

          <Panel className="border-dashed">
            <PanelTitle title="Coming next" badge={false} />
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>District-level totals linked to the heat grid plan</li>
              <li>Cost and payback estimates for each measure</li>
              <li>Local grid and climate data in place of sample factors</li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
