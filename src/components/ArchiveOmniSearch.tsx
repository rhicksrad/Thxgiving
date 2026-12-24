import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import {
  ARCHIVAL_DOCS,
  REAL_FAMILY_PHOTO_DOC_IDS,
  getPersonVisual,
  isAiGeneratedVisual,
  type ArchivalDoc,
} from '../data/familyTreeDocs'
import {
  getPersonSurname,
  getSurnameHex,
} from '../data/familySurnameColors'
import {
  PEOPLE,
  PEOPLE_MAP,
  isDocumentedSlaveholder,
  type PersonNode,
} from '../data/familyTreePeople'
import {
  GAZETTEER,
  PLACE_HUBS,
  matchHubForGazetteerEntry,
  type PlaceSearchSelection,
} from '../data/familyTreePlaces'
import { getRelationshipToEgo } from '../data/familyTreeStories'

export type OmniSearchCategory = 'all' | 'people' | 'places' | 'documents'
type DocSubFilter = 'all' | 'scans' | 'landmarks' | 'artwork'

interface IndexedPerson {
  person: PersonNode
  surname: string
  normName: string
  normSecondary: string
  normDeep: string
  deepSources: { label: string; raw: string; norm: string }[]
}

export interface IndexedPlace {
  id: string
  hubId: string
  kind: 'hub' | 'town'
  title: string
  subtitle: string
  summary: string
  lat: number
  lng: number
  zoom: number
  imageUrl: string
  docId?: string
  keywords: string[]
  peopleIds: string[]
  peoplePreviewNames: string[]
  docCount: number
  normTitle: string
  normSecondary: string
  normDeep: string
}

interface IndexedDocument {
  doc: ArchivalDoc
  isRealPhoto: boolean
  isOriginalScan: boolean
  isAiArt: boolean
  kindBadge: string
  relatedNames: string[]
  normTitle: string
  normSecondary: string
  normDeep: string
  deepSources: { label: string; raw: string; norm: string }[]
}

interface ScoredPersonMatch {
  kind: 'person'
  key: string
  score: number
  item: IndexedPerson
  snippet: { label: string; text: string } | null
}

interface ScoredPlaceMatch {
  kind: 'place'
  key: string
  score: number
  item: IndexedPlace
  snippet: { label: string; text: string } | null
}

interface ScoredDocMatch {
  kind: 'doc'
  key: string
  score: number
  item: IndexedDocument
  snippet: { label: string; text: string } | null
}

type FlattenedResultItem = ScoredPersonMatch | ScoredPlaceMatch | ScoredDocMatch

const SUGGESTED_QUERIES = [
  'County Cavan',
  'USS Zane',
  'Mayflower Compact',
  'Salisbury',
  'Boonville',
  'Lafayette',
  'Sagamore',
  'Westphalia',
  '1841 Census',
]

function normalizeForSearch(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/->|—|–/g, ' ')
    .replace(/[^a-z0-9°.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenizeQuery(raw: string): string[] {
  const norm = normalizeForSearch(raw)
  if (!norm) return []
  return norm.split(' ').filter((t) => t.length > 0)
}

function extractContextSnippet(
  rawText: string,
  tokens: string[],
  maxChars = 118
): string | null {
  if (!rawText || tokens.length === 0) return null
  const clean = rawText.replace(/\s+/g, ' ').trim()
  if (!clean) return null
  const lower = normalizeForSearch(clean)
  const hitToken = tokens.find((tk) => tk.length >= 2 && lower.includes(tk)) ?? tokens[0]
  const rawLower = clean
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  const idx = rawLower.indexOf(hitToken)
  if (idx < 0) {
    return clean.length <= maxChars ? clean : `${clean.slice(0, maxChars - 1).trimEnd()}…`
  }
  const half = Math.floor((maxChars - hitToken.length) / 2)
  let start = Math.max(0, idx - half)
  if (start > 0) {
    const spaceAfter = clean.indexOf(' ', start)
    if (spaceAfter > 0 && spaceAfter < idx) start = spaceAfter + 1
  }
  let end = Math.min(clean.length, start + maxChars)
  if (end < clean.length) {
    const spaceBefore = clean.lastIndexOf(' ', end)
    if (spaceBefore > idx + hitToken.length) end = spaceBefore
  }
  const prefix = start > 0 ? '…' : ''
  const suffix = end < clean.length ? '…' : ''
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`
}

function HighlightText({
  text,
  rawTokens,
}: {
  text: string
  rawTokens: string[]
}) {
  if (!text || rawTokens.length === 0) return <>{text}</>
  const usable = Array.from(
    new Set(
      rawTokens
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
        .sort((a, b) => b.length - a.length)
    )
  )
  if (usable.length === 0) return <>{text}</>
  const escaped = usable.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = text.split(regex)
  if (parts.length <= 1) return <>{text}</>
  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark key={idx} className="tb-omni-mark">
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  )
}

function getDocKindBadge(doc: ArchivalDoc, isRealPhoto: boolean, isAiArt: boolean): string {
  if (isRealPhoto) return 'FAMILY PHOTO'
  if (doc.mediaKind === 'scan') {
    return doc.imageUrl?.endsWith('.svg') ? 'TRANSCRIPTION' : 'ORIGINAL SCAN'
  }
  if (doc.mediaKind === 'landmark') return 'LANDMARK PHOTO'
  if (doc.mediaKind === 'artwork') return isAiArt ? 'PERIOD ILLUSTRATION' : 'HISTORICAL PLATE'
  return 'RESEARCH DOSSIER'
}

let _cachedIndex: {
  people: IndexedPerson[]
  places: IndexedPlace[]
  docs: IndexedDocument[]
} | null = null

function ensureArchiveSearchIndex() {
  if (_cachedIndex) return _cachedIndex

  // 1. Index all People
  const people: IndexedPerson[] = PEOPLE.map((p) => {
    const surname = getPersonSurname(p)
    const aliases = (p.loginAliases ?? []).join(' ')
    const badges = (p.badges ?? []).join(' ')
    const spouses = (p.spouseNames ?? []).join(' ')
    const claimsText = (p.researchClaims ?? [])
      .map((c) => `${c.claim} ${c.citation}`)
      .join(' ')
    const deepSources: { label: string; raw: string; norm: string }[] = []
    if (p.role) {
      deepSources.push({ label: 'Role', raw: p.role, norm: normalizeForSearch(p.role) })
    }
    if (badges) {
      deepSources.push({ label: 'Service / Era', raw: badges, norm: normalizeForSearch(badges) })
    }
    if (p.birth || p.death) {
      const vitals = [p.birth ? `Born ${p.birth}` : '', p.death ? `Died ${p.death}` : '']
        .filter(Boolean)
        .join(' · ')
      deepSources.push({ label: 'Vitals', raw: vitals, norm: normalizeForSearch(vitals) })
    }
    if (p.bio) {
      deepSources.push({ label: 'Life Story', raw: p.bio, norm: normalizeForSearch(p.bio) })
    }
    if (p.primarySource) {
      deepSources.push({
        label: 'Primary Source',
        raw: p.primarySource,
        norm: normalizeForSearch(p.primarySource),
      })
    }
    if (claimsText) {
      deepSources.push({
        label: 'Evidence',
        raw: claimsText,
        norm: normalizeForSearch(claimsText),
      })
    }

    return {
      person: p,
      surname,
      normName: normalizeForSearch(`${p.name} ${surname} ${aliases}`),
      normSecondary: normalizeForSearch(
        `${p.places} ${p.years} ${p.birth ?? ''} ${p.death ?? ''} ${p.role ?? ''} ${badges} ${spouses}`
      ),
      normDeep: normalizeForSearch(`${p.bio} ${p.primarySource} ${claimsText}`),
      deepSources,
    }
  })

  // Precompute lowercase haystacks on people & docs for fast place linking
  const personPlaceHay = PEOPLE.map((p) => ({
    person: p,
    hay: `${p.places} ${p.birth ?? ''} ${p.death ?? ''}`.toLowerCase(),
    fullHay: `${p.places} ${p.birth ?? ''} ${p.death ?? ''} ${p.role ?? ''} ${p.bio}`.toLowerCase(),
  }))

  const docById = new Map<string, ArchivalDoc>()
  const docPlaceHay = ARCHIVAL_DOCS.map((d) => {
    docById.set(d.id, d)
    return {
      doc: d,
      hay: `${d.title} ${d.citation} ${d.summary} ${d.repository}`.toLowerCase(),
    }
  })

  // 2. Index all 25 Regional Hubs + 140+ Specific Gazetteer Towns, Parishes, Forts & Naval Posts
  const places: IndexedPlace[] = []
  const seenCanonicals = new Set<string>()

  for (const hub of PLACE_HUBS) {
    const matchedPeople = personPlaceHay
      .filter(({ hay }) => hub.keywords.some((kw) => hay.includes(kw)))
      .map(({ person }) => person)
    const matchedDocs = docPlaceHay.filter(({ hay }) =>
      hub.keywords.some((kw) => hay.includes(kw))
    )
    const previewNames = matchedPeople.slice(0, 5).map((p) => p.name)
    const allRelNames = matchedPeople.map((p) => p.name).join(' ')
    seenCanonicals.add(normalizeForSearch(hub.label))

    places.push({
      id: hub.id,
      hubId: hub.id,
      kind: 'hub',
      title: hub.label,
      subtitle: hub.regionSub,
      summary: hub.summary,
      lat: hub.lat,
      lng: hub.lng,
      zoom: 6.5,
      imageUrl: hub.imageUrl,
      keywords: hub.keywords,
      peopleIds: matchedPeople.map((p) => p.id),
      peoplePreviewNames: previewNames,
      docCount: matchedDocs.length,
      normTitle: normalizeForSearch(`${hub.label} ${hub.regionSub}`),
      normSecondary: normalizeForSearch(hub.keywords.join(' ')),
      normDeep: normalizeForSearch(`${hub.summary} ${allRelNames}`),
    })
  }

  GAZETTEER.forEach((gz, idx) => {
    const normCanon = normalizeForSearch(gz.canonical)
    if (!normCanon || seenCanonicals.has(normCanon)) return
    seenCanonicals.add(normCanon)

    const parentHub = matchHubForGazetteerEntry(gz)
    const specificKeywords = gz.keywords.filter(
      (kw) =>
        kw.length >= 4 &&
        ![
          'england',
          'ireland',
          'germany',
          'france',
          'holland',
          'netherlands',
          'virginia',
          'maryland',
          'indiana',
          'ohio',
          'kentucky',
          'missouri',
          'new york',
          'pennsylvania',
          'massachusetts',
          'connecticut',
          'new jersey',
          'north carolina',
          'pacific',
          'navy',
        ].includes(kw)
    )
    const matchKws = specificKeywords.length > 0 ? specificKeywords : gz.keywords

    const matchedPeopleSet = new Map<string, PersonNode>()
    for (const { person, hay, fullHay } of personPlaceHay) {
      if (matchKws.some((kw) => hay.includes(kw))) {
        matchedPeopleSet.set(person.id, person)
      } else if (
        specificKeywords.some((kw) => kw.length >= 6 && fullHay.includes(kw))
      ) {
        matchedPeopleSet.set(person.id, person)
      }
    }
    if (gz.docId) {
      const linkedDoc = docById.get(gz.docId)
      if (linkedDoc) {
        for (const pid of linkedDoc.relatedPersonIds) {
          const p = PEOPLE_MAP[pid]
          if (p) matchedPeopleSet.set(p.id, p)
        }
      }
    }

    const matchedPeople = Array.from(matchedPeopleSet.values())
    const matchedDocsCount = docPlaceHay.filter(
      ({ doc, hay }) =>
        doc.id === gz.docId || matchKws.some((kw) => kw.length >= 5 && hay.includes(kw))
    ).length

    const previewNames = matchedPeople.slice(0, 5).map((p) => p.name)
    const allRelNames = matchedPeople.map((p) => p.name).join(' ')

    places.push({
      id: `gaz-${idx}-${normCanon.slice(0, 24).replace(/\s+/g, '-')}`,
      hubId: parentHub.id,
      kind: 'town',
      title: gz.canonical,
      subtitle: `Part of ${parentHub.label}`,
      summary: gz.caption,
      lat: gz.lat,
      lng: gz.lng,
      zoom: gz.zoom,
      imageUrl: gz.imageUrl,
      docId: gz.docId,
      keywords: gz.keywords,
      peopleIds: matchedPeople.map((p) => p.id),
      peoplePreviewNames: previewNames,
      docCount: matchedDocsCount,
      normTitle: normalizeForSearch(gz.canonical),
      normSecondary: normalizeForSearch(`${gz.keywords.join(' ')} ${parentHub.label}`),
      normDeep: normalizeForSearch(`${gz.caption} ${allRelNames}`),
    })
  })

  // 3. Index all Archival Documents
  const docs: IndexedDocument[] = ARCHIVAL_DOCS.map((d) => {
    const isRealPhoto = REAL_FAMILY_PHOTO_DOC_IDS.has(d.id)
    const isAiArt = isAiGeneratedVisual(d.imageUrl, d.id, d.repository)
    const isOriginalScan =
      isRealPhoto ||
      (d.mediaKind === 'scan' &&
        Boolean(d.imageUrl) &&
        !d.imageUrl!.endsWith('.svg') &&
        !isAiArt)
    const relatedNames = d.relatedPersonIds
      .map((pid) => PEOPLE_MAP[pid]?.name)
      .filter((n): n is string => Boolean(n))
    const kindBadge = getDocKindBadge(d, isRealPhoto, isAiArt)
    const mediaSynonyms =
      d.mediaKind === 'scan'
        ? isRealPhoto
          ? 'real family photo photograph portrait original'
          : 'primary scan record document manuscript census muster roll certificate deed will'
        : d.mediaKind === 'landmark'
          ? 'landmark church courthouse bridge town homestead photo'
          : d.mediaKind === 'artwork'
            ? 'historical plate artwork engraving painting illustration'
            : 'research summary dossier record card'

    const deepSources: { label: string; raw: string; norm: string }[] = []
    if (d.citation) {
      deepSources.push({
        label: 'Citation',
        raw: d.citation,
        norm: normalizeForSearch(d.citation),
      })
    }
    if (d.summary) {
      deepSources.push({
        label: 'Summary',
        raw: d.summary,
        norm: normalizeForSearch(d.summary),
      })
    }
    if (d.abstractNotes) {
      deepSources.push({
        label: 'Archival Note',
        raw: d.abstractNotes,
        norm: normalizeForSearch(d.abstractNotes),
      })
    }
    if (relatedNames.length > 0) {
      const joined = relatedNames.join(', ')
      deepSources.push({
        label: 'Linked Relatives',
        raw: joined,
        norm: normalizeForSearch(joined),
      })
    }

    return {
      doc: d,
      isRealPhoto,
      isOriginalScan,
      isAiArt,
      kindBadge,
      relatedNames,
      normTitle: normalizeForSearch(`${d.title} ${d.year} ${d.sheetHeader ?? ''}`),
      normSecondary: normalizeForSearch(
        `${d.repository} ${d.citation} ${kindBadge} ${mediaSynonyms} ${relatedNames.join(' ')}`
      ),
      normDeep: normalizeForSearch(`${d.summary} ${d.abstractNotes}`),
      deepSources,
    }
  })

  _cachedIndex = { people, places, docs }
  return _cachedIndex
}

/**
 * Compact, inviting inline search bar rendered directly in the unified Tree Top Bar
 * across all 6 screens (Tree, Artifacts, Timeline, Places, Military, Summary).
 */
export function TopbarOmniSearchTrigger({
  query,
  open,
  onOpen,
  onClear,
}: {
  query: string
  open: boolean
  onOpen: () => void
  onClear: () => void
}) {
  return (
    <div className={`tb-omni-bar-trigger ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="tb-omni-bar-btn"
        onClick={onOpen}
        aria-label="Search people, places, and documents (Ctrl+K or Command+K)"
        title="Search people, places, and archival documents (⌘K / Ctrl+K or /)"
      >
        <span className="tb-omni-bar-icon" aria-hidden="true">
          ⌕
        </span>
        <span className={`tb-omni-bar-text ${query ? 'has-query' : ''}`}>
          {query || (
            <>
              <span className="tb-omni-ph-full">Search people, places &amp; docs…</span>
              <span className="tb-omni-ph-short">Search</span>
            </>
          )}
        </span>
        {!query && <kbd className="tb-kbd tb-hide-mobile">⌘K</kbd>}
      </button>
      {query && (
        <button
          type="button"
          className="tb-omni-bar-clear"
          onClick={(e) => {
            e.stopPropagation()
            onClear()
          }}
          title="Clear search"
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  )
}

export function ArchiveOmniSearchModal({
  open,
  query,
  egoPersonId,
  liveAvatarByPersonId,
  onChangeQuery,
  onClose,
  onSelectPerson,
  onCenterEgo,
  onSelectPlace,
  onOpenDoc,
  onBrowseDocsInVault,
}: {
  open: boolean
  query: string
  egoPersonId: string
  liveAvatarByPersonId?: Record<string, string>
  onChangeQuery: (next: string) => void
  onClose: () => void
  onSelectPerson: (personId: string) => void
  onCenterEgo: (personId: string) => void
  onSelectPlace: (place: PlaceSearchSelection) => void
  onOpenDoc: (docId: string) => void
  onBrowseDocsInVault: (filterText: string) => void
}) {
  const [category, setCategory] = useState<OmniSearchCategory>('all')
  const [docSubFilter, setDocSubFilter] = useState<DocSubFilter>('all')
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const resultsScrollRef = useRef<HTMLDivElement | null>(null)

  // Focus input synchronously on open so iOS Safari & desktop immediately accept keystrokes
  useLayoutEffect(() => {
    if (open) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
    resultsScrollRef.current?.scrollTo({ top: 0 })
  }, [query, category, docSubFilter])

  const tokens = useMemo(() => tokenizeQuery(query), [query])
  const rawHighlightTokens = useMemo(
    () =>
      query
        .trim()
        .split(/\s+/)
        .filter((w) => w.length >= 2),
    [query]
  )
  const normFullPhrase = useMemo(() => normalizeForSearch(query), [query])

  const { matchedPeople, matchedPlaces, matchedDocs } = useMemo(() => {
    if (!open) {
      return {
        matchedPeople: [] as ScoredPersonMatch[],
        matchedPlaces: [] as ScoredPlaceMatch[],
        matchedDocs: [] as ScoredDocMatch[],
      }
    }

    const index = ensureArchiveSearchIndex()

    // Empty-query curated showcase across ALL THREE categories (People, Places & Documents)
    if (tokens.length === 0) {
      const egoNode = PEOPLE_MAP[egoPersonId]
      const featuredPeopleIds = [
        egoNode?.id,
        'bob-hicks',
        'charles-hicks',
        'les-kimbrell',
        'robert-hicks-sr',
        'gov-william-bradford',
        'christian-heinrich-gerding',
        'capt-nathaniel-cochran',
      ].filter((x): x is string => Boolean(x))
      const seenP = new Set<string>()
      const defaultPeople: ScoredPersonMatch[] = []
      for (const pid of featuredPeopleIds) {
        if (seenP.has(pid)) continue
        const found = index.people.find((ip) => ip.person.id === pid)
        if (found) {
          seenP.add(pid)
          defaultPeople.push({ kind: 'person', key: `person-${pid}`, score: 100, item: found, snippet: null })
        }
      }

      const featuredHubIds = [
        'hub-lafayette',
        'hub-cavan',
        'hub-herkimer',
        'hub-boonville-mizzou',
        'hub-plymouth',
        'hub-germany',
      ]
      const defaultPlaces: ScoredPlaceMatch[] = featuredHubIds
        .map((hid) => index.places.find((pl) => pl.id === hid))
        .filter((pl): pl is IndexedPlace => Boolean(pl))
        .map((pl) => ({
          kind: 'place' as const,
          key: `place-${pl.id}`,
          score: 100,
          item: pl,
          snippet: null,
        }))

      const featuredDocIds = [
        'doc-bradford-compact',
        'doc-nara-uss-zane-leland-kimbrell-1945',
        'doc-cavan-1841-census-drumbullion',
        'doc-bob-hicks-sagamore-1976',
        'doc-salisbury-general-store',
        'doc-boonville-missouri',
      ]
      const defaultDocs: ScoredDocMatch[] = []
      for (const did of featuredDocIds) {
        const found = index.docs.find((id) => id.doc.id === did)
        if (found) {
          defaultDocs.push({ kind: 'doc', key: `doc-${did}`, score: 100, item: found, snippet: null })
        }
      }
      if (defaultDocs.length < 6) {
        for (const id of index.docs) {
          if (id.isOriginalScan && !defaultDocs.some((x) => x.item.doc.id === id.doc.id)) {
            defaultDocs.push({
              kind: 'doc',
              key: `doc-${id.doc.id}`,
              score: 90,
              item: id,
              snippet: null,
            })
            if (defaultDocs.length >= 6) break
          }
        }
      }

      return {
        matchedPeople: defaultPeople,
        matchedPlaces: defaultPlaces,
        matchedDocs: defaultDocs,
      }
    }

    // 1. Score People
    const peopleHits: ScoredPersonMatch[] = []
    for (const ip of index.people) {
      const combined = `${ip.normName} ${ip.normSecondary} ${ip.normDeep}`
      if (!tokens.every((tk) => combined.includes(tk))) continue

      let score = 0
      if (ip.normName === normFullPhrase) score += 260
      else if (ip.normName.startsWith(normFullPhrase)) score += 190
      else if (ip.normName.includes(normFullPhrase)) score += 145

      let matchedOnlyDeep = true
      for (const tk of tokens) {
        if (ip.normName.includes(tk)) {
          score += ip.normName.split(' ').some((w) => w.startsWith(tk)) ? 65 : 42
          matchedOnlyDeep = false
        } else if (ip.normSecondary.includes(tk)) {
          score += 26
          matchedOnlyDeep = false
        } else {
          score += 11
        }
      }
      // Slight tie-breaker favoring closer generations
      score += Math.max(0, 18 - ip.person.gen) * 0.4

      let snippet: { label: string; text: string } | null = null
      const nonNameTokens = tokens.filter((tk) => !ip.normName.includes(tk))
      const snippetTokens = nonNameTokens.length > 0 ? nonNameTokens : matchedOnlyDeep ? tokens : []
      if (snippetTokens.length > 0) {
        const src = ip.deepSources.find((ds) => snippetTokens.some((tk) => ds.norm.includes(tk)))
        if (src) {
          const text = extractContextSnippet(src.raw, snippetTokens)
          if (text) snippet = { label: src.label, text }
        }
      }

      peopleHits.push({
        kind: 'person',
        key: `person-${ip.person.id}`,
        score,
        item: ip,
        snippet,
      })
    }
    peopleHits.sort((a, b) => b.score - a.score)

    // 2. Score Places (Regional Hubs + Specific Gazetteer Towns/Parishes/Bases)
    const placeHits: ScoredPlaceMatch[] = []
    for (const pl of index.places) {
      const combined = `${pl.normTitle} ${pl.normSecondary} ${pl.normDeep}`
      if (!tokens.every((tk) => combined.includes(tk))) continue

      let score = 0
      if (pl.normTitle === normFullPhrase) score += 270
      else if (pl.normTitle.startsWith(normFullPhrase)) score += 205
      else if (pl.normTitle.includes(normFullPhrase)) score += 155

      for (const tk of tokens) {
        if (pl.normTitle.includes(tk)) {
          score += pl.normTitle.split(' ').some((w) => w.startsWith(tk)) ? 68 : 44
        } else if (pl.normSecondary.includes(tk)) {
          score += 34
        } else {
          score += 12
        }
      }
      if (pl.kind === 'hub') score += 8
      score += Math.min(18, pl.peopleIds.length * 0.45)

      const snippetText = extractContextSnippet(pl.summary, tokens, 124)
      placeHits.push({
        kind: 'place',
        key: `place-${pl.id}`,
        score,
        item: pl,
        snippet: snippetText ? { label: pl.kind === 'hub' ? 'Hub' : 'Gazetteer', text: snippetText } : null,
      })
    }
    placeHits.sort((a, b) => b.score - a.score)

    // 3. Score Documents (with authenticity boost so primary scans, records & real photos surface first)
    const docHits: ScoredDocMatch[] = []
    for (const idoc of index.docs) {
      if (docSubFilter === 'scans' && idoc.doc.mediaKind !== 'scan' && !idoc.isRealPhoto) continue
      if (docSubFilter === 'landmarks' && idoc.doc.mediaKind !== 'landmark') continue
      if (docSubFilter === 'artwork' && idoc.doc.mediaKind !== 'artwork') continue

      const combined = `${idoc.normTitle} ${idoc.normSecondary} ${idoc.normDeep}`
      if (!tokens.every((tk) => combined.includes(tk))) continue

      let score = 0
      if (idoc.normTitle.includes(normFullPhrase)) score += 165

      for (const tk of tokens) {
        if (idoc.normTitle.includes(tk)) {
          score += idoc.normTitle.split(' ').some((w) => w.startsWith(tk)) ? 62 : 40
        } else if (idoc.normSecondary.includes(tk)) {
          score += 28
        } else {
          score += 12
        }
      }

      // Boost primary historical scans & real photographs ahead of generic summary/AI portrait cards
      if (idoc.isRealPhoto) score += 34
      else if (idoc.isOriginalScan) score += 30
      else if (idoc.doc.mediaKind === 'landmark') score += 18
      else if (idoc.doc.mediaKind === 'scan') score += 14
      else if (idoc.doc.id.startsWith('doc-bespoke-')) score -= 22
      else if (idoc.doc.mediaKind === 'summary') score -= 14

      let snippet: { label: string; text: string } | null = null
      const nonTitleTokens = tokens.filter((tk) => !idoc.normTitle.includes(tk))
      const searchTk = nonTitleTokens.length > 0 ? nonTitleTokens : tokens
      const src = idoc.deepSources.find((ds) => searchTk.some((tk) => ds.norm.includes(tk)))
      if (src) {
        const text = extractContextSnippet(src.raw, searchTk, 122)
        if (text) snippet = { label: src.label, text }
      }

      docHits.push({
        kind: 'doc',
        key: `doc-${idoc.doc.id}`,
        score,
        item: idoc,
        snippet,
      })
    }
    docHits.sort((a, b) => b.score - a.score)

    return {
      matchedPeople: peopleHits,
      matchedPlaces: placeHits,
      matchedDocs: docHits,
    }
  }, [open, tokens, normFullPhrase, egoPersonId, docSubFilter])

  const visiblePeople = useMemo(() => {
    if (category === 'places' || category === 'documents') return []
    return matchedPeople.slice(0, category === 'people' ? 60 : 5)
  }, [category, matchedPeople])

  const visiblePlaces = useMemo(() => {
    if (category === 'people' || category === 'documents') return []
    return matchedPlaces.slice(0, category === 'places' ? 60 : 5)
  }, [category, matchedPlaces])

  const visibleDocs = useMemo(() => {
    if (category === 'people' || category === 'places') return []
    return matchedDocs.slice(0, category === 'documents' ? 60 : 6)
  }, [category, matchedDocs])

  const flattenedItems = useMemo<FlattenedResultItem[]>(
    () => [...visiblePeople, ...visiblePlaces, ...visibleDocs],
    [visiblePeople, visiblePlaces, visibleDocs]
  )

  const totalCount = matchedPeople.length + matchedPlaces.length + matchedDocs.length

  const triggerPlaceSelection = useCallback(
    (pl: IndexedPlace, preferGis = false) => {
      onSelectPlace({
        seq: Date.now(),
        hubId: pl.hubId,
        kind: pl.kind,
        title: pl.title,
        subtitle: pl.subtitle,
        summary: pl.summary,
        lat: pl.lat,
        lng: pl.lng,
        zoom: pl.zoom,
        imageUrl: pl.imageUrl,
        docId: pl.docId,
        peopleIds: pl.peopleIds,
        preferGis,
      })
      onClose()
    },
    [onSelectPlace, onClose]
  )

  const activateItem = useCallback(
    (entry: FlattenedResultItem) => {
      if (entry.kind === 'person') {
        onSelectPerson(entry.item.person.id)
        onClose()
      } else if (entry.kind === 'place') {
        triggerPlaceSelection(entry.item, false)
      } else {
        onOpenDoc(entry.item.doc.id)
        onClose()
      }
    },
    [onSelectPerson, onOpenDoc, onClose, triggerPlaceSelection]
  )

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (flattenedItems.length === 0) return
      setActiveIndex((prev) => {
        const next = (prev + 1) % flattenedItems.length
        const el = resultsScrollRef.current?.querySelector(`[data-omni-idx="${next}"]`)
        el?.scrollIntoView({ block: 'nearest' })
        return next
      })
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (flattenedItems.length === 0) return
      setActiveIndex((prev) => {
        const next = (prev - 1 + flattenedItems.length) % flattenedItems.length
        const el = resultsScrollRef.current?.querySelector(`[data-omni-idx="${next}"]`)
        el?.scrollIntoView({ block: 'nearest' })
        return next
      })
      return
    }
    if (e.key === 'Enter') {
      const target = flattenedItems[activeIndex]
      if (target) {
        e.preventDefault()
        activateItem(target)
      }
    }
  }

  const resolveAvatar = useCallback(
    (p: PersonNode) =>
      liveAvatarByPersonId?.[p.id] ?? getPersonVisual(p.id, p.branch, p.gen).imageUrl,
    [liveAvatarByPersonId]
  )

  if (!open) return null

  let runningFlatIdx = -1

  return (
    <div
      className="tb-cmd-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        className="tb-cmd-dialog tb-omni-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search people, places, and archival documents"
      >
        {/* Top Search Input Bar */}
        <div className="tb-cmd-input-row">
          <span className="tb-omni-input-icon" aria-hidden="true">
            ⌕
          </span>
          <input
            ref={inputRef}
            type="search"
            autoFocus
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            placeholder="Search people, places (Cavan, Salisbury, Boonville, San Diego) & documents…"
            aria-label="Search people, places, and documents"
          />
          {query && (
            <button
              type="button"
              className="tb-omni-clear-btn"
              onClick={() => {
                onChangeQuery('')
                inputRef.current?.focus()
              }}
              aria-label="Clear search text"
            >
              Clear
            </button>
          )}
          <button type="button" className="tb-cmd-esc" onClick={onClose}>
            Esc
          </button>
        </div>

        {/* Category Filter Tabs: All · People · Places · Documents */}
        <div className="tb-omni-tabs-bar" role="tablist" aria-label="Search result categories">
          {(
            [
              {
                id: 'all' as const,
                label: 'All',
                count: tokens.length > 0 ? totalCount : null,
              },
              {
                id: 'people' as const,
                label: 'People',
                count: tokens.length > 0 ? matchedPeople.length : PEOPLE.length,
              },
              {
                id: 'places' as const,
                label: 'Places',
                count:
                  tokens.length > 0
                    ? matchedPlaces.length
                    : ensureArchiveSearchIndex().places.length,
              },
              {
                id: 'documents' as const,
                label: 'Documents',
                count: tokens.length > 0 ? matchedDocs.length : ARCHIVAL_DOCS.length,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={category === tab.id}
              className={`tb-omni-tab ${category === tab.id ? 'is-active' : ''}`}
              onClick={() => setCategory(tab.id)}
            >
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className="tb-omni-tab-count">{tab.count.toLocaleString()}</span>
              )}
            </button>
          ))}
        </div>

        {/* Optional Document Media Sub-Filter when browsing Documents */}
        {category === 'documents' && (
          <div className="tb-omni-subfilters">
            {(
              [
                { id: 'all' as const, label: 'All Records' },
                { id: 'scans' as const, label: 'Primary Scans & Photos' },
                { id: 'landmarks' as const, label: 'Ancestral Landmarks' },
                { id: 'artwork' as const, label: 'Historical Plates' },
              ] as const
            ).map((sf) => (
              <button
                key={sf.id}
                type="button"
                className={`tb-omni-subchip ${docSubFilter === sf.id ? 'is-active' : ''}`}
                onClick={() => setDocSubFilter(sf.id)}
              >
                {sf.label}
              </button>
            ))}
            {query.trim() && (
              <button
                type="button"
                className="tb-omni-vault-jump"
                onClick={() => {
                  onBrowseDocsInVault(query.trim())
                  onClose()
                }}
              >
                Open all in Vault Gallery →
              </button>
            )}
          </div>
        )}

        {/* Quick-Search Suggestion Chips When Input Is Empty */}
        {tokens.length === 0 && (
          <div className="tb-omni-suggestions">
            <span className="tb-omni-sug-label">Try:</span>
            {SUGGESTED_QUERIES.map((sq) => (
              <button
                key={sq}
                type="button"
                className="tb-omni-sug-chip"
                onClick={() => {
                  onChangeQuery(sq)
                  inputRef.current?.focus()
                }}
              >
                {sq}
              </button>
            ))}
          </div>
        )}

        {/* Results Stream */}
        <div className="tb-cmd-results tb-omni-results" ref={resultsScrollRef}>
          {tokens.length > 0 && flattenedItems.length === 0 && (
            <div className="tb-omni-empty">
              <div className="tb-omni-empty-title">
                No {category === 'all' ? 'people, places, or documents' : category} matched “{query}”
              </div>
              <div className="tb-omni-empty-sub">
                {category !== 'all' && totalCount > 0 ? (
                  <button
                    type="button"
                    className="tb-omni-switch-all-btn"
                    onClick={() => setCategory('all')}
                  >
                    Show {totalCount} {totalCount === 1 ? 'match' : 'matches'} across all categories →
                  </button>
                ) : (
                  'Try a surname, townland (Drumbullion, Salisbury, Boonville, Wingate), ship (Mayflower, USS Zane), or year.'
                )}
              </div>
            </div>
          )}

          {/* ==================== 1. PEOPLE SECTION ==================== */}
          {visiblePeople.length > 0 && (
            <section className="tb-omni-section">
              <div className="tb-omni-sec-hdr">
                <span className="tb-cmd-section-label">
                  {tokens.length === 0
                    ? 'Featured People · Click for Life Story'
                    : `People (${matchedPeople.length})`}
                </span>
                {category === 'all' && tokens.length > 0 && matchedPeople.length > visiblePeople.length && (
                  <button
                    type="button"
                    className="tb-omni-more-btn"
                    onClick={() => setCategory('people')}
                  >
                    See all {matchedPeople.length} people →
                  </button>
                )}
              </div>

              {visiblePeople.map((entry) => {
                runningFlatIdx += 1
                const rowIdx = runningFlatIdx
                const { person: p } = entry.item
                const pCol = getSurnameHex(entry.item.surname)
                const pImg = resolveAvatar(p)
                const isSelected = rowIdx === activeIndex
                return (
                  <div
                    key={entry.key}
                    data-omni-idx={rowIdx}
                    className={`tb-cmd-row ${isSelected ? 'is-kb-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(rowIdx)}
                  >
                    <button
                      type="button"
                      className="tb-cmd-main"
                      onClick={() => activateItem(entry)}
                    >
                      <img
                        src={pImg}
                        alt=""
                        className="tb-cmd-avatar"
                        style={{ borderColor: pCol }}
                        loading="lazy"
                      />
                      <div className="tb-omni-row-body">
                        <div className="tb-omni-row-title">
                          <HighlightText text={p.name} rawTokens={rawHighlightTokens} />{' '}
                          <span className="tb-omni-row-years">({p.years})</span>
                          {isDocumentedSlaveholder(p) && (
                            <span
                              className="tb-blackmark-pill is-on-dark"
                              style={{ marginLeft: 6 }}
                            >
                              ● Slaveholder
                            </span>
                          )}
                        </div>
                        <div className="tb-omni-row-sub">
                          <span style={{ color: pCol, fontWeight: 600 }}>
                            {getRelationshipToEgo(egoPersonId, p.id)}
                          </span>{' '}
                          · <HighlightText text={p.places} rawTokens={rawHighlightTokens} />
                        </div>
                        {entry.snippet && (
                          <div className="tb-omni-row-snippet">
                            <span className="tb-omni-snip-tag">{entry.snippet.label}:</span>{' '}
                            <HighlightText
                              text={entry.snippet.text}
                              rawTokens={rawHighlightTokens}
                            />
                          </div>
                        )}
                      </div>
                    </button>
                    <button
                      type="button"
                      className="tb-cmd-center-btn"
                      onClick={() => {
                        onCenterEgo(p.id)
                        onClose()
                      }}
                      title="Re-center the Fan Chart on this person"
                    >
                      Center tree
                    </button>
                  </div>
                )
              })}
            </section>
          )}

          {/* ==================== 2. PLACES SECTION ==================== */}
          {visiblePlaces.length > 0 && (
            <section className="tb-omni-section">
              <div className="tb-omni-sec-hdr">
                <span className="tb-cmd-section-label">
                  {tokens.length === 0
                    ? 'Ancestral Places & Hubs · Click to Open on Atlas'
                    : `Places & Landmarks (${matchedPlaces.length})`}
                </span>
                {category === 'all' && tokens.length > 0 && matchedPlaces.length > visiblePlaces.length && (
                  <button
                    type="button"
                    className="tb-omni-more-btn"
                    onClick={() => setCategory('places')}
                  >
                    See all {matchedPlaces.length} places →
                  </button>
                )}
              </div>

              {visiblePlaces.map((entry) => {
                runningFlatIdx += 1
                const rowIdx = runningFlatIdx
                const pl = entry.item
                const isSelected = rowIdx === activeIndex
                return (
                  <div
                    key={entry.key}
                    data-omni-idx={rowIdx}
                    className={`tb-cmd-row ${isSelected ? 'is-kb-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(rowIdx)}
                  >
                    <button
                      type="button"
                      className="tb-cmd-main"
                      onClick={() => activateItem(entry)}
                    >
                      <div className="tb-omni-place-thumb-wrap">
                        <img
                          src={pl.imageUrl}
                          alt=""
                          className="tb-cmd-doc-thumb tb-omni-place-thumb"
                          loading="lazy"
                        />
                        <span className="tb-omni-pin-dot" aria-hidden="true">
                          📍
                        </span>
                      </div>
                      <div className="tb-omni-row-body">
                        <div className="tb-omni-row-title">
                          <HighlightText text={pl.title} rawTokens={rawHighlightTokens} />
                          <span
                            className={`tb-omni-kind-pill ${
                              pl.kind === 'hub' ? 'is-hub' : 'is-town'
                            }`}
                          >
                            {pl.kind === 'hub' ? 'REGIONAL HUB' : 'TOWN / SITE'}
                          </span>
                        </div>
                        <div className="tb-omni-row-sub">
                          <HighlightText text={pl.subtitle} rawTokens={rawHighlightTokens} />
                          {pl.peopleIds.length > 0 && (
                            <span>
                              {' '}
                              · <strong>{pl.peopleIds.length}</strong>{' '}
                              {pl.peopleIds.length === 1 ? 'relative' : 'relatives'}
                            </span>
                          )}
                          {pl.docCount > 0 && (
                            <span>
                              {' '}
                              · {pl.docCount} {pl.docCount === 1 ? 'record' : 'records'}
                            </span>
                          )}
                        </div>
                        {entry.snippet ? (
                          <div className="tb-omni-row-snippet">
                            <HighlightText
                              text={entry.snippet.text}
                              rawTokens={rawHighlightTokens}
                            />
                          </div>
                        ) : pl.peoplePreviewNames.length > 0 ? (
                          <div className="tb-omni-row-snippet">
                            <span className="tb-omni-snip-tag">Connected:</span>{' '}
                            {pl.peoplePreviewNames.slice(0, 3).join(', ')}
                            {pl.peopleIds.length > 3 ? ` +${pl.peopleIds.length - 3} more` : ''}
                          </div>
                        ) : null}
                      </div>
                    </button>
                    <button
                      type="button"
                      className="tb-cmd-center-btn"
                      onClick={() => triggerPlaceSelection(pl, true)}
                      title="Fly directly to these GPS coordinates on the Street-Zoom GIS map"
                    >
                      Street map
                    </button>
                  </div>
                )
              })}
            </section>
          )}

          {/* ==================== 3. DOCUMENTS SECTION ==================== */}
          {visibleDocs.length > 0 && (
            <section className="tb-omni-section">
              <div className="tb-omni-sec-hdr">
                <span className="tb-cmd-section-label">
                  {tokens.length === 0
                    ? 'Primary Scans, Records & Photographs · Click to Inspect'
                    : `Documents, Scans & Photographs (${matchedDocs.length})`}
                </span>
                {category === 'all' && tokens.length > 0 && matchedDocs.length > visibleDocs.length && (
                  <button
                    type="button"
                    className="tb-omni-more-btn"
                    onClick={() => setCategory('documents')}
                  >
                    See all {matchedDocs.length} documents →
                  </button>
                )}
              </div>

              {visibleDocs.map((entry) => {
                runningFlatIdx += 1
                const rowIdx = runningFlatIdx
                const { doc: d, kindBadge, isOriginalScan, isRealPhoto } = entry.item
                const isSelected = rowIdx === activeIndex
                return (
                  <div
                    key={entry.key}
                    data-omni-idx={rowIdx}
                    className={`tb-cmd-row ${isSelected ? 'is-kb-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(rowIdx)}
                  >
                    <button
                      type="button"
                      className="tb-cmd-main"
                      onClick={() => activateItem(entry)}
                    >
                      {d.imageUrl ? (
                        <img
                          src={d.imageUrl}
                          alt=""
                          className="tb-cmd-doc-thumb"
                          loading="lazy"
                        />
                      ) : (
                        <span className="tb-omni-doc-fallback" aria-hidden="true">
                          📜
                        </span>
                      )}
                      <div className="tb-omni-row-body">
                        <div className="tb-omni-row-title">
                          <HighlightText text={d.title} rawTokens={rawHighlightTokens} />
                          <span
                            className={`tb-omni-kind-pill ${
                              isRealPhoto || isOriginalScan ? 'is-scan' : 'is-doc'
                            }`}
                          >
                            {kindBadge}
                          </span>
                        </div>
                        <div className="tb-omni-row-sub">
                          <HighlightText text={d.year} rawTokens={rawHighlightTokens} /> ·{' '}
                          <HighlightText text={d.repository} rawTokens={rawHighlightTokens} />
                        </div>
                        {entry.snippet && (
                          <div className="tb-omni-row-snippet">
                            <span className="tb-omni-snip-tag">{entry.snippet.label}:</span>{' '}
                            <HighlightText
                              text={entry.snippet.text}
                              rawTokens={rawHighlightTokens}
                            />
                          </div>
                        )}
                      </div>
                    </button>
                    <button
                      type="button"
                      className="tb-cmd-center-btn"
                      onClick={() => {
                        onBrowseDocsInVault(query.trim() || d.title)
                        onClose()
                      }}
                      title="Open the Artifacts Vault filtered to this record"
                    >
                      In Vault
                    </button>
                  </div>
                )
              })}
            </section>
          )}
        </div>

        {/* Footer Keyboard Hints */}
        <footer className="tb-omni-footer">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> Navigate
          </span>
          <span>
            <kbd>↵</kbd> Open
          </span>
          <span>
            <kbd>Esc</kbd> Close
          </span>
          <span className="tb-omni-footer-right">
            {PEOPLE.length} people · {ensureArchiveSearchIndex().places.length} places ·{' '}
            {ARCHIVAL_DOCS.length.toLocaleString()} documents
          </span>
        </footer>
      </div>
    </div>
  )
}
