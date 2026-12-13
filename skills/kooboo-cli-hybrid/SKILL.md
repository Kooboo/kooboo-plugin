---
name: kooboo-cli-hybrid
description: Coordinate local Kooboo CLI (`kb`) file workflows with Remote MCP—enforcing kooboo.json site alignment, protected-environment guardrails, single-ownership boundaries for local assets, offline `kb preflight`, narrow `kb push`, `.kooboo-ai/` project specs, and SSR/SPA/KScript references.
---

# Kooboo CLI + Remote MCP Hybrid Workflow

Activate this skill whenever working inside a local Kooboo repository (`kooboo.json`, `src/`, `package.json`, `.kooboo-ai/`, or `kb` CLI setup), or when building multi-file sites and React/Vue/Vite SPAs in an IDE with terminal access.

> - If the current client has no terminal or `kb` CLI is unavailable, degrade gracefully to pure Remote MCP (`kooboo-site-dev`) for lightweight edits and inform the user of local build limitations.
> - For remote CMS `Content`, multilingual `Label`, `culture`/`hreflang` routing, `Commerce`, or `FormValues`, load `kooboo-cms-i18n`.

## 1. Core Design & Dual-Engine Alignment

1. **Inspect local files & `.kooboo-ai/` specs first**: Read `package.json`, `tsconfig.json`, `kooboo.json`, and list `src/`. If `.kooboo-ai/README.md` exists, read it and relevant `.kooboo-ai/specs/` or `rules/` **before** editing—project specs override generic defaults.
2. **Lock MCP and CLI to the exact same site**: Run `kb status --json` (or read the active environment in `kooboo.json`) to obtain `siteId`, and call Remote MCP `select_site({ siteId })` before invoking site-scoped MCP functions.
3. **Authentication & multi-env**: Prefer OAuth login (`kb login` -> `~/.kooboo/auth.json`) + `kooboo.json` (`kb init`, `kb env list/add/use`). Legacy `.env` is fallback-only; never print tokens or passwords in replies.
4. **No `<k-data>` by default**: Local CLI SSR uses `<script env="server">` + synchronous KScript unless the user or `.kooboo-ai/` spec explicitly requires `<k-data>`.
5. **Refresh KScript & site schema declarations**: Run `kb pull type` (refreshes both `kooboo.d.ts` and `kooboo-schema.d.ts`) or `kb pull schema` (also refreshes `label.json`) whenever remote KScript, SQLite/DB tables, or Content types/folders change.

## 2. Progressive-Disclosure Reference Map

Before generating non-trivial code in an unfamiliar area, read only the minimal relevant reference inside this skill:

| Task / Question | Reference Document |
| :--- | :--- |
| CLI auth (`kb login`), `kooboo.json`, `preflight`, `push`, `deploy`, `check`, `prune`, `setup` | [references/cli-workflow.md](./references/cli-workflow.md) |
| Exact directory mapping, `@k-url` / `@k-canonical`, `@jobConfig`, `mcp-tools`, `.pushignore` | [references/resource-and-compiler.md](./references/resource-and-compiler.md) |
| Choosing SSR vs Local SPA; SSR layouts, views & binding modes | [references/ssr-templates.md](./references/ssr-templates.md) |
| Local Vite/Vue/React SPA build (`scripts/build-kooboo.mjs`), `@k-url` & routing | [references/local-spa.md](./references/local-spa.md) |
| Synchronous KScript (`Api`, `CodeBlock`, `Job`), SQLite & on-demand `k.*` lookup | [references/kscript-backend.md](./references/kscript-backend.md) |
| Inspecting unfamiliar repos, `.kooboo-ai/` specs & 4-layer debugging | [references/project-specs-and-debug.md](./references/project-specs-and-debug.md) |
| Bootstrapping `.kooboo-ai/` spec templates | [templates/project-spec/README.md](./templates/project-spec/README.md) |

## 3. Strict Single-Ownership Boundary

Never cross-write the same object from both local files and Remote MCP:

| Asset Category | Authoritative Channel | Never Use |
| :--- | :--- | :--- |
| `src/` (`Page`, `View`, `Layout`, `Style`, `Script`, `Api`, `CodeBlock`, `PageScript`, `Job`, `Module`) + root `images/`, `content-file/`, `mcp-tools/` + SPA bundles | Local files + `kb push` / `kb deploy` | Remote MCP `create_page` / `update_text_object` |
| `Label` (`label.json`) & CMS `Content` (`content/_schema/`, `content/data/`) | Remote MCP (`kooboo_mcp`) OR explicit `kb label` / `kb content` | Default `kb push all` (nor mixing simultaneous CLI + MCP writes) |
| `Commerce`, `FormValues`, domains, publish status, server logs, diagnostics & runtime verification | Remote MCP (`kooboo_mcp`) | Editing remote-only runtime data locally |

Mixing channels on the same object causes `kb push` / `kb sync` and MCP writes to silently overwrite each other.

## 4. Safe Preflight, Protected Guardrails & Verification Loop

1. Author frontend SSR/SPA assets and synchronous KScript locally.
2. Run offline static + red-line checks first:
   ```bash
   kb preflight --json
   ```
   Fix any reported `error` (`kscript/no-async`, `kscript/no-await`, `kscript/no-promise`, `kscript/no-invented-req-services`, `html/no-local-asset-prefix`, `compile/prepare-failed`, `config/no-plaintext-secrets`) before pushing. Run project build/typecheck (`pnpm build` / `tsc --noEmit`) when configured.
3. **Protected environments (`protected: true` in `kooboo.json`)**:
   - Read-only and dry-run commands (`kb status --json`, `kb pull`, `kb read`, `kb log`, `kb check`, `kb push --dry-run --json`, `kb deploy --dry-run`, `kb prune`) are safe.
   - Never pass `--allow-protected` or run `kb sync` / `kb prune --yes` without previewing diffs first and obtaining explicit user confirmation.
4. **Push narrowly** (unchanged text and binary files are automatically skipped by `kb push` without creating phantom server logs):
   ```bash
   kb push src/api/orders.ts --dry-run --json
   kb push src/api/orders.ts --json
   ```
5. Close with Remote MCP verification (`verify_site_changes` passing explicit `artifacts: [{ objectType, nameOrId }]` and checking `checkedArtifacts`, plus `query_code_logs`, `read_site_diagnostics`, `take_screenshot` + `read_image`) as appropriate.
