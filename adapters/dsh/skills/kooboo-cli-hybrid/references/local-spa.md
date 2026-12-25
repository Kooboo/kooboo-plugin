# Local SPA Build & Sync Contract (Vite / Vue / React)

Use this workflow when building or updating a modern SPA inside a Kooboo CLI repository. The goal is preserving normal framework DX under `frontend/` while emitting deterministic, preflight-clean Kooboo assets.

## 1. Standard Project Layout

```text
site-root/
├── frontend/                  # Framework source (NEVER pushed by kb)
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── vite.config.*          # base: "/", build.manifest: true, outDir: "dist"
├── scripts/
│   └── build-kooboo.mjs       # Transforms frontend/dist -> Kooboo resource files
├── src/
│   ├── page/
│   │   └── app.html           # Entry Page with <!-- @k-url / --> (or /admin)
│   ├── js/assets/             # Generated JS chunks (each MUST declare // @k-url /assets/...)
│   └── css/assets/            # Generated CSS chunks (each MUST declare /* @k-url /assets/... */)
├── content-file/assets/       # Non-JS/CSS static dist assets (fonts, SVG, JSON, media)
└── .kooboo-ai/specs/frontend.md
```

## 2. Critical Path & `@k-url` Contract

`@kooboo/sync` registers nested files under `src/js/` and `src/css/` with **dot-joined names** (e.g. `src/js/assets/app.abc.js` defaults to route `/assets.abc.js` unless overridden), and rejects non-`.js` / non-`.css` extensions in those folders. Therefore `scripts/build-kooboo.mjs` **must**:

1. Configure Vite `base: '/'` and `build: { manifest: true, outDir: 'dist' }` (never `./`, `/src/js/`, or `/src/css/`).
2. Parse `frontend/dist/.vite/manifest.json` (or built HTML) instead of guessing hashed filenames.
3. For every emitted JS file copied to `src/js/assets/<file>.js`, prepend:
   ```js
   // @k-url /assets/<file>.js
   ```
4. For every emitted CSS file copied to `src/css/assets/<file>.css`, prepend:
   ```css
   /* @k-url /assets/<file>.css */
   ```
5. Copy non-JS/CSS build assets (`.woff2`, `.svg`, `.png`, `.webp`, `.wasm`, etc.) into `content-file/assets/...` (served at `/assets/...`), **not** `src/js/` or `src/css/`.
6. Emit `src/page/app.html` with `<!-- @k-url / -->` (or the configured SPA prefix) referencing `/assets/...`—never `/src/js/...` or `/src/css/...`.
7. Stage generated outputs to a temporary directory first, replace `src/js/assets/`, `src/css/assets/`, and `content-file/assets/` atomically, and clean up stale hashed files from previous builds (`kb check` / `kb prune` when cleaning remote orphans).

## 3. SPA Routing Modes

- **Hash routing (default)**: Zero server fallback config needed; deep links survive browser refresh cleanly.
- **History routing**: Use only when Kooboo route fallbacks are confirmed for the SPA prefix. If the site also serves SSR public pages, isolate the SPA under a dedicated prefix (e.g. `/admin`) so catch-all rules do not shadow SSR routes.

## 4. Recommended `package.json` Scripts

```json
{
  "scripts": {
    "spa:dev": "pnpm --dir frontend dev",
    "spa:build": "pnpm --dir frontend build && node scripts/build-kooboo.mjs",
    "spa:preflight": "kb preflight --json",
    "spa:push": "kb push src/page/app.html src/js/assets src/css/assets content-file/assets"
  }
}
```

- Never attach `kb sync` to `spa:dev`; keep framework dev servers local and push built artifacts intentionally.

## 5. Delivery Checklist

- `spa:build` is idempotent and removes stale local hashed chunks.
- `kb preflight --json` passes with `0` errors (no `/src/js/` or `/src/css/` URLs).
- Every file under `src/js/assets/` and `src/css/assets/` carries its matching `@k-url /assets/...` header.
- Protected environments are previewed with `--dry-run` before pushing; verify live chunk loading and dynamic imports via `read_site_diagnostics`, `list_error_logs` (or `kb log --type errors --json`), and—for **public sites** only (`isApp: false`)—`take_screenshot({ "url": "/", "ephemeral": true })` (returns inline without saving to the Media Library; if saving non-ephemerally, pass `savedPath` / `imageId` to `read_image`). On Kooboo App sites (`isApp: true`), use a local browser or Kooboo Web Admin preview instead.
