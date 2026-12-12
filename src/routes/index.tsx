import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Flame, Leaf, MessagesSquare, ThermometerSun, Trees, Users } from "lucide-react";
import { HeatGrid, HeatLegend } from "@/components/coolbeam/heat-grid";
import { useScenario } from "@/components/coolbeam/scenario-context";
import { IllustrativeBadge, Panel, PanelTitle, StatCard } from "@/components/coolbeam/ui-bits";
import { conditionOptions, formatNumber, formatTemp, heatLabel } from "@/lib/heat-model";

const description =
  "See where a city overheats, test cooling measures zone by zone and estimate the carbon saved, using illustrative sample data.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CoolBeam AI — Urban Heat & Carbon Optimizer" },
      { name: "description", content: description },
      { property: "og:title", content: "CoolBeam AI — Urban Heat & Carbon Optimizer" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const sections = [
  {
    to: "/heat",
    title: "Heat Intelligence",
    text: "Pick a zone on the city grid, add trees, cool roofs or reflective paving and watch the temperature respond.",
    icon: ThermometerSun,
  },
  {
    to: "/carbon",
    title: "Carbon Optimizer",
    text: "Estimate a building's cooling energy and emissions, then see what each efficiency measure removes.",
    icon: Leaf,
  },
  {
    to: "/copilot",
    title: "AI Climate Copilot",
    text: "Ask plain-language questions about the current scenario and get an answer grounded in the sample data.",
    icon: MessagesSquare,
  },
] as const;

function Index() {
  const { results, summary, conditions } = useScenario();
  const dayLabel = conditionOptions.find((c) => c.value === conditions)?.label ?? "";
  const hottest = summary.hottest;

  return (
    <div className="space-y-8">
      <section className="bg-hero rounded-3xl border p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
          <div className="min-w-0">
            <IllustrativeBadge label="Prototype · illustrative data" />
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              Cooler streets, lower carbon, one plan.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              CoolBeam AI helps city teams find heat hotspots, compare cooling measures and
              understand the carbon effect of each choice.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/heat"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Explore the heat grid
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                to="/carbon"
                className="inline-flex items-center rounded-full border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                Estimate carbon savings
              </Link>
            </div>
          </div>
          <div className="min-w-0 rounded-2xl border bg-card p-4 shadow-card sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="min-w-0 truncate text-sm font-semibold text-foreground">
                City grid · {dayLabel}
              </p>
              <IllustrativeBadge />
            </div>
            <HeatGrid results={results} compact />
          </div>
        </div>
      </section>

      <section aria-label="Current scenario" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="City average surface temperature"
          value={formatTemp(summary.avgProjected)}
          detail={`Baseline ${formatTemp(summary.avgBaseline)}`}
          icon={<ThermometerSun className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label="Hottest zone"
          value={hottest ? hottest.zone.name : "—"}
          detail={hottest ? `${formatTemp(hottest.projected)} · ${heatLabel(hottest.level)} risk` : ""}
          icon={<Flame className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label="Zones at high or extreme risk"
          value={`${summary.highRiskZones} of ${results.length}`}
          detail={`${formatNumber(summary.highRiskResidents)} residents affected`}
          icon={<Users className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label="Average cooling from your plan"
          value={`−${summary.avgCooling.toFixed(1)}°C`}
          detail="Set measures in Heat Intelligence"
          icon={<Trees className="size-4" aria-hidden="true" />}
        />
      </section>

      <section aria-label="Sections" className="grid gap-4 md:grid-cols-3">
        {sections.map((s) => (
          <Link
            key={s.to}
            to={s.to}
            className="group rounded-2xl border bg-card p-6 shadow-card transition-colors hover:border-teal"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
              <s.icon className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Open
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>

      <Panel>
        <PanelTitle title="How to read the grid" hint="Colours show the surface temperature band for each zone." />
        <HeatLegend />
      </Panel>
    </div>
  );
}
