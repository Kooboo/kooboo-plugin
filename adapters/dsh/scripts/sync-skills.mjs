// Copy repository root skills/ into adapters/dsh/skills/ because npm only packs
// files inside adapters/dsh/ and GitHub subdirectory installs are self-contained.
//   node scripts/sync-skills.mjs          copy ../../skills -> ../skills
//   node scripts/sync-skills.mjs --check  exit 1 when the copy is out of date
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..', '..', '..')
const src = resolve(root, 'skills')
const dst = resolve(here, '..', 'skills')

function list(dir, base = dir) {
  return readdirSync(dir)
    .filter((name) => name !== '.DS_Store')
    .sort()
    .flatMap((name) => {
      const full = join(dir, name)
      return statSync(full).isDirectory() ? list(full, base) : [relative(base, full)]
    })
}

if (process.argv.includes('--check')) {
  const a = existsSync(src) ? list(src) : []
  const b = existsSync(dst) ? list(dst) : []
  const diffs = [...new Set([...a, ...b])].sort().filter((f) => {
    const fa = join(src, f)
    const fb = join(dst, f)
    return !(existsSync(fa) && existsSync(fb) && readFileSync(fa).equals(readFileSync(fb)))
  })
  if (diffs.length > 0) {
    console.error(
      'adapters/dsh/skills is out of date; run `node adapters/dsh/scripts/sync-skills.mjs`:\n  ' +
        diffs.join('\n  ')
    )
    process.exit(1)
  }
  console.log(`adapters/dsh/skills is in sync (${b.length} files)`)
} else {
  rmSync(dst, { recursive: true, force: true })
  mkdirSync(dst, { recursive: true })
  cpSync(src, dst, {
    recursive: true,
    filter: (source) => !source.endsWith('.DS_Store')
  })
  console.log(`synced ${relative(root, src)} -> ${relative(root, dst)} (${list(dst).length} files)`)
}
