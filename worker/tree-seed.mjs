// One-time move of the tree's private words and pictures from the last public version of the code to D1 and R2.
//   node tree-seed.mjs <commit with the words> <commit with priv(n)> <output folder>
// Both commits have the same text except that the second says priv(n) where the first has a string, so walking them
// side by side gives every number its words. Writes seed.sql and uploads.txt ("<R2 key>\t<local file>" per line).
// Prints counts only: this repo's workflow logs are public.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const [before, after, out] = process.argv.slice(2)
const root = join(import.meta.dirname, '..') // git reads the paths below from where it runs
const git = (...a) => execFileSync('git', a, { cwd: root, maxBuffer: 1 << 30 })
mkdirSync(out, { recursive: true })

/** The end of the string literal that starts at text[i]. */
function endOfString(text, i) {
  const quote = text[i]
  if (!['"', "'", '`'].includes(quote)) throw new Error(`Expected a string at ${i}`)
  for (let j = i + 1; j < text.length; j++) {
    if (text[j] === '\\') j++
    else if (text[j] === quote) return j + 1
  }
  throw new Error('String never ends')
}

const words = new Map()
const changed = git('diff', '--name-only', '--diff-filter=M', before, after, '--', 'src').toString().trim().split('\n')
for (const file of changed) {
  const old = git('show', `${before}:${file}`).toString()
  const now = git('show', `${after}:${file}`).toString().replace(/^import \{ priv \}.*\n/, '')
  let i = 0
  const step = (piece) => {
    if (!old.startsWith(piece, i)) throw new Error(`${file} doesn't line up`)
    i += piece.length
  }
  let last = 0
  // [priv(n)] as an object key and {priv(n)} as an attribute replaced the string along with its brackets.
  for (const m of now.matchAll(/priv\((\d+)\)/g)) {
    let start = m.index, end = start + m[0].length
    const wrapped = now[start - 1] + now[end]
    if ((wrapped === '[]' && now[end + 1] === ':') || (wrapped === '{}' && now[start - 2] === '=')) { start--; end++ }
    step(now.slice(last, start))
    const stop = endOfString(old, i)
    const literal = old.slice(i, stop)
    // Attribute strings have no escapes; everywhere else it is ordinary JavaScript from our own repo.
    const value = wrapped === '{}' ? literal.slice(1, -1) : (0, eval)(`(${literal})`)
    if (words.has(+m[1]) && words.get(+m[1]) !== value) throw new Error(`${m[1]} has two meanings`)
    words.set(+m[1], value)
    i = stop
    last = end
  }
  step(now.slice(last))
}

const sql = (s) => `'${s.replaceAll("'", "''")}'`
const lines = [...words].map(([n, v]) => `insert into tree_private (n, value) values (${n}, ${sql(v)});`)

const uploads = []
const removed = git('diff', '--name-only', '--diff-filter=D', before, after, '--', 'public/docs/tree').toString().trim().split('\n')
removed.filter((p) => !p.includes('/plates/')).forEach((path, i) => {
  const key = `tree-private/${i}${extname(path)}`
  const local = join(out, `${i}${extname(path)}`)
  writeFileSync(local, git('show', `${before}:${path}`))
  uploads.push(`${key}\t${local}`)
  lines.push(`insert into tree_private_files (path, key) values (${sql(path.replace('public/', './'))}, ${sql(key)});`)
})
writeFileSync(join(out, 'seed.sql'), lines.join('\n') + '\n')
writeFileSync(join(out, 'uploads.txt'), uploads.join('\n') + '\n')
console.log(`${words.size} texts, ${uploads.length} files`)
