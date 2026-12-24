// The family tree's private half: names, birthdays, stories and pictures of living relatives. The public code only
// holds numbers (src/data/treePrivate.ts); index.js lets signed-in family ask for what they stand for.
import { json, text as message } from './http.js'
import { signedUrl } from './files.js'

const LINK_LIFE = 24 * 3600

/** GET /tree/private → { text: { n: words }, files: { path: signed link } } */
export async function privateTree(env, url) {
  const [text, files] = await env.DB.batch([
    env.DB.prepare('select n, value from tree_private'),
    env.DB.prepare('select path, key from tree_private_files'),
  ])
  if (!text.results.length) return message('The family tree is still being set up. Try again in a few minutes.', 503)
  const links = await Promise.all(files.results.map(async (f) => [f.path, await signedUrl(env, url, f.key, LINK_LIFE)]))
  return json({ text: Object.fromEntries(text.results.map((r) => [r.n, r.value])), files: Object.fromEntries(links) })
}
