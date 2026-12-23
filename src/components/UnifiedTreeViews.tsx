import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  ARCHIVAL_DOCS,
  getPersonVisual,
  isAiGeneratedVisual,
  type ArchivalDoc,
} from '../data/familyTreeDocs'
import {
  COHESIVE_STORY_CHAPTERS,
  COHESIVE_STORY_FRONTISPIECE,
  type CohesiveIllustration,
  type StorySegment,
} from '../data/familyCohesiveStory'
import {
  buildPersonStandardJourney,
  type PersonJourneyStop,
} from '../data/familyTreePlaces'
import {
  getPersonFirstName,
  getPersonSurname,
  getSurnameHex,
} from '../data/familySurnameColors'
import {
  PEOPLE,
  PEOPLE_MAP,
  type PersonNode,
} from '../data/familyTreePeople'
import {
  getLifespanRange,
  getPersonNytArticle,
  getRelationshipToEgo,
} from '../data/familyTreeStories'
import {
  FAMILY_WARS,
  WORLD_TIMELINE,
} from '../data/familyTreeTimeline'
import {
  CROSSED_PATHS_ENCOUNTERS,
} from '../data/familyCrossedPaths'

export type EvidenceGradeLabel =
  | 'Established'
  | 'Provisional'
  | 'Lead'
  | 'Conflicted'
  | 'Rejected'

export interface ResearchClaimNote {
  grade: EvidenceGradeLabel
  claim: string
  citation: string
}

type ExtendedPersonNode = PersonNode & {
  confidenceScore?: number
  evidenceGrade?: EvidenceGradeLabel
  primarySource?: string
  researchClaims?: ResearchClaimNote[]
}

const GRADE_COLORS: Record<EvidenceGradeLabel, { bg: string; fg: string; dot: string }> = {
  Established: { bg: 'rgba(54, 128, 92, 0.13)', fg: '#256446', dot: '#36805C' },
  Provisional: { bg: 'rgba(186, 130, 42, 0.15)', fg: '#8A5B14', dot: '#C4882B' },
  Lead: { bg: 'rgba(74, 122, 168, 0.14)', fg: '#2E5B88', dot: '#4A7AA8' },
  Conflicted: { bg: 'rgba(192, 102, 56, 0.15)', fg: '#96451E', dot: '#C86838' },
  Rejected: { bg: 'rgba(176, 68, 68, 0.14)', fg: '#8E2B2B', dot: '#B84848' },
}

function inferPersonGrade(p: ExtendedPersonNode): EvidenceGradeLabel {
  if (p.evidenceGrade) return p.evidenceGrade
  if (p.bio.toLowerCase().includes('provisional')) return 'Provisional'
  return 'Established'
}

function inferConfidenceScore(p: ExtendedPersonNode, docsCount: number): number {
  if (typeof p.confidenceScore === 'number') return p.confidenceScore
  const g = inferPersonGrade(p)
  if (g === 'Provisional') return 91
  if (p.gen <= 4) return 99
  if (docsCount >= 4) return 98
  if (docsCount >= 2) return 96
  return 95
}

function inferPrimaryCitation(p: ExtendedPersonNode, docs: ArchivalDoc[]): string {
  if (p.primarySource) return p.primarySource
  if (docs.length > 0) {
    return `${docs[0].title} (${docs[0].repository})`
  }
  if (p.branch === 'mayflower') {
    return 'GSMD Mayflower Families Through Five Generations (Silver Books) & Plymouth Colony Vital/Probate Records'
  }
  if (p.branch === 'bliss') {
    return 'Vital Record of Rehoboth (1642–1896), NEHGR Scholarly Corrections & Herkimer Co. Federal Census Schedules'
  }
  if (p.branch === 'gerding') {
    return 'U.S. Federal Census Schedules (Cooper & Warren Co., Mo.), Boonville Parish Registers & Family Archives'
  }
  return 'U.S. Federal Census Schedules, County Vital/Marriage Registers & Corroborated Gravestone Inscriptions'
}

function buildPersonClaims(p: ExtendedPersonNode, docs: ArchivalDoc[]): ResearchClaimNote[] {
  if (p.researchClaims && p.researchClaims.length > 0) {
    return p.researchClaims
  }
  const list: ResearchClaimNote[] = [
    {
      grade: inferPersonGrade(p),
      claim: `Identity, vital span (${p.years}), and placement in Generation ${p.gen} (${p.places}).`,
      citation: inferPrimaryCitation(p, docs),
    },
  ]
  if (!p.fatherId && !p.motherId && p.gen >= 5) {
    list.push({
      grade: 'Lead',
      claim:
        'Earlier parentage above this generation is intentionally left blank where surviving primary parish, probate, or census records fall below 90% proof.',
      citation: 'Evidentiary Rule 1 — Never invent a person, date, or place; leave the gap until primary record proof is checked.',
    })
  }
  return list
}

function resolveAvatarUrl(
  person: PersonNode,
  liveAvatarByPersonId?: Record<string, string>
): string {
  return (
    liveAvatarByPersonId?.[person.id] ??
    getPersonVisual(person.id, person.branch, person.gen).imageUrl
  )
}

// ============================================================================
// 1. MINI KEYLESS ESRI LIGHT-GRAY INTERACTIVE MAP FOR PERSON DRAWER ("Places")
// ============================================================================
function PersonLifeMiniMap({
  stops,
  activeStopId,
  surnameColor,
  surface,
  onSelectStop,
}: {
  stops: PersonJourneyStop[]
  activeStopId: string
  surnameColor: string
  surface: 'paper' | 'dark'
  onSelectStop: (id: string) => void
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerGroupRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
    })
    L.control.zoom({ position: 'bottomright' }).addTo(map)

    const baseUrl =
      surface === 'dark'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
    const refUrl =
      surface === 'dark'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'

    L.tileLayer(baseUrl, { maxZoom: 16 }).addTo(map)
    L.tileLayer(refUrl, { maxZoom: 16, opacity: 0.88 }).addTo(map)

    layerGroupRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      layerGroupRef.current = null
    }
  }, [surface])

  useEffect(() => {
    const map = mapRef.current
    const group = layerGroupRef.current
    if (!map || !group || stops.length === 0) return

    group.clearLayers()
    const coords: [number, number][] = stops.map((s) => [s.lat, s.lng])

    if (coords.length > 1) {
      L.polyline(coords, {
        color: surnameColor,
        weight: 2.5,
        opacity: 0.78,
        dashArray: '5 5',
      }).addTo(group)
    }

    stops.forEach((s) => {
      const isAct = s.id === activeStopId
      const bg =
        s.stage === 'born'
          ? '#36805C'
          : s.stage === 'died'
            ? '#8E4B3E'
            : s.stage === 'living'
              ? '#3D74A8'
              : surnameColor
      const icon = L.divIcon({
        className: 'utv-pin-wrapper',
        html: `<div style="width:${isAct ? 28 : 22}px;height:${isAct ? 28 : 22}px;border-radius:50%;background:${bg};color:#fff;font-family:'Libre Franklin',sans-serif;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.28);">${s.stepNumber}</div>`,
        iconSize: [isAct ? 28 : 22, isAct ? 28 : 22],
        iconAnchor: [isAct ? 14 : 11, isAct ? 14 : 11],
      })
      const marker = L.marker([s.lat, s.lng], { icon }).addTo(group)
      marker.on('click', () => onSelectStop(s.id))
    })

    if (coords.length === 1) {
      map.setView(coords[0], Math.min(10, stops[0].zoom))
    } else {
      const bounds = L.latLngBounds(coords)
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 9 })
    }
    setTimeout(() => map.invalidateSize(), 60)
  }, [stops, activeStopId, surnameColor, onSelectStop])

  return <div ref={containerRef} className="utv-drawer-map" />
}

// ============================================================================
// 2. RIGHT-SIDE SLIDE-OVER PERSON DRAWER CARD (MATCHES SCREENSHOT 1)
// ============================================================================
export function PersonSlideOverDrawer({
  personId,
  egoPersonId,
  surface,
  liveAvatarByPersonId,
  onClose,
  onSelectPerson,
  onCenterTreeOn,
  onOpenDoc,
}: {
  personId: string | null
  egoPersonId: string
  surface: 'paper' | 'dark'
  liveAvatarByPersonId?: Record<string, string>
  onClose: () => void
  onSelectPerson: (id: string) => void
  onCenterTreeOn: (id: string) => void
  onOpenDoc: (docId: string) => void
}) {
  const [tab, setTab] = useState<'story' | 'family' | 'sources' | 'notes'>('story')
  const [activeStopId, setActiveStopId] = useState<string>('')
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const person = personId ? (PEOPLE_MAP[personId] as ExtendedPersonNode | undefined) : undefined

  useEffect(() => {
    setTab('story')
    setActiveStopId('')
    scrollRef.current?.scrollTo({ top: 0 })
  }, [personId])

  useEffect(() => {
    if (!person) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [person, onClose])

  const personDocs = useMemo(() => {
    if (!person) return []
    const byId = new Map(ARCHIVAL_DOCS.map((d) => [d.id, d]))
    const list: ArchivalDoc[] = []
    const seen = new Set<string>()
    for (const did of person.docIds ?? []) {
      const d = byId.get(did)
      if (d && !seen.has(d.id)) {
        list.push(d)
        seen.add(d.id)
      }
    }
    for (const d of ARCHIVAL_DOCS) {
      if (!seen.has(d.id) && d.relatedPersonIds?.includes(person.id)) {
        list.push(d)
        seen.add(d.id)
      }
    }
    return list
  }, [person])

  const journeyStops = useMemo(
    () => (person ? buildPersonStandardJourney(person) : []),
    [person]
  )

  const nytArticle = useMemo(
    () => (person ? getPersonNytArticle(person) : null),
    [person]
  )

  const familyLinks = useMemo(() => {
    if (!person) return { parents: [], spouses: [], siblings: [], children: [] }
    const parents: PersonNode[] = []
    if (person.fatherId && PEOPLE_MAP[person.fatherId]) parents.push(PEOPLE_MAP[person.fatherId])
    if (person.motherId && PEOPLE_MAP[person.motherId]) parents.push(PEOPLE_MAP[person.motherId])

    const spouses = (person.spouseIds ?? [])
      .map((id) => PEOPLE_MAP[id])
      .filter((x): x is PersonNode => Boolean(x))

    const siblings = PEOPLE.filter(
      (cand) =>
        cand.id !== person.id &&
        ((person.fatherId && cand.fatherId === person.fatherId) ||
          (person.motherId && cand.motherId === person.motherId))
    )

    const children = PEOPLE.filter(
      (cand) => cand.fatherId === person.id || cand.motherId === person.id
    )

    return { parents, spouses, siblings, children }
  }, [person])

  if (!person || !nytArticle) return null

  const surname = getPersonSurname(person)
  const surnameColor = getSurnameHex(surname)
  const personVisual = getPersonVisual(person.id, person.branch, person.gen)
  const avatarUrl = resolveAvatarUrl(person, liveAvatarByPersonId)
  const heroImageUrl = liveAvatarByPersonId?.[person.id] ?? personVisual.imageUrl
  const relLabel = getRelationshipToEgo(egoPersonId, person.id)
  const grade = inferPersonGrade(person)
  const confPct = inferConfidenceScore(person, personDocs.length)
  const gradeStyle = GRADE_COLORS[grade]
  const claims = buildPersonClaims(person, personDocs)
  const currentStopId = activeStopId || journeyStops[0]?.id || ''

  // Build dated chronological episodes for the "Story" tab (matching Screenshot 1's clean dated rail!)
  const episodes = nytArticle.residences.map((res, idx) => ({
    id: `ep-${idx}`,
    dateAndPlace: `${res.year} · ${res.addressOrPlace}`,
    heading: res.recordType,
    body: res.householdOrNote,
    citation: res.sourceCitation,
    doc: personDocs[idx] ?? undefined,
  }))

  return createPortal(
    <aside
      className={`utv-person-drawer is-${surface}`}
      role="dialog"
      aria-label={`${person.name} profile`}
    >
      <div className="utv-mobile-grabber" aria-hidden="true" />
      {/* Top Header Bar */}
      <header className="utv-drawer-header">
        <div className="utv-drawer-id">
          <div
            className="utv-drawer-avatar-ring"
            style={{ borderColor: surnameColor }}
          >
            <img src={avatarUrl} alt={person.name} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 className="utv-drawer-name">{person.name}</h2>
            <div className="utv-drawer-sub">
              <span
                className="utv-surname-pill"
                style={{ background: `${surnameColor}22`, color: surnameColor }}
              >
                <span className="tb-branch-dot" style={{ background: surnameColor }} />
                {surname}
              </span>
              <span
                className="utv-surname-pill"
                style={{ background: gradeStyle.bg, color: gradeStyle.fg }}
                title={`Genealogical verification confidence: ${confPct}% (${grade})`}
              >
                {confPct}% · {grade}
              </span>
              <span>{person.years}</span>
              <span>·</span>
              <span>{relLabel}</span>
            </div>
          </div>
        </div>

        <div className="utv-drawer-actions">
          <button
            type="button"
            className="utv-icon-btn"
            title={`Center family tree on ${getPersonFirstName(person)}`}
            onClick={() => onCenterTreeOn(person.id)}
          >
            ◎
          </button>
          <button
            type="button"
            className="utv-icon-btn"
            title="Close card (Esc)"
            aria-label="Close card"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
      </header>

      {/* 4-Tab Segmented Bar: Story · Family · Sources · Notes (Matches Screenshot 1!) */}
      <nav className="utv-drawer-tabs" aria-label="Person sections">
        {(
          [
            { id: 'story', label: 'Story' },
            {
              id: 'family',
              label: `Family (${
                familyLinks.parents.length +
                familyLinks.spouses.length +
                familyLinks.children.length
              })`,
            },
            { id: 'sources', label: `Sources (${personDocs.length})` },
            { id: 'notes', label: 'Notes' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            className={`utv-drawer-tab ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Scrollable Body */}
      <div ref={scrollRef} className="utv-drawer-body">
        {tab === 'story' && (
          <div className="utv-story-flow">
            {/* Lead Editorial Portrait / Historical Illustration Card */}
            <figure className="utv-lead-hero">
              <button
                type="button"
                className="utv-lead-hero-btn"
                onClick={() => personVisual.docId && onOpenDoc(personVisual.docId)}
                title="Inspect full-resolution image in archive viewer"
              >
                <img src={heroImageUrl} alt={person.name} loading="eager" />
                <span className="utv-lead-hero-badge">{personVisual.kindLabel}</span>
              </button>
              <figcaption className="utv-lead-hero-cap">
                {personVisual.caption}
                {!liveAvatarByPersonId?.[person.id] &&
                  isAiGeneratedVisual(heroImageUrl, personVisual.docId) && (
                    <span className="utv-ai-fineprint">AI-generated historical illustration</span>
                  )}
              </figcaption>
            </figure>

            {/* Lead Editorial Profile Summary */}
            <div className="utv-lead-story">
              <div className="utv-lead-headline">{nytArticle.headline}</div>
              {nytArticle.paragraphs.map((paraText, i) => (
                <p key={i} className="utv-lead-para">
                  {paraText}
                </p>
              ))}
              {nytArticle.pullQuote && (
                <blockquote className="utv-pullquote">
                  “{nytArticle.pullQuote.quote}”
                  <footer>— {nytArticle.pullQuote.attribution}</footer>
                </blockquote>
              )}
            </div>

            {/* Interactive Born At -> Travels -> Died At Life Map & Area Photos */}
            {journeyStops.length > 0 && (
              <div className="utv-life-atlas-card">
                <div className="utv-section-kicker">
                  Life Geography · Born At → Travels →{' '}
                  {journeyStops[journeyStops.length - 1]?.stage === 'living'
                    ? 'Current Home'
                    : 'Final Resting Place'}
                </div>
                <PersonLifeMiniMap
                  stops={journeyStops}
                  activeStopId={currentStopId}
                  surnameColor={surnameColor}
                  surface={surface}
                  onSelectStop={setActiveStopId}
                />
                <div className="utv-stop-strip">
                  {journeyStops.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className={`utv-stop-card ${st.id === currentStopId ? 'is-active' : ''}`}
                      onClick={() => setActiveStopId(st.id)}
                    >
                      <img src={st.imageUrl} alt={st.placeTitle} loading="lazy" />
                      <div className="utv-stop-meta">
                        <span className="utv-stop-stage">
                          {st.stepNumber}. {st.stageLabel} · {st.yearLabel}
                        </span>
                        <span className="utv-stop-place">{st.placeTitle}</span>
                        {isAiGeneratedVisual(st.imageUrl, st.docId) && (
                          <span className="utv-ai-fineprint">AI-generated</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Dated Chronological Rail with Inline Thumbnails & Source Rows (Screenshot 1 Layout) */}
            <div className="utv-section-kicker" style={{ marginTop: 18 }}>
              Dated Record &amp; Residence Timeline
            </div>
            <div className="utv-episode-rail">
              {episodes.map((ep) => (
                <div key={ep.id} className="utv-episode">
                  <span className="utv-episode-dot" />
                  <div className="utv-episode-top">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="utv-episode-date">{ep.dateAndPlace}</div>
                      <h4 className="utv-episode-title">{ep.heading}</h4>
                      <p className="utv-episode-text">{ep.body}</p>
                    </div>
                    {ep.doc?.imageUrl && (
                      <button
                        type="button"
                        className="utv-episode-thumb"
                        title={`Inspect ${ep.doc.title}`}
                        onClick={() => onOpenDoc(ep.doc!.id)}
                      >
                        <img src={ep.doc.imageUrl} alt={ep.doc.title} loading="lazy" />
                        {isAiGeneratedVisual(ep.doc.imageUrl, ep.doc.id, ep.doc.repository) && (
                          <span className="utv-ai-micro-tag">AI gen</span>
                        )}
                      </button>
                    )}
                  </div>
                  <div className="utv-episode-sources">
                    {ep.doc ? (
                      <button
                        type="button"
                        className="utv-source-row-btn"
                        onClick={() => onOpenDoc(ep.doc!.id)}
                      >
                        <span>📄</span>
                        <span>{ep.doc.title}</span>
                      </button>
                    ) : (
                      <div className="utv-source-cite">📄 {ep.citation}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'family' && (
          <div className="utv-family-flow">
            <div className="utv-section-kicker">Parents</div>
            {familyLinks.parents.length > 0 ? (
              <div className="utv-rel-list">
                {familyLinks.parents.map((rel) => {
                  const rSn = getPersonSurname(rel)
                  const rCol = getSurnameHex(rSn)
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      className="utv-rel-card"
                      onClick={() => onSelectPerson(rel.id)}
                    >
                      <img
                        src={resolveAvatarUrl(rel, liveAvatarByPersonId)}
                        alt=""
                        className="utv-rel-avatar"
                        style={{ borderColor: rCol }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="utv-rel-name">{rel.name}</div>
                        <div className="utv-rel-meta">
                          <span className="tb-branch-dot" style={{ background: rCol }} />
                          <span>{rSn}</span> · <span>{rel.years}</span> · <span>{rel.places}</span>
                        </div>
                      </div>
                      <span className="utv-rel-arrow">→</span>
                    </button>
                  )
                })}
                {(!person.fatherId || !person.motherId) && person.gen >= 5 && (
                  <div className="utv-gap-notice">
                    {!person.fatherId ? 'Father' : 'Mother'} unrecorded at ≥90% certainty in
                    surviving primary registers — left blank rather than invented.
                  </div>
                )}
              </div>
            ) : (
              <div className="utv-gap-notice">
                Earlier parents not yet established in primary parish, probate, or census records
                (gap preserved per evidentiary rules).
              </div>
            )}

            {(familyLinks.spouses.length > 0 || (person.spouseNames?.length ?? 0) > 0) && (
              <>
                <div className="utv-section-kicker" style={{ marginTop: 16 }}>
                  Spouse
                </div>
                <div className="utv-rel-list">
                  {familyLinks.spouses.map((rel) => {
                    const rSn = getPersonSurname(rel)
                    const rCol = getSurnameHex(rSn)
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        className="utv-rel-card"
                        onClick={() => onSelectPerson(rel.id)}
                      >
                        <img
                          src={resolveAvatarUrl(rel, liveAvatarByPersonId)}
                          alt=""
                          className="utv-rel-avatar"
                          style={{ borderColor: rCol }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="utv-rel-name">{rel.name}</div>
                          <div className="utv-rel-meta">
                            <span className="tb-branch-dot" style={{ background: rCol }} />
                            <span>{rSn}</span> · <span>{rel.years}</span>
                          </div>
                        </div>
                        <span className="utv-rel-arrow">→</span>
                      </button>
                    )
                  })}
                  {familyLinks.spouses.length === 0 &&
                    person.spouseNames?.map((spName, idx) => (
                      <div key={idx} className="utv-gap-notice">
                        Married: <strong>{spName}</strong>
                      </div>
                    ))}
                </div>
              </>
            )}

            {familyLinks.children.length > 0 && (
              <>
                <div className="utv-section-kicker" style={{ marginTop: 16 }}>
                  Children in Tree ({familyLinks.children.length})
                </div>
                <div className="utv-rel-list">
                  {familyLinks.children.map((rel) => {
                    const rSn = getPersonSurname(rel)
                    const rCol = getSurnameHex(rSn)
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        className="utv-rel-card"
                        onClick={() => onSelectPerson(rel.id)}
                      >
                        <img
                          src={resolveAvatarUrl(rel, liveAvatarByPersonId)}
                          alt=""
                          className="utv-rel-avatar"
                          style={{ borderColor: rCol }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="utv-rel-name">{rel.name}</div>
                          <div className="utv-rel-meta">
                            <span className="tb-branch-dot" style={{ background: rCol }} />
                            <span>{rSn}</span> · <span>{rel.years}</span>
                          </div>
                        </div>
                        <span className="utv-rel-arrow">→</span>
                      </button>
                    )
                  })}
                </div>
              </>
            )}

            {familyLinks.siblings.length > 0 && (
              <>
                <div className="utv-section-kicker" style={{ marginTop: 16 }}>
                  Siblings ({familyLinks.siblings.length})
                </div>
                <div className="utv-rel-list">
                  {familyLinks.siblings.map((rel) => {
                    const rSn = getPersonSurname(rel)
                    const rCol = getSurnameHex(rSn)
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        className="utv-rel-card"
                        onClick={() => onSelectPerson(rel.id)}
                      >
                        <img
                          src={resolveAvatarUrl(rel, liveAvatarByPersonId)}
                          alt=""
                          className="utv-rel-avatar"
                          style={{ borderColor: rCol }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="utv-rel-name">{rel.name}</div>
                          <div className="utv-rel-meta">
                            <span className="tb-branch-dot" style={{ background: rCol }} />
                            <span>{rSn}</span> · <span>{rel.years}</span>
                          </div>
                        </div>
                        <span className="utv-rel-arrow">→</span>
                      </button>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'sources' && (
          <div className="utv-sources-flow">
            <div className="utv-section-kicker">
              Attached Record Images, Facsimiles &amp; Photographs ({personDocs.length})
            </div>
            <div className="utv-doc-grid">
              {personDocs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  className="utv-doc-card"
                  onClick={() => onOpenDoc(doc.id)}
                >
                  {doc.imageUrl && <img src={doc.imageUrl} alt={doc.title} loading="lazy" />}
                  <div className="utv-doc-card-body">
                    <div className="utv-doc-year">
                      {doc.year} · {doc.mediaKind}
                    </div>
                    <div className="utv-doc-title">{doc.title}</div>
                    <div className="utv-doc-repo">{doc.repository}</div>
                    {isAiGeneratedVisual(doc.imageUrl, doc.id, doc.repository) && (
                      <span className="utv-ai-fineprint">AI-generated illustration</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'notes' && (
          <div className="utv-notes-flow">
            <div className="utv-grade-banner" style={{ background: gradeStyle.bg }}>
              <span className="tb-branch-dot" style={{ background: gradeStyle.dot }} />
              <div>
                <div style={{ fontWeight: 700, color: gradeStyle.fg, fontSize: 12.5 }}>
                  Evidentiary Status: {grade} · {confPct}% Primary-Record Confidence
                </div>
                <div style={{ fontSize: 11.5, opacity: 0.85, marginTop: 2 }}>
                  Primary Citation: {inferPrimaryCitation(person, personDocs)}
                </div>
              </div>
            </div>

            <div className="utv-section-kicker" style={{ marginTop: 14 }}>
              Graded Genealogical Claims &amp; Research Notes
            </div>
            <div className="utv-claims-list">
              {claims.map((c, idx) => {
                const st = GRADE_COLORS[c.grade]
                return (
                  <div key={idx} className="utv-claim-item">
                    <div className="utv-claim-head">
                      <span
                        className="utv-claim-badge"
                        style={{ background: st.bg, color: st.fg }}
                      >
                        <span className="tb-branch-dot" style={{ background: st.dot }} />
                        {c.grade}
                      </span>
                    </div>
                    <p className="utv-claim-text">{c.claim}</p>
                    <div className="utv-claim-cite">Source: {c.citation}</div>
                  </div>
                )
              })}
            </div>

            <div className="utv-section-kicker" style={{ marginTop: 16 }}>
              Vital Facts &amp; Master GEDCOM Record
            </div>
            <div className="utv-vital-box">
              {person.birth && (
                <div>
                  <strong>Born:</strong> {person.birth}
                </div>
              )}
              {person.death && (
                <div>
                  <strong>Died:</strong> {person.death}
                </div>
              )}
              <div>
                <strong>Locations:</strong> {person.places}
              </div>
              <div>
                <strong>Master GEDCOM ID:</strong> <code>@{person.id}@</code> in{' '}
                <a
                  href="./docs/tree/hicks-family-master.ged"
                  download="hicks-family-master.ged"
                  style={{ color: surnameColor, fontWeight: 600 }}
                >
                  hicks-family-master.ged
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>,
    document.body
  )
}

// ============================================================================
// 3. ARTIFACTS GALLERY & INDEX VIEW (MATCHES SCREENSHOT 2)
// ============================================================================
export function WarmArtifactsView({
  surface,
  mode,
  onSelectPerson,
  onOpenDoc,
}: {
  surface: 'paper' | 'dark'
  mode: 'gallery' | 'index'
  onSelectPerson: (personId: string) => void
  onOpenDoc: (docId: string) => void
}) {
  const [catFilter, setCatFilter] = useState<string>('all')
  const [query, setQuery] = useState<string>('')
  const [visibleCount, setVisibleCount] = useState<number>(84)

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ARCHIVAL_DOCS.filter((d) => {
      if (!d.imageUrl) return false
      if (catFilter === 'originals' && d.imageUrl.endsWith('.svg')) return false
      if (catFilter !== 'all' && catFilter !== 'originals' && d.era !== catFilter && d.mediaKind !== catFilter) return false
      if (!q) return true
      return (
        d.title.toLowerCase().includes(q) ||
        d.year.toLowerCase().includes(q) ||
        d.repository.toLowerCase().includes(q) ||
        d.citation.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q)
      )
    })
  }, [catFilter, query])

  useEffect(() => {
    setVisibleCount(84)
  }, [catFilter, query, mode])

  const shownDocs = filteredDocs.slice(0, visibleCount)

  return (
    <div className={`utv-page-scroll is-${surface}`}>
      <div className="utv-artifacts-toolbar">
        <div className="utv-filter-pills">
          {[
            { id: 'all', label: `All Artifacts (${ARCHIVAL_DOCS.length})` },
            { id: 'originals', label: 'Photographs, Scans & Maps' },
            { id: 'scan', label: 'Census, Manifests & Plates' },
            { id: 'mayflower', label: 'Mayflower & Plymouth' },
            { id: 'colonial', label: 'Colonial & Revolution' },
            { id: 'herkimer', label: 'Cavan, NY & Heartland' },
            { id: 'modern', label: 'Purdue, Lafayette & Missouri' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              className={`utv-chip ${catFilter === c.id ? 'is-active' : ''}`}
              onClick={() => setCatFilter(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="utv-inline-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter manifests, yearbooks, parishes, censuses…"
        />
      </div>

      {mode === 'gallery' ? (
        <>
          <div className="utv-museum-table">
            {shownDocs.map((doc, idx) => {
              // Subtle museum-table organic aspect variation matching Screenshot 2
              const sizeVariant =
                idx % 7 === 0 ? 'is-tall' : idx % 5 === 0 ? 'is-wide' : 'is-regular'
              return (
                <button
                  key={doc.id}
                  type="button"
                  className={`utv-artifact-sheet ${sizeVariant}`}
                  onClick={() => onOpenDoc(doc.id)}
                >
                  <div className="utv-sheet-paper">
                    <img src={doc.imageUrl} alt={doc.title} loading="lazy" />
                  </div>
                  <div className="utv-sheet-caption">
                    <span className="utv-sheet-year">{doc.year}</span>
                    <span className="utv-sheet-title">{doc.title}</span>
                    {isAiGeneratedVisual(doc.imageUrl, doc.id, doc.repository) && (
                      <span className="utv-ai-fineprint">AI-generated illustration</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {visibleCount < filteredDocs.length && (
            <div style={{ textAlign: 'center', margin: '28px 0 40px' }}>
              <button
                type="button"
                className="tb-pill"
                onClick={() => setVisibleCount((c) => c + 96)}
              >
                Show more artifacts ({shownDocs.length} of {filteredDocs.length})
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="utv-index-wrap">
          <table className="utv-index-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Plate</th>
                <th>Year</th>
                <th>Document / Photograph</th>
                <th>Repository</th>
                <th>Linked Relatives</th>
              </tr>
            </thead>
            <tbody>
              {shownDocs.map((doc, idx) => (
                <tr key={doc.id}>
                  <td className="utv-mono-num">{String(idx + 1).padStart(4, '0')}</td>
                  <td style={{ width: 58 }}>
                    <button
                      type="button"
                      className="utv-index-thumb-btn"
                      onClick={() => onOpenDoc(doc.id)}
                      title={`Inspect ${doc.title}`}
                    >
                      <img src={doc.imageUrl} alt="" loading="lazy" />
                    </button>
                  </td>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{doc.year}</td>
                  <td>
                    <button
                      type="button"
                      className="utv-index-doc-link"
                      onClick={() => onOpenDoc(doc.id)}
                    >
                      {doc.title}
                    </button>
                    {isAiGeneratedVisual(doc.imageUrl, doc.id, doc.repository) && (
                      <span className="utv-ai-fineprint">AI-generated illustration</span>
                    )}
                  </td>
                  <td className="utv-index-repo">{doc.repository}</td>
                  <td>
                    <div className="utv-inline-people">
                      {(doc.relatedPersonIds ?? []).slice(0, 3).map((pid) => {
                        const p = PEOPLE_MAP[pid]
                        if (!p) return null
                        const col = getSurnameHex(getPersonSurname(p))
                        return (
                          <button
                            key={pid}
                            type="button"
                            className="utv-person-chip"
                            onClick={() => onSelectPerson(pid)}
                          >
                            <span className="tb-branch-dot" style={{ background: col }} />
                            {getPersonFirstName(p)} {getPersonSurname(p)}
                          </button>
                        )
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleCount < filteredDocs.length && (
            <div style={{ textAlign: 'center', margin: '24px 0 40px' }}>
              <button
                type="button"
                className="tb-pill"
                onClick={() => setVisibleCount((c) => c + 120)}
              >
                Load more rows ({shownDocs.length} of {filteredDocs.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// 4. DARK MUSEUM FULLSCREEN ARTIFACT INSPECTOR (MATCHES SCREENSHOT 3)
// ============================================================================
export function MuseumArtifactLightbox({
  docId,
  onClose,
  onChangeDoc,
  onSelectPerson,
}: {
  docId: string | null
  onClose: () => void
  onChangeDoc: (nextDocId: string) => void
  onSelectPerson: (personId: string) => void
}) {
  const [zoom, setZoom] = useState<number>(1)

  const currentIndex = useMemo(
    () => (docId ? ARCHIVAL_DOCS.findIndex((d) => d.id === docId) : -1),
    [docId]
  )
  const doc = currentIndex >= 0 ? ARCHIVAL_DOCS[currentIndex] : null

  useEffect(() => {
    setZoom(1)
  }, [docId])

  useEffect(() => {
    if (!doc) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onChangeDoc(ARCHIVAL_DOCS[currentIndex - 1].id)
      }
      if (e.key === 'ArrowRight' && currentIndex < ARCHIVAL_DOCS.length - 1) {
        onChangeDoc(ARCHIVAL_DOCS[currentIndex + 1].id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [doc, currentIndex, onClose, onChangeDoc])

  if (!doc) return null

  const counterText = `${String(currentIndex + 1).padStart(4, '0')} / ${String(
    ARCHIVAL_DOCS.length
  ).padStart(4, '0')}`

  const linkedPeople = (doc.relatedPersonIds ?? [])
    .map((pid) => PEOPLE_MAP[pid])
    .filter((x): x is PersonNode => Boolean(x))

  return createPortal(
    <div
      className="utv-museum-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {/* Top Bar: 0123 / 1020 left, Open raw + Close right */}
      <div className="utv-mlb-topbar">
        <div className="utv-mlb-counter">{counterText}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {doc.imageUrl && (
            <a
              href={doc.imageUrl}
              target="_blank"
              rel="noreferrer"
              className="utv-mlb-circle-btn"
              title="Open full-resolution image in new tab"
            >
              ↗
            </a>
          )}
          <button
            type="button"
            className="utv-mlb-circle-btn"
            onClick={onClose}
            aria-label="Close artifact inspector"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main Split Stage: Plate Center + Provenance & Linked Relatives Card Right */}
      <div className="utv-mlb-grid">
        <div className="utv-mlb-stage">
          {currentIndex > 0 && (
            <button
              type="button"
              className="utv-mlb-nav is-prev"
              onClick={() => onChangeDoc(ARCHIVAL_DOCS[currentIndex - 1].id)}
              aria-label="Previous artifact"
            >
              ‹
            </button>
          )}

          <div className="utv-mlb-canvas">
            <img
              src={doc.imageUrl}
              alt={doc.title}
              style={{ transform: `scale(${zoom})` }}
            />
          </div>

          {currentIndex < ARCHIVAL_DOCS.length - 1 && (
            <button
              type="button"
              className="utv-mlb-nav is-next"
              onClick={() => onChangeDoc(ARCHIVAL_DOCS[currentIndex + 1].id)}
              aria-label="Next artifact"
            >
              ›
            </button>
          )}

          <div className="utv-mlb-footer">
            <div className="utv-mlb-caption-block">
              <div className="utv-mlb-italic-title">{doc.title}</div>
              <div className="utv-mlb-subcite">
                {doc.year} · {doc.citation} · {doc.repository}
              </div>
              {isAiGeneratedVisual(doc.imageUrl, doc.id, doc.repository) && (
                <div className="utv-ai-fineprint is-lightbox">
                  AI-generated historical illustration · Grounded in verified archival records
                </div>
              )}
            </div>

            <div className="utv-mlb-zoom-pill">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.25).toFixed(2))))}
              >
                −
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.75, Number((z + 0.25).toFixed(2))))}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Sleek Dark Provenance Card (Right Side — Matches Screenshot 3!) */}
        <aside className="utv-mlb-sidebar">
          <div className="utv-mlb-kicker">
            {doc.sheetHeader ?? doc.mediaKind.toUpperCase()} · {doc.year}
          </div>
          <h3 className="utv-mlb-side-title">{doc.title}</h3>
          <p className="utv-mlb-summary">{doc.summary}</p>

          <div className="utv-mlb-chips">
            <div className="utv-mlb-chip-row">
              <span>◎</span>
              <span>
                {doc.year} · {doc.repository}
              </span>
            </div>
            {linkedPeople.map((p) => {
              const col = getSurnameHex(getPersonSurname(p))
              return (
                <button
                  key={p.id}
                  type="button"
                  className="utv-mlb-chip-row is-clickable"
                  onClick={() => {
                    onClose()
                    onSelectPerson(p.id)
                  }}
                >
                  <span className="tb-branch-dot" style={{ background: col }} />
                  <span style={{ flex: 1, textAlign: 'left' }}>
                    {p.name} ({p.years})
                  </span>
                  <span style={{ opacity: 0.55 }}>→</span>
                </button>
              )
            })}
          </div>

          <div className="utv-mlb-parsed">
            <div className="utv-mlb-parsed-head">
              <span>Parsed text &amp; abstract</span>
              <span>English</span>
            </div>
            <div className="utv-mlb-parsed-body">{doc.abstractNotes}</div>
          </div>
        </aside>
      </div>
    </div>,
    document.body
  )
}

// ============================================================================
// 5. UNIFIED WARM-PAPER TIMELINE: WARS, OUR SOLDIERS & WORLD CRISES
// ============================================================================
export function WarmTimelineView({
  surface,
  lens,
  onSelectPerson,
  onOpenDoc,
}: {
  surface: 'paper' | 'dark'
  lens: 'all' | 'wars' | 'crossed' | 'crises'
  onSelectPerson: (personId: string) => void
  onOpenDoc: (docId: string) => void
}) {
  const events = useMemo(() => {
    if (lens === 'crises') {
      return WORLD_TIMELINE.filter((e) => e.category !== 'war')
    }
    return WORLD_TIMELINE
  }, [lens])

  return (
    <div className={`utv-page-scroll is-${surface}`}>
      <div className="utv-timeline-container">
        <header className="utv-editorial-head">
          <div className="utv-ed-kicker">
            {lens === 'crossed'
              ? '1597–1953 · Twelve Non-Marital Cross-Branch Historical Encounters'
              : '1588–2026 · Four Centuries of World History'}
          </div>
          <h1 className="utv-ed-title">
            {lens === 'wars'
              ? 'Every Major War — and Our Soldiers Who Stood in It'
              : lens === 'crossed'
                ? 'Paths That Crossed Centuries Before the Branches Married'
                : 'Wars, Famines, Crossed Paths & the Family Inside Them'}
          </h1>
          <p className="utv-ed-sub">
            {lens === 'crossed'
              ? 'Twelve verified moments when distant ancestors from completely separate branches worshiped in the same church, served as each other’s Town Clerk, marched past each other’s farms, or fought in adjacent trenches 17 to 330+ years before their descendants wed.'
              : 'Click any soldier or ancestor below to open their Life Story card immediately.'}
          </p>
          <figure className="utv-tl-banner-fig">
            <button
              type="button"
              className="utv-book-img-btn"
              onClick={() =>
                onOpenDoc(
                  lens === 'crossed'
                    ? 'doc-art-timeline-crossed'
                    : lens === 'crises'
                      ? 'doc-art-timeline-crises'
                      : 'doc-art-timeline-wars'
                )
              }
              title="Open full-resolution frieze in archive viewer"
            >
              <img
                src={
                  lens === 'crossed'
                    ? './docs/tree/summary-art/timeline-banner-crossed-paths.jpg'
                    : lens === 'crises'
                      ? './docs/tree/summary-art/timeline-banner-world-crises.jpg'
                      : './docs/tree/summary-art/timeline-banner-wars.jpg'
                }
                alt="Historical timeline editorial frieze"
                className="utv-tl-banner-img"
              />
            </button>
            <figcaption className="utv-ai-fineprint" style={{ textAlign: 'center', marginTop: 6 }}>
              AI-generated editorial illustration
            </figcaption>
          </figure>
        </header>

        {(lens === 'wars' || lens === 'all') && (
          <section style={{ marginBottom: 44 }}>
            <div className="utv-section-kicker" style={{ marginBottom: 14 }}>
              Roll of Honor by Conflict · King Philip’s War (1675) to World War II (1945)
            </div>
            <div className="utv-war-list">
              {FAMILY_WARS.map((war) => (
                <article key={war.id} className="utv-war-card">
                  <div className="utv-war-top">
                    <div>
                      <div className="utv-war-years">
                        {war.years} · {war.eraBadge}
                      </div>
                      <h2 className="utv-war-name">{war.warTitle}</h2>
                      <p className="utv-war-overview">{war.historicalOverview}</p>
                    </div>
                    <button
                      type="button"
                      className="utv-war-img"
                      onClick={() => onOpenDoc(war.heroDocId)}
                    >
                      <img src={war.heroImageUrl} alt={war.warTitle} loading="lazy" />
                      {isAiGeneratedVisual(war.heroImageUrl, war.heroDocId) && (
                        <span className="utv-ai-micro-tag">AI-generated</span>
                      )}
                    </button>
                  </div>

                  {war.id === 'war-civil-1861' && (
                    <div className="utv-civil-allegiance-box">
                      <div className="utv-civil-allegiance-head">
                        <span className="utv-union-badge">
                          ★ 100% UNION (UNITED STATES) · {war.soldiers.length} OF {war.soldiers.length} ROLL OF HONOR ENTRIES (11 SOLDIERS) · 0 CONFEDERATE
                        </span>
                      </div>
                      <p className="utv-civil-allegiance-lead">
                        <strong>Which side our family fought on:</strong> 100% of documented Civil War soldiers across <strong>Ryan Hicks’s paternal &amp; maternal lines</strong> (8 of 8 Union) and <strong>Mike Gerding’s German-Missouri lines</strong> (2 entries / 3 soldiers Union) wore <strong>Union blue</strong>—with <strong>0 Confederates</strong> anywhere on the verified tree, even inside three bitterly divided slaveholding Border States (<strong>Kentucky</strong>, <strong>breakaway Western Virginia</strong>, and <strong>Missouri</strong>):
                      </p>
                      <div className="utv-civil-state-grid">
                        <div className="utv-civil-state-item">
                          <strong>Ryan Hicks Paternal · Upstate New York (4 of 4 Union)</strong>
                          <span>Cavan immigrant Pvt. James B. Hicks (16th N.Y. Heavy Artillery, Fort Fisher), brother Robert Hicks Sr. (July 1863 N.Y. Union Draft Roll), Lt. Samuel L. Bliss (N.Y. Militia), and Seaman Jesse M. Buell (U.S. Navy).</span>
                        </div>
                        <div className="utv-civil-state-item">
                          <strong>Ryan Hicks Maternal · IN, OH, KY &amp; W.Va. (4 of 4 Union)</strong>
                          <span>Pvt. Adam Ferrell (34th Ind. Inf., died at Vicksburg), Pvt. John Andrew Pittser (60th Ohio Inf.), Andersonville POW survivor Pvt. John B. Kimbrell (14th &amp; 4th Ky. Inf., named 1865 son <em>Ulysses Grant Kimbrell</em>), and Capt. Samuel Holt (6th &amp; 17th W.Va. Inf.).</span>
                        </div>
                        <div className="utv-civil-state-item">
                          <strong>Mike Gerding German-Missouri Lines · MO &amp; IA (100% Union)</strong>
                          <span>Westphalian immigrant Pvt. Christian Heinrich Gerding (Co. I, 54th Enrolled Mo. Militia, Franklin Co.) &amp; Lippe-Detmold immigrant Cpl. Conrad Biesemeier (Co. D, 5th Iowa Cavalry; brother Friedrich Christian also died of Union wounds in 1865).</span>
                        </div>
                        <div className="utv-civil-state-item">
                          <strong>Linda (Woody) Gerding Branch · Western Missouri (0 Civil War Soldiers)</strong>
                          <span>0 Civil War soldiers (neither Union nor Confederate) appear in verified Jackson Co. / St. Joseph generations (Merle &amp; Myrtle Woody; Tiedt–Harris); documented military service begins in WWII with U.S. Army veteran Ronald H. Woody (1945–47).</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="utv-soldier-grid">
                    {war.soldiers.map((sol) => {
                      const p = PEOPLE_MAP[sol.personId]
                      const surname = p ? getPersonSurname(p) : 'Hicks'
                      const col = getSurnameHex(surname)
                      const solThumb = p ? resolveAvatarUrl(p) : war.heroImageUrl
                      return (
                        <button
                          key={`${war.id}-${sol.personId}`}
                          type="button"
                          className="utv-soldier-card"
                          style={{ borderLeftColor: col }}
                          onClick={() => onSelectPerson(sol.personId)}
                        >
                          <div className="utv-soldier-head">
                            <div className="utv-soldier-id-row">
                              <img
                                src={solThumb}
                                alt=""
                                className="utv-soldier-avatar"
                                style={{ borderColor: col }}
                                loading="lazy"
                              />
                              <span style={{ fontWeight: 700 }}>
                                {sol.rankAndName}
                              </span>
                            </div>
                            <span
                              className="utv-surname-pill"
                              style={{ background: `${col}22`, color: col }}
                            >
                              {sol.unitOrProgram}
                            </span>
                          </div>
                          <div className="utv-soldier-theater">{sol.theater}</div>
                          <p className="utv-soldier-note">{sol.serviceStory}</p>
                        </button>
                      )
                    })}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {(lens === 'crossed' || lens === 'all') && (
          <section style={{ marginBottom: 44 }}>
            <div className="utv-section-kicker" style={{ marginBottom: 14 }}>
              Paths That Crossed Early · Non-Marital Encounters Across Separate Branches (1597–1953)
            </div>
            <div className="utv-war-list">
              {CROSSED_PATHS_ENCOUNTERS.map((cp) => (
                <article key={cp.id} className="utv-war-card utv-crossed-card">
                  <div className="utv-war-top">
                    <div>
                      <div className="utv-crossed-meta">
                        <span className="utv-war-years">
                          {cp.years} · {cp.location}
                        </span>
                        <span className="utv-crossed-gap-badge">
                          {cp.yearsBeforeUnionBadge}
                        </span>
                      </div>
                      <div className="utv-crossed-type">{cp.interactionType}</div>
                      <h2 className="utv-war-name">{cp.headline}</h2>
                      <p className="utv-war-overview">{cp.narrative}</p>
                    </div>
                    <button
                      type="button"
                      className="utv-war-img"
                      onClick={() => onOpenDoc(cp.docId)}
                    >
                      <img src={cp.imageUrl} alt={cp.headline} loading="lazy" />
                      {isAiGeneratedVisual(cp.imageUrl, cp.docId) && (
                        <span className="utv-ai-micro-tag">AI-generated</span>
                      )}
                    </button>
                  </div>

                  <div className="utv-crossed-branches">
                    {cp.branchesInvolved.map((bg, bIdx) => (
                      <div key={bIdx} className="utv-crossed-branch-box">
                        <div className="utv-crossed-branch-label">{bg.branchLabel}</div>
                        <div className="utv-inline-people">
                          {bg.ancestorIds.map((pid) => {
                            const p = PEOPLE_MAP[pid]
                            if (!p) return null
                            const col = getSurnameHex(getPersonSurname(p))
                            return (
                              <button
                                key={pid}
                                type="button"
                                className="utv-person-chip"
                                onClick={() => onSelectPerson(pid)}
                              >
                                <span className="tb-branch-dot" style={{ background: col }} />
                                {p.name} ({p.years})
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="utv-crossed-proof">
                    <strong>Primary Record Proof:</strong> {cp.primaryProof}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {(lens === 'crises' || lens === 'all') && (
          <section>
            <div className="utv-section-kicker" style={{ marginBottom: 14 }}>
              Chronological World Events, Famines &amp; Crossings
            </div>
            <div className="utv-world-rail">
              {events.map((ev) => (
                <article key={ev.id} className="utv-world-item">
                  <div className="utv-world-year-col">
                    <span className="utv-world-year">{ev.years}</span>
                    <span className="utv-world-cat">{ev.categoryLabel}</span>
                  </div>

                  <div className="utv-world-content">
                    <div className="utv-world-head">
                      <div style={{ flex: 1 }}>
                        <h3 className="utv-world-title">{ev.headline}</h3>
                        <div className="utv-world-metric">{ev.metricBadge}</div>
                      </div>
                      <button
                        type="button"
                        className="utv-world-thumb"
                        onClick={() => onOpenDoc(ev.imageDocId)}
                      >
                        <img src={ev.imageUrl} alt={ev.headline} loading="lazy" />
                        {isAiGeneratedVisual(ev.imageUrl, ev.imageDocId) && (
                          <span className="utv-ai-micro-tag">AI gen</span>
                        )}
                      </button>
                    </div>
                    <p className="utv-world-p">{ev.worldContext}</p>
                    {(ev.id === 'evt-1861-civil-war' || ev.id === 'evt-1856-epidemic-civil-war') && (
                      <div className="utv-civil-allegiance-box" style={{ marginTop: 10, marginBottom: 12 }}>
                        <div className="utv-civil-allegiance-head">
                          <span className="utv-union-badge">
                            ★ ALLEGIANCE BREAKDOWN · 100% UNION (10 ENTRIES / 11 SOLDIERS) · 0 CONFEDERATE
                          </span>
                        </div>
                        <p className="utv-civil-allegiance-lead" style={{ marginBottom: 0 }}>
                          <strong>Ryan Hicks Paternal (NY):</strong> 4/4 Union (16th N.Y. Heavy Artillery, 1863 Draft, N.Y. Militia, U.S. Navy) ·{' '}
                          <strong>Ryan Hicks Maternal (IN, OH, KY, WV):</strong> 4/4 Union (34th Ind., 60th Ohio, 14th/4th Ky. Andersonville POW, 17th W.Va.) ·{' '}
                          <strong>Mike Gerding German-Missouri (MO, IA):</strong> 100% Union (54th Enrolled Mo. Militia &amp; two Lippe-born Biesemeier brothers in 5th Iowa Cavalry / Union service) ·{' '}
                          <strong>Linda Woody Gerding (MO):</strong> 0 Civil War soldiers identified in verified Jackson Co. / St. Joseph lines (WWII U.S. Army service via Ronald H. Woody).
                        </p>
                      </div>
                    )}
                    <p className="utv-world-p is-family">{ev.familyParticipation}</p>

                    <div className="utv-inline-people" style={{ marginTop: 10 }}>
                      {ev.ancestorIds.map((pid) => {
                        const p = PEOPLE_MAP[pid]
                        if (!p) return null
                        const col = getSurnameHex(getPersonSurname(p))
                        return (
                          <button
                            key={pid}
                            type="button"
                            className="utv-person-chip"
                            onClick={() => onSelectPerson(pid)}
                          >
                            <span className="tb-branch-dot" style={{ background: col }} />
                            {p.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// 6. FULL-BLEED PLACES WORLD ATLAS VIEW (MATCHES SCREENSHOT 4)
// ============================================================================
interface PlaceHub {
  id: string
  label: string
  regionSub: string
  lat: number
  lng: number
  imageUrl: string
  summary: string
  keywords: string[]
}

const PLACE_HUBS: PlaceHub[] = [
  {
    id: 'hub-lafayette',
    label: 'Lafayette & Purdue',
    regionSub: 'Tippecanoe & Montgomery Co., Indiana',
    lat: 40.4167,
    lng: -86.8753,
    imageUrl: './docs/tree/purdue-university-arch.jpg',
    summary:
      'Heartland convergence of all four branches: Purdue University, 1016 S. 22nd St., Lafayette School Corporation, Tippecanoe School Corporation, and nearby Wingate, Hillsboro, and Darlington.',
    keywords: ['lafayette', 'purdue', 'tippecanoe', 'wingate', 'hillsboro', 'darlington', 'fountain', 'montgomery co., ind', 'clinton co., ind', 'kirklin', 'howard co., ind', 'delphi', 'valparaiso'],
  },
  {
    id: 'hub-selma-muncie',
    label: 'Selma & East-Central Ind.',
    regionSub: 'Delaware & Decatur Co., Indiana',
    lat: 40.1934,
    lng: -85.2689,
    imageUrl: './docs/tree/indiana-courthouse-square.jpg',
    summary:
      'Hoosier farmsteads and country churches of the Holt, Leeper, Shrack, Ferrell, and Coy families across Selma, Muncie, Liberty Township, and Decatur County.',
    keywords: ['selma', 'muncie', 'delaware co., ind', 'decatur co., ind', 'switzerland co., ind', 'vermillion co., ind', 'danville'],
  },
  {
    id: 'hub-cavan',
    label: 'Ulster: Cavan & Donegal',
    regionSub: 'Co. Cavan (Hicks & Cassidy) · Co. Donegal (Leeper), Ireland',
    lat: 54.22,
    lng: -7.68,
    imageUrl: './docs/tree/ai-drumbullion-cavan-1841.jpg',
    summary:
      'Dual Ulster Irish homeland across both parents’ trees: on Dad’s side, the Killashandra & Drumbullion drumlins of County Cavan (cartmakers John Hicks Sr. & Richard Hicks, and Famine emigrants Robert Hicks & Mary Anne Cassidy); on Mom’s side, neighboring County Donegal up the River Erne basin, birthplace of 1795 Monongah tomahawk-right pioneer Henry P. Leeper (c. 1770–1822).',
    keywords: ['cavan', 'drumbullion', 'killeshandra', 'killashandra', 'drumconlester', 'corradarren', 'kilkannan', 'donegal', 'ulster', 'ireland'],
  },
  {
    id: 'hub-herkimer',
    label: 'Salisbury & Mohawk Valley',
    regionSub: 'Herkimer, Fulton & Montgomery Co., New York',
    lat: 43.1412,
    lng: -74.7925,
    imageUrl: './docs/tree/ai-salisbury-center-1889.jpg',
    summary:
      'Adirondack foothill and Mohawk River settlements of Salisbury Center, Oppenheim, Stratford, German Flatts, Fonda, and Sloansville — uniting Cavan Hicks immigrants with Bliss, Dockstader, and Teeple pioneers.',
    keywords: ['salisbury', 'herkimer', 'oppenheim', 'stratford, fulton', 'german flatts', 'fonda', 'sloansville', 'schoharie', 'little falls', 'wanakena'],
  },
  {
    id: 'hub-syracuse',
    label: 'Syracuse & Truxton',
    regionSub: 'Onondaga & Cortland Co., New York',
    lat: 43.0481,
    lng: -76.1474,
    imageUrl: './docs/tree/syracuse-clinton-square.jpg',
    summary:
      'Erie Canal and Salt City home of Seward & Abbie (Teeple) Hicks, Dr. Charles R. Hicks, and the Muller, Spencer, Jutton, Call, Buell, and Bosworth families of Syracuse and Truxton.',
    keywords: ['syracuse', 'onondaga', 'truxton', 'cortland', 'dewitt', 'fabius'],
  },
  {
    id: 'hub-plymouth',
    label: 'Plymouth & Cape Cod',
    regionSub: 'Plymouth, Eastham, Duxbury & Barnstable, Mass.',
    lat: 41.9584,
    lng: -70.6673,
    imageUrl: './docs/tree/mayflower-harbor-1882.jpg',
    summary:
      '1620 harbor of our ten Mayflower passengers — Bradford, Howland, Tilley, Cooke, Hopkins, and Rogers — and the Cape Cod & South Shore towns of Eastham, Middleborough, Plympton, Hingham, and Barnstable.',
    keywords: ['plymouth', 'mayflower', 'eastham', 'barnstable', 'middleborough', 'plympton', 'halifax', 'duxbury', 'hingham', 'scituate', 'rochester, mass', 'charlestown', 'malden', 'braintree', 'colrain'],
  },
  {
    id: 'hub-rehoboth',
    label: 'Rehoboth & Swansea',
    regionSub: 'Bristol Co., Massachusetts',
    lat: 41.8404,
    lng: -71.2495,
    imageUrl: './docs/tree/king-philips-war-1675.jpg',
    summary:
      '1643 Seekonk ring-town founded by blacksmith Thomas Bliss, Richard Bowen, and Richard Bullock, and defended through the 1675–76 burning of Swansea and Rehoboth by the Bliss, Bosworth, Ormsbee, and Kendrick families.',
    keywords: ['rehoboth', 'swansea', 'attleboro', 'lanesborough', 'cheshire'],
  },
  {
    id: 'hub-connecticut',
    label: 'Windsor, Killingworth & Windham',
    regionSub: 'Connecticut Colony',
    lat: 41.7104,
    lng: -72.2052,
    imageUrl: './docs/tree/pilgrims-going-to-church.jpg',
    summary:
      'Connecticut River and eastern upland towns settled by master joiner William Buell, Deputy Edward Griswold, Deacon Thomas Bingham, Hannah (Bradford) Ripley, Capt. John Blodgett, and Capt. Najah Bennett.',
    keywords: ['windsor', 'killingworth', 'windham', 'norwich', 'stafford', 'somers', 'saybrook', 'weston', 'easton', 'stratford, conn', 'woodstock'],
  },
  {
    id: 'hub-wv-ky',
    label: 'Appalachia & Bluegrass',
    regionSub: 'Preston & Marion Co., W.Va. · Estill & Powell Co., Ky.',
    lat: 38.925,
    lng: -80.045,
    imageUrl: './docs/tree/shenandoah-ridge-virginia.jpg',
    summary:
      'Allegheny ridges and Kentucky river valleys of Union Capt. Samuel Holt (17th W.Va. Inf.), Andersonville survivor Pvt. John B. Kimbrell (14th Ky. Inf.), the McGee & Fortney pioneers, and tomahawk-right settler Henry P. Leeper.',
    keywords: ['preston', 'marion co', 'monongalia', 'w.va', 'west virginia', 'estill', 'powell co', 'clark co., ky', 'kentucky', 'highland co., ohio', 'greene co., ohio'],
  },
  {
    id: 'hub-missouri',
    label: 'Boonville & Kansas City',
    regionSub: 'Cooper, Warren & Jackson Co., Missouri',
    lat: 38.9736,
    lng: -92.7432,
    imageUrl: './docs/tree/boonville-missouri-river.jpg',
    summary:
      'Missouri River bluffs settled after 1848 by Westphalian immigrants Heinrich Gerding, Friedrich Biesemeyer, and the Schroer & Keisker families — today home to Ryan & Kelly (Hicks) Gerding and sons Jack, Kyle, and Nick.',
    keywords: ['boonville', 'cooper co', 'new franklin', 'warren co., mo', 'lee’s summit', 'kansas city', 'columbia', 'mizzou', 'bates co., mo'],
  },
  {
    id: 'hub-england',
    label: 'England',
    regionSub: 'Yorkshire, Northamptonshire, Bedfordshire & Warwickshire',
    lat: 52.3555,
    lng: -1.1743,
    imageUrl: './docs/tree/austerfield-st-helena-church.jpg',
    summary:
      'English market towns and stone parish fonts of Austerfield (Bradford & Hanson), Henlow (Tilley & Hurst), Fenstanton (Howland), Daventry & Watford (Bliss & Rogers), Earl Shilton (Puffer), and Honington (Spencer & Hyatt).',
    keywords: ['england', 'yorkshire', 'austerfield', 'northamptonshire', 'daventry', 'watford', 'preston parva', 'bedfordshire', 'henlow', 'huntingdonshire', 'fenstanton', 'hampshire', 'hursley', 'clatford', 'warwickshire', 'honington', 'brailes', 'sussex', 'shipley', 'somerset', 'leicestershire', 'kent'],
  },
  {
    id: 'hub-continent',
    label: 'Leiden, Lille & Rhineland',
    regionSub: 'The Netherlands, French Flanders & Westphalia',
    lat: 52.1575,
    lng: 4.4876,
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    summary:
      'Continental European roots: Leiden’s Pieterskerk refugee sanctuary (1609–1620), Walloon Lille (Jacques le Mahieu), Krefeld on the Rhine (Peter D. Muller Sr.), the Palatinate (Dippel & Dockstader), and Westphalia (Gerding & Biesemeyer).',
    keywords: ['leiden', 'holland', 'netherlands', 'delfshaven', 'lille', 'walloon', 'flanders', 'westphalia', 'prussia', 'germany', 'krefeld', 'crefelt', 'palatine'],
  },
]

export function WarmPlacesAtlasView({
  surface,
  onSelectPerson,
  onOpenDoc,
}: {
  surface: 'paper' | 'dark'
  onSelectPerson: (personId: string) => void
  onOpenDoc: (docId: string) => void
}) {
  const mapElRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)

  const [eraFilter, setEraFilter] = useState<'all' | 'pre1700' | '1700_1850' | 'post1850'>('all')
  const [eraMenuOpen, setEraMenuOpen] = useState(false)
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null)
  const [zoomLevel, setZoomLevel] = useState<number>(4)
  const [zoomPct, setZoomPct] = useState<number>(50)

  // Match people & archival records to each geographic hub, filtered by year range
  const hubsWithCounts = useMemo(() => {
    return PLACE_HUBS.map((hub) => {
      const matchedPeople = PEOPLE.filter((p) => {
        const hay = `${p.places} ${p.birth ?? ''} ${p.death ?? ''}`.toLowerCase()
        if (!hub.keywords.some((kw) => hay.includes(kw))) return false
        if (eraFilter === 'all') return true
        const { start } = getLifespanRange(p)
        if (eraFilter === 'pre1700') return start < 1700
        if (eraFilter === '1700_1850') return start >= 1700 && start <= 1855
        return start > 1855
      })

      const matchedDocs = ARCHIVAL_DOCS.filter((d) => {
        const hay = `${d.citation} ${d.summary} ${d.title}`.toLowerCase()
        return hub.keywords.some((kw) => hay.includes(kw))
      })

      return {
        ...hub,
        people: matchedPeople,
        docs: matchedDocs,
        totalRecords: matchedPeople.length + matchedDocs.length,
      }
    }).filter((h) => h.people.length > 0)
  }, [eraFilter])

  const selectedHub = useMemo(
    () => hubsWithCounts.find((h) => h.id === selectedHubId) ?? null,
    [hubsWithCounts, selectedHubId]
  )

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return
    const map = L.map(mapElRef.current, {
      center: [45.0, -44.0],
      zoom: 4,
      minZoom: 2,
      maxZoom: 14,
      zoomControl: false,
      attributionControl: false,
    })

    const baseUrl =
      surface === 'dark'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
    const refUrl =
      surface === 'dark'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'

    L.tileLayer(baseUrl, { maxZoom: 16 }).addTo(map)
    L.tileLayer(refUrl, { maxZoom: 16, opacity: 0.75 }).addTo(map)

    markersRef.current = L.layerGroup().addTo(map)
    map.on('zoomend', () => {
      setZoomLevel(map.getZoom())
      setZoomPct(Math.round((map.getZoom() / 8) * 100))
    })
    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      markersRef.current = null
    }
  }, [surface])

  useEffect(() => {
    const map = mapRef.current
    const group = markersRef.current
    if (!map || !group) return

    const primaryWorldLabelIds = new Set([
      'hub-lafayette',
      'hub-cavan',
      'hub-herkimer',
      'hub-plymouth',
      'hub-missouri',
      'hub-england',
    ])

    group.clearLayers()
    hubsWithCounts.forEach((hub) => {
      const isSelected = hub.id === selectedHubId
      const showLabel =
        zoomLevel >= 5 || isSelected || primaryWorldLabelIds.has(hub.id)
      const size = Math.min(60, Math.max(34, 30 + Math.round(Math.sqrt(hub.totalRecords) * 2.15)))
      const bg = isSelected ? '#7C5A3B' : '#3D3C38'
      const labelColor = surface === 'dark' ? '#E8E4DA' : '#2C2925'
      const labelHtml = showLabel
        ? `<div style="margin-top:4px;padding:1px 7px;border-radius:999px;background:${
            surface === 'dark' ? 'rgba(19,18,16,0.82)' : 'rgba(250,248,243,0.88)'
          };color:${labelColor};font-family:'Libre Franklin',sans-serif;font-size:11.5px;font-weight:600;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,0.08);">
            ${hub.label}
          </div>`
        : ''
      const icon = L.divIcon({
        className: 'utv-hub-marker',
        html: `
          <div title="${hub.label} (${hub.totalRecords})" style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);cursor:pointer;">
            <div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};color:#FAF8F3;font-family:'Libre Franklin',sans-serif;font-size:12.5px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2.5px solid rgba(255,255,255,0.92);box-shadow:0 6px 18px rgba(0,0,0,0.24);transition:transform 0.15s ease;">
              ${hub.totalRecords.toLocaleString()}
            </div>
            ${labelHtml}
          </div>
        `,
        iconSize: [0, 0],
      })
      const marker = L.marker([hub.lat, hub.lng], { icon }).addTo(group)
      marker.on('click', () => {
        setSelectedHubId(hub.id)
        map.flyTo([hub.lat, hub.lng], Math.max(map.getZoom(), 6), { duration: 0.65 })
      })
    })
  }, [hubsWithCounts, selectedHubId, surface, zoomLevel])

  const fitAll = () => {
    setSelectedHubId(null)
    mapRef.current?.flyTo([45.0, -44.0], 4, { duration: 0.65 })
  }

  const eraLabels: Record<typeof eraFilter, string> = {
    all: 'All years',
    pre1700: 'Before 1700',
    '1700_1850': '1700–1855',
    post1850: '1856–Present',
  }

  return (
    <div
      className={`utv-places-stage is-${surface}`}
      onClick={() => setEraMenuOpen(false)}
    >
      <div ref={mapElRef} className="utv-places-map" />

      {/* Bottom-Center Subtle Attribution Matching Screenshot 4 */}
      <div className="utv-map-credit">Esri World Light Gray · Hicks Family Gazetteer</div>

      {/* Bottom-Right Floating Map Controls (All years ▾ | − 50% + | ⛶) */}
      <div className="tb-float-br" onClick={(e) => e.stopPropagation()}>
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="tb-pill"
            onClick={() => setEraMenuOpen((o) => !o)}
          >
            <span>📅 {eraLabels[eraFilter]}</span>
            <span className="tb-caret">▾</span>
          </button>
          {eraMenuOpen && (
            <div className="tb-popover tb-up-popover">
              {(['all', 'pre1700', '1700_1850', 'post1850'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`tb-pop-item ${eraFilter === k ? 'is-active' : ''}`}
                  onClick={() => {
                    setEraFilter(k)
                    setEraMenuOpen(false)
                  }}
                >
                  {eraLabels[k]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="tb-pill tb-zoom-pill">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="Zoom out"
          >
            −
          </button>
          <span>{zoomPct}%</span>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="Zoom in"
          >
            +
          </button>
        </div>

        <button
          type="button"
          className="tb-pill tb-icon-pill"
          onClick={fitAll}
          title="Show full transatlantic view"
          aria-label="Reset map view"
        >
          ⛶
        </button>
      </div>

      {/* Right-Side Place Hub Drawer When Clicking Any Bubble */}
      {selectedHub && (
        <aside className={`utv-place-drawer is-${surface}`}>
          <div className="utv-place-photo">
            <img src={selectedHub.imageUrl} alt={selectedHub.label} />
            {isAiGeneratedVisual(selectedHub.imageUrl) && (
              <span className="utv-ai-micro-tag">AI-generated illustration</span>
            )}
            <button
              type="button"
              className="utv-place-close"
              onClick={() => setSelectedHubId(null)}
              aria-label="Close place card"
            >
              ✕
            </button>
          </div>
          <div className="utv-place-body">
            <div className="utv-section-kicker">{selectedHub.regionSub}</div>
            <h3 className="utv-place-title">{selectedHub.label}</h3>
            <p className="utv-place-desc">{selectedHub.summary}</p>

            <div className="utv-section-kicker" style={{ marginTop: 14 }}>
              Relatives Documented Here ({selectedHub.people.length}) · Click for Story
            </div>
            <div className="utv-rel-list">
              {selectedHub.people.slice(0, 40).map((p) => {
                const sn = getPersonSurname(p)
                const col = getSurnameHex(sn)
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="utv-rel-card"
                    onClick={() => onSelectPerson(p.id)}
                  >
                    <img
                      src={resolveAvatarUrl(p)}
                      alt=""
                      className="utv-rel-avatar"
                      style={{ borderColor: col }}
                      loading="lazy"
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="utv-rel-name">{p.name}</div>
                      <div className="utv-rel-meta">
                        <span className="tb-branch-dot" style={{ background: col }} />
                        <span>{p.years} · {p.places}</span>
                      </div>
                    </div>
                    <span className="utv-rel-arrow">→</span>
                  </button>
                )
              })}
            </div>

            {selectedHub.docs.length > 0 && (
              <>
                <div className="utv-section-kicker" style={{ marginTop: 16 }}>
                  Regional Photographs, Records &amp; Plates ({selectedHub.docs.length})
                </div>
                <div className="utv-place-doc-grid">
                  {selectedHub.docs
                    .slice()
                    .sort((a, b) => Number(a.imageUrl?.endsWith('.svg')) - Number(b.imageUrl?.endsWith('.svg')))
                    .slice(0, 12)
                    .map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        className="utv-place-doc-tile"
                        onClick={() => onOpenDoc(d.id)}
                      >
                        {d.imageUrl && <img src={d.imageUrl} alt={d.title} loading="lazy" />}
                        <div className="utv-place-doc-meta">
                          <span className="utv-place-doc-yr">{d.year}</span>
                          <span className="utv-place-doc-ttl">{d.title}</span>
                          {isAiGeneratedVisual(d.imageUrl, d.id, d.repository) && (
                            <span className="utv-ai-fineprint">AI-generated</span>
                          )}
                        </div>
                      </button>
                    ))}
                </div>
              </>
            )}
          </div>
        </aside>
      )}
    </div>
  )
}

// ============================================================================
// 7. SUMMARY VIEW — ONE COHESIVE STORY BOOK PAGE (MATCHES SCREENSHOT 5)
// ============================================================================
export function CohesiveSummaryView({
  surface,
  onSelectPerson,
  onOpenDoc,
}: {
  surface: 'paper' | 'dark'
  onSelectPerson: (personId: string) => void
  onOpenDoc?: (docId: string) => void
}) {
  const [activeChapterId, setActiveChapterId] = useState<string>(
    COHESIVE_STORY_CHAPTERS[0]?.id ?? 'chapter-1'
  )
  const [downloadOpen, setDownloadOpen] = useState(false)
  const scrollWrapRef = useRef<HTMLDivElement | null>(null)

  const handleScroll = useCallback(() => {
    const wrap = scrollWrapRef.current
    if (!wrap) return
    let current = COHESIVE_STORY_CHAPTERS[0]?.id ?? 'chapter-1'
    for (const ch of COHESIVE_STORY_CHAPTERS) {
      const el = document.getElementById(`cohesive-${ch.id}`)
      if (el) {
        const rect = el.getBoundingClientRect()
        if (rect.top <= 240) current = ch.id
      }
    }
    setActiveChapterId(current)
  }, [])

  const scrollToChapter = (chId: string) => {
    setActiveChapterId(chId)
    document.getElementById(`cohesive-${chId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  const renderSegment = (seg: StorySegment, idx: number) => {
    if (seg.kind === 'text') return <span key={idx}>{seg.value}</span>
    if (seg.kind === 'em') return <em key={idx}>{seg.value}</em>
    const exists = Boolean(PEOPLE_MAP[seg.personId])
    if (!exists) return <span key={idx}>{seg.label}</span>
    return (
      <button
        key={idx}
        type="button"
        className="utv-book-person-link"
        onClick={() => onSelectPerson(seg.personId)}
        title={`Open ${PEOPLE_MAP[seg.personId]?.name} card`}
      >
        {seg.label}
      </button>
    )
  }

  return (
    <div
      ref={scrollWrapRef}
      onScroll={handleScroll}
      onClick={() => setDownloadOpen(false)}
      className={`utv-page-scroll utv-book-scroll is-${surface}`}
    >
      {/* Fixed Left-Margin Chapter Progress Ticks (Matches Screenshot 5!) */}
      <nav className="utv-chapter-ticks" aria-label="Story chapters">
        {COHESIVE_STORY_CHAPTERS.map((ch, i) => {
          const isAct = ch.id === activeChapterId
          return (
            <button
              key={ch.id}
              type="button"
              className={`utv-tick-btn ${isAct ? 'is-active' : ''}`}
              title={`${ch.kicker} — ${ch.title}`}
              onClick={() => scrollToChapter(ch.id)}
            >
              <span className="utv-tick-bar" />
              <span className="utv-tick-label">
                {i + 1}. {ch.title}
              </span>
            </button>
          )
        })}
      </nav>

      {/* Single Continuous Book Column */}
      <article className="utv-book-column">
        <header className="utv-book-title-block">
          <h1 className="utv-book-main-title">The Hicks Family</h1>
          <div className="utv-book-divider" />
          <figure className="utv-book-figure is-frontispiece">
            <button
              type="button"
              className="utv-book-img-btn"
              onClick={() => onOpenDoc?.(COHESIVE_STORY_FRONTISPIECE.docId)}
              title="Open full-resolution editorial plate in archive viewer"
            >
              <img
                src={COHESIVE_STORY_FRONTISPIECE.imageUrl}
                alt={COHESIVE_STORY_FRONTISPIECE.alt}
                className="utv-book-img"
                loading="eager"
              />
            </button>
            <figcaption className="utv-book-figcaption">
              <span className="utv-book-plate-label">
                {COHESIVE_STORY_FRONTISPIECE.plateLabel}
              </span>
              {COHESIVE_STORY_FRONTISPIECE.caption}
              <span className="utv-ai-fineprint">AI-generated editorial illustration</span>
            </figcaption>
          </figure>
        </header>

        {COHESIVE_STORY_CHAPTERS.map((ch, idx) => {
          const ill: CohesiveIllustration | undefined = ch.illustration
          return (
            <section
              key={ch.id}
              id={`cohesive-${ch.id}`}
              className="utv-book-chapter"
            >
              {idx > 0 && <div className="utv-book-chapter-rule" />}
              <div className="utv-book-kicker">Hicks · {ch.kicker}</div>
              <h2 className="utv-book-chapter-title">{ch.title}</h2>

              {ill && (
                <figure className="utv-book-figure">
                  <button
                    type="button"
                    className="utv-book-img-btn"
                    onClick={() => onOpenDoc?.(ill.docId)}
                    title={`Inspect ${ill.plateLabel} in full resolution`}
                  >
                    <img
                      src={ill.imageUrl}
                      alt={ill.alt}
                      className="utv-book-img"
                      loading="lazy"
                    />
                  </button>
                  <figcaption className="utv-book-figcaption">
                    <span className="utv-book-plate-label">{ill.plateLabel}</span>
                    {ill.caption}
                    <span className="utv-ai-fineprint">AI-generated editorial illustration</span>
                  </figcaption>
                </figure>
              )}

              <div className="utv-book-prose">
                {ch.blocks.map((blk, bIdx) =>
                  blk.type === 'paragraph' ? (
                    <p key={bIdx}>{blk.segments.map(renderSegment)}</p>
                  ) : (
                    <blockquote key={bIdx} className="utv-book-quote">
                      <p>{blk.segments.map(renderSegment)}</p>
                      {blk.citation && <cite>{blk.citation}</cite>}
                    </blockquote>
                  )
                )}
              </div>
            </section>
          )
        })}

        {/* Quiet Archival Colophon: Evidentiary Rules, Free Repositories & Master GEDCOM */}
        <footer className="utv-book-colophon">
          <div className="utv-book-chapter-rule" />
          <figure className="utv-book-figure" style={{ marginTop: 10, marginBottom: 26 }}>
            <button
              type="button"
              className="utv-book-img-btn"
              onClick={() => onOpenDoc?.('doc-art-summary-colophon')}
              title="Open Master Archive vignette in viewer"
            >
              <img
                src="./docs/tree/summary-art/summary-colophon-archive-desk.jpg"
                alt="Sunlit oak genealogical table with leather parish register, ship manifest scroll, magnifying glass, and compass over a coastal chart"
                className="utv-book-img"
                loading="lazy"
              />
            </button>
            <figcaption className="utv-book-figcaption">
              <span className="utv-ai-fineprint">AI-generated editorial illustration</span>
            </figcaption>
          </figure>
          <div className="utv-book-kicker">Methodology &amp; Master Archive</div>
          <h3 className="utv-book-chapter-title" style={{ fontSize: 24 }}>
            Evidentiary Rules &amp; Primary Sources
          </h3>
          <p className="utv-colophon-p">
            Every link in this family tree follows five strict rules: (1) never invent a person,
            date, or place — if the primary record is not there, leave the gap; (2) grade every
            claim as <em>Established</em>, <em>Provisional</em>, <em>Lead</em>,{' '}
            <em>Conflicted</em>, or <em>Rejected</em>; (3) treat any online tree, index, or
            memorial biography as a lead until corroborated by an original record; (4) maintain
            one master GEDCOM 5.5.1 file citing the source for every fact; and (5) preserve record
            facsimiles and life stories side by side.
          </p>
          <p className="utv-colophon-p">
            Principal repositories cited across {PEOPLE.length} documented relatives and{' '}
            {ARCHIVAL_DOCS.length.toLocaleString()} preserved plates include FamilySearch parish &amp;
            probate microfilms, National Archives (NARA) Castle Garden passenger manifests and
            federal census schedules (1790–1950), GSMD <em>Mayflower Families</em> Silver Books,{' '}
            <em>NEHGR</em> &amp; <em>TAG</em> scholarly corrections, Internet Archive county
            histories &amp; university yearbooks, National Park Service Civil War Soldiers &amp;
            Sailors rolls, USGenWeb / NYGenWeb / INGenWeb / WVGenWeb transcriptions, National
            Archives of Ireland 1841 Killashandra census returns, and corroborated Find a Grave
            gravestone photographs.
          </p>
        </footer>
      </article>

      {/* Bottom-Right Floating "↓ Download ▾" Pill (Matches Screenshot 5!) */}
      <div className="tb-float-br" onClick={(e) => e.stopPropagation()}>
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="tb-pill"
            onClick={() => setDownloadOpen((o) => !o)}
          >
            <span>↓ Download</span>
            <span className="tb-caret">▾</span>
          </button>
          {downloadOpen && (
            <div className="tb-popover tb-up-popover" style={{ width: 255 }}>
              <div className="tb-popover-kicker">Master Tree &amp; Story</div>
              <a
                href="./docs/tree/hicks-family-master.ged"
                download="hicks-family-master.ged"
                className="tb-pop-item"
                style={{ textDecoration: 'none' }}
                onClick={() => setDownloadOpen(false)}
              >
                <span>📄 Master GEDCOM 5.5.1 (.ged)</span>
              </a>
              <button
                type="button"
                className="tb-pop-item"
                onClick={() => {
                  setDownloadOpen(false)
                  window.print()
                }}
              >
                <span>🖨 Print / Save Story as PDF</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
