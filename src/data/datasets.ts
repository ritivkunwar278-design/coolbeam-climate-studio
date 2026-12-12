// Typed access to the local illustrative JSON datasets.
import gridCellsJson from "./grid-cells.json";
import materialsJson from "./materials.json";

export type GridCell = {
  id: string;
  name: string;
  dataStatus: string;
  /** Percent, 0–100. */
  builtUpDensity: number;
  /** Percent, 0–100. */
  imperviousCoverage: number;
  /** Percent, 0–100. */
  treeCanopy: number;
  /** Percent, 0–100. */
  coolRoofCoverage: number;
  concreteVolumeM3: number;
  steelMassKg: number;
};

export type MaterialFactor = {
  id: string;
  name: string;
  quantityField: string;
  emissionFactor: number;
  unit: string;
  source: string;
  geography: string;
  lifecycleBoundary: string;
  verificationStatus: string;
  dataStatus: string;
};

export const percentageFields = [
  "builtUpDensity",
  "imperviousCoverage",
  "treeCanopy",
  "coolRoofCoverage",
] as const;

export const quantityFields = ["concreteVolumeM3", "steelMassKg"] as const;

export const gridCells: GridCell[] = gridCellsJson.cells;
export const gridCellsMetadata = gridCellsJson.metadata;
export const materialFactors: MaterialFactor[] = materialsJson.materials;
export const materialsMetadata = materialsJson.metadata;
