# `@kooboo/dsh-plugin`

Zero-build [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) bundle for [Kooboo](https://www.kooboo.com), maintained in [`Kooboo/kooboo-plugin`](https://github.com/Kooboo/kooboo-plugin).

## What's Included

- **Remote MCP (`mcp-server-kooboo`)**: Connects to `https://mcp.kooboo.com` over `streamable-http` using DSH OAuth 2.1 + dynamic client registration (`credentialKey: mcp-client/kooboo-mcp-oauth`).
- **Native Account UI (`kooboo-account`)**: Plain zero-dependency ESM JS (`index.js`) that registers the **Connect Kooboo** OAuth account panel on DSH's Plugins page via `ctx.mcpAccounts` (skipped cleanly in headless profiles).
- **Bundled Skills (`kooboo-skills`)**: Mounts three read-only skills at rank 600 (project and user skills still override them):
  - `kooboo-site-dev`: Template Market site creation, SSR / Vue CDN / SPA routing, synchronous KScript contracts, safe patching, history rollback, and verification closure.
  - `kooboo-cms-i18n`: ContentType schemas, CMS entries, FormValues, multilingual Labels, culture/hreflang routing, and Commerce queries.
  - `kooboo-cli-hybrid`: Local `kb` CLI + Remote MCP hybrid workflows with `kooboo.json` alignment, `protected: true` guardrails, offline `kb preflight`, and narrow `kb push`.

No build scripts or install-time code run when you install this bundle.

## Installation

### DSH Desktop

Open **Plugins**, click **Add plugin**, enter `@kooboo/dsh-plugin`, click **Install**, and enable it.

> Do not use `dsh plugin --profile web add ...` for DSH Desktop: that installs into the standalone CLI `web` profile instead of the Desktop app profile.

### DSH Web CLI

```bash
dsh plugin --profile web add @kooboo/dsh-plugin
```

> Tip: DSH's bundled pnpm waits 24 hours before automatically picking up a newly published npm version. To install a fresh release immediately, pin its version explicitly, e.g. `dsh plugin --profile web add @kooboo/dsh-plugin@0.1.0`.

### Local Development Install

```bash
dsh plugin --profile web add /path/to/kooboo-plugin/adapters/dsh
```

## Headless / PAT Override

For headless environments without browser OAuth, override the `mcp-server-kooboo` row in your profile's `cordis.patch.yml` (replace `oauth` with `headers`; do not set both in the same entry):

```yaml
- id: mcp-server-kooboo
  config:
    serverName: kooboo
    transport: streamable-http
    url: https://mcp.kooboo.com
    headers:
      Authorization: 'Bearer ${credential:KOOBOO_MCP_TOKEN}'
    toolCallTimeoutMs: 120000
```

## Maintaining Bundled Skills

Root [`../../skills/`](../../skills/) is the single source of truth. Run these commands from `adapters/dsh/` after editing root skills:

```bash
npm run sync-skills
npm run check-skills
```

`prepack` automatically runs `sync-skills.mjs` before packaging.

## License

[MIT](./LICENSE) © 2026 Kooboo
