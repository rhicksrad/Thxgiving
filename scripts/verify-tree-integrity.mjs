// Automated Genealogical & Archival Integrity Gate (runs on every `npm run build`).
// Enforces hard chronological, census-day, source-grading, and living-privacy invariants
// so fabricated dates, impossible census cards, undisclosed speculative parent links, or
// disproven claims can never ship to production.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const MONTHS = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
}

// Optional local D1 dump for full private-text validation (never stored in the repo):
//   node scripts/verify-tree-integrity.mjs --d1-dump <path-to-json>
const d1FlagIdx = process.argv.indexOf('--d1-dump')
const d1DumpPath = d1FlagIdx >= 0 ? process.argv[d1FlagIdx + 1] : null
let privMap = null
if (d1DumpPath && existsSync(d1DumpPath)) {
  const raw = JSON.parse(readFileSync(d1DumpPath, 'utf8'))
  const rows = Array.isArray(raw) ? raw : raw.rows || []
  privMap = new Map(rows.map((r) => [Number(r.n), String(r.value)]))
}

function resolvePriv(src) {
  return src.replace(/\bpriv\((\d+)\)/g, (_m, n) => {
    const id = Number(n)
    if (privMap && privMap.has(id)) return JSON.stringify(privMap.get(id))
    return JSON.stringify(`__PRIV_${id}__`)
  })
}

function loadPeople() {
  const raw = readFileSync(join(ROOT, 'src/data/familyTreePeople.ts'), 'utf8')
  const resolved = resolvePriv(raw)
  const startMarker = 'export const PEOPLE: PersonNode[] = '
  const s = resolved.indexOf(startMarker)
  if (s < 0) throw new Error('Could not locate PEOPLE array in familyTreePeople.ts')
  let e = resolved.indexOf('\nexport const PEOPLE_MAP', s)
  if (e < 0) e = resolved.indexOf('\nexport const LINEAGE_PATHWAYS', s)
  const jsonText = resolved
    .slice(s + startMarker.length, e)
    .trim()
    .replace(/;$/, '')
    .replace(/,(\s*[\]}])/g, '$1')
  return JSON.parse(jsonText)
}

function loadOpenQuestionIds() {
  const raw = readFileSync(join(ROOT, 'src/data/familyTreeOpenQuestions.ts'), 'utf8')
  const ids = new Set()
  for (const m of raw.matchAll(/['"]([a-z0-9-]+)['"]\s*:\s*\{/gi)) {
    ids.add(m[1])
  }
  return ids
}

function parseExactDateTuple(text) {
  if (!text || text.startsWith('__PRIV_')) return null
  const m = text.match(/([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(1[4-9]\d{2}|20[0-2]\d)/)
  if (!m) return null
  const mon = MONTHS[m[1].slice(0, 3).toLowerCase()]
  if (!mon) return null
  return [Number(m[3]), mon, Number(m[2])]
}

function extractLifeBounds(p) {
  let birthYr = null
  let deathYr = null
  const birthTuple = parseExactDateTuple(p.birth)
  if (birthTuple) birthYr = birthTuple[0]

  if (!birthYr && p.birth && !p.birth.startsWith('__PRIV_')) {
    const ym = p.birth.match(/\b(1[4-9]\d{2}|20[0-2]\d)\b/)
    if (ym) birthYr = Number(ym[1])
  }

  const yrs = String(p.years || '')
  if (!yrs.startsWith('__PRIV_')) {
    const [left = '', right = ''] = yrs.split('–')
    if (!birthYr && !/^\s*d\./i.test(left)) {
      const lm = left.match(/\b(1[4-9]\d{2}|20[0-2]\d)\b/)
      if (lm) birthYr = Number(lm[1])
    }
    if (right && !/\b(aft|bef)\b/i.test(right)) {
      const rm = right.match(/\b(1[4-9]\d{2}|20[0-2]\d)\b/)
      if (rm) deathYr = Number(rm[1])
    } else if (!right && /^\s*d\./i.test(left)) {
      const dm = left.match(/\b(1[4-9]\d{2}|20[0-2]\d)\b/)
      if (dm) deathYr = Number(dm[1])
    }
  }

  if (!deathYr && p.death && !p.death.startsWith('__PRIV_') && !/\b(aft|bef)\b/i.test(p.death)) {
    const dm = p.death.match(/\b(1[4-9]\d{2}|20[0-2]\d)\b/)
    if (dm) deathYr = Number(dm[1])
  }

  // Implied birth year from high school class if birth year is redacted/omitted
  let impliedMaxBirthYr = birthYr
  if (!impliedMaxBirthYr && p.bio && !p.bio.startsWith('__PRIV_')) {
    const cm = p.bio.match(/Class of (19\d{2}|20\d{2})/i)
    if (cm) impliedMaxBirthYr = Number(cm[1]) - 17
  }

  return { birthYr, birthTuple, deathYr, impliedMaxBirthYr }
}

function statutoryCensusDay(year, isNyState) {
  if (isNyState) return year === 1892 ? [year, 2, 15] : [year, 6, 1]
  if (year === 1920) return [year, 1, 1]
  if (year === 1910) return [year, 4, 15]
  if (year >= 1930) return [year, 4, 1]
  return [year, 6, 1]
}

function compareTuples(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] - b[i]
  }
  return 0
}

const errors = []
const people = loadPeople()
const byId = new Map(people.map((p) => [p.id, p]))
const openQuestions = loadOpenQuestionIds()

const childrenByParent = new Map()
for (const p of people) {
  for (const fk of ['fatherId', 'motherId']) {
    const pid = p[fk]
    if (pid) {
      if (!childrenByParent.has(pid)) childrenByParent.set(pid, [])
      childrenByParent.get(pid).push(p)
    }
  }
}

const parentHedgeRe =
  /(probable\s+(son|daughter|child|grandson|descendant|kinship|connection)\s+of|parentage[^.;]*held\s+as\s+lead|father\s+held\s+as\s+lead|mother\s+held\s+as\s+lead|parents[^.;]*held\s+as\s+lead|sole\s+attested\s+[a-z]+\s+premium)/i

for (const p of people) {
  const { birthYr, birthTuple, deathYr } = extractLifeBounds(p)

  // 1. Birth/death sanity
  if (birthYr && deathYr) {
    if (deathYr < birthYr) {
      errors.push(`[DEATH_BEFORE_BIRTH] ${p.id} (${p.name}): birth ${birthYr} > death ${deathYr}`)
    }
    if (deathYr - birthYr > 106) {
      errors.push(`[IMPLAUSIBLE_LIFESPAN] ${p.id} (${p.name}): ${birthYr}–${deathYr} (${deathYr - birthYr} yrs). Do not use 'bef. <child obit year>' in years field.`)
    }
  }

  // Also forbid '–bef. YYYY' in years field when start year is present and span > 105 (causes 115-yr ghosts on lifespan & timelapse maps)
  if (typeof p.years === 'string' && /\d{4}\s*[–-]\s*bef\.\s*\d{4}/i.test(p.years)) {
    const nums = p.years.match(/\d{4}/g)?.map(Number) || []
    if (nums.length >= 2 && nums[1] - nums[0] > 100) {
      errors.push(`[BEF_SPAN_GHOST] ${p.id} (${p.name}): years="${p.years}" spans ${nums[1] - nums[0]} yrs; use "b. c. ${nums[0]}" until death record is found.`)
    }
  }

  // 2. Parent biological & chronological bounds
  for (const [role, fk] of [['Father', 'fatherId'], ['Mother', 'motherId']]) {
    const pid = p[fk]
    if (!pid || !byId.has(pid)) continue
    const par = byId.get(pid)
    const parBounds = extractLifeBounds(par)
    if (birthYr && parBounds.birthYr) {
      const age = birthYr - parBounds.birthYr
      if (role === 'Mother' && (age < 14 || age > 51) && !openQuestions.has(p.id)) {
        errors.push(`[MOTHER_AGE_${age}] ${p.id} (b.${birthYr}) vs mother ${par.id} (b.${parBounds.birthYr}) without OPEN_QUESTIONS note`)
      }
      if (role === 'Father' && (age < 14 || age > 78) && !openQuestions.has(p.id)) {
        errors.push(`[FATHER_AGE_${age}] ${p.id} (b.${birthYr}) vs father ${par.id} (b.${parBounds.birthYr}) without OPEN_QUESTIONS note`)
      }
    }
    if (birthYr && parBounds.deathYr) {
      if (role === 'Mother' && birthYr > parBounds.deathYr && !openQuestions.has(p.id)) {
        errors.push(`[BORN_AFTER_MOTHER_DEATH] ${p.id} (b.${birthYr}) > mother ${par.id} (d.${parBounds.deathYr})`)
      }
      if (role === 'Father' && birthYr > parBounds.deathYr + 1 && !openQuestions.has(p.id)) {
        errors.push(`[BORN_AFTER_FATHER_DEATH] ${p.id} (b.${birthYr}) > father ${par.id} (d.${parBounds.deathYr})`)
      }
    }
  }

  // 3. Marriage year vs own lifespan AND shared children's birth years
  const spNames = Array.isArray(p.spouseNames) ? p.spouseNames : []
  const spIds = Array.isArray(p.spouseIds) ? p.spouseIds : []
  const kids = childrenByParent.get(p.id) || []
  spNames.forEach((spStr, idx) => {
    if (typeof spStr !== 'string' || spStr.startsWith('__PRIV_')) return
    const mMatches = [...spStr.matchAll(/m\.[^;)]*?\b(1[4-9]\d{2}|20[0-2]\d)\b/gi)]
    for (const mm of mMatches) {
      const my = Number(mm[1])
      if (birthYr && my - birthYr < 14) {
        errors.push(`[MARRIED_UNDER_14] ${p.id} (b.${birthYr}) has marriage "${spStr}" (${my})`)
      }
      if (deathYr && my > deathYr) {
        errors.push(`[MARRIED_AFTER_DEATH] ${p.id} (d.${deathYr}) has marriage "${spStr}" (${my})`)
      }
      if (idx === 0 && spIds.length >= 1) {
        const spId = spIds[0]
        const sharedKids = kids.filter((k) => k.fatherId === spId || k.motherId === spId)
        for (const k of sharedKids) {
          const kb = extractLifeBounds(k)
          const kYr = kb.birthYr ?? kb.impliedMaxBirthYr
          if (kYr && kYr < my && !openQuestions.has(k.id)) {
            errors.push(`[CHILD_BORN_BEFORE_MARRIAGE] ${p.id} + "${spStr}" (m.${my}) > child ${k.id} (${k.name}, b.${kYr}) without OPEN_QUESTIONS disclosure!`)
          }
        }
      }
    }
  })

  // 4. Impossible U.S. / NY State Census docIds
  for (const did of p.docIds || []) {
    if (typeof did !== 'string' || did.startsWith('__PRIV_')) continue
    const cm = did.match(/^doc-(ny-)?census-(\d{4})-/)
    if (!cm) continue
    const isNy = Boolean(cm[1])
    const cy = Number(cm[2])
    const cDay = statutoryCensusDay(cy, isNy)
    if (birthYr && cy < birthYr) {
      errors.push(`[CENSUS_BEFORE_BIRTH_YEAR] ${p.id} (b.${birthYr}) has impossible ${did}`)
    } else if (birthTuple && compareTuples(birthTuple, cDay) > 0) {
      errors.push(`[CENSUS_BEFORE_EXACT_BIRTHDAY] ${p.id} (born ${p.birth}) has impossible ${did} (census day ${cDay.join('-')})`)
    } else if (deathYr && cy > deathYr) {
      errors.push(`[CENSUS_AFTER_DEATH] ${p.id} (d.${deathYr}) has impossible ${did}`)
    }
  }

  // 5. Truth-in-Grading: cannot be 'Established' without OPEN_QUESTIONS if own bio/claims admit parent link is probable/Lead
  if ((p.fatherId || p.motherId) && p.evidenceGrade === 'Established' && !openQuestions.has(p.id)) {
    const claimsText = (p.researchClaims || [])
      .filter((c) => c.grade !== 'Rejected')
      .map((c) => c.claim || '')
      .join(' ')
    const blob = `${p.bio || ''} ${claimsText}`
    if (!blob.startsWith('__PRIV_') && parentHedgeRe.test(blob)) {
      errors.push(`[UNDISCLOSED_HEDGED_PARENTAGE] ${p.id} (${p.name}) is graded 'Established' with wired parents, yet bio/claims state "${ blob.match(parentHedgeRe)?.[0] }". Downgrade grade or add OPEN_QUESTIONS['${p.id}'].`)
    }
  }
}

// 6. Scan all src/ files (and D1 dump if provided) for known disproven fabrications
// Note: Do not place living relatives' full names or birthdays in public error strings.
const BANNED_CLAIMS = [
  { re: /sarah\s+jane/i, msg: 'Disproven middle-name guess (check 1967 Nautilus p. 169 scan)' },
  { re: /سارا\s+جین/u, msg: 'Disproven Farsi middle-name guess (check 1967 Nautilus p. 169 scan)' },
  { re: /oct\.?\s*23,?\s*1948|october\s*23,?\s*1948|in\s+october\s+1948|c\.?\s*1948\s*·\s*marriage|در\s+اکتبر\s+۱۹۴۸/iu, msg: 'Fabricated 1948 Kimbrell-Holt marriage date (actual: July 26, 1942)' },
  { re: /orphaned\s+at\s+twenty|both\s+parents\s+died\s+in\s+syracuse\s+in\s+1940|seward\s+bliss\s+hicks\s+died\s+in\s+1940|died\s+prematurely\s+in\s+syracuse\s+in\s+1940|late\s+syracuse\s+grandfather|when\s+tragedy\s+struck\s+in\s+1940/i, msg: 'Disproven claim that Seward Bliss Hicks / both parents died in 1940 (Seward & Abbie were both alive in the April 4, 1950 Syracuse census; Abbie died Nov. 26, 1969)' },
  { re: /july\s+19,?\s*1944|july\s+1944\s*—\s*given\s+his\s+grandfather|۱۹\s+ژوئیهٔ?\s+۱۹۴۴/iu, msg: 'Disproven 1944 birth date contradicting 1956 Buell Genealogy p. 145 scan' },
  { re: /nov\.?\s*10,?\s*1952|november\s*10,?\s*1952|۱۰\s+نوامبر\s+۱۹۵۲/iu, msg: 'Disproven 1952 birth date contradicting 1956 Buell Genealogy p. 145 scan' },
  { re: /andersonville\s+(pow\s+)?survivor\s+pvt\.?\s+john\s+b\.?\s+kimbrell|john\s+b\.?\s+kimbrell[^.]{0,90}andersonville\s+prison/i, msg: 'Disproven John B. Kimbrell Andersonville claim (1890 Veterans Census shows 14th Ky. Cavalry, discharged Sept. 1863 before Andersonville opened)' },
  { re: /1950\s+u\.s\.\s+federal\s+census:\s+sarah/i, msg: 'Impossible 1950 U.S. Census card for post-April 1, 1950 birth' },
]

function walkTsFiles(dir, out = []) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, ent.name)
    if (ent.isDirectory()) walkTsFiles(full, out)
    else if (/\.(ts|tsx)$/.test(ent.name)) out.push(full)
  }
  return out
}

for (const file of walkTsFiles(join(ROOT, 'src'))) {
  //familyTreeOpenQuestions.ts is allowed to explain past disproven claims
  if (file.endsWith('familyTreeOpenQuestions.ts')) continue
  const txt = readFileSync(file, 'utf8')
  for (const rule of BANNED_CLAIMS) {
    const m = txt.match(rule.re)
    if (m) {
      errors.push(`[BANNED_ERRONEOUS_CLAIM] ${file}: "${m[0]}" -> ${rule.msg}`)
    }
  }
}

if (privMap) {
  for (const [n, val] of privMap.entries()) {
    for (const rule of BANNED_CLAIMS) {
      const m = val.match(rule.re)
      if (m) {
        errors.push(`[D1_BANNED_ERRONEOUS_CLAIM] tree_private[${n}]: "${m[0]}" -> ${rule.msg}`)
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`\n❌ Genealogical Integrity Check FAILED with ${errors.length} issue(s):`)
  for (const err of errors.slice(0, 80)) {
    console.error(`  • ${err}`)
  }
  if (errors.length > 80) {
    console.error(`  ...and ${errors.length - 80} more.`)
  }
  process.exit(1)
}

console.log(
  `✓ Genealogical integrity verified (${people.length} people, ${openQuestions.size} open-question disclosures${
    privMap ? `, ${privMap.size} D1 private rows` : ''
  }).`
)
