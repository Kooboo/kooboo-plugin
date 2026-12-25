---
name: kooboo-site-dev
description: Build, inspect, edit, and verify Kooboo websites via Remote MCP—covering site orientation, SSR vs client Vue CDN vs local SPA routing, synchronous KScript contracts, safe patch editing, history rollback, analytics, and verification closure.
---

# Kooboo Site Development (Remote MCP)

Use this skill when creating, modifying, inspecting, or debugging Kooboo site structures, pages, views, layouts, styles, scripts, APIs, or CodeBlocks over Remote MCP.

> - If the current workspace is a local `kb` CLI project (contains `kooboo.json`, `src/`, or `.kooboo-ai/`), load `kooboo-cli-hybrid` first and keep code edits in local files instead of mutating Page/View/Code objects via MCP.
> - For CMS `Content`, multilingual `Label` updates, `culture` resolution / `hreflang`, `Commerce`, or `FormValues`, load `kooboo-cms-i18n`.

## 1. Site Orientation (Read First)

Before writing any code or creating objects:
1. On account-level MCP, call `list_sites` and `select_site` to bind the target working site (or read `siteId` from `kooboo.json`), then call `get_site_overview` (on standalone `/_mcp`, `get_site_info` is exposed directly in `tools/list`).
2. **Zero-site / starter template flow**: When the user wants a new site from an official template, discover `TemplateMarket` tools (`search_templates`, `get_template_detail`) via `function_discover` -> `use_function` -> `run_function`, then call `create_site({ name, templateId })`. Adapt imported templates in place:
   - Inspect and preserve the template's native `Layout`, `View`, and CSS design tokens rather than rewriting from scratch.
   - Update brand copy, navigation, images, and contact/inquiry forms in place via targeted patches.
   - Wire any dynamic CMS lists or multilingual labels cleanly while matching existing bindings.
   - Before delivery, audit pages and views to confirm zero leftover demo names, placeholder emails/phones, or broken asset links.
3. Discover site functions via `function_discover` -> `use_function` -> `run_function`: call `list_site_object` (`tags: ["SiteObjects"]`) and `read_object_text` to match existing conventions, layouts, CSS tokens, and routes.
4. If writing backend logic or server scripts, inspect real declarations via `read_kscript_declarations` (`function_discover` -> `use_function` -> `run_function`).

## 2. Frontend Architecture Selection

Choose the rendering route intentionally per page or application:

| Use Case | Recommended Route | Key Rules |
| :--- | :--- | :--- |
| Public marketing pages, SEO content, blogs, product catalogs | **SSR** (`Page` / `View` / `Layout`) | Read [references/ssr-and-kscript.md](./references/ssr-and-kscript.md) before authoring templates. Fetch server data with `<script env="server">` + synchronous KScript; avoid `<k-data>` unless the site already uses it. |
| Lightweight no-build interactive widgets/tools over pure MCP | **Client-Rendered Vue 3 CDN / Import-Map** + **Thin KScript APIs** | Run Vue 3 directly in Kooboo `Page`/`Script`/`Style` and call JSON endpoints in `Api` objects; fetch `read_skill_resource({ "skillName": "kooboo-coding", "resourceName": "references/Frontend/cdn-vue/index.md" })` if needed. |
| Full multi-file projects, Vite/React/Vue bundled SPAs | **Local SPA** (`kb` CLI) | Switch to `kooboo-cli-hybrid` and build under `frontend/` -> `src/` via `kb push`. |

## 3. Synchronous KScript & On-Demand `read_skill_resource` Rules

- **Strictly synchronous**: Kooboo KScript executes synchronously on the server. **Never write `async`, `await`, or `Promise`** in `Api`, `CodeBlock`, `PageScript`, or `<script env="server">` blocks.
- **Verify `k.*` APIs**: Never invent `k.*` helper methods or signatures from memory. Check `read_kscript_declarations` first; for specialized `k.*` modules (e.g., `k.mail`, `k.payment`, `k.net.http`), call `read_skill_resource({ "skillName": "kooboo-coding", "resourceName": "references/K-Script/<module>.md" })` on demand.
- **Avoid web-chatbox-only flows**: Do **not** call `load_skill("kooboo-coding")` to replace this skill—its entry prompt references Kooboo web-chatbox-only tools (`run_subagent`, `read_editor_tool`, `ask_user_input`) unavailable in external IDEs.
- **Database & Content safety**: Check table names and columns (`list_database_table` -> `get_database_table({ name })`) and ContentType schemas (`get_content_schema`) before querying or writing.

## 4. Safe Editing & Embedded Asset Protection

- **Prefer targeted patches**: When updating existing `Page`, `View`, `Layout`, `Style`, `Script`, `Api`, or `CodeBlock` objects, read with `read_object_text(includeDetails=true)` first and patch via `update_text_object` using `expectedRevision` and `matchMode: "Exact"`. Avoid blind full-file overwrites.
- **Never delete `isEmbedded: true` entries**: Inline `<script>`, `<style>`, and `<script env="server">` blocks inside Pages/Views/Layouts are indexed as `isEmbedded: true` objects (often with empty `name` and no `url`). Never treat them as orphans or pass them to `delete_site_object`—edit them within their parent Page/View/Layout.

## 5. Lifecycle, Domains, Rollback & Runtime Verification

Discover platform lifecycle and site-level operations:
- **Site lifecycle (top-level)**: Use `clone_site` to copy a site cleanly before risky refactors, and `update_site` (`published: true | false`) to toggle online status.
- **Go-Live Dev/Live workflow** (`tags: ["Settings", "Core"]`): Use `go_live` to transition a site to production (`isProduction: true`) with a paired hidden `__dev_{siteName}` site, `go_live_status` to inspect environment pairing and pending counts, `go_live_changes` / `go_live_change_diff` to review Dev→Live diffs, `go_live_push` to promote changes selectively, and `go_live_rollback` to revert a push. Both `go_live_push` and `go_live_rollback` are blocked when the paired Live site has `mcpReadOnly: true`.
- **On-demand design & pre-launch references (remote Kooboo skills)**:
  - For public-site visual architecture (`/kooboo-var.css` design tokens + `/site.css` rules, replacing retired `ui-ux-pro-max-pp`), call `load_skill("kooboo-site-design")` or read its references via `read_skill_resource`.
  - For pre-launch audits, read the 12 Preflight Checkpoints index via `read_skill_resource({ "skillName": "kooboo-coding", "resourceName": "references/Preflight/checkpoints/index.md" })` (SEO, GEO/AI-bot readiness, multilingual, social sharing, images/WebP, caching, external URLs, mobile, runtime, forms/email, brand hygiene, privacy/legal).
- **Domains & bindings** (`tags: ["Settings"]` via `function_discover` -> `use_function` -> `run_function`): Inspect `list_available_domains` / `list_site_bindings`, and attach/detach domains with `add_site_binding` / `delete_site_binding`.
- **Version history & safe rollback** (`tags: ["History"]`): Use `list_recent_history` / `list_object_history_versions` and inspect object diffs with `compare_history_with_latest` (or `compare_history_versions`). Undo a single object change with `undo_history_item`; only call `restore_history_to_log` (which rolls back the **entire website** to that log point) when the user explicitly requests a full-site rollback after reviewing subsequent affected history items in `list_recent_history`.
- **Server KScript logs & traffic analytics**:
  - Query server script logs via `query_code_logs` (`tags: ["ApplicationLog", "Development"]`) and site/API/page runtime errors via `list_error_logs` (`tags: ["Analytics"]`).
  - Query PV/UV, top pages, and 404 anomalies via `tags: ["Analytics"]`.
- **Verification closure**:
  1. Run static verification (`verify_site_changes`) with explicit `artifacts: [{ objectType, nameOrId }]` or bulk `verify_site_changes({ "scope": "all" })`, verify `checkedArtifacts` covers your targets (omitting both outside a tracked web-chatbox conversation fails with `PF-VERIFICATION-TARGET-001`, or may return empty `checkedArtifacts` on older servers), and fix all reported issues immediately.
  2. Check browser runtime diagnostics with `read_site_diagnostics` (`tags: ["Frontend", "Development"]`) and, on **public sites only**, inspect visual layout by calling `take_screenshot({ "url": "/", "ephemeral": true })` (`tags: ["Media", "Browser"]`) for ephemeral inline inspection without saving to the Media Library (or pass `{ path: result.savedPath }` / `{ imageId: result.image.imageId }` to `read_image` when saving). Note: `take_screenshot` is intentionally unavailable on Kooboo App sites (`isApp: true`) where login redirects intercept remote headless capture; and on online servers (`IsOnlineServer=true`, `EnablePuppeteer=false`), `read_site_diagnostics` may be unavailable (`browser_diagnostics_unavailable`) and remote `take_screenshot` may not capture async ES-module SPA hydration or console/network errors—when running inside an IDE with a local browser/DevTools tool, prefer the local browser for App/SPA rendering and console/network verification alongside MCP `list_error_logs` / `query_code_logs`.
- Do not claim runtime or visual acceptance solely from persistence if live rendering has not been checked.
