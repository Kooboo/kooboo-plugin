---
name: kooboo-site-dev
description: Build, inspect, edit, and verify Kooboo websites via Remote MCP—covering site orientation, SSR vs Local SPA routing, synchronous KScript contracts, safe patch editing, history rollback, analytics, and verification closure.
---

# Kooboo Site Development (Remote MCP)

Use this skill when creating, modifying, inspecting, or debugging Kooboo site structures, pages, views, layouts, styles, scripts, APIs, or CodeBlocks over Remote MCP.

> If the current workspace is a local `kb` CLI project (contains `kooboo.json`, `src/`, or `.kooboo-ai/`), load `kooboo-cli-hybrid` first and keep code edits in local files instead of mutating Page/View objects via MCP.

## 1. Site Orientation (Read First)

Before writing any code or creating objects:
1. On account-level MCP, call `list_sites` and `select_site` to bind the target working site (or read `siteId` from `kooboo.json`), then call `get_site_overview` for platform metadata.
2. Discover site functions via `function_discover` → `use_function` → `run_function`: call `get_site_info` (`tags: ["Core"]` or `["Settings"]`), `list_site_object` (`tags: ["SiteObjects"]`), and `read_object_text` to match existing conventions, layouts, CSS tokens, and routes.
3. If writing backend logic or server scripts, inspect real declarations via `read_kscript_declarations` (`function_discover` → `use_function` → `run_function`).

## 2. Frontend Architecture Selection

Choose the rendering route intentionally per page or application:

| Use Case | Recommended Route | Key Rules |
| :--- | :--- | :--- |
| Public marketing pages, SEO content, blogs, product catalogs | **SSR** (`Page` / `View` / `Layout`) | Fetch server data with `<script env="server">` + KScript; use native `href="/detail/{item.id}"` or `href="{linkUrl}"` for links; avoid `<k-data>` unless the site already uses it. |
| Interactive dashboards, portals, complex forms, SPAs | **Local SPA** (Vue / React / Vite) + **Thin KScript APIs** | Keep UI state in standard frontend JS/TS and expose deterministic JSON endpoints via `Api` objects. |

## 3. Synchronous KScript & Backend Rules

- **Strictly synchronous**: Kooboo KScript executes synchronously in V8. **Never write `async`, `await`, or `Promise`** in `Api`, `CodeBlock`, or `<script env="server">` blocks.
- **Verify `k.*` APIs**: Never invent `k.*` helper methods or signatures from memory. Check `read_kscript_declarations` first.
- **Database & Content safety**: Check table schemas (`list_database_table`) and ContentType schemas (`get_content_schema`) before querying or writing.

## 4. Safe Editing & Embedded Asset Protection

- **Prefer targeted patches**: When updating existing `Page`, `View`, `Layout`, `Style`, `Script`, `Api`, or `CodeBlock` objects, read with `read_object_text(includeDetails=true)` first and patch via `update_text_object` using `expectedRevision` and `matchMode: "Exact"`. Avoid blind full-file overwrites.
- **Never delete `isEmbedded: true` entries**: Inline `<script>`, `<style>`, and `<script env="server">` blocks inside Pages/Views/Layouts are indexed as `isEmbedded: true` objects (often with empty `name` and no `url`). Never treat them as orphans or pass them to `delete_site_object`—edit them within their parent Page/View/Layout.

## 5. Operations, Rollback & Runtime Verification

Discover these built-in operations via `function_discover` → `use_function` → `run_function`:
- **Version history & safe rollback** (`tags: ["History"]`): Use `ListRecentHistory` / `ListObjectHistoryVersions` and always inspect changes with `CompareHistoryWithLatest` (or `CompareHistoryVersions`) before calling `RestoreHistoryToLog` or `UndoHistoryItem`.
- **Traffic & 404 analytics** (`tags: ["Analytics"]`): Query PV/UV, top pages, and 404 anomalies across date ranges.
- **Logs & runtime diagnostics**:
  1. Run static verification (`verify_site_changes`) after multi-object or code edits and fix all reported issues immediately.
  2. Check browser runtime diagnostics with `read_site_diagnostics` (`tags: ["Frontend", "Development"]`) and inspect visual layout with `take_screenshot` (`tags: ["Media", "Browser"]`).
  3. Inspect application logs via `tags: ["ApplicationLog"]` when diagnosing runtime issues.
- Do not claim runtime or visual acceptance solely from persistence if live rendering has not been checked.
