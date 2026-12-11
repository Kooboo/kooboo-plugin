---
name: kooboo-cli-hybrid
description: Coordinate local Kooboo CLI (`kb`) file workflows with Remote MCP—enforcing kooboo.json site alignment, protected-environment guardrails, single-ownership boundaries for `src/`, narrow `kb push`, and `.kooboo-ai/` project specs.
---

# Kooboo CLI + Remote MCP Hybrid Workflow

Activate this skill whenever working inside a local Kooboo repository (contains `kooboo.json`, `src/`, `package.json`, `.kooboo-ai/`, or `kb` / `kooboo-cli` configuration), or when building complex SPAs and multi-file projects in a coding IDE with terminal access.

> If the current client has no terminal or `kb` CLI is unavailable, degrade gracefully to pure Remote MCP (`kooboo-site-dev`) for lightweight edits and inform the user of local build limitations.

## 1. Project Discovery & Dual-Engine Alignment

1. Inspect `kooboo.json` (if present), `package.json`, `tsconfig.json`, and the `src/` directory layout.
   - `kooboo.json` maps environments (`dev`, `acc`, `prod`, etc.) to `siteId`, `siteUrl`, and `protected` flags without storing secrets; credentials live in user-level auth or legacy `.env`.
2. **Lock MCP and CLI to the same site**: Read the active environment's `siteId` from `kooboo.json` (or run `kb status --json` when supported) and call Remote MCP `select_site({ siteId })` before invoking any site-scoped MCP function.
3. If `.kooboo-ai/README.md` exists, read it and relevant `.kooboo-ai/specs/` or `rules/` **before** making edits—project specs override generic defaults.
4. Refresh server type definitions when KScript/site types change:
   ```bash
   kb pull type
   ```

## 2. Strict Single-Ownership Boundary

Never cross-write the same object from both local files and Remote MCP:

| Asset Category | Authoritative Channel | Never Use |
| :--- | :--- | :--- |
| `Page`, `View`, `Layout`, `Style`, `Script`, `Api`, `CodeBlock`, `Job`, `Module`, `mcp-tools`, SPA bundles | Local `src/` files + `kb push` / `kb deploy` | Remote MCP `create_page` / `update_text_object` |
| `Label`, `Content`, `Commerce`, site diagnostics, logs & verification | Remote MCP (`kooboo`) | Local `src/` file edits |

Mixing channels on the same object causes `kb sync` / `kb push` and MCP writes to silently overwrite each other.

## 3. Essential `kb` CLI Commands & Guardrails

- **Protected environments (`protected: true` in `kooboo.json`)**:
  - Read-only commands (`kb pull`, `kb read`, `kb log`, `kb check`, `--dry-run`) are safe.
  - Never run `kb push`, `kb prune`, or `kb sync` against a `protected: true` environment without previewing changes first and getting explicit user confirmation.
- **Check config / environment**: `kb config` (or `kb status --json` when available; never print credentials or tokens in replies).
- **Pull selectively**:
  ```bash
  kb pull type
  kb pull src/api
  kb pull src/view/common/header.html
  ```
- **Read single remote resources & server logs**:
  ```bash
  kb read <target> --raw
  kb log --json
  kb check --format json
  ```
- **Push narrowly**: Prefer narrow file targets or Git-tracked changes over broad pushes:
  ```bash
  kb push src/api/v1/auth.ts
  kb push src/css/app.main.css
  kb push --git
  ```
- **Caution on `kb sync` / `pnpm dev`**: `pnpm dev` often runs `kb sync`, which watches local files and mutates the remote Kooboo site continuously. Confirm user intent before running `kb push` or `kb sync`.

## 4. Hybrid Build & Verification Loop

1. Write frontend SPA / SSR templates and synchronous KScript APIs under `src/`.
2. Run local build/typecheck (`pnpm build`, `tsc --noEmit`, etc.) if configured.
3. Push only changed paths via `kb push <path>` or `kb push --git`.
4. Use Remote MCP (`verify_site_changes`, `read_site_diagnostics`, `take_screenshot`, or read-only checks) to confirm remote site integrity and inspect remote Content/Labels needed by the templates.
