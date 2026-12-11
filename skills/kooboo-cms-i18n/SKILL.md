---
name: kooboo-cms-i18n
description: Manage Kooboo CMS content types and entries, audit and update multilingual Labels without overwriting source cultures, and query Commerce catalog/order data via Remote MCP.
---

# Kooboo CMS, Multilingual Labels & Commerce

Use this skill whenever reading or writing Kooboo **Content**, **Labels**, or **Commerce** records over Remote MCP. These objects live remotely on the Kooboo site and cannot be synced through `kb` CLI code files.

> **Prerequisite (Account-Level MCP)**: Ensure the target site is active via `select_site` (or pass `siteId` explicitly to `function_discover`, `use_function`, and `run_function`) before invoking CMS, Label, Commerce, or Analytics functions.

## 1. CMS Content Workflow

1. **Inspect schema first**: Run `get_content_schema` (or `get_site_content_schema`) before creating or updating entries so field names, types, required flags, and folder names are exact.
2. **List vs detail**: `list_content` returns item IDs and total counts without full field payloads—call `get_content` or `get_contents` whenever field values are needed.
3. **Validate & write**: Validate payloads with `validate_content` when unsure, then write via `create_content`, `update_content`, or `update_contents`. Trust structured write receipts rather than re-reading every created record.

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

## 3. Commerce & Analytics Boundaries

- Prefer read-only inspection tools first: `list_product`, `get_product_detail`, `list_product_category`, `list_order`, `get_order`.
- For read-only site traffic, top pages, and 404 reports, discover analytics functions via `function_discover({ "tags": ["Analytics"] })`.
- **No `culture` channel on Commerce MCP tools**: `list_product_category`, `create_product`, `update_product`, and `update_product_category` operate on source-language titles only and ignore or reject `culture`. For multilingual product/category titles, render via Label keys in the template layer rather than attempting multilingual writes through Commerce tools.

## 4. Two-Part Translation Verification

Before confirming multilingual updates are live:
1. **Persistence check**: Re-query `get_label` (or `get_content`) for the target `culture` to confirm the expected value is stored.
2. **Rendered check**: Verify the target culture's rendered page output consumes the updated key/content rather than hardcoding static text or truncating a list before that item.
