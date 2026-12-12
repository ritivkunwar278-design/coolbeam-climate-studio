import { describe, expect, it } from "vitest";
import { describeChanges, parseClimateAdviceRequest } from "@/lib/climate-advice";

const valid = {
  neighbourhood: { id: "cell-01", name: "Sample Cell 1 - Dense Bazaar Block" },
  baselineHeatIndex: 76.4,
  proposedHeatIndex: 66.2,
  baselineEmbodiedCarbonKgCO2e: 66_800_000,
  proposedEmbodiedCarbonKgCO2e: 60_120_000,
  interventions: { treeCanopyIncrease: 20, coolRoofCoverageIncrease: 40 },
};

describe("climate advice request validation", () => {
  it("accepts a complete scenario", () => {
    expect(parseClimateAdviceRequest(valid).ok).toBe(true);
  });

  it("rejects a heat index outside 0-100", () => {
    const r = parseClimateAdviceRequest({ ...valid, proposedHeatIndex: 101 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fields.map((f) => f.path)).toContain("proposedHeatIndex");
  });

  it("rejects negative embodied carbon", () => {
    expect(parseClimateAdviceRequest({ ...valid, baselineEmbodiedCarbonKgCO2e: -1 }).ok).toBe(false);
  });

  it("rejects increases beyond the slider limits (50 canopy, 100 cool roof)", () => {
    const canopy = { ...valid, interventions: { treeCanopyIncrease: 51, coolRoofCoverageIncrease: 0 } };
    const roof = { ...valid, interventions: { treeCanopyIncrease: 0, coolRoofCoverageIncrease: 101 } };
    expect(parseClimateAdviceRequest(canopy).ok).toBe(false);
    expect(parseClimateAdviceRequest(roof).ok).toBe(false);
  });

  it("rejects missing fields, unknown fields and non-objects", () => {
    const { neighbourhood: _n, ...missing } = valid;
    expect(parseClimateAdviceRequest(missing).ok).toBe(false);
    expect(parseClimateAdviceRequest({ ...valid, apiKey: "x" }).ok).toBe(false);
    expect(parseClimateAdviceRequest("hello").ok).toBe(false);
  });

  it("reports changes as proposed minus baseline, with no percentage for a zero baseline", () => {
    const c = describeChanges(valid);
    expect(c.heatIndexChange).toBeCloseTo(-10.2);
    expect(c.embodiedCarbonChangeKgCO2e).toBe(-6_680_000);
    expect(c.embodiedCarbonChangePercent).toBeCloseTo(-10);
    expect(describeChanges({ ...valid, baselineEmbodiedCarbonKgCO2e: 0 }).embodiedCarbonChangePercent).toBeNull();
  });
});
