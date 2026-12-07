---
name: kooboo-cli-hybrid
description: Coordinate local Kooboo CLI (`kb`) file workflows with Remote MCP—enforcing single-ownership boundaries for `src/`, `kb pull type`, narrow `kb push`, and `.kooboo-ai/` project specs.
---

# Kooboo CLI + Remote MCP Hybrid Workflow

Activate this skill whenever working inside a local Kooboo repository (contains `src/`, `package.json`, `.kooboo-ai/`, or `kb` / `kooboo-cli` configuration), or when building complex SPAs and multi-file projects in a coding IDE.

## 1. Project Discovery First

1. Inspect `package.json`, `tsconfig.json` (if present), and the `src/` directory layout.
2. If `.kooboo-ai/README.md` exists, read it and relevant `.kooboo-ai/specs/` or `rules/` **before** making edits—project specs override generic defaults.
3. Refresh server type definitions when KScript/site types change:
   ```bash
   kb pull type
   ```

## 2. Strict Single-Ownership Boundary

Never cross-write the same object from both local files and Remote MCP:

| Asset Category | Authoritative Channel | Never Use |
| :--- | :--- | :--- |
| `Page`, `View`, `Layout`, `Style`, `Script`, `Api`, `CodeBlock`, SPA bundles | Local `src/` files + `kb push` | Remote MCP `create_page` / `update_text_object` |
| `Label`, `Content`, `Commerce`, site diagnostics & logs | Remote MCP (`kooboo`) | Local `src/` file edits |

Mixing channels on the same object causes `kb sync` / `kb push` and MCP writes to silently overwrite each other.

## 3. Essential `kb` CLI Commands

- **Check config / environment**: `kb config` (reads `.env` with `KOOBOO_SITE_URL`, `KOOBOO_USERNAME`, `KOOBOO_PASSWORD`; never print credentials in final replies).
- **Pull selectively**:
  ```bash
  kb pull type
  kb pull src/api
  kb pull src/view/common/header.html
  ```
- **Push narrowly**: Always prefer narrow file targets over broad pushes unless full sync is explicitly requested:
  ```bash
  kb push src/api/v1/auth.ts
  kb push src/css/app.main.css
  ```
- **Caution on `kb sync` / `pnpm dev`**: `pnpm dev` often runs `kb sync`, which watches local files and mutates the remote Kooboo site continuously. Confirm user intent before running `kb push` or `kb sync`.

## 4. Hybrid Build & Verification Loop

1. Write frontend SPA / SSR templates and synchronous KScript APIs under `src/`.
2. Run local build/typecheck (`pnpm build`, `tsc`, etc.) if configured.
3. Push only changed paths via `kb push <path>`.
4. Use Remote MCP (`verify_site_changes` or read-only checks) to confirm remote site integrity and inspect remote Content/Labels needed by the templates.
