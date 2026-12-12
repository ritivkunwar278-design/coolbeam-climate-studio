// Embodied-carbon engine for concrete and steel. Pure functions, no UI.
// Quantities must be real material quantities: concrete volume in m3 and
// steel mass in kg. Floor area is never accepted as a stand-in for either.
import { materialFactors, type MaterialFactor } from "@/data/datasets";

export type MaterialId = "concrete" | "steel";

export type Quantity = {
  value: number;
  /** "m3" for concrete, "kg" for steel. */
  unit: string;
};

export type MaterialQuantities = {
  concrete: Quantity;
  steel: Quantity;
};

/** The quantity unit and factor unit each material must use. */
export const REQUIRED_UNITS: Record<MaterialId, { quantity: string; factor: string }> = {
  concrete: { quantity: "m3", factor: "kgCO2e per m3" },
  steel: { quantity: "kg", factor: "kgCO2e per kg" },
};

export const UNVERIFIED_FACTOR_LABEL = "Illustrative demo factor — unverified";

export class EmbodiedCarbonError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EmbodiedCarbonError";
  }
}

/** "kg CO2e/m³", "kgCO2e per m3" and "KGCO2E/M3" all normalise to "kgco2e/m3". */
function normaliseUnit(unit: string): string {
  return unit
    .toLowerCase()
    .replace(/³/g, "3")
    .replace(/\^/g, "")
    .replace(/\bper\b/g, "/")
    .replace(/\s+/g, "");
}

function unitsMatch(actual: unknown, required: string): boolean {
  return typeof actual === "string" && normaliseUnit(actual) === normaliseUnit(required);
}

function findFactor(id: MaterialId, factors: MaterialFactor[]): MaterialFactor {
  const matches = factors.filter((f) => f.id === id);
  if (matches.length === 0) throw new EmbodiedCarbonError(`No emission factor found for ${id}.`);
  if (matches.length > 1) throw new EmbodiedCarbonError(`More than one emission factor found for ${id}.`);
  const factor = matches[0]!;
  if (typeof factor.emissionFactor !== "number" || !Number.isFinite(factor.emissionFactor) || factor.emissionFactor <= 0) {
    throw new EmbodiedCarbonError(
      `The ${id} emission factor must be a number greater than zero, received ${String(factor.emissionFactor)}.`,
    );
  }
  const required = REQUIRED_UNITS[id].factor;
  if (!unitsMatch(factor.unit, required)) {
    throw new EmbodiedCarbonError(
      `The ${id} emission factor must be in ${required}, received "${String(factor.unit)}".`,
    );
  }
  return factor;
}

function checkQuantity(id: MaterialId, quantity: Quantity): number {
  const required = REQUIRED_UNITS[id].quantity;
  if (!quantity || !unitsMatch(quantity.unit, required)) {
    throw new EmbodiedCarbonError(
      `The ${id} quantity must be given in ${required}, received "${String(quantity?.unit)}". Floor area cannot be used in its place.`,
    );
  }
  if (typeof quantity.value !== "number" || !Number.isFinite(quantity.value) || quantity.value < 0) {
    throw new EmbodiedCarbonError(
      `The ${id} quantity must be a number of zero or more, received ${String(quantity.value)}.`,
    );
  }
  return quantity.value;
}

export type FactorUsed = {
  id: MaterialId;
  name: string;
  emissionFactor: number;
  unit: string;
  source: string;
  verificationStatus: string;
  dataStatus: string;
  verified: boolean;
  /** Ready-to-show label; set whenever the factor is not verified. */
  label: string | null;
};

function describeFactor(id: MaterialId, f: MaterialFactor): FactorUsed {
  const verified = f.verificationStatus === "verified";
  return {
    id,
    name: f.name,
    emissionFactor: f.emissionFactor,
    unit: f.unit,
    source: f.source,
    verificationStatus: f.verificationStatus,
    dataStatus: f.dataStatus,
    verified,
    label: verified ? null : UNVERIFIED_FACTOR_LABEL,
  };
}

export type EmbodiedCarbonResult = {
  concreteKgCO2e: number;
  steelKgCO2e: number;
  totalKgCO2e: number;
  factorsUsed: FactorUsed[];
  usesUnverifiedFactors: boolean;
  /** Set whenever any factor used is unverified. */
  notice: string | null;
};

/**
 * concrete = volume (m3) × concrete factor (kgCO2e per m3)
 * steel    = mass (kg)   × steel factor (kgCO2e per kg)
 * total    = concrete + steel
 */
export function calculateEmbodiedCarbon(
  quantities: MaterialQuantities,
  factors: MaterialFactor[] = materialFactors,
): EmbodiedCarbonResult {
  const concreteFactor = findFactor("concrete", factors);
  const steelFactor = findFactor("steel", factors);
  const concreteKgCO2e = checkQuantity("concrete", quantities?.concrete) * concreteFactor.emissionFactor;
  const steelKgCO2e = checkQuantity("steel", quantities?.steel) * steelFactor.emissionFactor;
  const factorsUsed = [describeFactor("concrete", concreteFactor), describeFactor("steel", steelFactor)];
  const usesUnverifiedFactors = factorsUsed.some((f) => !f.verified);
  return {
    concreteKgCO2e,
    steelKgCO2e,
    totalKgCO2e: concreteKgCO2e + steelKgCO2e,
    factorsUsed,
    usesUnverifiedFactors,
    notice: usesUnverifiedFactors
      ? "Illustrative result: calculated with unverified demo emission factors. Not for reporting or decisions."
      : null,
  };
}

export type EmbodiedCarbonComparison = {
  baseline: EmbodiedCarbonResult;
  alternative: EmbodiedCarbonResult;
  /** Alternative minus baseline, in kgCO2e. Negative means the alternative emits less. */
  absoluteDifferenceKgCO2e: number;
  /** Difference as a percent of the baseline. Null when the baseline total is zero. */
  percentageDifference: number | null;
  usesUnverifiedFactors: boolean;
  notice: string | null;
};

export function compareEmbodiedCarbon(
  baseline: MaterialQuantities,
  alternative: MaterialQuantities,
  factors: MaterialFactor[] = materialFactors,
): EmbodiedCarbonComparison {
  const base = calculateEmbodiedCarbon(baseline, factors);
  const alt = calculateEmbodiedCarbon(alternative, factors);
  const absoluteDifferenceKgCO2e = alt.totalKgCO2e - base.totalKgCO2e;
  return {
    baseline: base,
    alternative: alt,
    absoluteDifferenceKgCO2e,
    percentageDifference: base.totalKgCO2e === 0 ? null : (absoluteDifferenceKgCO2e / base.totalKgCO2e) * 100,
    usesUnverifiedFactors: base.usesUnverifiedFactors || alt.usesUnverifiedFactors,
    notice: base.notice ?? alt.notice,
  };
}
