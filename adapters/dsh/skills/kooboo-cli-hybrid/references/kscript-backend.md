# Synchronous KScript & Backend Patterns (`src/api`, `src/code`, `src/job`)

Kooboo backend files are TypeScript compiled by `@kooboo/compile` and executed synchronously by the Kooboo server runtime.

## 1. Non-Negotiable Red Lines

1. **Strictly synchronous**: **Never** write `async`, `await`, `Promise`, or `for await` in `src/api/`, `src/code/`, `src/pagescript/`, `src/job/`, `mcp-tools/`, or `<script env="server">`. `kb preflight --json` rejects these with `kscript/no-async`, `kscript/no-await`, and `kscript/no-promise`.
2. **Never invent APIs**: Check [kscript-quickref.md](./kscript-quickref.md), `kooboo.d.ts` (refresh with `kb pull type`), or existing project helpers before writing `k.*` calls. Never invent Express/Koa `(ctx, req, res)` signatures, `k.req.services` (`kscript/no-invented-req-services`), `k.request.query` (`kscript/no-invalid-query`), `k.request.cookies`, or `k.cookie.delete()` (`kscript/no-invalid-cookie`).
3. **On-demand `k.*` module lookup**: For specialized modules (`k.mail`, `k.payment`, `k.net.http`, `k.commerce`, `k.approval`) not covered in [kscript-quickref.md](./kscript-quickref.md), query the authoritative reference via Remote MCP:
   ```json
   {
     "skillName": "kooboo-coding",
     "resourceName": "references/K-Script/index.md"
   }
   ```

## 2. API Files (`src/api/**/*.ts`)

Every API file **must** declare a top-level URL comment:

```ts
// @k-url /api/v1/orders/{action}

import { createOrder, getOrder } from "code/services/orders";
import { failResponse, successResponse } from "code/utils/http";

k.api.get("detail", () => {
  const id = k.request.queryString.id;
  if (!id) return failResponse("Missing order id");
  return successResponse(getOrder(id));
});

k.api.post("create", (body: { sku: string; qty: number }) => {
  try {
    return successResponse(createOrder(body));
  } catch (err: any) {
    return failResponse(err?.message || "Order failed");
  }
});
```

- **Request accessors**: `k.request.queryString.<key>` or `k.request.queryString.get("key")` (never `k.request.query`), `k.cookie.get(name)` / `k.cookie.remove(name)` (never `k.request.cookies` or `k.cookie.delete()`), `k.api.post("action", (body) => ...)`, `k.request.form.get(key)`, `k.request.files`.
- **File uploads (32 MB Jint limit)**: **Never** read `file.bytes` (even `.length`, `k.file.writeBinary(..., file.bytes)`, or `k.security.toBase64(file.bytes)`) — Jint expands `.NET byte[]` ~40× and throws `MemoryLimitExceededException` on ~1 MB+ files. Validate `file.contentType` / extension via an explicit allowlist, call `const info = file.save(relPath)`, then check `info.size` and clean up with `k.file.delete(relPath)` if empty or oversized.
- **Response consistency**: Reuse the project's existing response wrapper (`successResponse` / `failResponse` or `k.response.json(...)`) rather than inventing a second envelope.

## 3. CodeBlocks, Imports & Data Access (`src/code/**/*.ts`)

- **Imports**: Follow `tsconfig.json` aliases (`from "code/services/auth"`, `from "module/k_sqlite"`). `@kooboo/compile` rewrites `code/...` and relative `./` / `../` imports inside `src/code/` to Kooboo `./...` module paths, and `module/<name>` to `module:<name>`.
- **Named SQLite parameters & real columns**: Always bind `@name` parameters—never interpolate untrusted input or assume positional `?` arrays unless the repo already standardizes on it, avoid `SELECT _id`, and explicitly alias `count` columns:
  ```ts
  const rows = k.DB.sqlite.query(
    "SELECT id, title, COUNT(*) AS total FROM posts WHERE status = @status GROUP BY id, title ORDER BY id DESC",
    { status: "published" }
  );
  ```
- **Query Result Projection**: Objects returned by `k.DB`, `k.content`, or `k.commerce` should be projected into plain JS objects (`{ id: row.id, title: row.title }`) before mutating properties, spreading (`{ ...row }`), or returning in JSON.
