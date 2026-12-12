import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { gridCells } from "@/data/datasets";
import { zones } from "@/data/zones";
import {
  evaluateCells,
  noIncrease,
  type CellResult,
  type ScenarioIncrease,
} from "@/lib/exposure-scenario-model";
import {
  emptyPlan,
  evaluate,
  summarise,
  type CitySummary,
  type Conditions,
  type Plan,
  type ZoneResult,
} from "@/lib/heat-model";

type ScenarioValue = {
  conditions: Conditions;
  setConditions: (c: Conditions) => void;
  selectedId: string;
  select: (id: string) => void;
  results: ZoneResult[];
  summary: CitySummary;
  updatePlan: (id: string, patch: Partial<Plan>) => void;
  applyToAll: (plan: Plan) => void;
  resetZone: (id: string) => void;
  resetAll: () => void;
  /** Heat Exposure Index: selected cell and the proposed scenario, kept apart from the dataset. */
  cellId: string;
  selectCell: (id: string) => void;
  cellResults: CellResult[];
  setIncrease: (id: string, patch: Partial<ScenarioIncrease>) => void;
  resetCell: (id: string) => void;
};

const ScenarioContext = createContext<ScenarioValue | null>(null);

export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [conditions, setConditions] = useState<Conditions>("typical");
  const [selectedId, select] = useState<string>(zones[0]?.id ?? "");
  const [plans, setPlans] = useState<Record<string, Plan>>({});
  const [cellId, selectCell] = useState<string>(gridCells[0]?.id ?? "");
  const [increases, setIncreases] = useState<Record<string, ScenarioIncrease>>({});

  const updatePlan = useCallback((id: string, patch: Partial<Plan>) => {
    setPlans((prev) => ({ ...prev, [id]: { ...(prev[id] ?? emptyPlan), ...patch } }));
  }, []);
  const applyToAll = useCallback((plan: Plan) => {
    setPlans(Object.fromEntries(zones.map((z) => [z.id, { ...plan }])));
  }, []);
  const resetZone = useCallback((id: string) => {
    setPlans((prev) => ({ ...prev, [id]: { ...emptyPlan } }));
  }, []);
  const resetAll = useCallback(() => setPlans({}), []);
  const setIncrease = useCallback((id: string, patch: Partial<ScenarioIncrease>) => {
    setIncreases((prev) => ({ ...prev, [id]: { ...(prev[id] ?? noIncrease), ...patch } }));
  }, []);
  const resetCell = useCallback((id: string) => {
    setIncreases((prev) => ({ ...prev, [id]: { ...noIncrease } }));
  }, []);

  const value = useMemo<ScenarioValue>(() => {
    const results = evaluate(zones, plans, conditions);
    return {
      conditions,
      setConditions,
      selectedId,
      select,
      results,
      summary: summarise(results),
      updatePlan,
      applyToAll,
      resetZone,
      resetAll,
      cellId,
      selectCell,
      cellResults: evaluateCells(gridCells, increases),
      setIncrease,
      resetCell,
    };
  }, [conditions, selectedId, plans, updatePlan, applyToAll, resetZone, resetAll, cellId, increases, setIncrease, resetCell]);

  return <ScenarioContext.Provider value={value}>{children}</ScenarioContext.Provider>;
}

export function useScenario(): ScenarioValue {
  const ctx = useContext(ScenarioContext);
  if (!ctx) throw new Error("useScenario must be used inside ScenarioProvider");
  return ctx;
}
