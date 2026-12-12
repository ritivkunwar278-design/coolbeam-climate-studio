<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Sample data lives in `src/data/`, calculation logic in pure functions in `src/lib/*-model.ts` with tests in `src/test/`; keeps models swappable for real data sources later.
- Proposed Heat Exposure Index scenarios are per-cell increases held in `ScenarioProvider` and applied by `src/lib/exposure-scenario-model.ts`; dataset cells are never mutated, so baseline is always recoverable.
- Heat scenario state is shared through `ScenarioProvider` (`src/components/coolbeam/scenario-context.tsx`), mounted in `__root.tsx`; every section reads the same plan.
- Reusable app UI (panels, badges, range and segmented controls, heat grid) lives in `src/components/coolbeam/`; routes compose these rather than restyling inline.
- Heat band colours are the `--heat-1..5` tokens in `src/styles.css`; never hard-code heat colours in components.
- The heat exposure screening index lives in `src/lib/engine.ts` (user-named file, exception to the `*-model.ts` naming); UI imports it and never re-implements the formula.
- AI calls go through `@lovable.dev/ai-gateway` in `src/lib/*.server.ts` only, reached via server routes under `src/routes/api/`; request/response schemas sit in a client-safe sibling `.ts`. Keeps the key and prompts off the browser.
- `/api/climate-advice` always answers JSON `{ ok: true, ... }` or `{ ok: false, error: { code, message, retryable } }`; the frontend branches on `ok`, never on raw provider errors.
- The climate-advice AI call has a user-requested timeout (overrides the gateway's run-to-completion default); keep it unless the user says otherwise.
