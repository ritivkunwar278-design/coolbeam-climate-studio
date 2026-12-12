// Proposed-scenario logic for the Heat Exposure Index. Pure functions: the
// dataset cells are never mutated, a proposed copy is derived from them.
// Illustrative screening only, not a measured temperature or validated model.
import type { GridCell } from "@/data/datasets";
import { calculateHeatExposureIndex, classifyHeatExposure, type ExposureClass } from "@/lib/engine";

/** Scenario increases in percentage points, added to a cell's existing values. */
export type ScenarioIncrease = {
  treeCanopy: number;
  coolRoofCoverage: number;
};

export const noIncrease: ScenarioIncrease = { treeCanopy: 0, coolRoofCoverage: 0 };

/** Largest increase each slider allows, in percentage points. */
export const INCREASE_LIMITS = { treeCanopy: 50, coolRoofCoverage: 100 } as const;

const clamp = (value: number, max: number) => Math.min(max, Math.max(0, Number.isFinite(value) ? value : 0));

/** Returns a new cell with the increases applied, each percentage capped at 100. */
export function applyIncrease(cell: GridCell, increase: ScenarioIncrease): GridCell {
  return {
    ...cell,
    treeCanopy: Math.min(100, cell.treeCanopy + clamp(increase.treeCanopy, INCREASE_LIMITS.treeCanopy)),
    coolRoofCoverage: Math.min(
      100,
      cell.coolRoofCoverage + clamp(increase.coolRoofCoverage, INCREASE_LIMITS.coolRoofCoverage),
    ),
  };
}

export type CellResult = {
  /** The original, unchanged dataset cell. */
  cell: GridCell;
  /** The cell with the scenario increases applied. */
  proposed: GridCell;
  increase: ScenarioIncrease;
  baselineIndex: number;
  proposedIndex: number;
  /** Proposed minus baseline. Negative means lower exposure. */
  change: number;
  baselineClass: ExposureClass;
  proposedClass: ExposureClass;
};

export function evaluateCell(cell: GridCell, increase: ScenarioIncrease = noIncrease): CellResult {
  const proposed = applyIncrease(cell, increase);
  const baselineIndex = calculateHeatExposureIndex(cell);
  const proposedIndex = calculateHeatExposureIndex(proposed);
  return {
    cell,
    proposed,
    increase,
    baselineIndex,
    proposedIndex,
    change: proposedIndex - baselineIndex,
    baselineClass: classifyHeatExposure(baselineIndex),
    proposedClass: classifyHeatExposure(proposedIndex),
  };
}

export function evaluateCells(cells: GridCell[], increases: Record<string, ScenarioIncrease>): CellResult[] {
  return cells.map((cell) => evaluateCell(cell, increases[cell.id] ?? noIncrease));
}

export const formatIndex = (n: number) => n.toFixed(1);
