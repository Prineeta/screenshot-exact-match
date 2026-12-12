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

- All landing-page copy lives in `src/config/landingContent.ts` (`LANDING_CONTENT`); page components only lay it out. Why: copy is edited in one place.
- Case content (setups, clues, keyword topics, solutions) lives in `src/data/scenarios.ts`; components never hard-code case text. Why: new cases need no UI change.
- UI talks to the witness only through `askWitness` / `gradeQuestion` in `src/services/inquiryEngine.ts`; `AI_ENGINE_MODE` picks mock or live, both returning `InquiryResponse`. Why: switching engines needs zero UI changes. Energy costs come from `ENERGY_COST`, never from a model reply.
- Game rules are pure functions in `src/state/gameLogic.ts` and parent metrics in `src/lib/parentMetrics.ts`, covered by `src/test/deducto-rules.test.ts`; `src/state/DeductoProvider.tsx` (mounted in `__root.tsx`) holds the in-memory session shared by the play and parent routes. Why: the dashboard must reflect live play across tabs.
- The three views are routes (`/`, `/play`, `/parent`), not `src/pages` files. Why: the stack uses file-based routing.
- Colors come from tokens in `src/styles.css` (signal colors have `-soft` and `-ink` shades; the play console's skin sets `--skin*` via `data-skin`). Why: no hard-coded color classes in components.

- Keep the legacy signal token names mapped to the approved earthy palette; all views share forest surfaces, cream and coral. Why: palette updates must remain consistent without changing game rules.
- Parent learning highlights describe general thinking habits and display existing report scores, never invented case percentages or deductions. Why: parents need understandable, data-grounded progress.
