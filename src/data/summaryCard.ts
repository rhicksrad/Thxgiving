// The tree's summary cards. They are drawn here from what the tree says about someone; none of them is a scan, and
// each one says so. Three kinds:
//   summary  the tree's own facts about a person (birth, marriage, work, burial)
//   to find  a census the person should be in, with no picture of the page here yet
//   note     a record someone described, with no picture of it here
import type { ArchivalDoc } from './familyTreeDocs'
import { PEOPLE_MAP, type PersonNode } from './familyTreePeople'

const CARD_FILE = /\/plates\/doc-[^/]*\.svg$/
const NOT_A_SCAN = 'Made from this family tree. Not a record or a scan.'

const SUMMARY_TITLES: [RegExp, string][] = [
  [/^Primary Record Abstract: /, 'Family tree summary: '],
  [/^Family tree summary: /, 'Family tree summary: '],
  [/^Birth & Parentage Record: /, 'Birth and parents: '],
  [/^Birth and parents: /, 'Birth and parents: '],
  [/^Marriage Ledger Entry: /, 'Marriage: '],
  [/^Marriage: /, 'Marriage: '],
  [/^Burial & Estate Record: /, 'Death and burial: '],
  [/^Civic & Land Record: /, 'Work and home: '],
  [/^Family Branch & Residence Record: /, 'Family and home: '],
]

const nameOf = (id?: string) => (id ? PEOPLE_MAP[id]?.name : undefined)

function factsAbout(p: PersonNode): string[] {
  const parents = [nameOf(p.fatherId), nameOf(p.motherId)].filter(Boolean).join(' and ')
  return [
    p.birth && `Born: ${p.birth}`,
    p.death && `Died: ${p.death}`,
    parents && `Parents in this tree: ${parents}`,
    p.spouseNames?.length && `Married: ${p.spouseNames.join('; ')}`,
    p.places && `Places: ${p.places}`,
  ].filter((x): x is string => Boolean(x))
}

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
}

function parseExactBirthTuple(birth?: string): [number, number, number] | undefined {
  if (!birth) return undefined
  const m = birth.match(/([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})/)
  if (!m) return undefined
  const mon = MONTHS[m[1].slice(0, 3).toLowerCase()]
  return mon ? [Number(m[3]), mon, Number(m[2])] : undefined
}

function statutoryCensusDay(year: number, isNyState: boolean): [number, number, number] {
  if (isNyState) return year === 1892 ? [year, 2, 15] : [year, 6, 1]
  if (year === 1920) return [year, 1, 1]
  if (year === 1910) return [year, 4, 15]
  if (year >= 1930) return [year, 4, 1]
  return [year, 6, 1]
}

/** Lifespan bounds for filtering impossible census cards, honoring exact birth dates and aft./bef. qualifiers. */
function lifeYears(p: PersonNode): {
  born?: number
  bornTuple?: [number, number, number]
  died?: number
} {
  const bornTuple = parseExactBirthTuple(p.birth)
  const [from = '', to = ''] = p.years.split('–')
  const year = (s: string) => Number(s.match(/\d{4}/)?.[0]) || undefined
  const born =
    bornTuple?.[0] ??
    (p.birth ? year(p.birth) : undefined) ??
    (/^\s*d\./i.test(from) ? undefined : year(from))
  const died =
    to
      ? /\b(aft|bef)\b/i.test(to)
        ? undefined
        : year(to)
      : /^\s*d\./i.test(from)
        ? year(from)
        : p.death && !/\b(aft|bef)\b/i.test(p.death)
          ? year(p.death)
          : undefined
  return { born, bornTuple, died }
}

/** Relabels a generated card for what it is. Null when the card can't be true (a census outside someone's life). */
export function describeCard(doc: ArchivalDoc): ArchivalDoc | null {
  if (!doc.imageUrl || !CARD_FILE.test(doc.imageUrl)) return doc
  const person = PEOPLE_MAP[doc.relatedPersonIds[0]]
  const census = doc.id.match(/^doc-(ny-)?census-(\d{4})-/)

  if (census && person) {
    const isNy = Boolean(census[1])
    const year = Number(census[2])
    const { born, bornTuple, died } = lifeYears(person)
    if ((born && year < born) || (died && year > died)) return null
    if (bornTuple) {
      const [cy, cm, cd] = statutoryCensusDay(year, isNy)
      if (
        bornTuple[0] > cy ||
        (bornTuple[0] === cy && (bornTuple[1] > cm || (bornTuple[1] === cm && bornTuple[2] > cd)))
      ) {
        return null
      }
    }
    const which = isNy ? `${year} New York State census` : `${year} U.S. census`
    return withPicture({
      ...doc,
      title: `Record to find: ${which} for ${person.name}`,
      year: String(year),
      mediaKind: 'summary',
      sheetHeader: 'RECORD TO FIND · NOT A SCAN',
      repository: 'No picture yet',
      citation: `Search the ${which}`,
      summary: `If the dates in this tree are right, ${person.name} should be in the ${which}. There is no picture of that page here yet, so this card proves nothing.`,
      abstractNotes: ['What the tree says, to help with the search:', ...factsAbout(person)].join(' | '),
    })
  }

  const label = SUMMARY_TITLES.find(([old]) => old.test(doc.title))
  if (label && person) {
    const source = person.primarySource
    return withPicture({
      ...doc,
      title: doc.title.replace(label[0], label[1]),
      mediaKind: 'summary',
      sheetHeader: 'FAMILY TREE SUMMARY · NOT A SCAN',
      repository: 'Made from this family tree',
      citation: source ? `Source the tree names: ${source}` : 'The tree names no source',
      summary: `What this tree says about ${person.name}. ${source ? 'The source named below has no picture on this card.' : 'No source is named.'}`,
      abstractNotes: factsAbout(person).join(' | '),
    })
  }

  return withPicture({
    ...doc,
    mediaKind: 'summary',
    sheetHeader: 'RESEARCH NOTE · NO PICTURE OF THE RECORD',
    repository: `Said to be at: ${doc.repository}`,
    summary: `Research note, not a scan. ${doc.summary}`,
  })
}

/** Draws the picture the first time something asks for it: there are over a thousand of these. */
function withPicture(doc: ArchivalDoc): ArchivalDoc {
  let url: string | undefined
  Object.defineProperty(doc, 'imageUrl', { enumerable: true, configurable: true, get: () => (url ??= draw(doc)) })
  return doc
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function wrap(s: string, width: number, max: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of s.split(/\s+/)) {
    if (line && line.length + word.length + 1 > width) { lines.push(line); line = word } else line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(line)
  return lines.length > max ? [...lines.slice(0, max - 1), `${lines[max - 1].slice(0, width - 1)}…`] : lines
}

function draw(doc: ArchivalDoc): string {
  const parts: string[] = []
  let y = 104
  const put = (s: string, size: number, style = '') => {
    parts.push(`<text x="44" y="${y}" font-size="${size}" ${style}>${esc(s)}</text>`)
    y += Math.round(size * 1.36)
  }
  for (const l of wrap(doc.title, 56, 3)) put(l, 24, 'font-weight="700"')
  y += 10
  for (const fact of doc.abstractNotes.split(' | ')) {
    for (const l of wrap(fact, 88, 3)) if (y < 440) put(l, 16)
    y += 5
  }
  y = 464
  for (const l of wrap(doc.citation, 100, 2)) put(l, 13.5, 'fill="#5a5247"')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520" font-family="Georgia, serif" fill="#1d1b18"><rect width="800" height="520" fill="#f6f1e6"/><rect width="800" height="58" fill="#33475b"/><text x="44" y="36" font-family="Helvetica, Arial, sans-serif" font-size="16" font-weight="700" fill="#fff">${esc(doc.sheetHeader ?? '')}</text>${parts.join('')}<text x="44" y="506" font-family="Helvetica, Arial, sans-serif" font-size="13" font-weight="700" fill="#8b3a26">${NOT_A_SCAN}</text></svg>`
  // The ending matters: the tree treats anything ending in .svg as a card, not a photo.
  return `data:image/svg+xml,${encodeURIComponent(svg)}#card.svg`
}
