# SSR Template Binding & Synchronous KScript Reference

Kooboo server-side rendering (SSR) supports **two distinct template evaluation modes** depending on whether an HTML container declares `env="server"`. Never mix their syntax rules blindly.

## 1. Choosing Between the Two SSR Binding Modes

### Mode A: Standard `k-*` Directive Mode (Default)

When `<script env="server">` is standalone and the HTML markup containers do **not** have `env="server"`:
- Server evaluates `k-content`, `k-for`, `k-if`, `k-label`, `href="/path/{var}"`, `k-href`, and `k-attribute`.
- `{{ expr }}` and `:attr` are **not** evaluated on the server in Mode A (they remain literal text/attributes in the rendered HTML, intended only for client-side frameworks like Vue).

```html
<script env="server">
  var items = k.DB.sqlite.query("SELECT id, title FROM articles LIMIT @limit", { limit: 10 });
  var heroImage = "/images/hero.jpg";
  var isFeatured = true;
</script>
<section>
  <img k-attribute="src heroImage; class {featured: isFeatured}">
  <ul>
    <li k-for="item in items">
      <a href="/articles/{item.id}" k-content="item.title"></a>
    </li>
  </ul>
</section>
```

### Mode B: Container `env="server"` Vue-SSR Mode

When an HTML container explicitly sets `env="server"` (e.g. `<div env="server">...</div>`):
- The server enables Vue-style server template evaluation for that subtree:
  - `{{ expr }}` (HTML-escaped text) and `{{{ rawHtml }}}` (raw unescaped HTML)
  - `:attr="expr"` / `v-bind:attr="expr"`
  - `v-for` / `k-for`, `v-if` / `k-if`, plus `k-*` attributes
- The `env="server"` attribute is stripped from the rendered HTML output.

```html
<script env="server">
  var items = k.DB.sqlite.query("SELECT id, name, image FROM products LIMIT @limit", { limit: 8 });
</script>
<div env="server">
  <div v-for="item in items">
    <p>{{ item.name }}</p>
    <img :src="item.image" />
  </div>
</div>
```

> **Critical `env="server"` Inheritance Caveat**:
> - `env="server"` is inherited by all descendants. Any `<script>` placed **inside** an `env="server"` container executes on the server as KScript unless explicitly marked `<script env="client">` (or placed outside the container).
> - If you need a client-side Vue/JS island inside an `env="server"` container so the server leaves its `{{ }}` / `:attr` untouched for the browser, mark that inner wrapper with `env="client"`, `v-pre`, or `k-pre`.

## 2. Layouts, Placeholders & Standard `k-*` Binding Rules

- **Layout (`k-placeholder="main"`) vs Page (`<placeholder id="main">`)**:
  - Inside a **`Layout`**, declare content slots using the **`k-placeholder` attribute** on an element (e.g., `<main k-placeholder="main"></main>`)—**never** write `<placeholder id="main">` in a Layout.
  - Inside a **`Page`**, bind to the layout with `<layout id="main">` and fill each slot with `<placeholder id="main">...</placeholder>` tags.
- **Link URLs (`href` vs `k-href` vs `k-attribute`)**:
  - Use native `href="/detail/{item.id}"` for local paths with variable segments.
  - When a variable holds a complete runtime URL (e.g. from `k.site.multilingual.getLangUrl(...)`), use `k-href="{fullUrl}"` (or `k-href="fullUrl"`) or `k-attribute="href fullUrl"`.
  - Special schemes (`mailto:`, `tel:`) bypass native `href` interpolation—use `k-attribute="href mailto:{contact.email}"` or `k-attribute="href tel:{contact.phone}"`.
- **Single `k-attribute` & `<form>` / `<html>` caveats**:
  - Put all dynamic attributes on an element inside **one** `k-attribute` separated by `;`: `k-attribute="src imgUrl; alt 'Banner'; class {active: isActive, muted: !isActive}"` (never repeat `k-attribute` twice on the same tag).
  - Avoid putting `k-attribute` directly on `<form>` (wrap it in `<div env="server">` using `:action`, or bind dynamic values on child inputs), and avoid placing `k-content`/`k-if`/`k-for` directly on `<html>`.
- **No JS operators inside `k-attribute` or `{var}`**:
  - `k-attribute` and `{var}` do **not** evaluate `+` concatenation or arithmetic (e.g. `{page - 1}`). Precompute strings/numbers in `<script env="server">` first, then bind the variable.
- **Importing CodeBlocks into SSR templates**:
  - Over pure Remote MCP (no local compiler), import dot-named CodeBlocks directly (`from "./Services.Blog"`). When working in a local `kb` CLI project, import via `"code/services/blog"` and `kb push` compiles/restores it automatically:
  ```html
  <script type="module" env="server">
    import { getFeaturedPosts } from "./Services.Blog";
    const posts = getFeaturedPosts(6);
    export { posts };
  </script>
  <article k-for="post in posts">
    <a href="/blog/{post.id}" k-content="post.title"></a>
  </article>
  ```

## 3. Synchronous KScript & Data Rules

- **Zero `async` / `await` / `Promise`**: KScript runs synchronously on the server. Any `async`, `await`, or `Promise` fails at runtime/preflight.
- **Query result projection**: Results returned by `k.*` queries (Content, Commerce, DB) should be projected into plain objects (`{ id: item.id, title: item.title }`) before mutating properties (`item.extra = ...`), spreading (`{ ...item }`), or returning JSON.
- **Named SQLite parameters, real columns & aliases**: Always use `@name` placeholders instead of string concatenation, avoid `SELECT _id`, and alias `count` or aggregate columns explicitly (`SELECT count AS total_count` / `COUNT(*) AS total`):
  ```js
  var rows = k.DB.sqlite.query("SELECT id, title FROM orders WHERE status = @status", { status: "paid" });
  ```
- **API & cookie accessors**: Use `k.api.get("action", (...args) => ...)` and `k.api.post("action", (body) => ...)`, reading query params from `k.request.queryString.<key>` / `k.request.queryString.get("key")` (never `k.request.query`), cookies via `k.cookie.get(name)` / `k.cookie.remove(name)` (never `k.request.cookies` or `k.cookie.delete()`), form fields from `k.request.form.get(key)`, and files from `k.request.files`. Always inspect real declarations via `read_kscript_declarations` first.
- **File uploads (32 MB Jint limit)**: Never read `file.bytes` in KScript (even `.length`, `writeBinary`, or `toBase64`) — Jint expands `.NET byte[]` ~40× and hits the 32 MB `MemoryLimitExceededException`. Validate `file.contentType` / extension via allowlist, save directly in C# with `const info = file.save(relPath)`, then verify `info.size` and `k.file.delete(relPath)` if empty or oversized.
- **Client-rendered Vue 3 CDN**: For no-build Vue 3 apps over pure MCP, read `read_skill_resource({ "skillName": "kooboo-coding", "resourceName": "references/Frontend/cdn-vue/index.md" })`.
