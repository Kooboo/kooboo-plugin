# Kooboo Agent Plugin

Official plugin prototype for **Kooboo** — combining Kooboo's Remote MCP server (`https://mcp.kooboo.com`) with curated agent skills and dual-mode (`kb` CLI + MCP) guardrails.

## What's Inside

- **Remote MCP (`mcp_config.json`)**: Currently configured for local development/testing at `http://localhost/mcp` (OAuth 2.1 PKCE-protected Streamable HTTP MCP gateway; switch back to `https://mcp.kooboo.com` before public marketplace publishing).
- **Guardrails (`rules/AGENTS.md`)**: Enforces dual-mode ownership boundaries, the `function_discover` → `use_function` → `run_function` invocation protocol, synchronous KScript rules, and post-edit verification.
- **Skills (`skills/`)**:
  - `kooboo-site-dev`: Site orientation, SSR (`<script env="server">`) vs Local SPA selection, synchronous KScript rules, safe `update_text_object` patching, and `verify_site_changes` closure.
  - `kooboo-cms-i18n`: ContentType schema-first CMS workflows, top-level `culture` rules for `set_label`, and Commerce boundaries.
  - `kooboo-cli-hybrid`: Local `src/` + `kb push` coordination with Remote MCP for coding IDEs.
- **Platform Adapter Templates (`adapters/`)**: Ready-to-use manifest templates for OpenAI Codex, Anthropic Claude, DeepSeek Harness (DSH), ByteDance Trae, and the Official MCP Registry (`server.json`).

## Local Testing & Usage

### 1. Google Antigravity (`agy`)

Validate locally with strict checks:

```bash
agy plugin validate --strict .
```

Install locally for testing via symlink:

```bash
ln -s "$(pwd)" ~/.gemini/config/plugins/kooboo
```

Or install from a public GitHub repository once published:

```bash
agy plugin install https://github.com/Kooboo/kooboo-plugin
```

### 2. Trae

Copy `adapters/trae/mcp.json` to `.trae/mcp.json` in your workspace (or add `https://mcp.kooboo.com` manually under **Settings → MCP**), and link the `skills/` folders if using custom skills.

### 3. DeepSeek Harness (DSH) / Claude Code / Codex

- **DSH**: Use `adapters/dsh/mcp-config.json` with `https://mcp.kooboo.com` and link `skills/`.
- **Claude / Codex**: Package `skills/`, `assets/logo.svg`, and the corresponding manifest from `adapters/claude/plugin.json` (`.claude-plugin/plugin.json`) or `adapters/codex/plugin.json`.
- **Official MCP Registry**: Publish `adapters/registry/server.json` via `mcp-publisher`.

## Current Prototype Scope & Backend Prerequisites

This repository layout is an immediately testable plugin shell against the live `https://mcp.kooboo.com` endpoint. Before submitting to strict public directories (OpenAI Codex, Anthropic Claude, Tencent WorkBuddy), the following backend items tracked in `docs/kooboo-plugin-and-mcp-marketplace-plan.md` and `docs/ai-function-call-privilege-escalation-handoff.md` must be completed:

1. RBAC permission enforcement across AI Function Call & `/_mcp` endpoints.
2. OAuth 2.1 PKCE (`S256`), RFC 7591 client registration hardening, and `refresh_token` support.
3. MCP C# SDK upgrade (`2.4.0`), `ToolAnnotations` / `OutputSchema` mapping, Admin UI tool removal, and Global organization-level MCP routing.
