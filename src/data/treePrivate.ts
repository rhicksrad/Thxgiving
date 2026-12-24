// Living relatives' details never go in this public repo. Where the tree needs one (a name, a birthday, a photo),
// the code says priv(n), and the words come from the family server (worker/tree.js) once someone is signed in.
// loadTreePrivate() must finish before any familyTree* module is imported; App.tsx sees to that.
import { api } from '../lib/api'

type TreePrivate = { text: Record<string, string>; files: Record<string, string> }

let words: Record<string, string> | null = null

/** Resolves to null once the words are here, or to a message saying why they aren't. */
export async function loadTreePrivate(): Promise<string | null> {
  if (words) return null
  const { data, error } = await api.get<TreePrivate>('/tree/private')
  if (error || !data) return error?.message ?? 'Could not load the family tree.'
  const out: Record<string, string> = {}
  for (const [n, value] of Object.entries(data.text)) {
    // A private picture's path becomes its signed link. The old path stays on as a #fragment, because the tree
    // looks at how a path ends to tell pictures apart.
    const link = data.files[value]
    out[n] = link ? `${link}#${value}` : value
  }
  words = out
  return null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function priv(n: number): any {
  if (!words) throw new Error('loadTreePrivate() has to finish first')
  return words[n] ?? ''
}

/**
 * priv(n) with corrections. The words live on the family server, so when one of them states a fact wrongly the fix
 * goes here as [wrong, right] pairs. Keep living people's details out of the pairs.
 */
export function privFix(n: number, ...fixes: [string, string][]): string {
  return fixes.reduce((text, [wrong, right]) => text.replace(wrong, right), priv(n) as string)
}
