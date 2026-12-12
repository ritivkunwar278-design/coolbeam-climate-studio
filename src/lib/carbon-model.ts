// Illustrative factors only: placeholders until real data sources are connected.
export type BuildingType = "office" | "retail" | "residential" | "warehouse";
export type GridMix = "high" | "mixed" | "low";

export const buildingTypes: { value: BuildingType; label: string; coolingKwhPerM2: number }[] = [
  { value: "office", label: "Office", coolingKwhPerM2: 60 },
  { value: "retail", label: "Retail", coolingKwhPerM2: 85 },
  { value: "residential", label: "Residential", coolingKwhPerM2: 35 },
  { value: "warehouse", label: "Warehouse", coolingKwhPerM2: 20 },
];

export const gridMixes: { value: GridMix; label: string; kgPerKwh: number }[] = [
  { value: "high", label: "Fossil-heavy grid", kgPerKwh: 0.75 },
  { value: "mixed", label: "Mixed grid", kgPerKwh: 0.4 },
  { value: "low", label: "Low-carbon grid", kgPerKwh: 0.12 },
];

export type CarbonInput = {
  floorArea: number;
  buildingType: BuildingType;
  gridMix: GridMix;
  coolRoof: boolean;
  shading: boolean;
  efficientCooling: boolean;
  /** Thermostat raised by this many °C (0–3). */
  setpoint: number;
};

export const measureSavings = {
  coolRoof: 0.12,
  shading: 0.08,
  efficientCooling: 0.18,
  setpointPerDegree: 0.05,
};

export type CarbonResult = {
  baselineKwh: number;
  optimisedKwh: number;
  baselineTonnes: number;
  optimisedTonnes: number;
  savedTonnes: number;
  savedPercent: number;
};

export function calculateCarbon(input: CarbonInput): CarbonResult {
  const intensity =
    buildingTypes.find((b) => b.value === input.buildingType)?.coolingKwhPerM2 ?? 0;
  const factor = gridMixes.find((g) => g.value === input.gridMix)?.kgPerKwh ?? 0;
  const area = Math.max(0, input.floorArea);
  const baselineKwh = area * intensity;

  let remaining = 1;
  if (input.coolRoof) remaining *= 1 - measureSavings.coolRoof;
  if (input.shading) remaining *= 1 - measureSavings.shading;
  if (input.efficientCooling) remaining *= 1 - measureSavings.efficientCooling;
  remaining *= 1 - measureSavings.setpointPerDegree * Math.min(3, Math.max(0, input.setpoint));

  const optimisedKwh = baselineKwh * remaining;
  const baselineTonnes = (baselineKwh * factor) / 1000;
  const optimisedTonnes = (optimisedKwh * factor) / 1000;
  return {
    baselineKwh,
    optimisedKwh,
    baselineTonnes,
    optimisedTonnes,
    savedTonnes: baselineTonnes - optimisedTonnes,
    savedPercent: (1 - remaining) * 100,
  };
}
