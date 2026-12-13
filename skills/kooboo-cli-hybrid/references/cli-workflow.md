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

## 2. Offline Preflight & Type Declarations

```bash
kb preflight --json          # Offline checks: compile, KScript red lines, HTML /src/(js|css) check, kooboo.json secret check
kb preflight src/api --json  # Scope check to a specific directory or file
kb pull type                 # Refresh kooboo.d.ts from the target site
```

## 3. Pulling, Reading, Checking & Server Logs

```bash
kb pull src/api              # Narrow pull (never run "kb pull all" unless replacing/bootstrapping the repo)
kb pull src/code/services
kb pull images/gallery
kb read src/api/orders.ts --raw   # Print remote resource source to stdout without touching disk
kb check --json                   # Reconcile local vs remote symmetry (read-only; --level 1|2|3)
kb log --json                     # Query current-week server code logs (--level, --keyword, --trace-id, --weeks)
```

## 4. Pushing, Pruning & Immutable Git Deployment

- **No-op skip**: `kb push` hashes/compares local text and binary files against the remote site and skips unchanged items (`skipped`, creating zero phantom edit logs). Pass `--force` only when intentionally overwriting identical content or repairing drift.
- **`.pushignore`**: Place gitignore-style patterns in `.pushignore` at the project root to exclude build scratch or non-deployable paths.

```bash
kb push src/api/v1/auth.ts --dry-run --json   # Preview without remote writes
kb push src/api/v1/auth.ts --json             # Narrow push
kb push --git --staged --json                 # Push Git staged changes (--unstaged / --commit <sha>)
kb deploy --from <sha1> --to <sha2> --dry-run # Plan immutable Git artifact deployment (--apply-deletes, --resume)
kb prune src/js --yes                         # Preview without --yes first; requires explicit scope or check report
kb sync                                       # Continuous file watcher; never enable by default without user consent
```

## 5. Multi-Client IDE Setup

```bash
kb setup cursor --dry-run    # Preview config + bundled skills for cursor / claude / trae / dsh / codex / agy
kb setup cursor              # Writes MCP config + .cursor/rules/kooboo.mdc + bundled skills
kb setup claude --no-skills  # Write only MCP config without copying skills
```
