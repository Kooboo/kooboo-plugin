---
name: kooboo-site-dev
description: Build, inspect, edit, and verify Kooboo websites via Remote MCP—covering site orientation, SSR vs Local SPA routing, synchronous KScript contracts, safe patch editing, and verification closure.
---

# Kooboo Site Development (Remote MCP)

Use this skill when creating, modifying, inspecting, or debugging Kooboo site structures, pages, views, layouts, styles, scripts, APIs, or CodeBlocks over Remote MCP.

> If the current workspace is a local `kb` CLI project (contains `src/` or `.kooboo-ai/`), load `kooboo-cli-hybrid` first and keep code edits in local files instead of mutating Page/View objects via MCP.

## 1. Site Orientation (Read First)

Before writing any code or creating objects:
1. Call `get_site_info` to read the active site ID, `baseUrl`, enabled cultures, and site settings.
2. Discover existing objects (`list_site_object` / `list_site_objects`) and inspect relevant templates (`read_object_text` / `read_site_object`) to match existing conventions, layouts, CSS tokens, and routes.
3. If writing backend logic or server scripts, inspect real declarations via `read_kscript_declarations` (via `function_discover` + `use_function` + `run_function` if not directly registered).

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

## 5. Mandatory Verification Closure

1. Inspect automatic verification receipts returned by write tools and fix any errors immediately.
2. After completing multi-object or code changes, run `verify_site_changes` (and read back modified objects if any ambiguity remains).
3. Do not claim runtime or visual acceptance solely from persistence if live rendering has not been checked.
