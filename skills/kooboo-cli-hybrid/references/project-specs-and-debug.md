# Project Inspection, `.kooboo-ai/` Specs & Debugging

## 1. Inspecting an Unfamiliar Kooboo CLI Repo

Before writing code, inspect what already exists locally (never echo credentials or tokens if a legacy `.env` exists):

```bash
kb status --json
cat package.json
cat tsconfig.json
find src -maxdepth 3 -type d | sort
```

Check for:
- `kooboo.json` (environments, `siteId`, `siteUrl`, `protected`)
- `kooboo.d.ts` (site-specific `k.*` TypeScript declarations)
- `.kooboo-ai/README.md`, `.kooboo-ai/specs/`, `.kooboo-ai/rules/overrides.md`
- Existing conventions (`@k-url`, response helpers, `<view>` / `<layout>` structure) via `grep -rn "@k-url\|k\.api\|from ['\"]code/" src`

## 2. Bootstrapping `.kooboo-ai/` Project Specs

Initialize `.kooboo-ai/` when starting a Local SPA, onboarding a repo without written conventions, or recording project-specific overrides:
1. Confirm the frontend route (SSR vs Local SPA) and build contract (`frontend/`, `scripts/build-kooboo.mjs`, routing mode).
2. Copy the starter files from `../templates/project-spec/` into `.kooboo-ai/` after user confirmation:
   - `.kooboo-ai/README.md`
   - `.kooboo-ai/specs/frontend.md`
   - `.kooboo-ai/specs/routing.md`
   - `.kooboo-ai/rules/overrides.md`
3. Read `.kooboo-ai/` before generic skill references on all subsequent tasks; only promote cross-project rules back into `kooboo-plugin`.

## 3. Four-Layer Triage Playbook

When a build, push, or remote page fails, isolate the layer before editing:

1. **Offline static & compiler layer**:
   ```bash
   kb preflight --json
   ```
   Catches `async`/`await`/`Promise`, `k.req.services`, missing `@k-url`, `/src/js/` or `/src/css/` HTML refs, and `kooboo.json` secrets. Refresh stale types with `kb pull type`.
2. **Local-vs-remote symmetry layer**:
   ```bash
   kb check --level 2 --json
   kb read src/api/orders.ts --raw
   ```
   Confirms what is actually deployed on the target environment (`kb status --json` + MCP `select_site`).
3. **Server runtime logs**:
   ```bash
   kb log --level error --json
   ```
   Or via Remote MCP: `query_code_logs` (`tags: ["ApplicationLog", "Development"]`) filtered by keyword or `traceId`.
4. **Live rendering & visual verification (Remote MCP)**:
   Reproduce/diagnose the issue via `read_site_diagnostics` and `take_screenshot` + `read_image`, fix locally, run `kb preflight --json` and narrow-push (`kb push src/path/to/file --json`), then close the loop on the locked site with `verify_site_changes` (passing explicit `artifacts`), `read_site_diagnostics`, and `take_screenshot` + `read_image`.
