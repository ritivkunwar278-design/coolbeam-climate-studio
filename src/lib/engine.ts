// Illustrative screening index. This is NOT a measured temperature and NOT a
// validated physical climate model. It only ranks cells relative to each other.

export type HeatExposureInputs = {
  /** Built-up density, percent (0–100). */
  builtUpDensity: number;
  /** Impervious surface coverage, percent (0–100). */
  imperviousCoverage: number;
  /** Tree canopy coverage, percent (0–100). */
  treeCanopy: number;
  /** Cool roof coverage, percent (0–100). */
  coolRoofCoverage: number;
};

export const HEAT_EXPOSURE_WEIGHTS = {
  builtUpDensity: 0.35,
  imperviousCoverage: 0.3,
  treeCanopy: 0.2,
  coolRoofCoverage: 0.15,
} as const;

export const EXPOSURE_THRESHOLDS = { moderate: 35, higher: 65 } as const;

export type ExposureClass = "Lower" | "Moderate" | "Higher";

function assertPercent(name: string, value: number): void {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) {
    throw new RangeError(`${name} must be a number between 0 and 100, received ${String(value)}`);
  }
}

/**
 * H = 0.35B + 0.30I + 0.20(100 − V) + 0.15(100 − R)
 * B = built-up density, I = impervious coverage, V = tree canopy, R = cool roof coverage.
 * Returns a score between 0 and 100. Throws RangeError on any input outside 0–100.
 */
export function calculateHeatExposureIndex(inputs: HeatExposureInputs): number {
  const { builtUpDensity, imperviousCoverage, treeCanopy, coolRoofCoverage } = inputs;
  assertPercent("builtUpDensity", builtUpDensity);
  assertPercent("imperviousCoverage", imperviousCoverage);
  assertPercent("treeCanopy", treeCanopy);
  assertPercent("coolRoofCoverage", coolRoofCoverage);

  const w = HEAT_EXPOSURE_WEIGHTS;
  const score =
    w.builtUpDensity * builtUpDensity +
    w.imperviousCoverage * imperviousCoverage +
    w.treeCanopy * (100 - treeCanopy) +
    w.coolRoofCoverage * (100 - coolRoofCoverage);
  // Guard against floating-point drift at the edges.
  return Math.min(100, Math.max(0, score));
}

/** Below 35 is Lower, 35 up to (not including) 65 is Moderate, 65 and above is Higher. */
export function classifyHeatExposure(score: number): ExposureClass {
  assertPercent("score", score);
  if (score < EXPOSURE_THRESHOLDS.moderate) return "Lower";
  if (score < EXPOSURE_THRESHOLDS.higher) return "Moderate";
  return "Higher";
}
