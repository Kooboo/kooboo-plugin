# Kooboo CLI (`kb`) Workflow

The full binary name is `kooboo-cli` (aliased as `kb`). All machine-readable commands support `--json` and exit non-zero on failure.

## 1. Authentication, Project Binding & Multi-Environment

Prefer browser OAuth 2.1 + PKCE login (`0600` credentials in `~/.kooboo/auth.json`) instead of storing plaintext passwords in `.env`:

```bash
kb login                     # Browser OAuth 2.1 PKCE login (--profile <name>, --server <origin>, --no-open)
kb whoami --json             # Inspect active profile, orgId, and token expiration
kb auth list                 # List saved profiles in ~/.kooboo/auth.json
kb token create --name ci    # Personal access tokens for local/self-hosted servers (Kooboo Cloud uses kb login)
kb logout                    # Remove default or --profile <name> credentials
```

Bind workspaces in `kooboo.json` (stores `siteId`, `siteUrl`, `profile`, `protected`; never secrets—safe to commit):

```bash
kb init --site-url https://dev.example.com --env dev
kb env add prod --site-url https://prod.example.com --protected --default
kb env list
kb env use dev
kb status --json             # Verify active env, auth source, protected flag, and remote siteId
```

### Configuration & Auth Precedence

`kb` resolves target site and credentials in strict descending order (legacy `.env` is fallback-only):
1. **CLI flags**: `--token` / `--username --password` / `--site-url` / `--site-id` / `--env` / `--profile`
2. **Process environment variables** (CI/CD): `KOOBOO_TOKEN` / `KOOBOO_USERNAME` + `KOOBOO_PASSWORD` / `KOOBOO_SITE_URL` / `KOOBOO_ENV`
3. **`kooboo.json` + `~/.kooboo/auth.json`** (with optional gitignored `.kooboo/local.json` `profileOverrides`)
4. **Legacy `.env`** (fallback only—never echo credentials in replies)

> **Protected environments (`protected: true`)**: Read-only and dry-run commands (`status`, `pull`, `read`, `log`, `check`, `push --dry-run`, `deploy --dry-run`, `prune` without `--yes`) are allowed. Remote writes fail fast with `PROTECTED_ENV_BLOCKED` unless explicitly confirmed and invoked with `--allow-protected`.

## 2. Offline Preflight, Type & Schema Dictionaries

```bash
kb preflight --json                   # Offline checks: compile, KScript, HTML/Layout/CSS red lines, i18n redirects, secrets
kb preflight src/api src/page --json  # Scope check to one or more directories or files
kb pull type                          # Refresh kooboo.d.ts + kooboo-schema.d.ts from the target site
kb pull schema                        # Generate kooboo-schema.d.ts (SQLite/DB tables, Content types/folders, cultures) + label.json
kb read schema --json                 # Inspect remote schema snapshot without modifying disk
```

## 3. Pulling, Reading, Checking & Server Logs

```bash
kb pull src/api                       # Narrow pull (never run "kb pull all" unless replacing/bootstrapping the repo)
kb pull src/code/services
kb pull images/gallery
kb read src/api/orders.ts --raw       # Print remote resource source to stdout without touching disk
kb read label nav.home --json         # Inspect remote label values (or omit key for full label map)
kb check --summary-only --json             # Quick existence summary (defaults to --level 1; add --level 3 for content verification)
kb check src/api src/page --level 3 --diff-only # Show out-of-sync items comparing actual deployed contents
kb log --json                         # Query current-week server code logs (--level, --keyword, --trace-id, --weeks)
kb log --type errors --json           # Query server site/API/page monitoring errors (code | errors | api-errors | page-errors)
```

## 4. Pushing, Drift Conflict Guard, Pruning & Immutable Git Deployment

- **No-op skip & Drift Guard (`.kooboo/sync-state.json`)**: `kb push` hashes/compares local text and binary files against the remote site and skips unchanged items (`skipped`, creating zero phantom edit logs). Pull and push also record local sync baselines in gitignored `.kooboo/sync-state.json`; if the remote resource changed outside your last pull/push, `kb push` fails fast with `REMOTE_DRIFT_CONFLICT` instead of silently overwriting it. Inspect remote changes with `kb read` / `kb pull` or pass `--force` to intentionally overwrite.
- **`.pushignore`**: Place gitignore-style patterns in `.pushignore` at the project root to exclude build scratch or non-deployable paths.

```bash
kb push src/api/v1/auth.ts src/page/login.html --dry-run --json  # Preview multiple targets without remote writes
kb push src/api/v1/auth.ts --json                                # Narrow push (supports multiple target paths)
kb push --git --staged --json                                    # Push Git staged changes (--unstaged / --commit <sha>)
kb deploy --from <sha1> --to <sha2> --dry-run # Local plan only (does NOT probe remote Go-Live pairing). On paired Live sites real deploy fails with GO_LIVE_PAIRED_SITE_BLOCKED unless --force-live is passed alongside --allow-protected; prefer deploy to -e dev then kb go-live push -e dev
kb prune src/js --yes                         # Preview without --yes first; requires explicit scope or check report
kb sync                                       # Continuous file watcher; never enable by default without user consent
```

## 5. Sites, Go-Live, Labels & CMS Content (`kb site`, `kb go-live`, `kb label`, `kb content`)

These data/account commands are explicit opt-in and are **not** included in default `kb push all`:

```bash
kb site list --json                           # JSON returns sites[] with environment, environmentStatus, peerSiteId, hiddenAsPeerEnvironment (omits hidden __dev_* peers by default)
kb site list --all --json                     # Request includeHiddenDev=true to include accessible hidden __dev_* peer sites
kb site info --json                           # Inspect active site configuration, isProduction, isApp & cultures
kb site create <name> --json                  # Create a remote site without scaffolding a local directory

kb go-live status -e dev --json               # Inspect Dev/Live pairing, stage, bindings & pending counts (query -e dev for pending counts)
kb go-live changes -e dev --json              # List pending Dev -> Live changes (--include-storage)
kb go-live diff -e dev --log-id <id> --json   # Inspect a single object diff (use --target-type setting|approvalWorkflow with --setting / --workflow-id for non-objects)
kb go-live publish --json                     # Run on the original site to transition to Live and create paired __dev_ site (--allow-protected if protected)
kb go-live push -e dev --dry-run --json       # Preview Dev -> Live promotion using the same filters as push without modifying Live
kb go-live push -e dev --json                 # Promote Dev -> Live changes (--stores, --log-ids, --include-storage, --storage-tables, --setting-names)
kb go-live rollback -e dev --push-id <id> --json # Roll back the latest or specified Dev -> Live push

kb label list [key] --json                    # List remote labels
kb label pull                                 # Pull labels into root label.json (shortcut: kb pull label)
kb label push                                 # Additive by default (creates missing keys/blank slots; preserves non-empty remote values)
kb label push --overwrite                     # Overwrite non-empty remote label values from label.json (shortcut: kb push label)

kb content list [folder] --json               # List folders or records inside a content folder
kb content pull [folder] --json               # Pull content/_schema/{types,folders} + content/data/
kb content push [folder] --dry-run --json     # Validate schemas, userKeys & relations against remote before writing
kb content push [folder] --json               # Two-phase cycle-safe sync; additive by default (--overwrite to replace non-empty slots)
```

## 6. Multi-Client IDE Setup

```bash
kb setup cursor --dry-run    # Preview config + bundled skills for cursor / claude / trae / dsh / codex / agy
kb setup cursor              # Writes MCP config + .cursor/rules/kooboo.mdc + bundled skills
kb setup claude --no-skills  # Write only MCP config without copying skills
```
