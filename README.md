# Kooboo Agent Plugin

Launch **full-stack websites, headless CMS, built-in database & APIs, e-commerce, and multilingual SEO in minutes**—with instant live hosting and zero DevOps.

| Concern | Traditional DIY Stack | Kooboo (`kooboo` plugin + `kb` CLI) |
| :--- | :--- | :--- |
| App & Templates | Separate Next.js / Astro starter + manual wiring | Official Template Market (`search_templates` + `create_site({ name, templateId })`) or Local SPA |
| Backend & Data | Separate Postgres/Supabase + Auth + Edge functions | Built-in SQLite/IndexedDB tables, sync KScript JSON APIs, and `ContentType` headless CMS |
| i18n, SEO & Shop | Multiple plugins + manual `hreflang` & sitemap scripts | Native multilingual labels, culture routing, `hreflang`, forms, analytics, and commerce |
| Hosting & MCP | Separate Vercel/Cloudflare setup + custom MCP server | Instant live URLs + built-in `/mcp` & per-site custom `/_mcp` hosting (`mcp-tools/*.ts`) |

## Key Workflows

- **Template-First Launch**: Even on a brand-new account with zero sites, ask your agent to browse the Kooboo Template Market (`search_templates`), create a live site (`create_site({ name, templateId })`), customize brand/content/languages, and verify rendered screenshots.
- **Host Custom Remote MCP Tools in 30 Seconds**: Drop synchronous TypeScript functions under `mcp-tools/*.ts` in a CLI project and run `kb push mcp-tools`, then enable standalone `/_mcp` in Site Settings for your authorized site team—Kooboo hosts the authenticated custom MCP server directly alongside your site's database and commerce data.
- **Hybrid `kb` CLI + Remote MCP + Guardrails**: Combine local Git development (`kb preflight --json`, `kb push --git`, `kb deploy`, `kb check --json`) with Remote MCP (`Label`, `Content`, `Commerce`, analytics, rollback), backed by `protected: true` CLI locks and site-level `mcpReadOnly` protection.

## What's Inside

- **Remote MCP (`mcp_config.json` & `.mcp.json`)**: `mcp_config.json` (Antigravity) and `.mcp.json` (Open-Plugin / `npx plugins add` for Cursor, Claude Code, Codex, Kimi Code, VS Code, Copilot CLI, Grok) point to `https://mcp.kooboo.com` (OAuth 2.1 PKCE-protected Streamable HTTP MCP gateway; use `kb mcp` from `@kooboo/cli` for local or multi-profile server switching).
- **Manifests (`plugin.json`, `.claude-plugin/plugin.json`, `.cursor-plugin/plugin.json` & `.codex-plugin/plugin.json`)**: Root `plugin.json` targets Antigravity, `.claude-plugin/plugin.json` provides Open-Plugin metadata for `npx plugins add`, `.cursor-plugin/plugin.json` enables native Cursor plugin discovery, and `.codex-plugin/plugin.json` enables native OpenAI Codex plugin discovery.
- **Guardrails (`rules/AGENTS.md`)**: Enforces dual-mode single-ownership boundaries, the `function_discover` -> `use_function` -> `run_function` invocation protocol, `mcpReadOnly` respect, synchronous KScript rules, and post-edit verification.
- **Skills (`skills/`)**:
  - `kooboo-site-dev`: Template Market site creation & in-place adaptation, SSR/Vue 3 CDN/Local SPA routing, synchronous KScript contracts, safe `update_text_object` patching, domains, rollback, and `verify_site_changes` closure.
  - `kooboo-cms-i18n`: ContentType schema-first CMS workflows, FormValues inspection, top-level `culture` rules for `set_label`, multilingual `culture` resolution & `hreflang` routing, and Commerce boundaries.
  - `kooboo-cli-hybrid`: Unified hybrid workflow combining local `src/` + root `images/`/`content-file/`/`mcp-tools/`, source-verified CLI/compiler/SPA/SSR/KScript `references/`, `.kooboo-ai/` `templates/`, `kb preflight --json`, `kb push`, `kb deploy`, and Remote MCP.
- **Platform Adapter Templates (`adapters/`)**: Ready-to-use manifest templates for **Cursor**, OpenAI Codex, Anthropic Claude, DeepSeek Harness (DSH — also packaged as the publishable zero-build bundle `@kooboo/dsh-plugin` with a native Plugins-page OAuth account panel), ByteDance Trae, and the Official MCP Registry (`server.json`). Or configure both MCP and bundled skills/rules automatically via `kb setup <client>`.

## Local Testing & Usage

### 1. Google Antigravity (`agy`)

Validate locally:

```bash
agy plugin validate .
```

> Note: Antigravity loads `mcp_config.json` and emits one benign warning for the cross-agent `.mcp.json` file (which is why `--strict` fails only on that ignored-file notice).

Install locally for testing via symlink:

```bash
ln -s "$(pwd)" ~/.gemini/config/plugins/kooboo
```

Or install from a public GitHub repository once published:

```bash
agy plugin install https://github.com/Kooboo/kooboo-plugin
```

### 2. Universal Open-Plugin (`npx plugins add`)

Install across Cursor, Claude Code, Codex, Kimi Code, VS Code, GitHub Copilot CLI, or Grok Build:

```bash
# Inspect plugin metadata without installing
npx plugins discover Kooboo/kooboo-plugin

# Auto-detect installed agents (Cursor, Claude Code, Codex, VS Code, Kimi, etc.)
npx plugins add Kooboo/kooboo-plugin

# Or target a specific client (e.g. Cursor, Grok Build)
npx plugins add Kooboo/kooboo-plugin --target cursor
npx plugins add Kooboo/kooboo-plugin --target grok
```

For native local testing in Cursor (`~/.cursor/plugins/local/`), symlink the repository and reload the Cursor window:

```bash
mkdir -p ~/.cursor/plugins/local
ln -sfn "$(pwd)" ~/.cursor/plugins/local/kooboo
```

### 3. Cursor / Claude Code / Codex / Trae / DSH (`kb setup`)

Generate MCP config, rules, and workspace skills automatically via `@kooboo/cli`:

```bash
kb setup cursor --dry-run
kb setup cursor
kb setup claude --no-skills   # Optional: skip installing skills
```

Supported clients: `cursor`, `claude`, `trae`, `dsh`, `codex`, `agy`.

Manual setup templates are also available under `adapters/` (`adapters/cursor/`, `adapters/claude/`, `adapters/codex/`, `adapters/trae/`, `adapters/dsh/`, `adapters/registry/`).

### 4. DeepSeek Harness (DSH)

Install the zero-build `@kooboo/dsh-plugin` bundle (Remote MCP with OAuth 2.1, a native **Connect Kooboo** account panel on the Plugins page, and the three bundled Kooboo skills):

```bash
dsh plugin --profile web add @kooboo/dsh-plugin
```

On DSH Desktop, open **Plugins**, click **Add plugin**, and install `@kooboo/dsh-plugin` directly (do not use `--profile web`). See [adapters/dsh/README.md](adapters/dsh/README.md) for local installs and headless PAT configuration.

## License

[MIT](./LICENSE) © 2026 Kooboo
