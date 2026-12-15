# Resource Mapping & Compiler Contract

This mapping matches `@kooboo/sync` (`getResourceInfo`) and `@kooboo/compile` exactly. All directories are lowercase.

## 1. Site & Root Resource Table

| Local Path | Kooboo Resource | Naming / Route Contract | Required Annotations / Notes |
| :--- | :--- | :--- | :--- |
| `src/api/**/*.ts\|.js` | `Api` | Dot-joined (`src/api/v1/auth.ts` -> `v1.auth`) | **Requires** `// @k-url /api/...` |
| `src/code/**/*.ts\|.js` | `CodeBlock` | Dot-joined (`src/code/services/auth.ts` -> `services.auth`) | Exports reusable functions/models |
| `src/pagescript/**/*.ts\|.js` | `PageScript` | Dot-joined | Reusable page-level script |
| `src/page/**/*.html` | `Page` | Dot-joined (`src/page/admin/index.html` -> `admin.index`) | **Requires** `<!-- @k-url /... -->`; optional `<!-- @k-canonical ... -->`; uses `<layout id="..."><placeholder id="main">...</placeholder></layout>` |
| `src/layout/**/*.html` | `Layout` | Dot-joined (`src/layout/main.html` -> `main`) | Defines slots with **`k-placeholder="main"`** attribute (e.g. `<main k-placeholder="main"></main>`); **never** `<placeholder>` tag |
| `src/view/**/*.html` | `View` | Dot-joined (`src/view/app/header.html` -> `app.header`) | Referenced locally as `<view id="app/header">` |
| `src/js/**/*.js` | `Script` | **Dot-joined filename** (`src/js/assets/app.js` -> `assets.app.js`, default route `/assets.app.js`) | `.js` only! Add `// @k-url /assets/app.js` for slash routes |
| `src/css/**/*.css` | `Style` | **Dot-joined filename** (`src/css/assets/app.css` -> `assets.app.css`, default route `/assets.app.css`) | `.css` only! Add `/* @k-url /assets/app.css */` for slash routes |
| `src/job/**/*.ts` | `Job` | **Slash-joined** (`src/job/order/sync.ts` -> `order/sync`) | `.ts` only; optional `/** @jobConfig ... */` block |
| `src/module/<name>/**` | `Module` | Subdirs: `api`, `code`, `backend`, `view`, `js`, `css`, `file`, `img`, `root` | Import via `from "module/<name>"` |
| `images/**` (project root) | `Images` | Strips `images/` prefix (`images/brand/logo.png` -> `/brand/logo.png`, `images/hero.png` -> `/hero.png`) | **Must be at project root**, NOT `src/images/` |
| `content-file/**` (project root) | `File` | Preserves folder path (`content-file/assets/font.woff2` -> `/assets/font.woff2`) | **Must be at project root**, NOT `src/content-file/` |
| `mcp-tools/<name>.ts` (project root) | `McpTool` | Direct child `.ts` only -> exposed as `k_<name>` | **Must export** literal `export const meta = { ... } as const` |

## 2. Critical Path & Compiler Transformations

### HTML (`Page`, `Layout`, `View`)
- **Slash-to-dot on push**: Local `<view id="app/common/header"></view>` and `<layout id="site/main"></layout>` are compiled to dot names (`app.common.header`, `site.main`) on `kb push` and restored to slashes on `kb pull`.
- **Void tags preserved**: Standard HTML void tags (`area`, `base`, `br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `param`, `source`, `track`, `wbr`) stay self-closing/unpaired; other empty tags normalize to paired tags.
- **Root URL references**: Never reference `/src/js/...` or `/src/css/...` in HTML (blocked by `kb preflight` `html/no-local-asset-prefix`).

### Nested `src/js/` and `src/css/` (`@k-url` Rule)
- Top-level `src/js/http.js` gets name `http.js` and default route `/http.js`.
- **Nested directories join with dots by default**: `src/js/assets/app.js` becomes name `assets.app.js` and route `/assets.app.js` unless you override it at the top of the file:
  ```js
  // @k-url /assets/app.js
  ```
  ```css
  /* @k-url /assets/app.css */
  ```
- Remember that `kb pull` writes `Script`/`Style` back using their remote `name` (e.g. `src/js/assets.app.js`), so keep `scripts/build-kooboo.mjs` (or `content-file/`) as the authoritative channel for bundled SPA assets.

### TypeScript Imports (`src/api/`, `src/code/`, `src/pagescript/`, `src/job/`, and HTML `<script type="module" env="server">`)
- `import { fn } from "code/services/auth"` compiles to Kooboo import `"./services.auth"` (restored on `kb pull`).
- Relative imports inside `src/code/` (`"../utils/hash"`) compile to `"./..."`.
- `import { define } from "module/k_sqlite"` compiles to `"module:k_sqlite"`.
- `k.import("a/b")` compiles to `k.import("a.b")`.
- Note: Pure Remote MCP editing (without `@kooboo/compile` / `kb push`) uses Kooboo's compiled `./services.auth` and `module:...` form directly; local files under `kb push` automatically compile and restore `code/...` / `module/...`.

### Scheduled Jobs (`src/job/**/*.ts`)
Configure schedule metadata via a top-level `@jobConfig` JSDoc block (frequencies: `'second'`, `'minute'`, `'hour'`, `'day'`, `'week'`, `'month'`):
```ts
/**
 * @jobConfig
 * active: true
 * repeat: true
 * startTime: '2026-01-01T00:00:00.000Z'
 * frequency: [5, 'minute']
 */
```

### Local Custom MCP Tools (`mcp-tools/<tool-name>.ts`)
Must sit directly under project-root `mcp-tools/` (no nested folders), export a static literal `meta` object whose `meta.name` matches the filename, and contain synchronous KScript logic:
```ts
export const meta = {
  name: 'lookup_order',
  description: 'Look up order summary by order number.',
  approvalRequired: false,
  tags: ['Commerce'],
  inputSchema: {
    type: 'object',
    properties: { orderNo: { type: 'string' } },
    required: ['orderNo']
  }
} as const;

const order = k.commerce.order.get(k.request.orderNo);
return order ? { id: order.id, status: order.status } : { error: 'Not found' };
```
