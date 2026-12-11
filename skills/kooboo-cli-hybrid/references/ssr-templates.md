# SSR vs Local SPA Routing & Kooboo Templates

Always select the frontend architecture **before** writing pages or layouts. If `.kooboo-ai/specs/frontend.md` exists, follow the project spec.

## 1. Architecture Decision Matrix (SSR by Default)

| Criterion | SSR (`src/page`, `src/layout`, `src/view`) | Local SPA (`frontend/` -> `src/`) |
| :--- | :--- | :--- |
| Public content / SEO / marketing / blogs | **Yes** | No |
| Admin portals / dashboards / analytics | No | **Yes** |
| Heavy client interactivity (charts, drag/drop, rich state) | No | **Yes** |
| Modern framework build (Vue / React / Svelte + Vite) | Restricted | **Yes** |

Default to **SSR** unless SEO is unnecessary and the surface needs rich client state or a bundled SPA framework.

## 2. SSR File Structure & Local Conventions

- `src/layout/**/*.html`: Page shells with `<placeholder id="main"></placeholder>`.
- `src/page/**/*.html`: Routed pages; **must** start with `<!-- @k-url /route -->` (and optional `<!-- @k-canonical https://... -->`).
- `src/view/**/*.html`: Reusable fragments; reference in local HTML with slash paths (`<view id="site/common/header"></view>`)—never dot paths.
- `src/js/**/*.js` & `src/css/**/*.css`: Reference published URLs (`/app.js`, `/app.css`), **never** `/src/js/...` or `/src/css/...`.
- **No `<k-data>` by default**: Fetch server data via `<script env="server">` (or `<script type="module" env="server">`) unless the project explicitly uses `<k-data>`.

```html
<!-- @k-url /about -->
<layout id="main">
  <placeholder id="main">
    <view id="site/header"></view>
    <main>...</main>
    <view id="site/footer"></view>
  </placeholder>
</layout>
```

## 3. Kooboo SSR Template Binding Modes

Kooboo supports two server binding modes; do not mix them accidentally:

### Mode A: Standard `k-*` Directives (Default outside `env="server"` containers)

When `<script env="server">` is standalone and HTML tags have **no** `env="server"`:
- Use `k-content`, `k-for="item in items"`, `k-if="cond"`, `k-label="key"`, `href="/detail/{item.id}"`, `k-href="{fullUrl}"`, and `k-attribute="src imgUrl; class {active: isActive}"`.
- `{{ expr }}` and `:attr` are **not** evaluated by the server in Mode A (so do not write `{{ item.name }}` in plain SSR markup).
- `k-attribute` and `{var}` do **not** evaluate JS `+` concatenation or arithmetic—precompute values in `<script env="server">`.
- Use `k-attribute="href mailto:{email}"` / `k-attribute="href tel:{phone}"` for special schemes (native `href="mailto:{email}"` is not interpolated).

```html
<script type="module" env="server">
  import { listProducts } from "code/services/catalog";
  const products = listProducts(12);
  export { products };
</script>
<ul>
  <li k-for="p in products">
    <a href="/products/{p.id}" k-content="p.title"></a>
  </li>
</ul>
```

### Mode B: Container `env="server"` Vue-SSR Mode

When an HTML element declares `env="server"` (e.g. `<div env="server">...</div>`):
- Server evaluates `{{ expr }}` (escaped), `{{{ rawHtml }}}` (unescaped), `:attr="expr"` / `v-bind:attr`, `v-for` / `k-for`, and `v-if` / `k-if` inside that subtree, then strips `env="server"`.
- **Inheritance trap**: Any `<script>` inside an `env="server"` container runs on the server as KScript unless marked `<script env="client">` (or placed outside). Client-only Vue template islands inside it must declare `env="client"`, `v-pre`, or `k-pre`.
