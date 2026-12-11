# Kooboo Agent Plugin

Official plugin for **Kooboo** — combining Kooboo's Remote MCP server (`https://mcp.kooboo.com`) with curated agent skills and dual-mode (`kb` CLI + MCP) guardrails.

## What's Inside

- **Remote MCP (`mcp_config.json` & `.mcp.json`)**: `mcp_config.json` (Antigravity) and `.mcp.json` (Open-Plugin / `npx plugins add` for Cursor, Claude Code, Codex, Kimi Code, VS Code, Copilot CLI, Grok) are currently configured for local development/testing at `http://localhost/mcp` (OAuth 2.1 PKCE-protected Streamable HTTP MCP gateway; switch both back to `https://mcp.kooboo.com` before public marketplace publishing).
- **Manifests (`plugin.json`, `.claude-plugin/plugin.json` & `.cursor-plugin/plugin.json`)**: Root `plugin.json` targets Antigravity, `.claude-plugin/plugin.json` provides Open-Plugin metadata for `npx plugins add`, and `.cursor-plugin/plugin.json` enables native Cursor local/marketplace plugin discovery.
- **Guardrails (`rules/AGENTS.md`)**: Enforces dual-mode single-ownership boundaries, the `function_discover` -> `use_function` -> `run_function` invocation protocol, the `load_skill("kooboo-coding")` boundary, synchronous KScript rules, and post-edit verification.
- **Skills (`skills/`)**:
  - `kooboo-site-dev`: Remote MCP site orientation, both Kooboo SSR binding modes (`k-*` directives & `<div env="server">` Vue-SSR) + Vue 3 CDN, synchronous KScript rules, safe `update_text_object` patching, domain bindings, history rollback, and `verify_site_changes` closure.
  - `kooboo-cms-i18n`: ContentType schema-first CMS workflows, FormValues inspection, top-level `culture` rules for `set_label`, multilingual `culture` resolution & `hreflang` routing, and Commerce boundaries.
  - `kooboo-cli-hybrid`: Unified hybrid workflow combining local `src/` + root `images/`/`content-file/`/`mcp-tools/`, source-verified CLI/compiler/SPA/SSR/KScript `references/`, `.kooboo-ai/` `templates/`, `kb preflight --json`, `kb push`, `kb deploy`, and Remote MCP.
- **Platform Adapter Templates (`adapters/`)**: Ready-to-use manifest templates for **Cursor**, OpenAI Codex, Anthropic Claude, DeepSeek Harness (DSH), ByteDance Trae, and the Official MCP Registry (`server.json`). Or configure both MCP and bundled skills automatically via `kb setup <client>`.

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

## Release Checklist

- Finalize `refresh_token` / PAT issuance flows on the Kooboo backend.
- Switch root `mcp_config.json` and `.mcp.json` from `http://localhost/mcp` back to `https://mcp.kooboo.com` before public marketplace publishing.
