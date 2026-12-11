# Kooboo Plugin Guardrails

## Dual-Mode Routing

- **Default (Remote MCP)**: Use the `kooboo` Remote MCP server for site inspection, CMS content, multilingual labels, commerce queries, domain/publish operations, diagnostics, and lightweight remote site edits.
- **Hybrid IDE Mode (`kooboo.json` / `src/` + `kb` CLI)**: When working inside a local Kooboo project (`kooboo.json`, `src/`, `.kooboo-ai/`, or `kb` CLI configured), edit code files locally and deploy with narrow `kb push <path>` or `kb push --git`. Reserve Remote MCP strictly for remote-only data (`Label`, `Content`, `Commerce`), platform lifecycle, and site verification.
- **Dual-Engine Site Lock**: In a local project, read the target environment's `siteId` from `kooboo.json` (or run `kb status --json`) first and call MCP `select_site({ siteId })` so Remote MCP and `kb` target the exact same site.
- **Protected Environment Guardrail**: Never run `kb push`, `kb prune`, `kb sync`, or destructive MCP writes against an environment marked `protected: true` in `kooboo.json` without first previewing (`--dry-run`) and obtaining explicit user confirmation.
- **Single-Ownership Rule**: Never edit the same `Page`, `View`, `Layout`, `Style`, `Script`, `Api`, or `CodeBlock` via both local `kb push` and Remote MCP—cross-editing causes silent overwrites on sync.

## Built-in Tool Invocation Protocol

- **Account-Level MCP (`/mcp`)**: Top-level tools are `list_sites`, `get_site_overview`, `create_site`, `update_site`, `delete_site`, `set_site_mcp`, `select_site`, `function_discover`, `use_function`, `run_function`, `load_skill`, and `read_skill_resource`.
- Call `list_sites` and `select_site` (or pass an explicit `siteId`) before invoking site-scoped functions via `function_discover`, `use_function`, or `run_function`. When connected directly to a standalone site `/_mcp` endpoint, site context is already bound.
- For discoverable built-in and custom `k_*` functions, always follow the three-step sequence:
  1. `function_discover` to locate functions by task tags (`Development`, `SiteObjects`, `Content`, `Database`, `Media`, `Settings`, `Commerce`, `Core`, `History`, `Analytics`, `ApplicationLog`, `Browser`, `Frontend`).
  2. `use_function` to retrieve the exact `InputSchema` and `ReturnSchema`.
  3. `run_function({ "name": "<function_name>", "arguments": { ... } })` with schema-valid arguments.
- Never invoke discovered functions as top-level MCP tools unless they appear directly in `tools/list`.

## Core Kooboo Platform Red Lines

1. **Synchronous KScript Only**: KScript executes synchronously on the server. Never use `async`, `await`, or `Promise` in KScript, APIs, or CodeBlocks.
2. **Verify Schemas & APIs First**: Always inspect real `get_content_schema` / `get_site_content_schema`, `list_database_table`, and `read_kscript_declarations` (or local `kooboo.d.ts`) before writing code or content. Never guess field names or `k.*` signatures.
3. **Preserve Embedded Objects**: Inline `<script>`, `<style>`, and `<script env="server">` blocks appear as `isEmbedded: true` entries in `list_site_object`. Never delete them via `delete_site_object`; edit them inside their owning Page/View/Layout.
4. **Verify Before Concluding**: After mutating site objects or code, run `verify_site_changes` (or `kb check` / local build checks in CLI mode) and fix any reported errors before reporting completion.
