---
name: kooboo-cms-i18n
description: Manage Kooboo CMS content types, entries, and form submissions, audit and update multilingual Labels, implement site culture resolution and hreflang routing, and query Commerce catalog/order data via Remote MCP.
---

# Kooboo CMS, Multilingual Labels, i18n Routing & Commerce

Use this skill whenever reading or writing Kooboo **Content**, **Labels**, **FormValues**, or **Commerce** records over Remote MCP, or implementing multilingual `culture` resolution and `hreflang` links. These records live outside default `kb push all` / `kb pull all` code assets: manage them via Remote MCP or the dedicated batch CLI commands (`kb label`, `kb content`) in terminal/CI workflows while keeping a single write channel per change.

> **Prerequisite (Account-Level MCP)**: Ensure the target site is active via `select_site({ siteId })` (or pass `siteId` explicitly to `function_discover`, `use_function`, and `run_function`) before invoking CMS, Label, Form, Commerce, or Analytics functions.

## 1. CMS Content & Form Submissions

1. **Inspect schema first**: Run `get_content_schema` (or `get_site_content_schema`) before creating or updating entries so field names, types, required flags, and folder names are exact.
2. **List vs detail**: `list_content` returns item IDs and total counts without full field payloads—call `get_content` or `get_contents` whenever field values are needed.
3. **Validate & write**: Validate payloads with `validate_content` when unsure, then write via `create_content`, `update_content`, or `update_contents`. Trust structured write receipts rather than re-reading every created record.
4. **Deleting a Label**: When calling `delete_site_object` for a Label, pass `{ "objectType": "Label", "nameOrId": "<label-name-or-id>" }` (`nameOrId`, not `id`).
5. **Form submissions**: Inspect form definitions and submitted inquiries via `list_forms` (`tags: ["Content", "SiteObjects"]`) and `list_form_values` (`tags: ["Content"]`).

## 2. Multilingual Labels (Critical `culture` Rule)

**Always pass `culture` as a top-level argument in `set_label`, never inside individual label items:**

```json
// CORRECT: writes to German ("de")
{
  "culture": "de",
  "labels": [
    { "name": "nav.about", "value": "Über uns" }
  ]
}
```

```json
// WRONG: per-item "culture" is ignored and silently overwrites the source language!
{
  "labels": [
    { "name": "nav.about", "culture": "de", "value": "Über uns" }
  ]
}
```

- **Why this matters**: An omitted or misplaced top-level `culture` does **not** raise an error—it writes into the source culture, causing all fallback languages to display the wrong translation.
- **Audit baseline**: Call `get_label` with `"keys": []` and the target `culture` to snapshot all keys and values before bulk updates.
- **Batch discipline**: Process one `culture` per `set_label` call and verify existing source values before overwriting.

## 3. Multilingual `culture` Resolution, Switching & `hreflang`

Kooboo resolves the active request culture in this exact precedence order:
1. **URL path prefix** (e.g. `/de/...`)
2. **`lang` query parameter** (e.g. `?lang=de`)
3. **`lang` cookie**
4. **Site `defaultCulture`**

Key platform mechanics:
- `_site_culture` is an analytics cookie only and does **not** control template rendering; never read it to determine page language.
- `k.request.Culture` and `k.site.multilingual.CurrentCulture` are read-only in server scripts.
- **Stale `lang` cookie gotcha**: A browser with a leftover `lang=zh` cookie requesting `/` renders Chinese even when `defaultCulture` is `en`, whereas cookie-less `curl /` returns English. When checking or normalizing default-route behavior on the client, inspect the rendered `<html lang="...">` or a server-rendered culture meta tag, allow explicit `?lang=xx` queries, and guard any cookie cleanup against reload loops.
- **Single source of truth for enabled languages**: Iterate `k.site.multilingual.Cultures` on the server instead of hardcoding language arrays across layouts/views/scripts:
  ```js
  var cultures = [];
  for (var code in k.site.multilingual.Cultures) {
    cultures.push(code);
  }
  ```
- **Language switcher & `hreflang` / `canonical` URLs**:
  - Use `k.site.multilingual.getLangUrl(currentPath, targetCulture)` or strip the active culture prefix before building alternate URLs so `/zh/products` produces `/products` for the default culture (unprefixed) and `/de/products` for `de`.
  - Always include `<link rel="alternate" hreflang="x-default" ...>` pointing to the default-culture URL.
- **Enabling or inspecting site cultures via MCP**:
  - Discover `get_site_info` and `update_site_settings` (`function_discover({ "tags": ["Settings"] })` -> `use_function` -> `run_function`) to inspect or enable `isMultiLingual`, `defaultCulture`, `enableSitePath`, and `cultures` on the active site.

## 4. Commerce & Analytics Boundaries

- Prefer read-only inspection tools first: `list_product`, `get_product_detail`, `list_product_category`, `list_order`, `get_order`.
- For read-only site traffic, top pages, and 404 reports, discover analytics functions via `function_discover({ "tags": ["Analytics"] })`.
- **No `culture` channel on Commerce MCP tools**: `list_product_category`, `create_product`, `update_product`, and `update_product_category` operate on source-language titles only and ignore or reject `culture`. For multilingual product/category titles, render via Label keys in the template layer rather than attempting multilingual writes through Commerce tools.

## 5. Two-Part Translation Verification

Before confirming multilingual updates are live:
1. **Persistence check**: Re-query `get_label` (or `get_content`) for the target `culture` to confirm the expected value is stored.
2. **Rendered check**: Verify the target culture's live rendered page output (via `read_site_diagnostics` or HTTP fetch of the prefixed route, e.g. `/de/...`) consumes the updated key/content rather than hardcoding static text or truncating a list before that item.
