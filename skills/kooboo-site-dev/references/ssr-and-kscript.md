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
- The server activates `IsInServerState` for that subtree and evaluates Vue-style server syntax:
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

## 2. Standard `k-*` Binding Rules & Pitfalls

- **Link URLs (`href` vs `k-href` vs `k-attribute`)**:
  - Use native `href="/detail/{item.id}"` for local paths with variable segments.
  - When a variable holds a complete runtime URL (e.g. from `k.site.multilingual.getLangUrl(...)`), use `k-href="{fullUrl}"` or `k-href="fullUrl"`.
  - Special schemes (`mailto:`, `tel:`) bypass native `href` interpolation—use `k-attribute="href mailto:{contact.email}"` or `k-attribute="href tel:{contact.phone}"`.
- **No JS operators inside `k-attribute` or `{var}`**:
  - `k-attribute` and `{var}` do **not** evaluate `+` concatenation or arithmetic (e.g. `{page - 1}`). Precompute strings/numbers in `<script env="server">` first, then bind the variable.
  - Separate multiple attributes in `k-attribute` with `;`: `k-attribute="src imgUrl; alt 'Banner'; class {active: isActive, muted: !isActive}"`.
- **Importing CodeBlocks into SSR templates**:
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

## 3. Synchronous KScript & CLR Proxy Rules

- **Zero `async` / `await` / `Promise`**: KScript runs synchronously in V8. Any `async`, `await`, or `Promise` fails at runtime/preflight.
- **CLR proxy immutability**: Results returned by `k.*` queries (Content, Commerce, DB) are often runtime proxy objects. Do **not** mutate them (`item.extra = ...`) or spread them (`{ ...item }`) before template binding; build plain projected objects `{ id: item.id, title: item.title }` when reshaping data.
- **Named SQLite parameters**: Always use `@name` placeholders instead of string concatenation or positional `?`:
  ```js
  var rows = k.DB.sqlite.query("SELECT * FROM orders WHERE status = @status", { status: "paid" });
  ```
- **API handler structure**: Use `k.api.get("action", (...args) => ...)` and `k.api.post("action", (body) => ...)`, reading query params from `k.request.queryString.<key>`, form fields from `k.request.form.get(key)`, and files from `k.request.files`. Always inspect real declarations via `read_kscript_declarations` first.
- **Client-rendered Vue 3 CDN**: For no-build Vue 3 apps over pure MCP, read `read_skill_resource({ "skillName": "kooboo-coding", "resourceName": "references/Frontend/cdn-vue/index.md" })`.
