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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project Architecture Rules

- **Dual-mode B2C backend architecture:** Keep `useWellbeing()` as the shared seam over two implementations: explicit local demo mode when signed out (`localStorage`, never auto-migrated) and Lovable Cloud PostgreSQL + RLS + `createServerFn` when signed in, with live AI model calls held until explicitly approved.
- **B2C-first extensibility:** Keep personal wellbeing routes and state strictly private and B2C-scoped so any future B2B organisation offering lives as a separate module with zero access to private conversations.
- **Semantic provenance tokens:** Use `src/styles.css` OKLCH tokens and badge variants (`confirmed` vs. `hypothesis` vs. `demo`) to visually separate confirmed user statements, AI hypotheses, and prototype-only demo content.
- **Consent authority:** Read the latest database-stamped explicit action per category without server caching; preference mirrors never grant processing permission, preventing bundled or stale consent.
- **Calendar dates:** Derive cloud daily keys and display labels from the stored validated profile timezone; never truncate UTC timestamps into calendar dates or rewrite historical timestamps.
- **Safety delivery:** Prepare conservative crisis guidance before I/O and show it locally before a companion request; verified parent ownership precedes privileged classified-message writes, and failed persistence never suppresses human support.
