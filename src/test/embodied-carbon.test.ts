import { describe, expect, it } from "vitest";
import type { MaterialFactor } from "@/data/datasets";
import {
  calculateEmbodiedCarbon,
  compareEmbodiedCarbon,
  EmbodiedCarbonError,
  UNVERIFIED_FACTOR_LABEL,
} from "@/lib/embodied-carbon-model";

const factor = (id: string, emissionFactor: number, unit: string, verificationStatus = "unverified"): MaterialFactor => ({
  id,
  name: id,
  quantityField: "",
  emissionFactor,
  unit,
  source: "test",
  geography: "test",
  lifecycleBoundary: "test",
  verificationStatus,
  dataStatus: "illustrative",
});
const factors = [factor("concrete", 300, "kgCO2e per m3"), factor("steel", 2, "kgCO2e per kg")];
const q = (concrete: number, steel: number) => ({
  concrete: { value: concrete, unit: "m3" },
  steel: { value: steel, unit: "kg" },
});

describe("embodied carbon engine", () => {
  it("multiplies concrete volume and steel mass by their own factors and adds them", () => {
    const r = calculateEmbodiedCarbon(q(100, 5000), factors);
    expect(r.concreteKgCO2e).toBe(30000);
    expect(r.steelKgCO2e).toBe(10000);
    expect(r.totalKgCO2e).toBe(40000);
  });

  it("compares baseline and alternative as absolute and percentage difference", () => {
    const c = compareEmbodiedCarbon(q(100, 5000), q(80, 4000), factors);
    expect(c.absoluteDifferenceKgCO2e).toBe(-8000);
    expect(c.percentageDifference).toBeCloseTo(-20);
    expect(compareEmbodiedCarbon(q(0, 0), q(10, 10), factors).percentageDifference).toBeNull();
  });

  it("rejects negative or non-numeric quantities", () => {
    expect(() => calculateEmbodiedCarbon(q(-1, 10), factors)).toThrow(EmbodiedCarbonError);
    expect(() => calculateEmbodiedCarbon(q(10, Number.NaN), factors)).toThrow(EmbodiedCarbonError);
  });

  it("rejects wrong units, including floor area in place of volume or mass", () => {
    const area = { value: 5000, unit: "m2" };
    expect(() => calculateEmbodiedCarbon({ ...q(1, 1), concrete: area }, factors)).toThrow(/Floor area/);
    expect(() => calculateEmbodiedCarbon({ ...q(1, 1), steel: area }, factors)).toThrow(EmbodiedCarbonError);
    expect(() => calculateEmbodiedCarbon({ ...q(1, 1), steel: { value: 1, unit: "tonnes" } }, factors)).toThrow(
      EmbodiedCarbonError,
    );
  });

  it("rejects invalid, missing or mismatched factors", () => {
    const steel = factors[1]!;
    expect(() => calculateEmbodiedCarbon(q(1, 1), [factor("concrete", -5, "kgCO2e per m3"), steel])).toThrow(EmbodiedCarbonError);
    expect(() => calculateEmbodiedCarbon(q(1, 1), [factor("concrete", 0, "kgCO2e per m3"), steel])).toThrow(EmbodiedCarbonError);
    expect(() => calculateEmbodiedCarbon(q(1, 1), [factor("concrete", 300, "kgCO2e per kg"), steel])).toThrow(EmbodiedCarbonError);
    expect(() => calculateEmbodiedCarbon(q(1, 1), [steel])).toThrow(/No emission factor/);
  });

  it("labels unverified factors, and the bundled demo factors are all labelled", () => {
    const demo = calculateEmbodiedCarbon(q(1, 1));
    expect(demo.usesUnverifiedFactors).toBe(true);
    expect(demo.notice).toMatch(/unverified/i);
    for (const f of demo.factorsUsed) expect(f.label).toBe(UNVERIFIED_FACTOR_LABEL);

    const verified = calculateEmbodiedCarbon(q(1, 1), [
      factor("concrete", 300, "kg CO2e/m³", "verified"),
      factor("steel", 2, "kg CO2e/kg", "verified"),
    ]);
    expect(verified.usesUnverifiedFactors).toBe(false);
    expect(verified.notice).toBeNull();
  });
});
