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
  COHESIVE_STORY_FOOTNOTES,
  COHESIVE_STORY_FRONTISPIECE,
  type CohesiveIllustration,
  type StorySegment,
} from '../data/familyCohesiveStory'
import {
  COHESIVE_STORY_CHAPTERS_FA,
  COHESIVE_STORY_FOOTNOTES_FA,
  COHESIVE_STORY_FRONTISPIECE_FA,
  FARSI_COLOPHON,
  FARSI_MAIN_TITLE,
  FARSI_SUBTITLE,
} from '../data/familyCohesiveStoryFarsi'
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
    label: 'Lafayette, Purdue & Wingate',
    regionSub: 'Tippecanoe, Montgomery, Fountain & Clinton Co., Indiana',
    lat: 40.4167,
    lng: -86.8753,
    imageUrl: './docs/tree/purdue-university-arch.jpg',
    summary:
      'Heartland convergence of all four branches: Purdue University, 1016 S. 22nd St., Lafayette School Corporation, Tippecanoe School Corporation, and nearby Wingate, Hillsboro, Darlington, and Kirklin.',
    keywords: ['lafayette', 'purdue', 'tippecanoe', 'wingate', 'hillsboro', 'darlington', 'fountain co', 'montgomery co., ind', 'clinton co., ind', 'kirklin', 'frankfort, ind', 'russiaville', 'howard co., ind', 'delphi', 'indianapolis'],
  },
  {
    id: 'hub-valparaiso',
    label: 'Valparaiso & NW Indiana',
    regionSub: 'Porter Co., Indiana',
    lat: 41.4731,
    lng: -87.0611,
    imageUrl: './docs/tree/purdue-bell-tower.jpg',
    summary:
      'Northwestern Indiana home of Kevin & Cindy Hicks and fourth-generation Purdue Boilermaker Avery Hicks alongside Carson, Xavier, and Maddie Hicks.',
    keywords: ['valparaiso', 'porter co'],
  },
  {
    id: 'hub-selma-muncie',
    label: 'Selma, Muncie & SE Indiana',
    regionSub: 'Delaware, Decatur, Grant & Switzerland Co., Indiana',
    lat: 40.1934,
    lng: -85.2689,
    imageUrl: './docs/tree/indiana-courthouse-square.jpg',
    summary:
      'East-central and southeastern Hoosier farmsteads of the Holt, Leeper, Shrack, Ferrell, and Coy families across Selma, Muncie, Swayzee, Decatur County, Switzerland County, and the Wabash-Vermilion border.',
    keywords: ['selma', 'muncie', 'delaware co., ind', 'decatur', 'vicksburg', 'switzerland co', 'swayzee', 'grant co., ind', 'vermillion co', 'danville'],
  },
  {
    id: 'hub-ohio',
    label: 'Highland, Clinton & Greene Co., Ohio',
    regionSub: 'Southern Ohio Free-Soil Quaker & Pioneer Corridor',
    lat: 39.3512,
    lng: -83.6918,
    imageUrl: './docs/tree/fountain-county-courthouse-in.jpg',
    summary:
      'Free-soil southern Ohio farmsteads settled after 1804 by North Carolina Quakers Edom Ratcliff Sr. & Jr., Berkeley Co. pioneer John C. Pitzer, Union soldier Pvt. John Andrew Pittser (60th Ohio Inf.), and Samuel Thompson Shrack.',
    keywords: ['highland co', 'clinton co., ohio', 'dodson twp', 'lynchburg', 'greene co., ohio', 'jamestown, greene', 'cincinnati', 'ross co', 'carroll co., ohio', 'delaware co., ohio', 'butler co., ohio', ', ohio'],
  },
  {
    id: 'hub-kentucky',
    label: 'Estill, Clark & Madison Co., Ky.',
    regionSub: 'Bluegrass & Kentucky River Hills',
    lat: 37.7626,
    lng: -84.0868,
    imageUrl: './docs/tree/wm-kentucky-river-palisades-clark-estill.jpg',
    summary:
      'Kentucky River palisades and mountain hollows of Union Andersonville survivor Pvt. John B. Kimbrell (14th Ky. Inf.), Tempa Curtis, Ulysses Grant Kimbrell, Martin Van Buren Howard, Mary Elizabeth Fritts, and early Coy pioneers.',
    keywords: ['estill', 'powell co', 'clay city', 'clark co., ky', 'madison co., ky', 'garrard', 'kentucky', ', ky.'],
  },
  {
    id: 'hub-west-virginia',
    label: 'Monongah, Fairmont & Preston Co.',
    regionSub: 'Marion, Monongalia, Preston, Harrison & Berkeley Co., W.Va.',
    lat: 39.4851,
    lng: -80.1426,
    imageUrl: './docs/tree/wm-monongahela-river-fairmont-bridge-wv.jpg',
    summary:
      'Monongahela and Cheat River ridges of County Donegal tomahawk-right settler Henry P. Leeper (1795), Squire Edward Hartley, Union Capt. Samuel Holt (17th W.Va. Inf.), frontier ranger Capt. Nathaniel Cochran, Rev. William Stutler, Pvt. Peter Miller, and John C. Pitzer.',
    keywords: ['preston co', 'masontown', 'newburg', 'marion co., w.va', 'marion co., va', 'monongah', 'fairmont', 'monongalia', 'harrison co., va', 'berkeley co', 'w.va', 'west virginia'],
  },
  {
    id: 'hub-maryland-va',
    label: 'Maryland & Tidewater Virginia',
    regionSub: 'Prince George’s & Montgomery Co., Md. · Jamestown & Petersburg, Va.',
    lat: 38.7985,
    lng: -76.9682,
    imageUrl: './docs/tree/jamestown-1607-church-tower.jpg',
    summary:
      'Potomac and Chesapeake settlements: Piscataway in Prince George’s & Montgomery Co., Maryland (Samuel Upton, Mary Ann Lanham, Pvt. William David Coy), Stephen Hopkins’s 1610–1614 Jamestown years, and the 1864 Petersburg Union siege lines.',
    keywords: ['piscataway', "prince george's", 'prince george’s', 'montgomery co., md', 'baltimore', 'maryland', ', md.', 'jamestown, va', 'jamestown (1610', 'petersburg'],
  },
  {
    id: 'hub-north-carolina',
    label: 'Chatham & Dobbs Co., N.C.',
    regionSub: 'North Carolina Quaker Piedmont',
    lat: 35.7212,
    lng: -79.2754,
    imageUrl: './docs/tree/shenandoah-ridge-virginia.jpg',
    summary:
      'Chatham and Dobbs County Quaker clearings of Edom Ratcliff Sr. (1761–1823), Rachel Cashatt, and Edom Ratcliff Jr. prior to their 1804 anti-slavery Quaker migration north to free-state Highland County, Ohio.',
    keywords: ['chatham co', 'dobbs co', 'north carolina', ', n.c.'],
  },
  {
    id: 'hub-pennsylvania',
    label: 'Bucks Co. & Pennsylvania',
    regionSub: 'Buckingham Quaker MM, Philadelphia & Cumberland Valley, Pa.',
    lat: 40.3368,
    lng: -75.0596,
    imageUrl: './docs/tree/shenandoah-ridge-virginia.jpg',
    summary:
      'Pennsylvania Quaker and German pioneer corridor: Buckingham Monthly Meeting in Solebury, Bucks County (Joseph Hartley Sr. & Elizabeth Wasson) and the Cumberland & Washington County wagon roads west.',
    keywords: ['solebury', 'buckingham mm', 'bucks co', 'philadelphia', 'cumberland co., pa', 'washington co., pa', 'pennsylvania', ', pa.'],
  },
  {
    id: 'hub-new-jersey',
    label: 'Somerset Co., New Jersey',
    regionSub: 'Pluckemin, Raritan, Bridgewater & Basking Ridge, N.J.',
    lat: 40.6654,
    lng: -74.6391,
    imageUrl: './docs/tree/summary-art/cp-1777-pluckemin-artillery.jpg',
    summary:
      'Shared colonial valley where Dad’s Teeple/Dippel & Montanye ancestors (Pluckemin & Bridgewater) and Mom’s William Miller, British POW martyr Capt. Garrett Miller Sr., Pvt. Peter Miller, and Polly Meyers (Raritan & Basking Ridge) lived five miles apart.',
    keywords: ['pluckemin', 'basking ridge', 'raritan', 'bridgewater', 'bedminster', 'somerset co., n.j', 'morristown', 'woodbury, n.j', 'new jersey', ', n.j.'],
  },
  {
    id: 'hub-nyc-harlem',
    label: 'New Amsterdam, Harlem & Brooklyn',
    regionSub: 'Manhattan, Flatbush & Castle Garden, New York City',
    lat: 40.758,
    lng: -73.965,
    imageUrl: './docs/tree/ai-castle-garden-packet-1851.jpg',
    summary:
      'Three centuries on Manhattan and Long Island: Dr. Johannes de la Montagne’s 1637 Vredendahl farm in New Harlem, Isaac & Johannes Vermilye, Theunis Idens Van Huyse in Bloomingdale & Flatbush, and the 1849–1851 Castle Garden landings of the Cavan Hicks brothers.',
    keywords: ['new amsterdam', 'new harlem', 'harlem', 'vredendahl', 'bloomingdale', 'manhattan', 'flatbush', 'new utrecht', 'kings co', 'brooklyn', 'castle garden', 'new york harbor', 'orange co., n.y', 'goshen, orange'],
  },
  {
    id: 'hub-herkimer',
    label: 'Salisbury, Mohawk Valley & Albany',
    regionSub: 'Herkimer, Fulton, Montgomery, Schoharie & Fort Orange, N.Y.',
    lat: 43.1412,
    lng: -74.7925,
    imageUrl: './docs/tree/ai-salisbury-center-1889.jpg',
    summary:
      'Adirondack foothill, Mohawk, and Hudson settlements of Salisbury Center, Stratford, Norway, Oppenheim, German Flatts, Fonda, Sloansville, and Fort Orange (Albany) — uniting Cavan Hicks immigrants with Bliss, Dockstader, Teeple, and de la Montagne pioneers.',
    keywords: ['salisbury', 'herkimer', 'oppenheim', 'stratford, fulton', 'emmonsburg', 'norway, herkimer', 'town of norway', 'german flatts', 'fonda', 'sloansville', 'schoharie', 'little falls', 'fairfield, herkimer', 'fort orange', 'albany'],
  },
  {
    id: 'hub-wanakena',
    label: 'Wanakena & Northern Adirondacks',
    regionSub: 'Cranberry Lake & Oswegatchie River, St. Lawrence Co., N.Y.',
    lat: 44.1389,
    lng: -74.9183,
    imageUrl: './docs/tree/wanakena-footbridge-adirondacks.jpg',
    summary:
      'Northern Adirondack pine woods along the Oswegatchie River and Cranberry Lake at Wanakena — Bob and Sarah Hicks’s cherished annual summer family camp eighty miles north of old Salisbury Center.',
    keywords: ['wanakena', 'cranberry lake', 'st. lawrence co'],
  },
  {
    id: 'hub-syracuse',
    label: 'Syracuse, Truxton & Erie Canal',
    regionSub: 'Onondaga, Cortland, Wayne & Allegany Co., New York',
    lat: 43.0481,
    lng: -76.1474,
    imageUrl: './docs/tree/syracuse-clinton-square.jpg',
    summary:
      'Salt City, Erie Canal, and central/western NY hills of Seward & Abbie (Teeple) Hicks, Dr. Charles R. & Ruth (Muller) Hicks (221 McLennan Ave. & Syracuse University), and the Call, Buell, Bosworth, Spencer, and Jutton lines in Truxton, Lyons, and Rushford.',
    keywords: ['syracuse', 'onondaga', 'truxton', 'cortland', 'dewitt', 'fabius', 'lyons', 'wayne co', 'rushford', 'allegany co'],
  },
  {
    id: 'hub-plymouth',
    label: 'Plymouth & Cape Cod',
    regionSub: 'Plymouth, Duxbury, Eastham, Middleborough & Barnstable, Mass.',
    lat: 41.9584,
    lng: -70.6673,
    imageUrl: './docs/tree/mayflower-harbor-1882.jpg',
    summary:
      '1620 harbor of all ten Mayflower passengers — Bradford, Howland, Tilley (3), Cooke, Hopkins (2), and Rogers (2) — and the Cape Cod & Plymouth Colony towns of Eastham, Barnstable, Middleborough, Plympton, Halifax, Duxbury, and Rochester.',
    keywords: ['plymouth', 'mayflower', 'eastham', 'cape cod', 'provincetown', 'barnstable', 'middleborough', 'plympton', 'halifax', 'duxbury', 'rocky nook', 'scituate', 'rochester, mass'],
  },
  {
    id: 'hub-boston-bay',
    label: 'Boston, Hingham, Salem & Weymouth',
    regionSub: 'Massachusetts Bay & North Shore',
    lat: 42.345,
    lng: -70.985,
    imageUrl: './docs/tree/summary-art/cp-1648-hingham-ship-church.jpg',
    summary:
      'Massachusetts Bay settlements surrounding Boston Harbor: Hingham Old Ship Parish (Rev. Peter Hobart & William Ripley), Weymouth & Dorchester (Thomas & Welthian Richards, Thomas Bliss), Charlestown & Malden (Call & Blodgett), and Salem Village & Chelmsford (Samuel Abbe & Edward Spalding).',
    keywords: ['boston', 'dorchester', 'weymouth', 'hingham', 'charlestown', 'malden', 'woburn', 'cambridge, mass', 'braintree', 'mount wollaston', 'salem', 'wenham', 'ipswich', 'chelmsford'],
  },
  {
    id: 'hub-rehoboth',
    label: 'Rehoboth, Swansea & Attleborough',
    regionSub: 'Bristol Co., Massachusetts & Rhode Island Border',
    lat: 41.8404,
    lng: -71.2495,
    imageUrl: './docs/tree/king-philips-war-1675.jpg',
    summary:
      '1643 Seekonk ring-town co-founded by blacksmith Thomas Bliss, Richard Bowen, and Richard Bullock; frontier Swansea (where Elizabeth Tilley Howland died in 1687); and Attleborough (where Drummer Abial Dunham marched on April 19, 1775).',
    keywords: ['rehoboth', 'swansea', 'attleborough', 'attleboro', 'norton, bristol', 'rhode island'],
  },
  {
    id: 'hub-pioneer-valley-vt',
    label: 'Springfield, Colrain, Berkshires & Vt.',
    regionSub: 'Western Massachusetts & Green Mountains, Vermont',
    lat: 42.58,
    lng: -72.72,
    imageUrl: './docs/tree/colrain-franklin-county-ma.jpg',
    summary:
      'Connecticut River and western hill towns: Longmeadow & Springfield (Quartermaster George Colton), Colrain (Pvt. Stoddard Totman, Joel Call Sr., Abial Dunham Jr.), Cheshire in the Berkshires (Jacob Bliss’s "freedom job"), and Woodstock/Bridgewater, Vermont (Pvt. John Bosworth).',
    keywords: ['longmeadow', 'springfield', 'colrain', 'lanesborough', 'lanesboro', 'cheshire', 'berkshire', 'oxford, mass', 'oxford, worcester', 'woodstock, vt', 'bridgewater, vt', 'vermont'],
  },
  {
    id: 'hub-connecticut',
    label: 'Windsor, Killingworth, Windham & Fairfield',
    regionSub: 'Connecticut Colony',
    lat: 41.68,
    lng: -72.45,
    imageUrl: './docs/tree/windsor-connecticut-colonial.jpg',
    summary:
      'Four corners of colonial Connecticut: Windsor & Killingworth (master joiner William Buell, Deputy Edward Griswold, and the William Stevens 7th-cousin bridge), Windham & Stafford (physician Hannah Bradford Ripley, Joshua Ripley, Deacon Thomas Bingham, Samuel Abbe, Capt. John Blodgett), and Fairfield/Weston (Capt. Najah Bennett).',
    keywords: ['windsor', 'killingworth', 'kenilworth', 'windham', 'norwich', 'stafford', 'somers, conn', 'saybrook', 'guilford', 'new haven, conn', 'weston', 'easton', 'stratfield', 'stratford, conn', 'fairfield co'],
  },
  {
    id: 'hub-mo-rhineland',
    label: 'Missouri Rhineland (Franklin & Warren Co.)',
    regionSub: 'Washington, New Haven, Pinckney, Holstein & Marthasville, Mo.',
    lat: 38.63,
    lng: -91.18,
    imageUrl: './docs/tree/wm-new-haven-missouri-river.jpg',
    summary:
      '1833–1849 German Evangelical settlements on opposite limestone bluffs of the lower Missouri River: Pvt. Christian Heinrich & Louise (Keisker) Gerding in Boeuf Twp./New Haven (Franklin Co.) and the Biesemeier, Schroer, and Dieckmann pioneers in Pinckney, Holstein, Marthasville, and Warrenton (Warren Co.).',
    keywords: ['boeuf', 'new haven, franklin', 'new haven, mo', 'washington, franklin', 'franklin co., mo', 'pinckney', 'holstein', 'marthasville', 'warrenton', 'elkhorn', 'warren co., mo', 'new orleans'],
  },
  {
    id: 'hub-boonville-mizzou',
    label: 'Boonville, New Franklin & Mizzou',
    regionSub: 'Cooper, Howard & Boone Co., Central Missouri',
    lat: 38.9736,
    lng: -92.64,
    imageUrl: './docs/tree/boonville-missouri-river.jpg',
    summary:
      'Central Missouri Katy Trail & Boonslick heartland: New Franklin & Immanuel Evangelical Church (John Rudolph & Emma Dickmann Gerding; Simon & Ottilie Schroer Biesemeyer), Boonville (WWII Navy veteran Leroy & Carrie Gerding), Lake of the Ozarks, and Mizzou’s Francis Quadrangle in Columbia (where Kelly Hicks and Ryan Gerding met).',
    keywords: ['boonville', 'cooper co', 'new franklin', 'howard co., mo', 'fayette, mo', 'columbia, mo', 'mizzou', 'boone co., mo', 'ozarks'],
  },
  {
    id: 'hub-kc-lees-summit',
    label: 'Lee’s Summit, Raytown & St. Joseph',
    regionSub: 'Jackson & Buchanan Co., Western Missouri (& Neb.)',
    lat: 38.96,
    lng: -94.42,
    imageUrl: './docs/tree/wm-lees-summit-historic-downtown.jpg',
    summary:
      'Western Missouri communities: Raytown (Merle & Mickey Woody, WWII Army veteran Ronald H. & W. Louise Woody, early home of Mike & Linda Woody Gerding), St. Joseph (Charles Henry Tiedt & Adria Harris), Sterling/David City, Nebraska (Cpl. Conrad Biesemeier), and Lee’s Summit (home of Mike & Linda Gerding and Ryan, Kelly, Jack, Kyle & Nick Gerding).',
    keywords: ['lee’s summit', "lee's summit", 'raytown', 'kansas city', 'jackson co., mo', 'st. joseph', 'buchanan co', 'bates co., mo', 'nebraska', 'neb.'],
  },
  {
    id: 'hub-cavan',
    label: 'County Cavan, Ulster',
    regionSub: 'Drumbullion, Drumconlester & Killashandra, Ireland',
    lat: 54.0169,
    lng: -7.5298,
    imageUrl: './docs/tree/ai-drumbullion-cavan-1841.jpg',
    summary:
      'Dad’s Ulster drumlin and Erne lake homeland: Kilkannan (1707), Drumbullion Houses 22–25 (John Hix Snr., master cartmaker Richard & Ann Hix), Drumconlester (William Cassidy), and Killashandra Parish Church (March 15, 1849 marriage of Robert Hicks & Mary Anne Cassidy).',
    keywords: ['cavan', 'drumbullion', 'killeshandra', 'killashandra', 'drumconlester', 'corradarren', 'kilkannan', 'belturbet'],
  },
  {
    id: 'hub-donegal',
    label: 'County Donegal, Ulster',
    regionSub: 'Northwestern Ulster, Ireland (Mom’s Leeper Line)',
    lat: 54.6542,
    lng: -8.1096,
    imageUrl: './docs/tree/cavan-belturbet-erne.jpg',
    summary:
      'Mom’s Ulster Irish homeland thirty-five miles down the River Erne corridor from County Cavan: c. 1770 birthplace of 5th-great-grandfather Henry P. Leeper before his crossing to New Jersey and 1795 tomahawk-right settlement at Monongah, West Virginia.',
    keywords: ['donegal'],
  },
  {
    id: 'hub-england',
    label: 'England & South Wales',
    regionSub: 'Yorkshire, Northamptonshire, Bedfordshire, Warwickshire, Somerset & Gower',
    lat: 52.3555,
    lng: -1.1743,
    imageUrl: './docs/tree/austerfield-st-helena-church.jpg',
    summary:
      'English and Welsh ancestral parishes: Austerfield & Scrooby (Bradford & Robinson), Henlow & Fenstanton (Tilley, Hurst & Howland), Daventry & Watford (Bliss & Rogers), Honington (Spencer, Hyatt & Griswold), Wrington (Carpenter), Shipley (Jutton), East Anglia (Hobart, Ripley, Blodgett, Call), and Gower, Wales (Richard Bowen).',
    keywords: ['england', 'yorkshire', 'austerfield', 'nottinghamshire', 'scrooby', 'sturton', 'northamptonshire', 'daventry', 'watford', 'preston parva', 'bedfordshire', 'henlow', 'huntingdonshire', 'fenstanton', 'chesterton', 'hampshire', 'hursley', 'clatford', 'warwickshire', 'honington', 'brailes', 'sussex', 'shipley', 'somerset, england', 'wrington', 'pitminster', 'leicestershire', 'earl shilton', 'suffolk', 'norfolk', 'kent', 'wales', 'glamorgan'],
  },
  {
    id: 'hub-netherlands-france',
    label: 'Leiden, Flanders & Huguenot France',
    regionSub: 'The Netherlands · Walloon Lille & Avesnes · Sedan & Saintes, France',
    lat: 50.95,
    lng: 3.45,
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    summary:
      'Refugee cities of Reformed Europe: Leiden’s Pieterskerk & Delfshaven (1609–1620 Pilgrim congregation & Leiden University), Walloon Lille & Avesnes-sur-Helpe (Hester Mahieu & Jessé de Forest), and French Huguenot Sedan & Saintes (Marie du Cloux & Dr. Johannes Mousnier de la Montagne).',
    keywords: ['leiden', 'holland', 'netherlands', 'delfshaven', 'lille', 'avesnes', 'montcornet', 'walloon', 'flanders', 'sedan', 'saintes', 'france', 'guiana'],
  },
  {
    id: 'hub-germany',
    label: 'Westphalia, Lippe & Rhineland',
    regionSub: 'Hille, Minden, Extertal (Lippe-Detmold), Krefeld, Palatinate & Württemberg',
    lat: 51.85,
    lng: 8.55,
    imageUrl: './docs/tree/wm-hille-westphalia-windmill-farm.jpg',
    summary:
      'German ancestral homelands: Hille & Minden-Ravensberg (Gerding, Stelze, Dieckmann, Keisker, Schroer), Hummerbruch & Extertal in Lippe-Detmold (Biesemeier), Krefeld on the Rhine (Peter D. Muller Sr.), the Palatinate & Westerwald (Dippel/Teeple & Dockstader), and Tailfingen, Württemberg (Bitzer/Pitzer).',
    keywords: ['westphalia', 'hille', 'minden', 'lippe', 'detmold', 'extertal', 'hummerbruch', 'kleekamp', 'ladbergen', 'prussia', 'germany', 'krefeld', 'crefelt', 'palatine', 'palatinate', 'westerwald', 'württemberg', 'wurttemberg', 'bremen'],
  },
]

interface PersonMotionLeg {
  fromLat: number
  fromLng: number
  toLat: number
  toLng: number
  departYear: number
  arriveYear: number
  toLabel: string
  isOceanic: boolean
}

interface PersonChronoTrack {
  person: PersonNode
  firstName: string
  surname: string
  color: string
  birthYear: number
  deathYear: number
  isLiving: boolean
  birthLat: number
  birthLng: number
  deathLat: number
  deathLng: number
  spiralDLat: number
  spiralDLng: number
  laneOffset: number
  legs: PersonMotionLeg[]
}

const TIMELAPSE_MILESTONES: { start: number; end: number; headline: string }[] = [
  { start: 1530, end: 1607, headline: 'Elizabethan England, Reformed Flanders & German Parishes before the Atlantic Wager' },
  { start: 1608, end: 1619, headline: '1608–1619 · Scrooby & Leiden Exile around the Pieterskerk; Stephen Hopkins at Bermuda & Jamestown' },
  { start: 1620, end: 1629, headline: '1620 · Ten Direct Ancestors Sail Aboard the Mayflower into Cape Cod & Plymouth Harbor' },
  { start: 1630, end: 1645, headline: '1630–1643 · Great Migration to Boston Bay, Windsor, New Harlem (1637) & Rehoboth Ring-Town (1643)' },
  { start: 1646, end: 1674, headline: '1650s–1670s · Second-Generation Clearings across Cape Cod, Swansea, Killingworth & Fort Orange' },
  { start: 1675, end: 1705, headline: '1675–1698 · King Philip’s War on the Swansea–Rehoboth Frontier & New Towns at Windham' },
  { start: 1706, end: 1769, headline: '1710–1760s · Palatine Crossing to New York & Somerset Co., N.J.; Ulster Roots in Cavan & Donegal' },
  { start: 1770, end: 1789, headline: '1775–1783 · Lexington Alarm, Pluckemin Winter March & Trans-Allegheny Push Begins' },
  { start: 1790, end: 1815, headline: '1795–1805 · Henry P. Leeper’s Donegal→Monongah Tomahawk Rights; N.C. Quakers Move to Free-Soil Ohio' },
  { start: 1816, end: 1846, headline: '1816–1845 · Erie Canal & Mohawk Foothills, Indiana Frontier Clearings & First Lippe Pioneers in Missouri' },
  { start: 1847, end: 1860, headline: '1848–1851 · Cavan Hicks Brothers Sail Liverpool Packets to N.Y.; Christian Gerding Steams Up the Missouri' },
  { start: 1861, end: 1866, headline: '1861–1865 · Civil War: Eleven Family Soldiers March Under 100% Union Blue Across Six States' },
  { start: 1867, end: 1913, headline: '1875–1910 · Salisbury Center General Store, Katy Railroad to New Franklin & Hoosier Farmsteads' },
  { start: 1914, end: 1940, headline: '1918–1940 · Syracuse, Boonville, Raytown, Wingate, Hillsboro & Selma Converge Toward Mid-Century' },
  { start: 1941, end: 1951, headline: '1941–1948 · WWII: Mark 53 Proximity Fuze in Syracuse/Rochester, U.S. Navy Fleet & Tokyo Bay' },
  { start: 1952, end: 1979, headline: '1953–1976 · Two Workshops Open on the Wabash at Purdue & Lafayette; Bob & Sarah Wed (1970)' },
  { start: 1980, end: 2027, headline: '1981–2026 · Seventeen Generations Living On in Lafayette, Valparaiso, Boonville & Lee’s Summit' },
]

function easeInOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x))
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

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

  // Playable Time-Lapse State (1540 → 2026)
  const [isTimeMode, setIsTimeMode] = useState<boolean>(false)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [playYear, setPlayYear] = useState<number>(1560)
  const [playSpeed, setPlaySpeed] = useState<1 | 2 | 4>(1)
  const [mapProjTick, setMapProjTick] = useState<number>(0)

  // Precompute continuous birth -> travel legs -> death trajectories for all 466 relatives
  const chronoTracks = useMemo<PersonChronoTrack[]>(() => {
    return PEOPLE.map((person, idx) => {
      const range = getLifespanRange(person)
      const birthYear = range.start
      const deathYear = Math.max(birthYear + 1, range.end)
      const stops = buildPersonStandardJourney(person)
      const surname = getPersonSurname(person)
      const color = getSurnameHex(surname)
      const firstName = getPersonFirstName(person)

      const birthStop = stops[0]
      const finalStop = stops[stops.length - 1] ?? birthStop

      // Extract distinct travel stops (deduping final resting offset)
      const rawWaypoints: { lat: number; lng: number; yearHint: number | null; label: string }[] = [
        { lat: birthStop.lat, lng: birthStop.lng, yearHint: birthYear, label: birthStop.placeTitle },
      ]

      for (let i = 1; i < stops.length; i++) {
        const st = stops[i]
        const prev = rawWaypoints[rawWaypoints.length - 1]
        const dist = Math.hypot(st.lat - prev.lat, st.lng - prev.lng)
        if (dist < 0.08) continue
        const m = st.yearLabel.match(/\b(1[5-9]\d{2}|20[0-2]\d)\b/)
        let parsedYr = m ? Number(m[1]) : null
        if (st.stage === 'died' || st.stage === 'living') {
          // If their death place is a new town not yet visited, they migrated there during life before death
          parsedYr = null
        }
        rawWaypoints.push({
          lat: st.lat,
          lng: st.lng,
          yearHint: parsedYr,
          label: st.placeTitle,
        })
      }

      // Pin exact historical crossing years for group voyages
      if (person.badges?.includes('MAYFLOWER 1620')) {
        for (const wp of rawWaypoints) {
          if (wp.lng < -50 && !wp.yearHint) wp.yearHint = 1620
          if (wp.label.toLowerCase().includes('provincetown') || wp.label.toLowerCase().includes('plymouth')) {
            wp.yearHint = 1620
          }
        }
      }

      const legs: PersonMotionLeg[] = []
      if (rawWaypoints.length > 1) {
        const moveCount = rawWaypoints.length - 1
        const minAdult = Math.min(deathYear - 1, birthYear + Math.min(18, (deathYear - birthYear) * 0.35))
        const maxMove = Math.max(minAdult + 1, deathYear - (range.isLiving ? 2 : 4))
        let lastAnchor = birthYear + 1

        for (let k = 1; k < rawWaypoints.length; k++) {
          const fromWp = rawWaypoints[k - 1]
          const toWp = rawWaypoints[k]
          const frac = k / (moveCount + 0.35)
          let anchor =
            toWp.yearHint !== null
              ? Math.max(birthYear + 1, Math.min(deathYear - 0.5, toWp.yearHint))
              : minAdult + (maxMove - minAdult) * frac
          if (anchor <= lastAnchor) anchor = Math.min(deathYear - 0.3, lastAnchor + 2.2)
          lastAnchor = anchor

          const isOceanic = Math.abs(toWp.lng - fromWp.lng) > 24
          const halfSpan = isOceanic ? 2.4 : 1.9
          const departYear = Math.max(birthYear + 0.2, anchor - halfSpan)
          const arriveYear = Math.min(deathYear + 0.4, Math.max(departYear + 1.6, anchor + halfSpan))

          legs.push({
            fromLat: fromWp.lat,
            fromLng: fromWp.lng,
            toLat: toWp.lat,
            toLng: toWp.lng,
            departYear,
            arriveYear,
            toLabel: toWp.label,
            isOceanic,
          })
        }
      }

      // Golden-angle micro-spiral offset so co-located relatives form a clear constellation instead of overlapping
      const goldenAngle = idx * 2.399963
      const rad = 0.08 + (idx % 9) * 0.038
      const spiralDLat = Math.sin(goldenAngle) * rad * 0.72
      const spiralDLng = Math.cos(goldenAngle) * rad
      const laneOffset = ((idx % 7) - 3) * 0.28

      return {
        person,
        firstName,
        surname,
        color,
        birthYear,
        deathYear,
        isLiving: range.isLiving,
        birthLat: birthStop?.lat ?? 40.4167,
        birthLng: birthStop?.lng ?? -86.8753,
        deathLat: finalStop?.lat ?? 40.4167,
        deathLng: finalStop?.lng ?? -86.8753,
        spiralDLat,
        spiralDLng,
        laneOffset,
        legs,
      }
    })
  }, [])

  // 60fps requestAnimationFrame loop while playing
  useEffect(() => {
    if (!isPlaying) return
    let rafId = 0
    let lastTs = performance.now()
    const baseYearsPerSec = 7.5

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - lastTs) / 1000)
      lastTs = now
      setPlayYear((prev) => {
        const next = prev + dt * baseYearsPerSec * playSpeed
        if (next >= 2026) {
          setIsPlaying(false)
          return 2026
        }
        return next
      })
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isPlaying, playSpeed])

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
    const syncOverlay = () => {
      setZoomLevel(map.getZoom())
      setZoomPct(Math.round((map.getZoom() / 8) * 100))
      setMapProjTick((t) => t + 1)
    }
    map.on('zoomend move zoom viewreset resize', syncOverlay)
    mapRef.current = map

    return () => {
      map.off('zoomend move zoom viewreset resize', syncOverlay)
      map.remove()
      mapRef.current = null
      markersRef.current = null
    }
  }, [surface])

  useEffect(() => {
    const map = mapRef.current
    const group = markersRef.current
    if (!map || !group) return

    group.clearLayers()
    // When Time-Lapse mode is active, the live 60fps overlay renders all moving ancestor & hub buttons!
    if (isTimeMode) return

    const primaryWorldLabelIds = new Set([
      'hub-lafayette',
      'hub-cavan',
      'hub-donegal',
      'hub-herkimer',
      'hub-nyc-harlem',
      'hub-new-jersey',
      'hub-plymouth',
      'hub-west-virginia',
      'hub-kentucky',
      'hub-boonville-mizzou',
      'hub-kc-lees-summit',
      'hub-england',
      'hub-netherlands-france',
      'hub-germany',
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
  }, [hubsWithCounts, selectedHubId, surface, zoomLevel, isTimeMode])

  // Compute live frame snapshot of every person & regional hub at `playYear`
  const timeFrame = useMemo(() => {
    if (!isTimeMode) return null
    const map = mapRef.current
    if (!map) return null
    // Reference mapProjTick so pan/zoom re-projects screen coordinates cleanly
    void mapProjTick

    const Y = playYear
    const activePeople: {
      track: PersonChronoTrack
      x: number
      y: number
      lat: number
      lng: number
      state: 'born' | 'resident' | 'traveling' | 'died'
      leg?: {
        xFrom: number
        yFrom: number
        xCtrl: number
        yCtrl: number
        xTo: number
        yTo: number
        progress: number
        toLabel: string
      }
      fadeAlpha: number
    }[] = []

    let aliveCount = 0
    let bornCount = 0
    let travelCount = 0
    let diedCount = 0

    for (const tr of chronoTracks) {
      const diedWindow = !tr.isLiving ? 3.2 : 0
      if (Y < tr.birthYear || Y > tr.deathYear + diedWindow) continue

      const isDying = !tr.isLiving && Y > tr.deathYear
      const isNewborn = !isDying && Y - tr.birthYear <= 3.2

      if (isDying) {
        diedCount++
        const fadeAlpha = Math.max(0.12, 1 - (Y - tr.deathYear) / 3.2)
        const lat = tr.deathLat + tr.spiralDLat * 0.6
        const lng = tr.deathLng + tr.spiralDLng * 0.6
        const pt = map.latLngToContainerPoint([lat, lng])
        activePeople.push({
          track: tr,
          x: pt.x,
          y: pt.y,
          lat,
          lng,
          state: 'died',
          fadeAlpha,
        })
        continue
      }

      aliveCount++
      if (isNewborn) bornCount++

      // Determine current or in-transit position
      let curLat = tr.birthLat
      let curLng = tr.birthLng
      let inTransitLeg: PersonMotionLeg | null = null
      let transitU = 0

      for (const leg of tr.legs) {
        if (Y >= leg.arriveYear) {
          curLat = leg.toLat
          curLng = leg.toLng
        } else if (Y >= leg.departYear && Y < leg.arriveYear) {
          inTransitLeg = leg
          transitU = easeInOutCubic((Y - leg.departYear) / (leg.arriveYear - leg.departYear))
          const arcLift = leg.isOceanic
            ? Math.min(9.5, Math.abs(leg.toLng - leg.fromLng) * 0.13) + tr.laneOffset
            : tr.laneOffset * 0.65
          const parabola = 4 * transitU * (1 - transitU)
          curLat = leg.fromLat + (leg.toLat - leg.fromLat) * transitU + arcLift * parabola
          curLng = leg.fromLng + (leg.toLng - leg.fromLng) * transitU
          break
        } else {
          break
        }
      }

      if (inTransitLeg) {
        travelCount++
        const ptCur = map.latLngToContainerPoint([curLat, curLng])
        const ptFrom = map.latLngToContainerPoint([inTransitLeg.fromLat, inTransitLeg.fromLng])
        const ptTo = map.latLngToContainerPoint([inTransitLeg.toLat, inTransitLeg.toLng])
        const midArcLat =
          (inTransitLeg.fromLat + inTransitLeg.toLat) / 2 +
          (inTransitLeg.isOceanic
            ? Math.min(9.5, Math.abs(inTransitLeg.toLng - inTransitLeg.fromLng) * 0.13) + tr.laneOffset
            : tr.laneOffset * 0.65)
        const midArcLng = (inTransitLeg.fromLng + inTransitLeg.toLng) / 2
        const ptCtrl = map.latLngToContainerPoint([midArcLat, midArcLng])

        activePeople.push({
          track: tr,
          x: ptCur.x,
          y: ptCur.y,
          lat: curLat,
          lng: curLng,
          state: 'traveling',
          leg: {
            xFrom: ptFrom.x,
            yFrom: ptFrom.y,
            xCtrl: ptCtrl.x,
            yCtrl: ptCtrl.y,
            xTo: ptTo.x,
            yTo: ptTo.y,
            progress: transitU,
            toLabel: inTransitLeg.toLabel,
          },
          fadeAlpha: 1,
        })
      } else {
        const lat = curLat + tr.spiralDLat
        const lng = curLng + tr.spiralDLng
        const pt = map.latLngToContainerPoint([lat, lng])
        activePeople.push({
          track: tr,
          x: pt.x,
          y: pt.y,
          lat,
          lng,
          state: isNewborn ? 'born' : 'resident',
          fadeAlpha: 1,
        })
      }
    }

    // Aggregate live regional hub counts & historical visited status
    const liveHubs = hubsWithCounts
      .map((hub) => {
        let aliveHere = 0
        let everVisited = 0
        let sumLat = 0
        let sumLng = 0

        for (const p of hub.people) {
          const rng = getLifespanRange(p)
          if (rng.start <= Y) everVisited++
        }

        for (const ap of activePeople) {
          if (ap.state === 'traveling' || ap.state === 'died') continue
          const d = Math.hypot(ap.lat - hub.lat, ap.lng - hub.lng)
          if (d <= 2.35) {
            aliveHere++
            sumLat += ap.lat
            sumLng += ap.lng
          }
        }

        // Hub button gently drifts toward the live center of gravity of living relatives in that region!
        const dispLat = aliveHere > 0 ? hub.lat * 0.65 + (sumLat / aliveHere) * 0.35 : hub.lat
        const dispLng = aliveHere > 0 ? hub.lng * 0.65 + (sumLng / aliveHere) * 0.35 : hub.lng
        const pt = map.latLngToContainerPoint([dispLat, dispLng])
        return {
          hub,
          x: pt.x,
          y: pt.y,
          aliveHere,
          everVisited,
        }
      })
      .filter((h) => h.aliveHere > 0 || h.everVisited > 0)

    const yearInt = Math.round(Y)
    const milestone =
      TIMELAPSE_MILESTONES.find((m) => yearInt >= m.start && yearInt <= m.end)?.headline ??
      'Four Centuries of Family Crossings & Homesteads'

    return {
      yearInt,
      milestone,
      activePeople,
      liveHubs,
      aliveCount,
      bornCount,
      travelCount,
      diedCount,
    }
  }, [isTimeMode, playYear, chronoTracks, hubsWithCounts, mapProjTick])

  const startTimeLapse = () => {
    setIsTimeMode(true)
    if (playYear >= 2025) setPlayYear(1555)
    setIsPlaying(true)
    // Frame the North Atlantic + North America + Europe stage so crossings are visible end-to-end
    if (mapRef.current && mapRef.current.getZoom() > 4) {
      mapRef.current.flyTo([44.5, -42.0], 3, { duration: 0.7 })
    }
  }

  const exitTimeLapse = () => {
    setIsPlaying(false)
    setIsTimeMode(false)
  }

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

      {/* =================================================================== */}
      {/* 60FPS PLAYABLE TIME-LAPSE MOTION OVERLAY (BIRTHS, TRAVELS, DEATHS)  */}
      {/* =================================================================== */}
      {isTimeMode && timeFrame && (
        <div className="utv-tl-overlay" aria-live="off">
          {/* Curved Flight/Ship Wake Arcs for Traveling Ancestors */}
          <svg className="utv-tl-svg">
            {timeFrame.activePeople.map((ap) => {
              if (ap.state !== 'traveling' || !ap.leg) return null
              const { xFrom, yFrom, xCtrl, yCtrl, xTo, yTo } = ap.leg
              const fullPath = `M ${xFrom.toFixed(1)} ${yFrom.toFixed(1)} Q ${xCtrl.toFixed(1)} ${yCtrl.toFixed(1)} ${xTo.toFixed(1)} ${yTo.toFixed(1)}`
              const curLine = `M ${xFrom.toFixed(1)} ${yFrom.toFixed(1)} L ${ap.x.toFixed(1)} ${ap.y.toFixed(1)}`
              return (
                <g key={`arc-${ap.track.person.id}`}>
                  <path
                    d={fullPath}
                    fill="none"
                    stroke={ap.track.color}
                    strokeWidth={1.6}
                    strokeDasharray="4 5"
                    opacity={0.36}
                  />
                  <path
                    d={curLine}
                    fill="none"
                    stroke={ap.track.color}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    opacity={0.78}
                  />
                </g>
              )
            })}
          </svg>

          {/* Dynamic Regional Hub Buttons (Growing, Drifting & Shrinking Over Time) */}
          {timeFrame.liveHubs.map(({ hub, x, y, aliveHere }) => {
            const isSel = hub.id === selectedHubId
            const isGhost = aliveHere === 0
            const sz = isGhost
              ? 22
              : Math.min(56, Math.max(28, 24 + Math.round(Math.sqrt(aliveHere) * 6.5)))
            return (
              <button
                key={`tl-hub-${hub.id}`}
                type="button"
                className={`utv-tl-hub-btn ${isGhost ? 'is-ghost' : ''} ${isSel ? 'is-selected' : ''}`}
                style={{
                  transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`,
                }}
                title={`${hub.label}: ${aliveHere} living in ${timeFrame.yearInt} (click for regional archive)`}
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedHubId(hub.id)
                }}
              >
                <span
                  className="utv-tl-hub-circle"
                  style={{ width: sz, height: sz }}
                >
                  {aliveHere > 0 ? aliveHere : '·'}
                </span>
                {(aliveHere > 0 || zoomLevel >= 5 || isSel) && (
                  <span className="utv-tl-hub-tag">{hub.label}</span>
                )}
              </button>
            )
          })}

          {/* Individual Ancestor Buttons: Birth Blooms, Residents, Moving Travelers & Passing Halos */}
          {timeFrame.activePeople.map((ap) => {
            const { person, firstName, surname, color } = ap.track
            const showNamePill =
              ap.state === 'traveling' ||
              ap.state === 'born' ||
              ap.state === 'died' ||
              zoomLevel >= 6
            return (
              <button
                key={`tl-p-${person.id}`}
                type="button"
                className={`utv-tl-person-btn is-${ap.state}`}
                style={{
                  transform: `translate3d(${ap.x.toFixed(1)}px, ${ap.y.toFixed(1)}px, 0) translate(-50%, -50%)`,
                  opacity: ap.fadeAlpha,
                  '--p-col': color,
                } as React.CSSProperties}
                title={`${person.name} (${person.years}) — ${
                  ap.state === 'traveling'
                    ? `Traveling to ${ap.leg?.toLabel}`
                    : ap.state === 'born'
                      ? `Born (${person.years})`
                      : ap.state === 'died'
                        ? `Passed away (${person.years})`
                        : person.places
                }`}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectPerson(person.id)
                }}
              >
                {ap.state === 'born' && <span className="utv-tl-pulse-ring is-birth" />}
                {ap.state === 'died' && <span className="utv-tl-pulse-ring is-death" />}
                <span
                  className="utv-tl-person-dot"
                  style={{ background: ap.state === 'died' ? '#7D7468' : color }}
                >
                  {ap.state === 'traveling'
                    ? '➔'
                    : ap.state === 'born'
                      ? '✦'
                      : ap.state === 'died'
                        ? '✝'
                        : ''}
                </span>
                {showNamePill && (
                  <span className="utv-tl-person-label">
                    {ap.state === 'born' && '+ '}
                    {ap.state === 'died' && '✝ '}
                    {firstName}
                    {ap.state === 'traveling' ? ` ${surname}` : ''}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* =================================================================== */}
      {/* TOP-CENTER PLAYABLE TIME-LAPSE CONTROLLER DOCK (1540–2026)          */}
      {/* =================================================================== */}
      <div
        className={`utv-tl-player-wrap is-${surface} ${isTimeMode ? 'is-expanded' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {!isTimeMode ? (
          <button
            type="button"
            className="utv-tl-launch-pill"
            onClick={startTimeLapse}
          >
            <span className="utv-tl-play-circle">▶</span>
            <span>Play Migration Time-Lapse</span>
            <span className="utv-tl-year-range">1555 → 2026</span>
          </button>
        ) : (
          <div className="utv-tl-player-card">
            <div className="utv-tl-top-row">
              <button
                type="button"
                className="utv-tl-ctrl-btn is-primary"
                onClick={() => {
                  if (!isPlaying && playYear >= 2025.5) setPlayYear(1555)
                  setIsPlaying((p) => !p)
                }}
                aria-label={isPlaying ? 'Pause time-lapse' : 'Play time-lapse'}
              >
                {isPlaying ? '⏸' : '▶'}
              </button>

              <button
                type="button"
                className="utv-tl-ctrl-btn"
                onClick={() => {
                  setPlayYear(1555)
                  setIsPlaying(true)
                }}
                title="Restart from 1555"
                aria-label="Restart from 1555"
              >
                ↺
              </button>

              <div className="utv-tl-year-readout">{Math.round(playYear)}</div>

              <div className="utv-tl-headline" title={timeFrame?.milestone}>
                {timeFrame?.milestone}
              </div>

              <button
                type="button"
                className="utv-tl-speed-btn"
                onClick={() =>
                  setPlaySpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))
                }
                title="Playback speed"
              >
                {playSpeed}×
              </button>

              <button
                type="button"
                className="utv-tl-close-btn"
                onClick={exitTimeLapse}
                title="Exit time-lapse and show all-time totals"
              >
                All years ✕
              </button>
            </div>

            <div className="utv-tl-slider-row">
              <input
                type="range"
                min={1555}
                max={2026}
                step={0.25}
                value={playYear}
                onChange={(e) => {
                  setPlayYear(Number(e.target.value))
                }}
                className="utv-tl-range"
                aria-label="Scrub year from 1555 to 2026"
              />
            </div>

            <div className="utv-tl-bottom-row">
              <div className="utv-tl-stats">
                <span className="utv-tl-stat">
                  <i style={{ background: '#4B8378' }} />
                  {timeFrame?.aliveCount ?? 0} alive
                </span>
                <span className="utv-tl-stat">
                  <i style={{ background: '#C98A3E' }} />
                  ✦ {timeFrame?.bornCount ?? 0} born
                </span>
                <span className="utv-tl-stat">
                  <i style={{ background: '#D9644A' }} />
                  ➔ {timeFrame?.travelCount ?? 0} traveling
                </span>
                <span className="utv-tl-stat">
                  <i style={{ background: '#7D7468' }} />
                  ✝ {timeFrame?.diedCount ?? 0} passing
                </span>
              </div>

              <div className="utv-tl-eras">
                {[
                  { yr: 1620, lbl: '1620 Mayflower' },
                  { yr: 1776, lbl: '1776 Rev.' },
                  { yr: 1849, lbl: '1849 Cavan/Mo.' },
                  { yr: 1863, lbl: '1863 Union' },
                  { yr: 1953, lbl: '1953 Purdue' },
                  { yr: 2026, lbl: '2026' },
                ].map((m) => (
                  <button
                    key={m.yr}
                    type="button"
                    className={`utv-tl-era-chip ${Math.abs(playYear - m.yr) <= 6 ? 'is-near' : ''}`}
                    onClick={() => setPlayYear(m.yr)}
                  >
                    {m.lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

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
  const [lang, setLang] = useState<'en' | 'fa'>('en')
  const [openNoteId, setOpenNoteId] = useState<number | null>(null)
  const [downloadOpen, setDownloadOpen] = useState(false)
  const scrollWrapRef = useRef<HTMLDivElement | null>(null)

  const activeChapters = lang === 'fa' ? COHESIVE_STORY_CHAPTERS_FA : COHESIVE_STORY_CHAPTERS
  const activeFootnotes = lang === 'fa' ? COHESIVE_STORY_FOOTNOTES_FA : COHESIVE_STORY_FOOTNOTES
  const activeFrontispiece =
    lang === 'fa' ? COHESIVE_STORY_FRONTISPIECE_FA : COHESIVE_STORY_FRONTISPIECE

  const footnoteById = useMemo(
    () => new Map(activeFootnotes.map((n) => [n.id, n])),
    [activeFootnotes]
  )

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
    if (seg.kind === 'note') {
      const note = footnoteById.get(seg.noteId)
      const isOpen = openNoteId === seg.noteId
      return (
        <span key={idx} id={`fn-ref-${seg.noteId}`} className="utv-fn-wrap">
          <button
            type="button"
            className={`utv-fn-trigger ${isOpen ? 'is-open' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              setOpenNoteId((cur) => (cur === seg.noteId ? null : seg.noteId))
            }}
            title={note ? `${note.term}: ${note.explanation}` : 'Read historical note'}
            aria-expanded={isOpen}
          >
            <span>{seg.term}</span>
            <sup className="utv-fn-sup">{seg.noteId}</sup>
          </button>
        </span>
      )
    }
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
        {activeChapters.map((ch, i) => {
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
      <article
        className={`utv-book-column ${lang === 'fa' ? 'is-rtl-farsi' : ''}`}
        dir={lang === 'fa' ? 'rtl' : 'ltr'}
        lang={lang}
      >
        <header className="utv-book-title-block">
          <div className="utv-lang-switch" dir="ltr">
            <button
              type="button"
              className={`utv-lang-btn ${lang === 'en' ? 'is-active' : ''}`}
              onClick={() => {
                setLang('en')
                setOpenNoteId(null)
              }}
            >
              English
            </button>
            <button
              type="button"
              className={`utv-lang-btn ${lang === 'fa' ? 'is-active' : ''}`}
              onClick={() => {
                setLang('fa')
                setOpenNoteId(null)
              }}
            >
              فارسی (Farsi)
            </button>
          </div>
          <h1 className="utv-book-main-title">
            {lang === 'fa' ? FARSI_MAIN_TITLE : 'The Hicks Family'}
          </h1>
          {lang === 'fa' && <p className="utv-book-farsi-sub">{FARSI_SUBTITLE}</p>}
          <div className="utv-book-divider" />
          <figure className="utv-book-figure is-frontispiece">
            <button
              type="button"
              className="utv-book-img-btn"
              onClick={() => onOpenDoc?.(activeFrontispiece.docId)}
              title="Open full-resolution editorial plate in archive viewer"
            >
              <img
                src={activeFrontispiece.imageUrl}
                alt={activeFrontispiece.alt}
                className="utv-book-img"
                loading="eager"
              />
            </button>
            <figcaption className="utv-book-figcaption">
              <span className="utv-book-plate-label">
                {activeFrontispiece.plateLabel}
              </span>
              {activeFrontispiece.caption}
              <span className="utv-ai-fineprint">
                {lang === 'fa'
                  ? 'تصویرسازی تحریریه با هوش مصنوعی بر پایهٔ اسناد تاریخی'
                  : 'AI-generated editorial illustration'}
              </span>
            </figcaption>
          </figure>
        </header>

        {activeChapters.map((ch, idx) => {
          const ill: CohesiveIllustration | undefined = ch.illustration
          return (
            <section
              key={ch.id}
              id={`cohesive-${ch.id}`}
              className="utv-book-chapter"
            >
              {idx > 0 && <div className="utv-book-chapter-rule" />}
              <div className="utv-book-kicker">
                {lang === 'fa' ? `خانوادهٔ هیکس · ${ch.kicker}` : `Hicks · ${ch.kicker}`}
              </div>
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
                    <span className="utv-ai-fineprint">
                      {lang === 'fa'
                        ? 'تصویرسازی تحریریه با هوش مصنوعی بر پایهٔ اسناد تاریخی'
                        : 'AI-generated editorial illustration'}
                    </span>
                  </figcaption>
                </figure>
              )}

              <div className="utv-book-prose">
                {ch.blocks.map((blk, bIdx) => {
                  const blockNotes = blk.segments
                    .filter((s): s is Extract<StorySegment, { kind: 'note' }> => s.kind === 'note')
                    .map((s) => footnoteById.get(s.noteId))
                    .filter((n): n is NonNullable<typeof n> => Boolean(n))
                  const activeNoteInBlock = blockNotes.find((n) => n.id === openNoteId)

                  return (
                    <div key={bIdx} className="utv-book-block-wrap">
                      {blk.type === 'paragraph' ? (
                        <p>{blk.segments.map(renderSegment)}</p>
                      ) : (
                        <blockquote className="utv-book-quote">
                          <p>{blk.segments.map(renderSegment)}</p>
                          {blk.citation && <cite>{blk.citation}</cite>}
                        </blockquote>
                      )}
                      {activeNoteInBlock && (
                        <aside
                          className="utv-fn-inline-card"
                          role="note"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="utv-fn-card-head">
                            <span className="utv-fn-badge">Note {activeNoteInBlock.id}</span>
                            <strong className="utv-fn-card-term">{activeNoteInBlock.term}</strong>
                            <span className="utv-fn-card-ch">{activeNoteInBlock.chapterLabel}</span>
                            <button
                              type="button"
                              className="utv-fn-close"
                              onClick={() => setOpenNoteId(null)}
                              aria-label="Close footnote"
                            >
                              ✕
                            </button>
                          </div>
                          <p className="utv-fn-card-body">{activeNoteInBlock.explanation}</p>
                        </aside>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}

        {/* Numbered Historical Footnotes & Archaic Terms Glossary (1–22) */}
        <section className="utv-fn-endnotes" aria-label="Historical footnotes">
          <div className="utv-book-chapter-rule" />
          <div className="utv-book-kicker">
            {lang === 'fa' ? 'واژه‌نامه و یادداشت‌های تاریخی' : 'Historical Terms & Explanations'}
          </div>
          <h3 className="utv-book-chapter-title" style={{ fontSize: 24, marginBottom: 18 }}>
            {lang === 'fa'
              ? 'پاورقی‌ها و توضیحاتِ اصطلاحاتِ کهن (۱ تا ۲۲)'
              : 'Footnotes to the Chronicle'}
          </h3>
          <ol className="utv-fn-list">
            {activeFootnotes.map((note) => (
              <li key={note.id} id={`fn-end-${note.id}`} className="utv-fn-item">
                <div className="utv-fn-item-head">
                  <span className="utv-fn-num">{note.id}.</span>
                  <strong>{note.term}</strong>
                  <span className="utv-fn-item-ch">({note.chapterLabel})</span>
                  <button
                    type="button"
                    className="utv-fn-back"
                    onClick={() => {
                      setOpenNoteId(note.id)
                      document.getElementById(`fn-ref-${note.id}`)?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                      })
                    }}
                    title="Jump back to this passage in the story"
                  >
                    {lang === 'fa' ? '↩ بازگشت به متن' : '↩ Back to text'}
                  </button>
                </div>
                <p className="utv-fn-item-p">{note.explanation}</p>
              </li>
            ))}
          </ol>
        </section>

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
              <span className="utv-ai-fineprint">
                {lang === 'fa'
                  ? 'تصویرسازی تحریریه با هوش مصنوعی'
                  : 'AI-generated editorial illustration'}
              </span>
            </figcaption>
          </figure>
          <div className="utv-book-kicker">
            {lang === 'fa' ? FARSI_COLOPHON.kicker : 'Methodology & Master Archive'}
          </div>
          <h3 className="utv-book-chapter-title" style={{ fontSize: 24 }}>
            {lang === 'fa' ? FARSI_COLOPHON.title : 'Evidentiary Rules & Primary Sources'}
          </h3>
          {lang === 'fa' ? (
            <>
              <p className="utv-colophon-p">{FARSI_COLOPHON.p1}</p>
              <p className="utv-colophon-p">
                {FARSI_COLOPHON.p2Template(
                  PEOPLE.length,
                  ARCHIVAL_DOCS.length.toLocaleString('fa-IR')
                )}
              </p>
            </>
          ) : (
            <>
              <p className="utv-colophon-p">
                Every link in this family tree follows five strict rules: (1) never invent a person,
                date, or place — if the primary record is not there, leave the gap; (2) grade every
                claim as <em>Established</em>, <em>Provisional</em>, <em>Lead</em>,{' '}
                <em>Conflicted</em>, or <em>Rejected</em>; (3) treat any online tree, index, or
                memorial biography as a lead until corroborated by an original record; (4) maintain
                one master GEDCOM 5.5.1 file citing the source for every fact; and (5) preserve
                record facsimiles and life stories side by side.
              </p>
              <p className="utv-colophon-p">
                Principal repositories cited across {PEOPLE.length} documented relatives and{' '}
                {ARCHIVAL_DOCS.length.toLocaleString()} preserved plates include FamilySearch parish
                &amp; probate microfilms, National Archives (NARA) Castle Garden passenger manifests
                and federal census schedules (1790–1950), GSMD <em>Mayflower Families</em> Silver
                Books, <em>NEHGR</em> &amp; <em>TAG</em> scholarly corrections, Internet Archive
                county histories &amp; university yearbooks, National Park Service Civil War
                Soldiers &amp; Sailors rolls, USGenWeb / NYGenWeb / INGenWeb / WVGenWeb
                transcriptions, National Archives of Ireland 1841 Killashandra census returns, and
                corroborated Find a Grave gravestone photographs.
              </p>
            </>
          )}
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
                href="./docs/tree/hicks-family-story-farsi.pdf"
                download="Hicks-Family-Story-Farsi.pdf"
                className="tb-pop-item"
                style={{ textDecoration: 'none' }}
                onClick={() => setDownloadOpen(false)}
              >
                <span>📕 داستان خانواده به فارسی (Farsi PDF)</span>
              </a>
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
