import { describe, expect, it } from "vitest";
import { zones } from "@/data/zones";
import { calculateCarbon } from "@/lib/carbon-model";
import { coolingFor, evaluate, heatLevel, MAX_COOLING } from "@/lib/heat-model";

describe("heat model", () => {
  it("leaves a zone unchanged with no measures", () => {
    const [first] = evaluate(zones, {}, "typical");
    expect(first?.projected).toBe(first?.zone.baseTemp);
  });

  it("never cools a zone by more than the cap", () => {
    for (const zone of zones) {
      expect(coolingFor(zone, { canopy: 30, coolRoofs: 100, coolPavement: 100 })).toBeLessThanOrEqual(MAX_COOLING);
    }
  });

  it("adds 4°C in a heatwave", () => {
    const typical = evaluate(zones, {}, "typical")[0];
    const heatwave = evaluate(zones, {}, "heatwave")[0];
    expect((heatwave?.baseline ?? 0) - (typical?.baseline ?? 0)).toBeCloseTo(4);
  });

  it("bands temperatures into risk levels", () => {
    expect(heatLevel(33.9)).toBe(1);
    expect(heatLevel(42)).toBe(4);
    expect(heatLevel(46)).toBe(5);
  });
});

describe("carbon model", () => {
  const base = {
    floorArea: 5000,
    buildingType: "office" as const,
    gridMix: "mixed" as const,
    coolRoof: false,
    shading: false,
    efficientCooling: false,
    setpoint: 0,
  };

  it("computes baseline emissions from area, intensity and grid factor", () => {
    expect(calculateCarbon(base).baselineTonnes).toBeCloseTo(120);
    expect(calculateCarbon(base).savedTonnes).toBe(0);
  });

  it("applies a cool roof as a 12% reduction", () => {
    expect(calculateCarbon({ ...base, coolRoof: true }).savedTonnes).toBeCloseTo(14.4);
  });
});
