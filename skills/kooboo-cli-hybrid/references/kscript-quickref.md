# Built-In KScript (`k.*`) Quick Reference

Concise signature reference for core server-side `k.*` APIs. Always keep server KScript synchronous (no `async` / `await` / `Promise`), and consult local `kooboo.d.ts` or `read_skill_resource({ "skillName": "kooboo-coding", "resourceName": "references/K-Script/..." })` when you need a module outside this sheet.

## Database (`k.DB.sqlite`)

- `k.DB.sqlite.query(sql, param?)` -> array of rows (`SELECT`)
- `k.DB.sqlite.get(sql, param?)` -> single row or `null`
- `k.DB.sqlite.execute(sql, param?)` -> affected row count (`INSERT` / `UPDATE` / `DELETE` / DDL)
- `k.DB.sqlite.value(sql, param?)` -> single scalar value (e.g., `COUNT(*)`)
- `k.DB.sqlite.getTable(name)` -> table handle
- `k.DB.sqlite.attach(siteNameOrId, alias?)` -> attach another site's SQLite DB

Common query rules:
- Use named key-value parameter objects (`@param` with `{ param: value }`)—do **not** pass positional `?` arrays to `k.DB.sqlite`.
- Avoid `SELECT _id`; query real columns (`SELECT id, title`).
- Alias `count` or aggregate columns explicitly (`SELECT count AS total_count` / `COUNT(*) AS total`).
- Project rows to plain objects (`{ id: row.id, title: row.title }`) before mutating properties or passing to `k.response.json(...)`.

## HTTP API & Request (`k.api`, `k.request`)

- `k.api.get(fn)` / `k.api.get("actionName", fn)`
- `k.api.post("actionName", (body) => ...)` (`put`, `delete` follow the same pattern)
- `k.request.queryString.get("key")` or `k.request.queryString.key` — **never** `k.request.query`
- `k.request.form.get("key")`
- `k.request.body` (`string`)
- `k.request.headers` (`k.request.headers.get("Authorization")`)
- `k.request.method`, `k.request.url`, `k.request.host`, `k.request.clientIp`, `k.request.culture`
- `k.request.files`: uploaded file array (`item.fileName`, `item.contentType`, `item.save(relPath)`) — **never** read `item.bytes` in Jint (~40× expansion hits the 32 MB `MemoryLimitExceededException` on ~1 MB+ uploads); save with `const info = item.save(relPath)`, then check `info.size` and call `k.file.delete(relPath)` if empty or oversized

## Response & Cookies (`k.response`, `k.cookie`)

- `k.response.json(value)`
- `k.response.write(value)`
- `k.response.setHeader(key, value)`
- `k.response.redirect(url, absolute?)`
- `k.response.statusCode(code)`
- `k.response.meta.title = "..."`, `k.response.meta.setMeta(name, content)`
- `k.cookie.get(name)` — **never** `k.request.cookies`
- `k.cookie.set(name, value, days?, domain?)`
- `k.cookie.setByMinutes(name, value, mins)`
- `k.cookie.containsKey(key)`
- `k.cookie.remove(key)` — **never** `k.cookie.delete()`
- `k.cookie.clear()`

## Page, State & Multilingual (`k.page`, `k.state`, `k.site.multilingual`)

- `k.page.setTitle(value)`
- `k.page.setNameMeta(name, content)`
- `k.page.setPropertyMeta(property, content)`
- `k.page.setHttpEquivMeta(equiv, content)`
- `k.page.setCharsetMeta(value)`
- `k.state.set(key, value)` / `k.state.setCurrent(key, value)` / `k.state.get(key)`
- `k.site.multilingual.currentCulture`, `k.site.multilingual.cultures`
- `k.site.multilingual.getUrl(relativeUrl)` — use this before `k.response.redirect(...)` on multilingual sites
- `k.site.multilingual.getLangUrl(relativeUrl, culture)`
- `k.site.multilingual.getURLs(relativeUrl)` / `k.site.multilingual.currentURLs()`

## Logging & Security (`k.logger`, `k.security`)

- `k.logger.debug(...)`, `k.logger.information(...)`, `k.logger.warning(...)`, `k.logger.error(...)`, `k.logger.critical(...)` (each supports `(msg)` or `(category, msg)`)
- `k.security.md5(input)`, `k.security.sha1(input)`, `k.security.sha256(input)`, `k.security.sha256Bytes(bytes)`, `k.security.sha512(input)`, `k.security.hashGuid(input, options?)`
- `k.security.aesGcmEncrypt(bytes, keyBytes)` -> base64/encoded string, `k.security.aesGcmDecrypt(cipher, keyBytes)` -> byte array (preferred; `k.security.encrypt` / `decrypt` are legacy)
- `k.security.randomBytes(length)`, `k.security.toBase64Url(bytes)`, `k.security.fromBase64Url(str)`, `k.security.fromHex(str)`
- `k.security.hmacSha256(input, key)`, `k.security.hmacSha256Bytes(bytes, keyBytes)`, `k.security.verifyHmacSha256(bytes, keyBytes, sigBytes)`, `k.security.rsaSha256Verify(publicKey, bytes, sigBytes)`
- `k.security.jwt.encode(claims)` -> token string
- `k.security.jwt.decode(token?)` -> JSON string (`'{"Code":0,"Value":{...}}'` or `'{"Code":1,"Value":"..."}'`, parse with `JSON.parse(...)`); `k.security.jwt.payload` holds the decoded payload object on verified requests
- Redirect safety: always validate redirect targets as local site paths before calling `k.response.redirect(...)` (do not pass arbitrary user-supplied absolute URLs).
