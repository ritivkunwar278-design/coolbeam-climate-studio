import { describe, expect, it } from "vitest";
import { gridCells, type GridCell } from "@/data/datasets";
import { applyIncrease, evaluateCell } from "@/lib/exposure-scenario-model";

const cell: GridCell = {
  id: "t",
  name: "Test",
  dataStatus: "illustrative",
  builtUpDensity: 88,
  imperviousCoverage: 91,
  treeCanopy: 4,
  coolRoofCoverage: 6,
  concreteVolumeM3: 0,
  steelMassKg: 0,
};

describe("proposed heat exposure scenario", () => {
  it("adds the increases to the cell's existing percentages", () => {
    const p = applyIncrease(cell, { treeCanopy: 30, coolRoofCoverage: 20 });
    expect(p.treeCanopy).toBe(34);
    expect(p.coolRoofCoverage).toBe(26);
  });

  it("caps proposed percentages at 100", () => {
    expect(applyIncrease(cell, { treeCanopy: 0, coolRoofCoverage: 100 }).coolRoofCoverage).toBe(100);
    expect(applyIncrease({ ...cell, treeCanopy: 61 }, { treeCanopy: 50, coolRoofCoverage: 0 }).treeCanopy).toBe(100);
  });

  it("limits the tree canopy increase to 50 points and cool roofs to 100", () => {
    expect(applyIncrease(cell, { treeCanopy: 80, coolRoofCoverage: 0 }).treeCanopy).toBe(54);
    expect(applyIncrease({ ...cell, coolRoofCoverage: 0 }, { treeCanopy: 0, coolRoofCoverage: 150 }).coolRoofCoverage).toBe(100);
  });

  it("recalculates the index for the proposed scenario", () => {
    const r = evaluateCell(cell, { treeCanopy: 50, coolRoofCoverage: 100 });
    expect(r.baselineIndex).toBeCloseTo(91.4);
    expect(r.proposedIndex).toBeCloseTo(67.3);
    expect(r.change).toBeCloseTo(-24.1);
  });

  it("leaves the original cell data unchanged", () => {
    const before = JSON.stringify(gridCells);
    for (const c of gridCells) evaluateCell(c, { treeCanopy: 50, coolRoofCoverage: 100 });
    expect(JSON.stringify(gridCells)).toBe(before);
    expect(evaluateCell(cell, { treeCanopy: 50, coolRoofCoverage: 100 }).cell).toBe(cell);
    expect(cell.treeCanopy).toBe(4);
  });

  it("returns to the baseline index with no increase", () => {
    const r = evaluateCell(cell);
    expect(r.proposedIndex).toBe(r.baselineIndex);
  });
});
