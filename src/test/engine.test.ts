import { describe, expect, it } from "vitest";
import { gridCells } from "@/data/datasets";
import { calculateHeatExposureIndex, classifyHeatExposure } from "@/lib/engine";

const cell = { builtUpDensity: 50, imperviousCoverage: 50, treeCanopy: 50, coolRoofCoverage: 50 };

describe("heat exposure index", () => {
  it("applies H = 0.35B + 0.30I + 0.20(100 - V) + 0.15(100 - R)", () => {
    expect(
      calculateHeatExposureIndex({ builtUpDensity: 80, imperviousCoverage: 60, treeCanopy: 10, coolRoofCoverage: 20 }),
    ).toBeCloseTo(76);
  });

  it("stays between 0 and 100 at the extremes and for every sample cell", () => {
    expect(
      calculateHeatExposureIndex({ builtUpDensity: 0, imperviousCoverage: 0, treeCanopy: 100, coolRoofCoverage: 100 }),
    ).toBe(0);
    expect(
      calculateHeatExposureIndex({ builtUpDensity: 100, imperviousCoverage: 100, treeCanopy: 0, coolRoofCoverage: 0 }),
    ).toBe(100);
    for (const c of gridCells) {
      const h = calculateHeatExposureIndex(c);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThanOrEqual(100);
    }
  });

  it("rejects inputs outside 0 to 100", () => {
    expect(() => calculateHeatExposureIndex({ ...cell, treeCanopy: -1 })).toThrow(RangeError);
    expect(() => calculateHeatExposureIndex({ ...cell, builtUpDensity: 100.5 })).toThrow(RangeError);
    expect(() => calculateHeatExposureIndex({ ...cell, coolRoofCoverage: Number.NaN })).toThrow(RangeError);
  });

  it("classifies with thresholds of 35 and 65", () => {
    expect(classifyHeatExposure(34.9)).toBe("Lower");
    expect(classifyHeatExposure(35)).toBe("Moderate");
    expect(classifyHeatExposure(64.9)).toBe("Moderate");
    expect(classifyHeatExposure(65)).toBe("Higher");
  });
});
