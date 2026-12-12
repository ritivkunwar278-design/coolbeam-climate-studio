import {
  coolingFor,
  formatTemp,
  heatLabel,
  summarise,
  type Conditions,
  type ZoneResult,
} from "@/lib/heat-model";

// Local, rule-based replies. No AI model is connected yet.
export const suggestedPrompts = [
  "Which zone is hottest right now?",
  "Where should we act first?",
  "What does my current plan achieve?",
  "How do trees compare with cool roofs?",
];

export function copilotReply(
  question: string,
  results: ZoneResult[],
  conditions: Conditions,
): string {
  const q = question.toLowerCase();
  const summary = summarise(results);
  const day = conditions === "heatwave" ? "a heatwave day" : "a typical summer day";

  if (/(hottest|hot spot|hotspot|worst|warmest)/.test(q)) {
    const h = summary.hottest;
    if (!h) return "There are no zones in the sample data.";
    return `On ${day}, ${h.zone.name} is the hottest zone at ${formatTemp(h.projected)} (${heatLabel(h.level)} risk). It is ${h.zone.landUse.toLowerCase()} with ${h.zone.canopy}% tree canopy.`;
  }

  if (/(first|priorit|where|recommend|focus)/.test(q)) {
    const ranked = results
      .map((r) => ({
        r,
        potential:
          coolingFor(r.zone, { canopy: 30, coolRoofs: 100, coolPavement: 100 }) - r.cooling,
      }))
      .filter((x) => x.r.level >= 3)
      .sort((a, b) => b.potential * b.r.zone.residents - a.potential * a.r.zone.residents)
      .slice(0, 3);
    if (ranked.length === 0) return "No zone is above moderate risk in the current scenario.";
    const lines = ranked.map(
      (x, i) =>
        `${i + 1}. ${x.r.zone.name}: ${formatTemp(x.r.projected)} now, up to ${x.potential.toFixed(1)}°C more cooling available for ${x.r.zone.residents.toLocaleString("en-US")} residents.`,
    );
    return `Ranked by remaining cooling potential and residents affected:\n${lines.join("\n")}`;
  }

  if (/(plan|achieve|result|impact|progress|summary)/.test(q)) {
    const planned = results.filter((r) => r.cooling > 0);
    if (planned.length === 0) {
      return `No measures are set yet. The city average is ${formatTemp(summary.avgBaseline)} on ${day}. Open Heat Intelligence, pick a zone and move the sliders to try a plan.`;
    }
    return `Your plan covers ${planned.length} of ${results.length} zones and lowers the city average from ${formatTemp(summary.avgBaseline)} to ${formatTemp(summary.avgProjected)}. ${summary.highRiskZones} zone(s) remain at high or extreme risk.`;
  }

  if (/(tree|canopy|roof|pavement|compare)/.test(q)) {
    return "In this sample model, each added percentage point of tree canopy cools a zone by about 0.08°C. Cool roofs and reflective paving scale with how much of the zone is roof or pavement, so they do most in dense, built-up zones such as Industrial East, while trees help everywhere.";
  }

  if (/(carbon|co2|emission|energy)/.test(q)) {
    return "The Carbon Optimizer estimates cooling energy and emissions for a building, and how cool roofs, shading, efficient cooling and thermostat changes reduce them. Its factors are sample values for now.";
  }

  return `I can answer questions about the sample heat scenario: the hottest zone, where to act first, what your plan achieves, or how measures compare. Right now the city average is ${formatTemp(summary.avgProjected)} on ${day}.`;
}
