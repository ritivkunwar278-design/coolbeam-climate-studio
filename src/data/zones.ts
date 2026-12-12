// Illustrative sample data only. None of these figures are measurements.
export type Zone = {
  id: string;
  name: string;
  landUse: string;
  /** Afternoon surface temperature on a typical summer day, in °C. */
  baseTemp: number;
  /** Existing tree canopy cover, in percent. */
  canopy: number;
  /** Share of the zone covered by roofs (0–1). */
  roofShare: number;
  /** Share of the zone covered by paved surfaces (0–1). */
  pavedShare: number;
  residents: number;
};

export const zones: Zone[] = [
  { id: "a1", name: "Old Market", landUse: "Dense retail", baseTemp: 44.2, canopy: 6, roofShare: 0.45, pavedShare: 0.42, residents: 8200 },
  { id: "a2", name: "Riverside", landUse: "Mixed residential", baseTemp: 36.8, canopy: 24, roofShare: 0.28, pavedShare: 0.25, residents: 11400 },
  { id: "a3", name: "Central Station", landUse: "Transport hub", baseTemp: 46.5, canopy: 4, roofShare: 0.38, pavedShare: 0.5, residents: 3100 },
  { id: "b1", name: "Industrial East", landUse: "Warehousing", baseTemp: 48.1, canopy: 3, roofShare: 0.5, pavedShare: 0.4, residents: 1500 },
  { id: "b2", name: "University Quarter", landUse: "Campus", baseTemp: 39.4, canopy: 18, roofShare: 0.3, pavedShare: 0.3, residents: 9600 },
  { id: "b3", name: "Harbour Yard", landUse: "Logistics", baseTemp: 43.0, canopy: 5, roofShare: 0.35, pavedShare: 0.48, residents: 2400 },
  { id: "c1", name: "Northfield Homes", landUse: "Low-rise housing", baseTemp: 40.6, canopy: 14, roofShare: 0.34, pavedShare: 0.28, residents: 14800 },
  { id: "c2", name: "Greenbelt Park", landUse: "Parkland", baseTemp: 32.9, canopy: 52, roofShare: 0.05, pavedShare: 0.1, residents: 900 },
  { id: "c3", name: "Tech Campus", landUse: "Offices", baseTemp: 41.7, canopy: 10, roofShare: 0.4, pavedShare: 0.36, residents: 4300 },
];
