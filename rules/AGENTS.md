# Kooboo Plugin Guardrails

## Dual-Mode Routing

- **Default (Remote MCP)**: Use the `kooboo_mcp` (or `kooboo`) Remote MCP server for site inspection, CMS content, multilingual labels, commerce queries, domain/publish operations, diagnostics, and lightweight remote site edits.
- **Hybrid IDE Mode (`kooboo.json` / `src/` + `kb` CLI)**: When working inside a local Kooboo project (`kooboo.json`, `src/`, `.kooboo-ai/`, or `kb` CLI configured), edit code files locally, run `kb preflight --json`, preview with `--dry-run`, and deploy with narrow `kb push <path1> <path2>` or `kb push --git`. Reserve Remote MCP strictly for remote-only data (`Label`, `Content`, `Commerce`, `FormValues`), platform lifecycle, and site verification.
- **Dual-Engine Site Lock**: In a local project, read the target environment's `siteId` from `kooboo.json` (or run `kb status --json`) first and call MCP `select_site({ siteId })` so Remote MCP and `kb` target the exact same site.
- **Protected Environment & Read-Only Guardrails**: Never run `kb push`, `kb prune`, `kb sync`, `kb deploy`, or destructive MCP writes against an environment marked `protected: true` in `kooboo.json` without first previewing (`--dry-run`) and obtaining explicit user confirmation. If a site has MCP read-only protection enabled (`mcpReadOnly: true`, returning `site_read_only`), do not attempt MCP workarounds—route approved production changes through `kb deploy` or Kooboo Web Admin.
- **Single-Ownership Rule**: Never edit the same `Page`, `View`, `Layout`, `Style`, `Script`, `Api`, `CodeBlock`, `Job`, `Module`, `mcp-tools`, `images`, or `content-file` object via both local `kb push` and Remote MCP—cross-editing causes silent overwrites on sync.

## Built-in Tool Invocation Protocol

- **Account-Level MCP (`/mcp`)**: Top-level tools are `list_sites`, `get_site_overview`, `create_site`, `clone_site`, `update_site`, `delete_site`, `set_site_mcp`, `select_site`, `function_discover`, `use_function`, `run_function`, `load_skill`, and `read_skill_resource`. When a user has zero sites, search starter templates via `TemplateMarket` (`search_templates` / `get_template_detail`) and pass `templateId` to `create_site({ name, templateId })`.
- Call `list_sites` and `select_site` (or pass an explicit `siteId`) before invoking site-scoped functions via `function_discover`, `use_function`, or `run_function`. When connected directly to a standalone site `/_mcp` endpoint, site context is already bound.
- For discoverable built-in and custom `k_*` functions, always follow the three-step sequence (exact top-level parameter shapes):
  1. `function_discover({ "tags": ["SiteObjects"] })` to locate functions by task tags (`Development`, `SiteObjects`, `Content`, `Database`, `Media`, `Settings`, `Commerce`, `Core`, `History`, `Analytics`, `ApplicationLog`, `Browser`, `Frontend`, `TemplateMarket`).
  2. `use_function({ "names": ["<function_name>"] })` to retrieve the exact `InputSchema` and `ReturnSchema`.
  3. `run_function({ "name": "<function_name>", "arguments": { ... } })` with schema-valid arguments.
- Never invoke discovered functions as top-level MCP tools unless they appear directly in `tools/list`.
- **Remote `load_skill` / `read_skill_resource` Boundary**: Do **not** call `load_skill("kooboo-coding")` to drive external IDE or `kb` CLI tasks (its entry workflow targets Kooboo's web chatbox and web-only tools such as `run_subagent`, `read_editor_tool`, and `ask_user_input`). Follow the bundled plugin skills (`kooboo-site-dev`, `kooboo-cms-i18n`, `kooboo-cli-hybrid`) instead, and call `read_skill_resource({ "skillName": "kooboo-coding", "resourceName": "references/K-Script/..." })` only on-demand to look up specialized `k.*` module signatures not covered in local `kooboo.d.ts` or plugin references.
- **Ephemeral Browser Inspection**: When visually inspecting a page via MCP without polluting the site's Media Library, pass `ephemeral: true` to `take_screenshot({ "url": "/", "ephemeral": true })` (allowed even on `mcpReadOnly: true` sites; or read `list_error_logs` under `Analytics` for backend errors).

## Core Kooboo Platform Red Lines

1. **Synchronous KScript Only**: KScript executes synchronously on the server. Never use `async`, `await`, or `Promise` in KScript, APIs, CodeBlocks, Jobs, or `mcp-tools`.
2. **Verify Schemas & APIs First**: Always inspect real `get_content_schema` / `get_site_content_schema`, `list_database_table` -> `get_database_table({ name })`, and `read_kscript_declarations` (or local `kooboo.d.ts`) before writing code or content. Never guess field names or `k.*` signatures.
3. **Preserve Embedded Objects**: Inline `<script>`, `<style>`, and `<script env="server">` blocks appear as `isEmbedded: true` entries in `list_site_object`. Never delete them via `delete_site_object`; edit them inside their owning Page/View/Layout.
4. **Verify Before Concluding**: After mutating site objects or code, run `verify_site_changes({ "artifacts": [{ "objectType": "...", "nameOrId": "..." }] })` or bulk `verify_site_changes({ "scope": "all" })` and confirm `checkedArtifacts` covers your targets (omitting both `artifacts` and `scope: "all"` outside a tracked web-chatbox conversation fails with `PF-VERIFICATION-TARGET-001`, or may check zero objects on older servers; in CLI mode also run `kb preflight --json` + `kb check --level 3 --summary-only --json` / local build checks) and fix any reported errors before reporting completion.
