import type { Zone } from "@/data/zones";

// A deliberately simple, illustrative model. The coefficients are placeholders,
// not calibrated values.
export type Plan = {
  /** Added tree canopy, in percentage points (0–30). */
  canopy: number;
  /** Share of roofs converted to cool roofs, in percent (0–100). */
  coolRoofs: number;
  /** Share of paving made reflective, in percent (0–100). */
  coolPavement: number;
};

export const emptyPlan: Plan = { canopy: 0, coolRoofs: 0, coolPavement: 0 };

export type Conditions = "typical" | "heatwave";

export const conditionOptions: { value: Conditions; label: string; offset: number }[] = [
  { value: "typical", label: "Typical summer day", offset: 0 },
  { value: "heatwave", label: "Heatwave", offset: 4 },
];

export const MAX_COOLING = 6;

export function coolingFor(zone: Zone, plan: Plan): number {
  const raw =
    plan.canopy * 0.08 +
    (plan.coolRoofs / 100) * zone.roofShare * 5 +
    (plan.coolPavement / 100) * zone.pavedShare * 4;
  return Math.min(MAX_COOLING, raw);
}

export function baselineFor(zone: Zone, conditions: Conditions): number {
  const offset = conditionOptions.find((c) => c.value === conditions)?.offset ?? 0;
  return zone.baseTemp + offset;
}

export type HeatLevel = 1 | 2 | 3 | 4 | 5;

export const heatLevels: { level: HeatLevel; label: string; range: string }[] = [
  { level: 1, label: "Low", range: "under 34°C" },
  { level: 2, label: "Moderate", range: "34–38°C" },
  { level: 3, label: "Elevated", range: "38–42°C" },
  { level: 4, label: "High", range: "42–46°C" },
  { level: 5, label: "Extreme", range: "46°C and above" },
];

export function heatLevel(temp: number): HeatLevel {
  if (temp < 34) return 1;
  if (temp < 38) return 2;
  if (temp < 42) return 3;
  if (temp < 46) return 4;
  return 5;
}

export function heatLabel(level: HeatLevel): string {
  return heatLevels.find((l) => l.level === level)?.label ?? "";
}

export type ZoneResult = {
  zone: Zone;
  plan: Plan;
  baseline: number;
  cooling: number;
  projected: number;
  baselineLevel: HeatLevel;
  level: HeatLevel;
};

export function evaluate(
  zoneList: Zone[],
  plans: Record<string, Plan>,
  conditions: Conditions,
): ZoneResult[] {
  return zoneList.map((zone) => {
    const plan = plans[zone.id] ?? emptyPlan;
    const baseline = baselineFor(zone, conditions);
    const cooling = coolingFor(zone, plan);
    const projected = baseline - cooling;
    return {
      zone,
      plan,
      baseline,
      cooling,
      projected,
      baselineLevel: heatLevel(baseline),
      level: heatLevel(projected),
    };
  });
}

export type CitySummary = {
  avgBaseline: number;
  avgProjected: number;
  avgCooling: number;
  hottest: ZoneResult | undefined;
  highRiskZones: number;
  highRiskResidents: number;
};

export function summarise(results: ZoneResult[]): CitySummary {
  const n = Math.max(1, results.length);
  const sum = (pick: (r: ZoneResult) => number) => results.reduce((t, r) => t + pick(r), 0);
  const highRisk = results.filter((r) => r.level >= 4);
  const hottest = [...results].sort((a, b) => b.projected - a.projected)[0];
  return {
    avgBaseline: sum((r) => r.baseline) / n,
    avgProjected: sum((r) => r.projected) / n,
    avgCooling: sum((r) => r.cooling) / n,
    hottest,
    highRiskZones: highRisk.length,
    highRiskResidents: highRisk.reduce((t, r) => t + r.zone.residents, 0),
  };
}

export const formatTemp = (t: number) => `${t.toFixed(1)}°C`;
export const formatNumber = (n: number) => new Intl.NumberFormat("en-US").format(Math.round(n));
