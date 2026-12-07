# Kooboo Plugin Guardrails

## Dual-Mode Routing

- **Default (Remote MCP)**: Use the `kooboo` Remote MCP server for site inspection, CMS content, multilingual labels, commerce queries, and lightweight remote site edits.
- **Hybrid IDE Mode (`src/` + `kb` CLI)**: When working inside a local Kooboo project (`src/`, `.kooboo-ai/`, or `kb` CLI configured), edit code files locally and deploy with narrow `kb push <path>`. Reserve Remote MCP strictly for remote-only data (`Label`, `Content`, `Commerce`) and site verification.
- **Single-Ownership Rule**: Never edit the same `Page`, `View`, `Layout`, `Style`, `Script`, `Api`, or `CodeBlock` via both local `kb push` and Remote MCP—cross-editing causes silent overwrites on sync.

## Built-in Tool Invocation Protocol

- Call basic tools (`get_site_info`, `verify_site_changes`, `function_discover`, `use_function`) and custom `k_*` site tools directly.
- For discoverable built-in tools, always follow the three-step sequence:
  1. `function_discover` to locate the tool name.
  2. `use_function` to retrieve its exact input schema.
  3. `run_function({ "name": "<tool_name>", "arguments": { ... } })` with schema-valid arguments.
- Never invoke discovered built-in tools as top-level MCP tools unless they appear directly in `tools/list`.

## Core Kooboo Platform Red Lines

1. **Synchronous KScript Only**: KScript executes synchronously on the server. Never use `async`, `await`, or `Promise` in KScript, APIs, or CodeBlocks.
2. **Verify Schemas & APIs First**: Always inspect real `get_content_schema` / `get_site_content_schema`, `list_database_table`, and `read_kscript_declarations` (or local `kooboo.d.ts`) before writing code or content. Never guess field names or `k.*` signatures.
3. **Preserve Embedded Objects**: Inline `<script>`, `<style>`, and `<script env="server">` blocks appear as `isEmbedded: true` entries in `list_site_object`. Never delete them via `delete_site_object`; edit them inside their owning Page/View/Layout.
4. **Verify Before Concluding**: After mutating site objects or code, run `verify_site_changes` (or `preflight` checks in local CLI mode) and fix any reported errors before reporting completion.
