import { describe, expect, it } from "vitest";
import { gridCells, materialFactors, percentageFields, quantityFields } from "@/data/datasets";

describe("grid cell dataset", () => {
  it("has nine cells with unique ids, all marked illustrative", () => {
    expect(gridCells).toHaveLength(9);
    expect(new Set(gridCells.map((c) => c.id)).size).toBe(9);
    for (const cell of gridCells) expect(cell.dataStatus).toBe("illustrative");
  });

  it("keeps every percentage between 0 and 100", () => {
    for (const cell of gridCells) {
      for (const field of percentageFields) {
        expect(cell[field]).toBeGreaterThanOrEqual(0);
        expect(cell[field]).toBeLessThanOrEqual(100);
      }
    }
  });

  it("keeps material quantities non-negative", () => {
    for (const cell of gridCells) {
      for (const field of quantityFields) expect(cell[field]).toBeGreaterThanOrEqual(0);
    }
  });

  it("carries no geographic coordinates", () => {
    for (const cell of gridCells) {
      expect(Object.keys(cell).some((k) => /lat|lng|lon|coord/i.test(k))).toBe(false);
    }
  });
});

describe("materials dataset", () => {
  it("marks every factor illustrative and unverified", () => {
    expect(materialFactors.length).toBeGreaterThan(0);
    for (const m of materialFactors) {
      expect(m.dataStatus).toBe("illustrative");
      expect(m.verificationStatus).toBe("unverified");
      expect(m.emissionFactor).toBeGreaterThanOrEqual(0);
    }
  });
});
