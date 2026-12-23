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
  getArchivalDocsForPerson,
  getPersonVisual,
  isAiGeneratedVisual,
  REAL_FAMILY_PHOTO_DOC_IDS,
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
  getSlaveholdingCitation,
  isDocumentedSlaveholder,
  type PersonNode,
} from '../data/familyTreePeople'
import {
  getChildrenOfPerson,
  getLifespanRange,
  getPersonNytArticle,
  getRelationshipToEgo,
} from '../data/familyTreeStories'
import {
  ATLANTIC_SPLIT_LNG,
  buildAllPortraitTracks,
  computeAdaptiveTempoFactor,
  evaluateTrackAtYear,
  getAutoFramingBoundsForYear,
  getLiveChronicleFeed,
  getSplitAtlasFrameForYear,
  getTimelapseWaveHistogram,
  type GeoEnvelopeBox,
} from '../data/familyTimelapseRoutes'
import {
  PlacesTimelapseOverlay,
  getOffTheaterEntriesAtYear,
  type OverlayHubInput,
  type TimelapseClarityLens,
} from './PlacesTimelapseOverlay'
import {
  CLARITY_LENS_OPTIONS,
  PlacesLiveChronicleList,
  PlacesTimelapsePlayer,
  SPEED_OPTIONS,
} from './PlacesTimelapsePlayer'
import {
  PlacesEraSidebarCard,
  PlacesPeriodAtmosphere,
  PERIOD_MAP_ERAS,
  computePeriodEraWeights,
  computePeriodTileFilterCss,
} from './PlacesPeriodAtmosphere'
import { PlacesOpenBookStage } from './PlacesOpenBookStage'
import { PlacesHistoricalCartography } from './PlacesHistoricalCartography'
import { HorizontalEventTimeline } from './HorizontalEventTimeline'
import { isProvisionalNode } from './FanChartExplorer'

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

  const personDocs = useMemo(
    () => (person ? getArchivalDocsForPerson(person.id, person.docIds) : []),
    [person]
  )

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

    const sibSeen = new Set<string>([person.id])
    const siblings: PersonNode[] = []
    for (const parentId of [person.fatherId, person.motherId]) {
      if (!parentId) continue
      for (const cand of getChildrenOfPerson(parentId)) {
        if (!sibSeen.has(cand.id)) {
          sibSeen.add(cand.id)
          siblings.push(cand)
        }
      }
    }

    const children = getChildrenOfPerson(person.id)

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
            style={{
              borderColor: isDocumentedSlaveholder(person) ? '#0E0D0C' : surnameColor,
              borderStyle: isProvisionalNode(person) ? 'dotted' : 'solid',
              borderWidth: isProvisionalNode(person) || isDocumentedSlaveholder(person) ? 3 : undefined,
              position: 'relative',
            }}
          >
            <img src={avatarUrl} alt={person.name} />
            {isDocumentedSlaveholder(person) && (
              <span
                className="utv-avatar-blackmark"
                title="Black Mark · Primary-Record Documented Slaveholder"
              >
                ●
              </span>
            )}
            {isProvisionalNode(person) && (
              <span className="utv-avatar-qbadge" title="75–94% Provisional Confidence">
                ?
              </span>
            )}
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
              {isDocumentedSlaveholder(person) && (
                <span
                  className="tb-blackmark-pill"
                  title="Primary historical records document enslavement of human beings by this ancestor"
                >
                  ● Black Mark · Slaveholder
                </span>
              )}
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
            {isDocumentedSlaveholder(person) && (
              <div className="utv-blackmark-callout">
                <div className="utv-blackmark-callout-head">
                  <span className="utv-blackmark-circle">●</span>
                  <strong>Black Mark · Documented Slaveholder (Primary Record Verified)</strong>
                </div>
                <p className="utv-blackmark-callout-body">
                  {getSlaveholdingCitation(person)}
                </p>
              </div>
            )}
            {isProvisionalNode(person) && (
              <div className="utv-provisional-callout">
                <div className="utv-provisional-callout-head">
                  <span className="utv-prov-qcircle">?</span>
                  <strong>
                    Provisional Ancestor · {confPct}% Confidence (75%–95% Dotted-Border Tier)
                  </strong>
                </div>
                <p className="utv-provisional-callout-body">
                  {person.researchClaims?.[0]?.claim ??
                    `Included in the 75%–94% provisional outer-ring expansion based on ${inferPrimaryCitation(person, personDocs)}. Marked with a dotted border and "?" pending an explicit primary parish or probate bridge elevating certainty above 95%.`}
                </p>
              </div>
            )}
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
  const isMobileViewport = () =>
    typeof window !== 'undefined' && window.innerWidth <= 760

  const [catFilter, setCatFilter] = useState<string>('all')
  const [query, setQuery] = useState<string>('')
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    isMobileViewport() ? 28 : 84
  )

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ARCHIVAL_DOCS.filter((d) => {
      if (!d.imageUrl) return false
      if (catFilter === 'real-people' && !REAL_FAMILY_PHOTO_DOC_IDS.has(d.id)) return false
      if (catFilter === 'originals' && d.imageUrl.endsWith('.svg')) return false
      if (
        catFilter !== 'all' &&
        catFilter !== 'real-people' &&
        catFilter !== 'originals' &&
        d.era !== catFilter &&
        d.mediaKind !== catFilter
      )
        return false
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
    setVisibleCount(isMobileViewport() ? 28 : 84)
  }, [catFilter, query, mode])

  const shownDocs = filteredDocs.slice(0, visibleCount)

  return (
    <div className={`utv-page-scroll is-${surface}`}>
      <div className="utv-artifacts-toolbar">
        <div className="utv-filter-pills">
          {[
            { id: 'all', label: `All Artifacts (${ARCHIVAL_DOCS.length})` },
            { id: 'real-people', label: `Real Family Photos (${REAL_FAMILY_PHOTO_DOC_IDS.size})` },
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
                    <img src={doc.imageUrl} alt={doc.title} loading="lazy" decoding="async" />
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
                onClick={() =>
                  setVisibleCount((c) => c + (isMobileViewport() ? 32 : 96))
                }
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
                      <img src={doc.imageUrl} alt="" loading="lazy" decoding="async" />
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

let _docIndexById: Map<string, number> | null = null
function getArchivalDocIndex(docId: string): number {
  if (!_docIndexById) {
    _docIndexById = new Map<string, number>()
    for (let i = 0; i < ARCHIVAL_DOCS.length; i++) {
      _docIndexById.set(ARCHIVAL_DOCS[i].id, i)
    }
  }
  return _docIndexById.get(docId) ?? -1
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
  const lightboxRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const zoomRef = useRef<number>(1)
  const lastTapTsRef = useRef<number>(0)

  useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  const currentIndex = useMemo(
    () => (docId ? getArchivalDocIndex(docId) : -1),
    [docId]
  )
  const doc = currentIndex >= 0 ? ARCHIVAL_DOCS[currentIndex] : null

  useEffect(() => {
    setZoom(1)
    zoomRef.current = 1
    if (canvasRef.current) {
      canvasRef.current.scrollTo({ top: 0, left: 0 })
    }
  }, [docId])

  // Crash-proof iOS pinch-to-zoom inside the tiled scroll canvas (prevents iOS Safari
  // whole-page viewport zoom from re-rasterizing the entire background DOM at 4x Retina)
  useEffect(() => {
    const overlayEl = lightboxRef.current
    const canvasEl = canvasRef.current
    if (!doc || !overlayEl || !canvasEl) return

    let pinchStartDist = 0
    let pinchStartZoom = 1

    const getTouchDist = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)

    const onOverlayTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault()
      }
    }

    const onGestureBlock = (e: Event) => {
      e.preventDefault()
    }

    const onCanvasTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault()
        pinchStartDist = getTouchDist(e.touches[0], e.touches[1])
        pinchStartZoom = zoomRef.current
      } else if (e.touches.length === 1) {
        const now = performance.now()
        if (now - lastTapTsRef.current < 280) {
          e.preventDefault()
          setZoom((z) => (z > 1.15 ? 1 : 2))
          lastTapTsRef.current = 0
        } else {
          lastTapTsRef.current = now
        }
      }
    }

    const onCanvasTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStartDist > 12) {
        e.preventDefault()
        const dist = getTouchDist(e.touches[0], e.touches[1])
        const next = Math.min(2.5, Math.max(1, Number((pinchStartZoom * (dist / pinchStartDist)).toFixed(2))))
        setZoom(next)
      }
    }

    const onCanvasTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        pinchStartDist = 0
      }
    }

    overlayEl.addEventListener('touchmove', onOverlayTouchMove, { passive: false })
    overlayEl.addEventListener('gesturestart', onGestureBlock, { passive: false })
    overlayEl.addEventListener('gesturechange', onGestureBlock, { passive: false })
    canvasEl.addEventListener('touchstart', onCanvasTouchStart, { passive: false })
    canvasEl.addEventListener('touchmove', onCanvasTouchMove, { passive: false })
    canvasEl.addEventListener('touchend', onCanvasTouchEnd)

    return () => {
      overlayEl.removeEventListener('touchmove', onOverlayTouchMove)
      overlayEl.removeEventListener('gesturestart', onGestureBlock)
      overlayEl.removeEventListener('gesturechange', onGestureBlock)
      canvasEl.removeEventListener('touchstart', onCanvasTouchStart)
      canvasEl.removeEventListener('touchmove', onCanvasTouchMove)
      canvasEl.removeEventListener('touchend', onCanvasTouchEnd)
    }
  }, [doc])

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
      ref={lightboxRef}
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

          <div
            ref={canvasRef}
            className={`utv-mlb-canvas ${zoom > 1.02 ? 'is-zoomed' : ''}`}
          >
            <img
              src={doc.imageUrl}
              alt={doc.title}
              decoding="async"
              style={
                zoom > 1.02
                  ? {
                      width: `${Math.round(zoom * 100)}%`,
                      maxWidth: 'none',
                      maxHeight: 'none',
                      height: 'auto',
                    }
                  : undefined
              }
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
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                aria-label="Zoom out"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                style={{ width: 'auto', padding: '0 4px', fontSize: 12 }}
                title="Reset zoom to 100%"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                aria-label="Zoom in"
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
// 5. LEFT-TO-RIGHT EVENT-DRIVEN HISTORICAL TIMELINE FRIEZE (1588 → 2026)
// ============================================================================
export function WarmTimelineView({
  surface,
  lens,
  liveAvatarByPersonId,
  onSelectPerson,
  onOpenDoc,
}: {
  surface: 'paper' | 'dark'
  lens: 'all' | 'wars' | 'crossed' | 'crises'
  liveAvatarByPersonId?: Record<string, string>
  onSelectPerson: (personId: string) => void
  onOpenDoc: (docId: string) => void
}) {
  return (
    <HorizontalEventTimeline
      surface={surface}
      lens={lens}
      liveAvatarByPersonId={liveAvatarByPersonId}
      onSelectPerson={onSelectPerson}
      onOpenDoc={onOpenDoc}
    />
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
    imageUrl: './docs/tree/purdue-university-hall.jpg',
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
    imageUrl: './docs/tree/muncie-delaware-courthouse.jpg',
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
    keywords: ['piscataway', "prince george's", 'prince george’s', 'montgomery co., md', 'frederick co., md', 'talbot co', 'third haven', 'baltimore', 'maryland', ', md.', 'fairfax co', 'frederick co., va', 'jamestown, va', 'jamestown (1610', 'petersburg'],
  },
  {
    id: 'hub-north-carolina',
    label: 'Chatham & Dobbs Co., N.C.',
    regionSub: 'North Carolina Quaker Piedmont',
    lat: 35.7212,
    lng: -79.2754,
    imageUrl: './docs/tree/colonial-blacksmith-forge.jpg',
    summary:
      'Chatham and Dobbs County Quaker clearings of Edom Ratcliff Sr. (1761–1823), Rachel Cashatt, and Edom Ratcliff Jr. prior to their 1804 anti-slavery Quaker migration north to free-state Highland County, Ohio.',
    keywords: ['chatham co', 'dobbs co', 'wayne co., n.c', 'cane creek', 'contentnea', 'orange co., n.c', 'north carolina', ', n.c.'],
  },
  {
    id: 'hub-pennsylvania',
    label: 'Bucks Co. & Pennsylvania',
    regionSub: 'Buckingham Quaker MM, Middletown Twp., Solebury & Philadelphia, Pa.',
    lat: 40.3368,
    lng: -75.0596,
    imageUrl: './docs/tree/colonial-blacksmith-forge.jpg',
    summary:
      'Pennsylvania Quaker and German pioneer corridor: 1682 Ship Amity settlers James Paxson Jr. & Jane Gurden in Middletown Twp., Solebury farmer Henry Paxson (1683–1756) & Ann Plumley at Buckingham Monthly Meeting, Joseph Hartley Sr. & Elizabeth Paxson/Wasson, and the Cumberland & Washington County wagon roads west.',
    keywords: ['solebury', 'middletown twp', 'neshaminy', 'lahaska', 'buckingham mm', 'bucks co', 'philadelphia', 'cumberland co., pa', 'washington co., pa', 'pennsylvania', ', pa.'],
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
    keywords: ['salisbury', 'herkimer', 'oppenheim', 'stone arabia', 'west camp', 'hudson, columbia', 'columbia co., n.y', 'stratford, fulton', 'emmonsburg', 'norway, herkimer', 'town of norway', 'german flatts', 'fonda', 'st. johnsville', 'sloansville', 'schoharie', 'little falls', 'fairfield, herkimer', 'fort orange', 'albany'],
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
    imageUrl: './docs/tree/syracuse-clinton-square-1900.jpg',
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
    keywords: ['windsor', 'lyme', 'hadley', 'greenwich', 'stamford', 'killingworth', 'kenilworth', 'windham', 'norwich', 'stafford', 'somers, conn', 'saybrook', 'guilford', 'new haven, conn', 'weston', 'easton', 'stratfield', 'stratford, conn', 'fairfield co'],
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
    keywords: ['donegal', 'londonderry', 'derry, ulster'],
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
    keywords: ['england', 'yorkshire', 'sheffield', 'wellingley', 'tickhill', 'austerfield', 'nottinghamshire', 'scrooby', 'sturton', 'northamptonshire', 'daventry', 'watford', 'preston parva', 'bedfordshire', 'henlow', 'cranfield', 'huntingdonshire', 'fenstanton', 'chesterton', 'hampshire', 'hursley', 'clatford', 'wherwell', 'warwickshire', 'honington', 'brailes', 'solihull', 'kenilworth', 'sussex', 'shipley', 'somerset, england', 'over stowey', 'tolland', 'wedmore', 'taunton', 'wrington', 'pitminster', 'dorset', 'upway', 'fordington', 'chardstock', 'devon', 'harberton', 'buckinghamshire', 'wingrave', 'marsh gibbon', 'high wycombe', 'boveney', 'oxfordshire', 'banbury', 'oxford, england', 'lancashire', 'rossendale', 'derbyshire', 'worcestershire', 'ribbesford', 'essex, england', 'shalford', 'leicestershire', 'earl shilton', 'suffolk', 'stowmarket', 'norfolk', 'kent', 'bermondsey', 'london', 'scotland', 'dundee', 'wales', 'glamorgan'],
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
    keywords: ['westphalia', 'hille', 'minden', 'lippe', 'detmold', 'extertal', 'hummerbruch', 'kleekamp', 'ladbergen', 'tecklenburg', 'overbeck', 'lengerich', 'kraichgau', 'adelshofen', 'hesse', 'altenkirchen', 'prussia', 'germany', 'berlin', 'heidelberg', 'krefeld', 'crefelt', 'palatine', 'palatinate', 'westerwald', 'württemberg', 'wurttemberg', 'tailfingen', 'bremen'],
  },
]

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
  { start: 1861, end: 1866, headline: '1861–1865 · Civil War: 47 Direct, Brother & First-Cousin Soldiers March Under 100% Union Blue (0 Confederate)' },
  { start: 1867, end: 1913, headline: '1875–1910 · Salisbury Center General Store, Katy Railroad to New Franklin & Hoosier Farmsteads' },
  { start: 1914, end: 1940, headline: '1918–1940 · Syracuse, Boonville, Raytown, Wingate, Hillsboro & Selma Converge Toward Mid-Century' },
  { start: 1941, end: 1951, headline: '1941–1948 · WWII: Mark 53 Proximity Fuze in Syracuse/Rochester, U.S. Navy Fleet & Tokyo Bay' },
  { start: 1952, end: 1979, headline: '1953–1976 · Two Workshops on the Wabash; Bob & Sarah Wed (1970); Sagamore of the Wabash (Oct. 13, 1976)' },
  { start: 1980, end: 2027, headline: '1981–2026 · Next Generation Out in the World: Purdue, U.S. Navy (Xavier) & Opera in Berlin (Nick)' },
]

// Strict Euro-American Family Corridor bounds — crops out empty Russia, China, Asia,
// South America, and wrapping world copies so 100% of screen area frames our family geography.
const EURO_AMERICAN_BOUNDS: L.LatLngBoundsExpression = [
  [22.0, -106.5],
  [59.5, 19.5],
]

const TRANSATLANTIC_FIT_BOUNDS: L.LatLngBoundsExpression = [
  [31.0, -96.5],
  [55.2, 11.5],
]

const NORTH_AMERICA_MAX_BOUNDS: L.LatLngBoundsExpression = [
  [20.5, -108.0],
  [55.5, -51.0],
]

const NORTH_AMERICA_FIT_BOUNDS: L.LatLngBoundsExpression = [
  [32.2, -95.6],
  [45.0, -67.0],
]

const OLD_WORLD_MAX_BOUNDS: L.LatLngBoundsExpression = [
  [40.5, -18.0],
  [60.5, 21.0],
]

const OLD_WORLD_FIT_BOUNDS: L.LatLngBoundsExpression = [
  [47.8, -10.8],
  [55.6, 11.6],
]

export type SplitAtlasMode = 'auto' | 'split' | 'single'

export function WarmPlacesAtlasView({
  surface,
  liveAvatarByPersonId,
  onSelectPerson,
  onOpenDoc,
}: {
  surface: 'paper' | 'dark'
  liveAvatarByPersonId?: Record<string, string>
  onSelectPerson: (personId: string) => void
  onOpenDoc: (docId: string) => void
}) {
  const mapElRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)
  const oceanTerrainLayerRef = useRef<L.TileLayer | null>(null)
  const reliefLayerRef = useRef<L.TileLayer | null>(null)
  const modernBaseLayerRef = useRef<L.TileLayer | null>(null)
  const modernRefLayerRef = useRef<L.TileLayer | null>(null)

  const eastMapElRef = useRef<HTMLDivElement | null>(null)
  const eastMapRef = useRef<L.Map | null>(null)
  const eastMarkersRef = useRef<L.LayerGroup | null>(null)
  const eastOceanTerrainLayerRef = useRef<L.TileLayer | null>(null)
  const eastReliefLayerRef = useRef<L.TileLayer | null>(null)
  const eastModernBaseLayerRef = useRef<L.TileLayer | null>(null)
  const eastModernRefLayerRef = useRef<L.TileLayer | null>(null)

  const playYearRef = useRef<number>(1555)
  const isPlayingRef = useRef<boolean>(false)
  const isProgrammaticCameraRef = useRef<boolean>(false)
  const lastAutoFlyRef = useRef<{
    lat: number
    lng: number
    z: number
    eLat: number
    eLng: number
    eZ: number
    split: boolean
    ts: number
  }>({
    lat: 0,
    lng: 0,
    z: 0,
    eLat: 0,
    eLng: 0,
    eZ: 0,
    split: false,
    ts: 0,
  })

  const [eraFilter, setEraFilter] = useState<'all' | 'pre1700' | '1700_1850' | 'post1850'>('all')
  const [atlasEngineMode, setAtlasEngineMode] = useState<'book' | 'gis'>('book')
  const [starterSpreadYear, setStarterSpreadYear] = useState<number>(1570)
  const [bookZoom, setBookZoom] = useState<number>(1)
  const [starterRenaissance, setStarterRenaissance] = useState<boolean>(true)
  const [splitAtlasMode, setSplitAtlasMode] = useState<SplitAtlasMode>('auto')
  const [splitSeamX, setSplitSeamX] = useState<number>(600)
  const [hubQuery, setHubQuery] = useState<string>('')
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false)
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null)
  const [zoomLevel, setZoomLevel] = useState<number>(5)
  const [eastZoomLevel, setEastZoomLevel] = useState<number>(5)
  const [zoomPct, setZoomPct] = useState<number>(62)

  // Playable Portrait-Medallion & Cross-Fading Period Cartography State (1555 → 2026)
  const [isTimeMode, setIsTimeMode] = useState<boolean>(false)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [playYear, setPlayYear] = useState<number>(1555)
  const [playSpeed, setPlaySpeed] = useState<0.5 | 1 | 2 | 4 | 8>(1)
  const [autoSlowCrossings, setAutoSlowCrossings] = useState<boolean>(true)
  const [followCamera, setFollowCamera] = useState<boolean>(true)
  const [showHistoricalCartography, setShowHistoricalCartography] = useState<boolean>(true)
  const [clarityLens, setClarityLens] = useState<TimelapseClarityLens>('smart')
  const [optionsMenuOpen, setOptionsMenuOpen] = useState<boolean>(false)
  const optionsMenuRef = useRef<HTMLDivElement | null>(null)
  const [mapProjTick, setMapProjTick] = useState<number>(0)

  useEffect(() => {
    if (!optionsMenuOpen) return
    const onAway = (e: PointerEvent) => {
      if (!optionsMenuRef.current?.contains(e.target as Node)) setOptionsMenuOpen(false)
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOptionsMenuOpen(false)
    }
    document.addEventListener('pointerdown', onAway)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('pointerdown', onAway)
      document.removeEventListener('keydown', onEsc)
    }
  }, [optionsMenuOpen])

  // Precompute historical portrait tracks & wave histogram lazily when Places tab mounts
  const portraitTracks = useMemo(
    () => buildAllPortraitTracks(liveAvatarByPersonId),
    [liveAvatarByPersonId]
  )
  const waveHistogram = useMemo(
    () => getTimelapseWaveHistogram(portraitTracks),
    [portraitTracks]
  )

  // Deliberate, unhurried 60fps requestAnimationFrame loop (1.8 yr/s at 1×, adaptive ~0.94 yr/s during crossings)
  useEffect(() => {
    if (!isPlaying) return
    let rafId = 0
    let lastTs = performance.now()
    const baseYearsPerSec = 1.8

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - lastTs) / 1000)
      lastTs = now
      setPlayYear((prev) => {
        const tempo = autoSlowCrossings ? computeAdaptiveTempoFactor(prev) : 1
        const next = prev + dt * baseYearsPerSec * playSpeed * tempo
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
  }, [isPlaying, playSpeed, autoSlowCrossings])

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

  const overlayHubs = useMemo<OverlayHubInput[]>(
    () =>
      hubsWithCounts.map((h) => ({
        id: h.id,
        label: h.label,
        lat: h.lat,
        lng: h.lng,
        peopleIds: h.people.map((p) => p.id),
      })),
    [hubsWithCounts]
  )

  const selectedHub = useMemo(
    () => hubsWithCounts.find((h) => h.id === selectedHubId) ?? null,
    [hubsWithCounts, selectedHubId]
  )

  const splitFrameAtYear = useMemo(
    () => getSplitAtlasFrameForYear(portraitTracks, playYear),
    [portraitTracks, playYear]
  )

  const isSplitActive = useMemo(() => {
    if (splitAtlasMode === 'single') return false
    if (splitAtlasMode === 'split') return true
    if (!isTimeMode) {
      const hasWestHub = hubsWithCounts.some((h) => h.lng < ATLANTIC_SPLIT_LNG)
      const hasEastHub = hubsWithCounts.some((h) => h.lng >= ATLANTIC_SPLIT_LNG)
      return hasWestHub && hasEastHub
    }
    return splitFrameAtYear.shouldSplit
  }, [splitAtlasMode, isTimeMode, hubsWithCounts, splitFrameAtYear.shouldSplit])

  const isSplitActiveRef = useRef<boolean>(isSplitActive)
  useEffect(() => {
    isSplitActiveRef.current = isSplitActive
  }, [isSplitActive])

  useEffect(() => {
    playYearRef.current = playYear
  }, [playYear])

  useEffect(() => {
    isPlayingRef.current = isPlaying
  }, [isPlaying])

  useEffect(() => {
    if (!mapElRef.current || !eastMapElRef.current || mapRef.current) return
    const initSplit = isSplitActiveRef.current

    const baseUrl =
      surface === 'dark'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
    const refUrl =
      surface === 'dark'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'

    const tileOpts: L.TileLayerOptions = {
      maxZoom: 16,
      noWrap: true,
      keepBuffer: 6,
      updateWhenZooming: false,
    }

    // 1. LEFT MAP (North America when split; Full Active Theater when single)
    const map = L.map(mapElRef.current, {
      center: [39.5, -80.5],
      zoom: 4.5,
      minZoom: 3,
      maxZoom: 13,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 110,
      maxBounds: initSplit ? NORTH_AMERICA_MAX_BOUNDS : EURO_AMERICAN_BOUNDS,
      maxBoundsViscosity: 1.0,
      worldCopyJump: false,
      zoomControl: false,
      attributionControl: false,
    })

    const oceanTerrain = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
      { ...tileOpts, maxNativeZoom: 10, opacity: 0 }
    ).addTo(map)
    const physicalRelief = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}',
      { ...tileOpts, maxNativeZoom: 8, opacity: 0 }
    ).addTo(map)
    const modernBase = L.tileLayer(baseUrl, { ...tileOpts, opacity: 1 }).addTo(map)
    const modernRef = L.tileLayer(refUrl, { ...tileOpts, opacity: 0.75 }).addTo(map)

    oceanTerrainLayerRef.current = oceanTerrain
    reliefLayerRef.current = physicalRelief
    modernBaseLayerRef.current = modernBase
    modernRefLayerRef.current = modernRef
    markersRef.current = L.layerGroup().addTo(map)

    // 2. RIGHT MAP (Old World: Britain, Ireland, Holland, France & Germany)
    const eastMap = L.map(eastMapElRef.current, {
      center: [52.0, 1.5],
      zoom: 5.0,
      minZoom: 3.5,
      maxZoom: 13,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 110,
      maxBounds: OLD_WORLD_MAX_BOUNDS,
      maxBoundsViscosity: 1.0,
      worldCopyJump: false,
      zoomControl: false,
      attributionControl: false,
    })

    const eastOceanTerrain = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
      { ...tileOpts, maxNativeZoom: 10, opacity: 0 }
    ).addTo(eastMap)
    const eastPhysicalRelief = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}',
      { ...tileOpts, maxNativeZoom: 8, opacity: 0 }
    ).addTo(eastMap)
    const eastModernBase = L.tileLayer(baseUrl, { ...tileOpts, opacity: 1 }).addTo(eastMap)
    const eastModernRef = L.tileLayer(refUrl, { ...tileOpts, opacity: 0.75 }).addTo(eastMap)

    eastOceanTerrainLayerRef.current = eastOceanTerrain
    eastReliefLayerRef.current = eastPhysicalRelief
    eastModernBaseLayerRef.current = eastModernBase
    eastModernRefLayerRef.current = eastModernRef
    eastMarkersRef.current = L.layerGroup().addTo(eastMap)

    if (initSplit) {
      map.fitBounds(NORTH_AMERICA_FIT_BOUNDS, { padding: [22, 26], maxZoom: 5.5, animate: false })
      eastMap.fitBounds(OLD_WORLD_FIT_BOUNDS, { padding: [22, 26], maxZoom: 5.75, animate: false })
    } else {
      map.fitBounds(TRANSATLANTIC_FIT_BOUNDS, { padding: [26, 26], maxZoom: 5.25, animate: false })
      eastMap.fitBounds(OLD_WORLD_FIT_BOUNDS, { padding: [22, 26], maxZoom: 5.75, animate: false })
    }

    const syncOverlay = () => {
      const westW = mapElRef.current?.clientWidth ?? 640
      setSplitSeamX(westW)
      setZoomLevel(map.getZoom())
      setEastZoomLevel(eastMap.getZoom())
      setZoomPct(Math.round((map.getZoom() / 8) * 100))
      setMapProjTick((t) => t + 1)
    }

    const onUserManualCamera = () => {
      if (!isProgrammaticCameraRef.current) {
        setFollowCamera(false)
      }
    }
    const westEl = mapElRef.current
    const eastEl = eastMapElRef.current
    const onWheelOrPinch = (ev: WheelEvent | TouchEvent) => {
      if ('touches' in ev && ev.touches.length < 2) return
      setFollowCamera(false)
    }
    westEl.addEventListener('wheel', onWheelOrPinch, { passive: true })
    westEl.addEventListener('touchstart', onWheelOrPinch, { passive: true })
    eastEl.addEventListener('wheel', onWheelOrPinch, { passive: true })
    eastEl.addEventListener('touchstart', onWheelOrPinch, { passive: true })

    map.on('zoomend move zoom viewreset resize', syncOverlay)
    map.on('dragstart', onUserManualCamera)
    eastMap.on('zoomend move zoom viewreset resize', syncOverlay)
    eastMap.on('dragstart', onUserManualCamera)

    mapRef.current = map
    eastMapRef.current = eastMap
    syncOverlay()

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize({ animate: false })
            eastMap.invalidateSize({ animate: false })
            const w = mapElRef.current?.clientWidth ?? 640
            setSplitSeamX(w)
            setMapProjTick((t) => t + 1)
          })
        : null
    ro?.observe(westEl)
    ro?.observe(eastEl)

    return () => {
      ro?.disconnect()
      westEl.removeEventListener('wheel', onWheelOrPinch)
      westEl.removeEventListener('touchstart', onWheelOrPinch)
      eastEl.removeEventListener('wheel', onWheelOrPinch)
      eastEl.removeEventListener('touchstart', onWheelOrPinch)
      map.off('zoomend move zoom viewreset resize', syncOverlay)
      map.off('dragstart', onUserManualCamera)
      eastMap.off('zoomend move zoom viewreset resize', syncOverlay)
      eastMap.off('dragstart', onUserManualCamera)
      map.remove()
      eastMap.remove()
      mapRef.current = null
      markersRef.current = null
      oceanTerrainLayerRef.current = null
      reliefLayerRef.current = null
      modernBaseLayerRef.current = null
      modernRefLayerRef.current = null
      eastMapRef.current = null
      eastMarkersRef.current = null
      eastOceanTerrainLayerRef.current = null
      eastReliefLayerRef.current = null
      eastModernBaseLayerRef.current = null
      eastModernRefLayerRef.current = null
    }
  }, [surface])

  // Quantize era cross-fade updates to 0.5-year increments so historical basemaps & sepia filters
  // cross-dissolve smoothly across all 5 eras without 60fps GPU filter re-rasterization
  const eraStyleBucketYear = isTimeMode ? Math.round(playYear * 2) / 2 : 0

  useEffect(() => {
    const applyToMap = (
      m: L.Map | null,
      ocean: L.TileLayer | null,
      relief: L.TileLayer | null,
      modBase: L.TileLayer | null,
      modRef: L.TileLayer | null,
      zLvl: number
    ) => {
      if (!m || !ocean || !relief || !modBase || !modRef) return
      const tilePane = m.getPane('tilePane')
      if (!isTimeMode) {
        if (starterRenaissance) {
          const zoomReliefBlend = zLvl <= 5.5 ? 0.9 : zLvl <= 7 ? 0.62 : 0.34
          ocean.setOpacity(1)
          relief.setOpacity(zoomReliefBlend)
          modBase.setOpacity(0)
          modRef.setOpacity(0)
          if (tilePane) {
            tilePane.style.filter = computePeriodTileFilterCss(1585, surface, true)
          }
        } else {
          ocean.setOpacity(0)
          relief.setOpacity(0)
          modBase.setOpacity(1)
          modRef.setOpacity(0.75)
          if (tilePane) tilePane.style.filter = 'none'
        }
        return
      }

      const tModern =
        eraStyleBucketYear <= 1959
          ? 0
          : eraStyleBucketYear >= 1974
            ? 1
            : ((eraStyleBucketYear - 1959) / 15) ** 2 * (3 - (2 * (eraStyleBucketYear - 1959)) / 15)

      const zoomReliefBlend = zLvl <= 5.5 ? 0.9 : zLvl <= 7 ? 0.62 : 0.32
      ocean.setOpacity(Number((1 - tModern * 0.85).toFixed(3)))
      relief.setOpacity(Number(((1 - tModern) * zoomReliefBlend).toFixed(3)))
      modBase.setOpacity(Number(tModern.toFixed(3)))
      modRef.setOpacity(Number((tModern * 0.76).toFixed(3)))

      if (tilePane) {
        tilePane.style.filter = computePeriodTileFilterCss(eraStyleBucketYear, surface, true)
      }
    }

    applyToMap(
      mapRef.current,
      oceanTerrainLayerRef.current,
      reliefLayerRef.current,
      modernBaseLayerRef.current,
      modernRefLayerRef.current,
      zoomLevel
    )
    applyToMap(
      eastMapRef.current,
      eastOceanTerrainLayerRef.current,
      eastReliefLayerRef.current,
      eastModernBaseLayerRef.current,
      eastModernRefLayerRef.current,
      eastZoomLevel
    )
  }, [isTimeMode, starterRenaissance, eraStyleBucketYear, zoomLevel, eastZoomLevel, surface])

  // Helper: compute target center & quarter-step zoom for any GeoEnvelopeBox on a Leaflet map
  const computeBoxCameraTarget = useCallback(
    (m: L.Map, env: GeoEnvelopeBox, padX = 36, padY = 54): { lat: number; lng: number; z: number } => {
      const targetBounds = L.latLngBounds([env.south, env.west], [env.north, env.east])
      const minZ = m.getMinZoom()
      const maxAutoZ = 6.25
      const rawZ = m.getBoundsZoom(targetBounds, false, L.point(padX, padY))
      const clampedZ = Math.max(minZ, Math.min(maxAutoZ, Number.isFinite(rawZ) ? rawZ : 4.75))
      const z = Math.round(clampedZ * 4) / 4
      const spanLat = Math.max(2, env.north - env.south)
      const lat = Number(((env.south + env.north) * 0.5 + spanLat * 0.04).toFixed(3))
      const lng = Number(((env.west + env.east) * 0.5).toFixed(3))
      return { lat, lng, z }
    },
    []
  )

  const flyToLivingEnvelope = useCallback(
    (yr: number, durationSec = 2.0) => {
      const m = mapRef.current
      const em = eastMapRef.current
      if (!m) return

      const splitInfo = getSplitAtlasFrameForYear(portraitTracks, yr)
      const wantSplit =
        splitAtlasMode === 'split'
          ? true
          : splitAtlasMode === 'single'
            ? false
            : splitInfo.shouldSplit

      isProgrammaticCameraRef.current = true
      if (wantSplit && em) {
        const wCam = computeBoxCameraTarget(m, splitInfo.westBounds, 28, 46)
        const eCam = computeBoxCameraTarget(em, splitInfo.eastBounds, 24, 46)
        lastAutoFlyRef.current = {
          lat: wCam.lat,
          lng: wCam.lng,
          z: wCam.z,
          eLat: eCam.lat,
          eLng: eCam.lng,
          eZ: eCam.z,
          split: true,
          ts: performance.now(),
        }
        m.flyTo([wCam.lat, wCam.lng], wCam.z, { duration: durationSec, easeLinearity: 0.42 })
        em.flyTo([eCam.lat, eCam.lng], eCam.z, { duration: durationSec, easeLinearity: 0.42 })
      } else {
        const singleBox =
          splitAtlasMode === 'auto'
            ? splitInfo.activeSingleHemisphere === 'east'
              ? splitInfo.eastBounds
              : splitInfo.westBounds
            : getAutoFramingBoundsForYear(portraitTracks, yr)
        const cam = computeBoxCameraTarget(m, singleBox, 48, 68)
        lastAutoFlyRef.current = {
          ...cam,
          eLat: 0,
          eLng: 0,
          eZ: 0,
          split: false,
          ts: performance.now(),
        }
        m.flyTo([cam.lat, cam.lng], cam.z, { duration: durationSec, easeLinearity: 0.42 })
      }
      isProgrammaticCameraRef.current = false
    },
    [portraitTracks, splitAtlasMode, computeBoxCameraTarget]
  )

  // Sync map bounds & refit cleanly whenever `isSplitActive` toggles (e.g. 1608 Split Opens, 1885 America Expands, or user toggles mode)
  useEffect(() => {
    const m = mapRef.current
    const em = eastMapRef.current
    if (!m || !em) return

    m.setMaxBounds(isSplitActive ? NORTH_AMERICA_MAX_BOUNDS : EURO_AMERICAN_BOUNDS)
    const timer = window.setTimeout(() => {
      m.invalidateSize({ animate: false })
      em.invalidateSize({ animate: false })
      const westW = mapElRef.current?.clientWidth ?? 640
      setSplitSeamX(westW)
      setMapProjTick((t) => t + 1)

      if (!isTimeMode) {
        isProgrammaticCameraRef.current = true
        if (isSplitActive) {
          m.fitBounds(NORTH_AMERICA_FIT_BOUNDS, { padding: [22, 26], maxZoom: 5.5, animate: false })
          em.fitBounds(OLD_WORLD_FIT_BOUNDS, { padding: [22, 26], maxZoom: 5.75, animate: false })
        } else {
          m.fitBounds(TRANSATLANTIC_FIT_BOUNDS, { padding: [26, 26], maxZoom: 5.25, animate: false })
        }
        isProgrammaticCameraRef.current = false
      } else if (followCamera) {
        flyToLivingEnvelope(playYearRef.current, 1.05)
      }
    }, 35)

    return () => window.clearTimeout(timer)
  }, [isSplitActive, isTimeMode, followCamera, flyToLivingEnvelope])

  // Gentle, tile-safe living-envelope auto-zoom using Leaflet's native `flyTo`
  const autoZoomBucketYear = isTimeMode && followCamera ? Math.round(playYear) : -1

  useEffect(() => {
    if (!isTimeMode || !followCamera || autoZoomBucketYear < 0) return
    const m = mapRef.current
    const em = eastMapRef.current
    if (!m) return

    const now = performance.now()
    const prev = lastAutoFlyRef.current
    const splitInfo = getSplitAtlasFrameForYear(portraitTracks, playYearRef.current)
    const wantSplit = isSplitActive

    let distDeg = 0
    let zoomDiff = 0
    if (wantSplit && em) {
      const wCam = computeBoxCameraTarget(m, splitInfo.westBounds, 28, 46)
      const eCam = computeBoxCameraTarget(em, splitInfo.eastBounds, 24, 46)
      const wDist = Math.hypot(wCam.lat - prev.lat, (wCam.lng - prev.lng) * 0.72)
      const eDist = Math.hypot(eCam.lat - prev.eLat, (eCam.lng - prev.eLng) * 0.72)
      distDeg = Math.max(wDist, eDist)
      zoomDiff = Math.max(Math.abs(wCam.z - prev.z), Math.abs(eCam.z - prev.eZ))
    } else {
      const singleBox =
        splitAtlasMode === 'auto'
          ? splitInfo.activeSingleHemisphere === 'east'
            ? splitInfo.eastBounds
            : splitInfo.westBounds
          : getAutoFramingBoundsForYear(portraitTracks, playYearRef.current)
      const cam = computeBoxCameraTarget(m, singleBox, 48, 68)
      distDeg = Math.hypot(cam.lat - prev.lat, (cam.lng - prev.lng) * 0.72)
      zoomDiff = Math.abs(cam.z - prev.z)
    }

    const splitChanged = prev.split !== wantSplit

    if (!isPlaying) {
      if (splitChanged || distDeg > 0.35 || zoomDiff >= 0.25 || prev.ts === 0) {
        flyToLivingEnvelope(playYearRef.current, 1.25)
      }
      return
    }

    if (prev.ts === 0 || splitChanged || (now - prev.ts >= 2450 && (distDeg >= 1.1 || zoomDiff >= 0.25))) {
      flyToLivingEnvelope(playYearRef.current, 2.2)
    }
  }, [
    isTimeMode,
    followCamera,
    isPlaying,
    autoZoomBucketYear,
    isSplitActive,
    splitAtlasMode,
    portraitTracks,
    computeBoxCameraTarget,
    flyToLivingEnvelope,
  ])

  useEffect(() => {
    const map = mapRef.current
    const group = markersRef.current
    const eastMap = eastMapRef.current
    const eastGroup = eastMarkersRef.current
    if (!map || !group) return

    group.clearLayers()
    eastGroup?.clearLayers()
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

    hubsWithCounts.forEach((hub) => {
      const useEast = isSplitActive && hub.lng >= ATLANTIC_SPLIT_LNG && Boolean(eastMap && eastGroup)
      const targetMap = useEast ? eastMap! : map
      const targetGroup = useEast ? eastGroup! : group
      const zHere = useEast ? eastZoomLevel : zoomLevel

      const isSelected = hub.id === selectedHubId
      const showLabel = zHere >= 4.75 || isSelected || primaryWorldLabelIds.has(hub.id)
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
      const marker = L.marker([hub.lat, hub.lng], { icon }).addTo(targetGroup)
      marker.on('click', () => {
        setSelectedHubId(hub.id)
        targetMap.flyTo([hub.lat, hub.lng], Math.max(targetMap.getZoom(), 6), { duration: 0.65 })
      })
    })
  }, [hubsWithCounts, selectedHubId, surface, zoomLevel, eastZoomLevel, isTimeMode, isSplitActive])

  // Live summary counts, milestone headline & Live Family Chronicle feed at `playYear`
  const timeHudStats = useMemo(() => {
    const yearInt = Math.round(playYear)
    const milestoneHeadline =
      TIMELAPSE_MILESTONES.find((m) => yearInt >= m.start && yearInt <= m.end)?.headline ??
      'Four Centuries of Family Crossings & Homesteads'

    if (!isTimeMode) {
      return {
        milestoneHeadline,
        aliveCount: 0,
        bornCount: 0,
        travelCount: 0,
        diedCount: 0,
        feedEvents: [],
      }
    }

    let aliveCount = 0
    let bornCount = 0
    let travelCount = 0
    let diedCount = 0

    for (const tr of portraitTracks) {
      const snap = evaluateTrackAtYear(tr, playYear)
      if (!snap) continue
      if (snap.state === 'died') {
        diedCount++
      } else {
        aliveCount++
        if (snap.state === 'born') bornCount++
        if (snap.state === 'traveling') travelCount++
      }
    }

    const feedEvents = getLiveChronicleFeed(portraitTracks, playYear, 8)

    return {
      milestoneHeadline,
      aliveCount,
      bornCount,
      travelCount,
      diedCount,
      feedEvents,
    }
  }, [isTimeMode, playYear, portraitTracks])

  const activePeriodCredit = useMemo(() => {
    if (!isTimeMode) {
      return starterRenaissance
        ? 'Renaissance Mariner’s Chart · Hicks–Gerding Transatlantic Atlas'
        : 'Esri World Light Gray · Hicks Family Gazetteer'
    }
    const w = computePeriodEraWeights(playYear)
    let best = PERIOD_MAP_ERAS[0]
    let bestW = -1
    for (const e of PERIOD_MAP_ERAS) {
      if (w[e.id] > bestW) {
        bestW = w[e.id]
        best = e
      }
    }
    return `${best.eraTitle} · Hicks–Gerding Historical Cartography`
  }, [isTimeMode, starterRenaissance, playYear])

  const startTimeLapse = useCallback(() => {
    const targetYr = playYear >= 2025 ? 1555 : playYear
    playYearRef.current = targetYr
    setIsTimeMode(true)
    setPlayYear(targetYr)
    setFollowCamera(true)
    setIsPlaying(true)
    flyToLivingEnvelope(targetYr, 1.45)
  }, [playYear, flyToLivingEnvelope])

  const exitTimeLapse = useCallback(() => {
    setIsPlaying(false)
    setIsTimeMode(false)
    setFollowCamera(false)
    lastAutoFlyRef.current = { lat: 0, lng: 0, z: 0, eLat: 0, eLng: 0, eZ: 0, split: false, ts: 0 }
    if (isSplitActiveRef.current) {
      mapRef.current?.fitBounds(NORTH_AMERICA_FIT_BOUNDS, { padding: [22, 26], maxZoom: 5.5, animate: true })
      eastMapRef.current?.fitBounds(OLD_WORLD_FIT_BOUNDS, { padding: [22, 26], maxZoom: 5.75, animate: true })
    } else {
      mapRef.current?.fitBounds(TRANSATLANTIC_FIT_BOUNDS, {
        padding: [28, 28],
        maxZoom: 5.25,
        animate: true,
      })
    }
  }, [])

  const handleTogglePlay = useCallback(() => {
    setPlayYear((prev) => {
      if (!isPlaying && prev >= 2025.5) {
        playYearRef.current = 1555
        return 1555
      }
      return prev
    })
    setIsPlaying((p) => !p)
  }, [isPlaying])

  const handleRestart = useCallback(() => {
    playYearRef.current = 1555
    setPlayYear(1555)
    setFollowCamera(true)
    setIsPlaying(true)
    flyToLivingEnvelope(1555, 1.35)
  }, [flyToLivingEnvelope])

  const handleStepYears = useCallback((delta: number) => {
    setIsPlaying(false)
    setPlayYear((prev) => {
      const next = Math.max(1555, Math.min(2026, prev + delta))
      playYearRef.current = next
      return next
    })
  }, [])

  const fitAll = () => {
    setSelectedHubId(null)
    setFollowCamera(false)
    if (isSplitActive) {
      mapRef.current?.fitBounds(NORTH_AMERICA_FIT_BOUNDS, { padding: [22, 26], maxZoom: 5.5, animate: true })
      eastMapRef.current?.fitBounds(OLD_WORLD_FIT_BOUNDS, { padding: [22, 26], maxZoom: 5.75, animate: true })
    } else {
      mapRef.current?.fitBounds(TRANSATLANTIC_FIT_BOUNDS, {
        padding: [28, 28],
        maxZoom: 5.2,
        animate: true,
      })
    }
  }

  // When a settlement hub is open during Time-Lapse, highlight who is living/moving there in `playYear`
  const activeHubResidentsAtYear = useMemo(() => {
    if (!isTimeMode || !selectedHub) return []
    const hubIds = new Set(selectedHub.people.map((p) => p.id))
    const list: { person: PersonNode; age: number; state: 'born' | 'resident' | 'traveling' | 'died' }[] = []
    for (const tr of portraitTracks) {
      if (!hubIds.has(tr.person.id)) continue
      const snap = evaluateTrackAtYear(tr, playYear)
      if (!snap) continue
      list.push({ person: tr.person, age: snap.age, state: snap.state })
    }
    list.sort((a, b) => {
      const rank = (s: string) => (s === 'traveling' ? 0 : s === 'born' ? 1 : s === 'resident' ? 2 : 3)
      return rank(a.state) - rank(b.state) || a.age - b.age
    })
    return list
  }, [isTimeMode, selectedHub, portraitTracks, playYear])

  const populatedHubCoordsAtYear = useMemo(() => {
    if (!isTimeMode) return []
    const yrBucket = Math.round(playYear)
    const activeIds = new Set<string>()
    for (const tr of portraitTracks) {
      if (yrBucket >= tr.birthYear && (tr.isLiving || yrBucket <= tr.deathYear)) {
        activeIds.add(tr.person.id)
      }
    }
    return overlayHubs
      .filter((h) => h.peopleIds.some((pid) => activeIds.has(pid)))
      .map((h) => ({ lat: h.lat, lng: h.lng }))
  }, [isTimeMode, Math.round(playYear), portraitTracks, overlayHubs])

  const offTheaterEntries = useMemo(
    () =>
      isTimeMode
        ? getOffTheaterEntriesAtYear(portraitTracks, playYear, clarityLens)
        : [],
    [isTimeMode, portraitTracks, playYear, clarityLens]
  )

  const sortedFilteredHubs = useMemo(() => {
    const q = hubQuery.trim().toLowerCase()
    const base = [...hubsWithCounts].sort((a, b) => b.totalRecords - a.totalRecords)
    if (!q) return base
    return base.filter(
      (h) =>
        h.label.toLowerCase().includes(q) ||
        h.regionSub.toLowerCase().includes(q) ||
        h.summary.toLowerCase().includes(q)
    )
  }, [hubsWithCounts, hubQuery])

  const populatedHubCoordsWest = useMemo(
    () =>
      isSplitActive
        ? populatedHubCoordsAtYear.filter((c) => c.lng < ATLANTIC_SPLIT_LNG)
        : populatedHubCoordsAtYear,
    [isSplitActive, populatedHubCoordsAtYear]
  )

  const populatedHubCoordsEast = useMemo(
    () => populatedHubCoordsAtYear.filter((c) => c.lng >= ATLANTIC_SPLIT_LNG),
    [populatedHubCoordsAtYear]
  )

  const selectAndFlyToHub = useCallback(
    (hub: (typeof hubsWithCounts)[number]) => {
      setSelectedHubId(hub.id)
      setFollowCamera(false)
      if (isSplitActive && hub.lng >= ATLANTIC_SPLIT_LNG && eastMapRef.current) {
        eastMapRef.current.flyTo(
          [hub.lat, hub.lng],
          Math.max(eastMapRef.current.getZoom(), 6),
          { duration: 0.65 }
        )
      } else {
        mapRef.current?.flyTo([hub.lat, hub.lng], Math.max(mapRef.current?.getZoom() ?? 4.5, 6), {
          duration: 0.65,
        })
      }
    },
    [isSplitActive]
  )

  const eraLabels: Record<typeof eraFilter, string> = {
    all: 'All years',
    pre1700: 'Pre-1700',
    '1700_1850': '1700–1855',
    post1850: '1856+',
  }

  return (
    <div
      className={`utv-places-stage is-${surface} ${
        sidebarCollapsed ? 'is-sidebar-collapsed' : ''
      }`}
    >
      {/* =================================================================== */}
      {/* LEFT COLUMN: FULL-ART OPEN HEIRLOOM BOOK ATLAS (DEFAULT) OR GIS MAP */}
      {/* =================================================================== */}
      <div
        className={`utv-places-map-column ${
          atlasEngineMode === 'book'
            ? 'is-open-book-mode'
            : isSplitActive
              ? 'is-split-atlas'
              : 'is-single-atlas'
        }`}
      >
        {atlasEngineMode === 'book' && (
          <PlacesOpenBookStage
            surface={surface}
            isTimeMode={isTimeMode}
            playYear={playYear}
            starterSpreadYear={starterSpreadYear}
            bookZoom={bookZoom}
            onChangeBookZoom={setBookZoom}
            showHistoricalMarkers={showHistoricalCartography}
            clarityLens={clarityLens}
            tracks={portraitTracks}
            overlayHubs={overlayHubs}
            staticHubs={hubsWithCounts}
            selectedHubId={selectedHubId}
            onSelectHub={(hubId) => setSelectedHubId(hubId)}
            onSelectPerson={onSelectPerson}
          />
        )}

        {/* GIS Leaflet Panes (hidden when in Full-Art Open-Book mode so ZERO GIS overlay touches the artwork!) */}
        <div
          style={
            atlasEngineMode === 'book'
              ? {
                  position: 'absolute',
                  inset: 0,
                  visibility: 'hidden',
                  pointerEvents: 'none',
                  zIndex: -1,
                }
              : { position: 'absolute', inset: 0 }
          }
        >
          {/* LEFT PANE: North America (57% width when split) OR Full Single Theater (100% width) */}
          <div className={`utv-split-pane is-west ${isSplitActive ? 'is-split' : 'is-full'}`}>
            <div ref={mapElRef} className="utv-places-map" />

            {atlasEngineMode === 'gis' && (
              <PlacesHistoricalCartography
                map={mapRef.current}
                projTick={mapProjTick}
                isTimeMode={isTimeMode}
                enabled={showHistoricalCartography}
                playYear={playYear}
                zoomLevel={zoomLevel}
                surface={surface}
                hemisphereFilter={isSplitActive ? 'west' : 'all'}
                populatedHubCoords={populatedHubCoordsWest}
                onSelectPerson={onSelectPerson}
              />
            )}
          </div>

          {/* RIGHT PANE: Old World — Britain, Ulster, Holland, France & Germany (43% width when split) */}
          <div
            className={`utv-split-pane is-east ${isSplitActive ? 'is-open' : 'is-folded'}`}
            aria-hidden={!isSplitActive}
          >
            <div ref={eastMapElRef} className="utv-places-map" />

            {atlasEngineMode === 'gis' && isSplitActive && (
              <PlacesHistoricalCartography
                map={eastMapRef.current}
                projTick={mapProjTick}
                isTimeMode={isTimeMode}
                enabled={showHistoricalCartography}
                playYear={playYear}
                zoomLevel={eastZoomLevel}
                surface={surface}
                hemisphereFilter="east"
                populatedHubCoords={populatedHubCoordsEast}
                onSelectPerson={onSelectPerson}
              />
            )}
          </div>

          {atlasEngineMode === 'gis' && isSplitActive && (
            <div
              className="utv-atlantic-fold-seam"
              style={{ left: `${splitSeamX}px` }}
              aria-hidden="true"
            >
              <div className="utv-atlantic-fold-gutter" />
              <div className="utv-atlantic-fold-rule" />
              <div className="utv-atlantic-fold-header">
                <span className="utv-afh-side">◀ North America</span>
                <span className="utv-afh-cut">≈ 2,600 mi Ocean Folded ≈</span>
                <span className="utv-afh-side">Old World ▶</span>
              </div>
            </div>
          )}

          {atlasEngineMode === 'gis' && (
            <PlacesPeriodAtmosphere
              map={mapRef.current}
              eastMap={isSplitActive ? eastMapRef.current : null}
              splitSeamX={isSplitActive ? splitSeamX : null}
              projTick={mapProjTick}
              zoomLevel={zoomLevel}
              isTimeMode={isTimeMode}
              starterRenaissance={starterRenaissance}
              playYear={playYear}
              surface={surface}
              hideFloatingCartouche
              onOpenDoc={onOpenDoc}
              onSelectPerson={onSelectPerson}
            />
          )}

          {atlasEngineMode === 'gis' && isTimeMode && (
            <PlacesTimelapseOverlay
              map={mapRef.current}
              eastMap={isSplitActive ? eastMapRef.current : null}
              splitSeamX={isSplitActive ? splitSeamX : null}
              projTick={mapProjTick}
              surface={surface}
              zoomLevel={zoomLevel}
              playYear={playYear}
              clarityLens={clarityLens}
              tracks={portraitTracks}
              hubs={overlayHubs}
              selectedHubId={selectedHubId}
              hideFloatingInset
              onSelectHub={(hubId) => setSelectedHubId(hubId)}
              onSelectPerson={onSelectPerson}
            />
          )}

          {atlasEngineMode === 'gis' && <div className="utv-map-credit">{activePeriodCredit}</div>}
        </div>

        {sidebarCollapsed && (
          <button
            type="button"
            className="utv-places-reopen-btn"
            onClick={() => setSidebarCollapsed(false)}
            title="Expand consolidated Places & Time-Lapse sidebar"
          >
            ⟨ Places &amp; Time-Lapse
          </button>
        )}
      </div>

      {/* =================================================================== */}
      {/* RIGHT COLUMN: ONE CONSOLIDATED NON-OVERLAPPING PLACES SIDEBAR       */}
      {/* =================================================================== */}
      {!sidebarCollapsed && (
        <aside
          className={`utv-places-sidebar is-${surface}`}
          aria-label="Places Atlas & Time-Lapse Controls"
        >
          {/* Slim Header: Title on Left · Single "Options ▾" Dropdown + Collapse on Right */}
          <div className="utv-psb-topbar">
            <div className="utv-psb-heading">
              <span className="utv-psb-kicker">
                {isTimeMode ? 'Living Time-Lapse' : `${hubsWithCounts.length} Family Hubs`}
              </span>
            </div>

            <div className="utv-psb-cam-controls">
              {atlasEngineMode === 'book' && bookZoom > 1.02 && (
                <button
                  type="button"
                  className="utv-psb-opt-trigger"
                  onClick={() => setBookZoom(1)}
                  title="Reset book zoom to 100%"
                >
                  {Math.round(bookZoom * 100)}% ↺
                </button>
              )}

              <div className="utv-psb-opt-wrap" ref={optionsMenuRef}>
                <button
                  type="button"
                  className={`utv-psb-opt-trigger ${optionsMenuOpen ? 'is-open' : ''}`}
                  onClick={() => setOptionsMenuOpen((o) => !o)}
                  aria-expanded={optionsMenuOpen}
                  title="Map style, playback speed, zoom & filter options"
                >
                  ⚙ Options ▾
                </button>

                {optionsMenuOpen && (
                  <div className={`utv-psb-opt-popover is-${surface}`} role="dialog" aria-label="Map and playback options">
                    {/* 1. Map Engine */}
                    <div className="utv-opt-label">Map View</div>
                    <div className="utv-psb-style-switch" role="group" aria-label="Atlas rendering engine">
                      <button
                        type="button"
                        className={`utv-psb-style-btn ${atlasEngineMode === 'book' ? 'is-active' : ''}`}
                        onClick={() => setAtlasEngineMode('book')}
                      >
                        📖 Illustrated Book
                      </button>
                      <button
                        type="button"
                        className={`utv-psb-style-btn ${atlasEngineMode === 'gis' ? 'is-active' : ''}`}
                        onClick={() => {
                          setAtlasEngineMode('gis')
                          window.setTimeout(() => {
                            mapRef.current?.invalidateSize({ animate: false })
                            eastMapRef.current?.invalidateSize({ animate: false })
                          }, 40)
                        }}
                      >
                        🗺️ Street-Zoom GIS
                      </button>
                    </div>

                    {atlasEngineMode === 'gis' && (
                      <>
                        <div className="utv-opt-label">Atlantic Split</div>
                        <div className="utv-psb-split-switch" role="group">
                          <button
                            type="button"
                            className={`utv-psb-style-btn ${splitAtlasMode === 'auto' ? 'is-active' : ''}`}
                            onClick={() => {
                              setSplitAtlasMode('auto')
                              if (isTimeMode) setFollowCamera(true)
                            }}
                          >
                            Auto Split
                          </button>
                          <button
                            type="button"
                            className={`utv-psb-style-btn ${splitAtlasMode === 'split' ? 'is-active' : ''}`}
                            onClick={() => {
                              setSplitAtlasMode('split')
                              if (isTimeMode) setFollowCamera(true)
                            }}
                          >
                            Always Split
                          </button>
                          <button
                            type="button"
                            className={`utv-psb-style-btn ${splitAtlasMode === 'single' ? 'is-active' : ''}`}
                            onClick={() => {
                              setSplitAtlasMode('single')
                              if (isTimeMode) setFollowCamera(true)
                            }}
                          >
                            Full Ocean
                          </button>
                        </div>
                      </>
                    )}

                    {/* 2. Zoom Controls */}
                    <div className="utv-opt-label">Zoom</div>
                    <div className="utv-opt-zoom-row">
                      <div className="utv-psb-zoom-seg" role="group" aria-label="Map zoom">
                        <button
                          type="button"
                          onClick={() => {
                            if (atlasEngineMode === 'book') {
                              setBookZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))
                            } else {
                              setFollowCamera(false)
                              mapRef.current?.zoomOut(0.6)
                              if (isSplitActive) eastMapRef.current?.zoomOut(0.6)
                            }
                          }}
                          aria-label="Zoom out"
                        >
                          −
                        </button>
                        <span>
                          {atlasEngineMode === 'book' ? `${Math.round(bookZoom * 100)}%` : `${zoomPct}%`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (atlasEngineMode === 'book') {
                              setBookZoom((z) => Math.min(2.75, Number((z + 0.25).toFixed(2))))
                            } else {
                              setFollowCamera(false)
                              mapRef.current?.zoomIn(0.6)
                              if (isSplitActive) eastMapRef.current?.zoomIn(0.6)
                            }
                          }}
                          aria-label="Zoom in"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="utv-opt-reset-btn"
                        onClick={() => {
                          if (atlasEngineMode === 'book') {
                            setBookZoom(1)
                            setSelectedHubId(null)
                          } else {
                            fitAll()
                          }
                        }}
                      >
                        Reset View
                      </button>
                    </div>

                    {/* 3. Time-Lapse Speed, Portrait Filter & Overlays */}
                    {isTimeMode ? (
                      <>
                        <div className="utv-opt-label">Playback Speed</div>
                        <div className="utv-opt-speed-row">
                          {SPEED_OPTIONS.map((spd) => (
                            <button
                              key={spd}
                              type="button"
                              className={`utv-opt-chip ${playSpeed === spd ? 'is-active' : ''}`}
                              onClick={() => setPlaySpeed(spd)}
                            >
                              {spd}×
                            </button>
                          ))}
                        </div>

                        <div className="utv-opt-label">Portrait Display</div>
                        <div className="utv-opt-speed-row">
                          {CLARITY_LENS_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              className={`utv-opt-chip ${clarityLens === opt.id ? 'is-active' : ''}`}
                              onClick={() => setClarityLens(opt.id)}
                              title={opt.hint}
                            >
                              {opt.shortLabel}
                            </button>
                          ))}
                        </div>

                        <div className="utv-opt-label">Pacing &amp; Map Markers</div>
                        <div className="utv-opt-checks">
                          <button
                            type="button"
                            className={`utv-opt-check-row ${autoSlowCrossings ? 'is-on' : ''}`}
                            onClick={() => setAutoSlowCrossings((v) => !v)}
                          >
                            <span>⏳ Auto-Slow on Voyages &amp; Wars</span>
                            <span>{autoSlowCrossings ? '✓' : ''}</span>
                          </button>
                          <button
                            type="button"
                            className={`utv-opt-check-row ${showHistoricalCartography ? 'is-on' : ''}`}
                            onClick={() => setShowHistoricalCartography((v) => !v)}
                          >
                            <span>🗺️ Wars &amp; Newly Founded Towns</span>
                            <span>{showHistoricalCartography ? '✓' : ''}</span>
                          </button>
                          {atlasEngineMode === 'gis' && (
                            <button
                              type="button"
                              className={`utv-opt-check-row ${followCamera ? 'is-on' : ''}`}
                              onClick={() => setFollowCamera((v) => !v)}
                            >
                              <span>🎥 Auto-Zoom GIS Camera</span>
                              <span>{followCamera ? '✓' : ''}</span>
                            </button>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="utv-opt-label">Filter Family Hubs by Era</div>
                        <div className="utv-psb-era-filter" role="group">
                          {(['all', 'pre1700', '1700_1850', 'post1850'] as const).map((k) => (
                            <button
                              key={k}
                              type="button"
                              className={`utv-psb-era-tab ${eraFilter === k ? 'is-active' : ''}`}
                              onClick={() => setEraFilter(k)}
                            >
                              {eraLabels[k]}
                            </button>
                          ))}
                        </div>

                        {atlasEngineMode === 'book' ? (
                          <>
                            <div className="utv-opt-label">Preview Book Era Artwork</div>
                            <div className="utv-opt-era-chips">
                              {[
                                { yr: 1570, label: '1570 Renaissance' },
                                { yr: 1675, label: '1675 Woodcut' },
                                { yr: 1755, label: '1755 Colonial' },
                                { yr: 1848, label: '1848 Colton' },
                                { yr: 1863, label: '1863 Civil War' },
                                { yr: 1944, label: '1944 Radar' },
                                { yr: 2015, label: 'Modern' },
                              ].map((chip) => (
                                <button
                                  key={chip.yr}
                                  type="button"
                                  className={`utv-opt-chip ${starterSpreadYear === chip.yr ? 'is-active' : ''}`}
                                  onClick={() => setStarterSpreadYear(chip.yr)}
                                >
                                  {chip.label}
                                </button>
                              ))}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="utv-opt-label">Starter Map Backdrop</div>
                            <div className="utv-psb-style-switch" role="group">
                              <button
                                type="button"
                                className={`utv-psb-style-btn ${starterRenaissance ? 'is-active' : ''}`}
                                onClick={() => setStarterRenaissance(true)}
                              >
                                🐉 Renaissance
                              </button>
                              <button
                                type="button"
                                className={`utv-psb-style-btn ${!starterRenaissance ? 'is-active' : ''}`}
                                onClick={() => setStarterRenaissance(false)}
                              >
                                🗺️ Modern
                              </button>
                            </div>
                          </>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="utv-psb-icon-btn"
                onClick={() => setSidebarCollapsed(true)}
                title="Collapse sidebar for full-bleed map"
                aria-label="Collapse sidebar"
              >
                ⟩
              </button>
            </div>
          </div>

          {/* Minimal Time-Lapse Scrubber Deck (All Extra Filters Tucked Inside ⚙ Options ▾) */}
          <div className="utv-psb-controls-block">
            <PlacesTimelapsePlayer
              surface={surface}
              variant="sidebar"
              isTimeMode={isTimeMode}
              isPlaying={isPlaying}
              playYear={playYear}
              playSpeed={playSpeed}
              autoSlowCrossings={autoSlowCrossings}
              followCamera={followCamera}
              showHistoricalCartography={showHistoricalCartography}
              clarityLens={clarityLens}
              milestoneHeadline={timeHudStats.milestoneHeadline}
              aliveCount={timeHudStats.aliveCount}
              bornCount={timeHudStats.bornCount}
              travelCount={timeHudStats.travelCount}
              diedCount={timeHudStats.diedCount}
              waveSeries={waveHistogram}
              feedEvents={timeHudStats.feedEvents}
              onStartTimeLapse={startTimeLapse}
              onExitTimeLapse={exitTimeLapse}
              onTogglePlay={handleTogglePlay}
              onRestart={handleRestart}
              onChangeYear={(nextYr) => {
                playYearRef.current = nextYr
                setPlayYear(nextYr)
                if (followCamera && !isPlayingRef.current) {
                  flyToLivingEnvelope(nextYr, 1.25)
                }
              }}
              onStepYears={handleStepYears}
              onChangeSpeed={(spd) => setPlaySpeed(spd)}
              onToggleAutoSlow={() => setAutoSlowCrossings((v) => !v)}
              onToggleFollowCamera={() => setFollowCamera((v) => !v)}
              onToggleHistoricalCartography={() => setShowHistoricalCartography((v) => !v)}
              onChangeClarityLens={setClarityLens}
              onSelectPerson={onSelectPerson}
            />
          </div>

          {/* Scrollable Unified Sidebar Content */}
          <div className="utv-psb-scroll">
            {isTimeMode && (
              <>
                <PlacesEraSidebarCard
                  playYear={playYear}
                  surface={surface}
                  milestoneHeadline={timeHudStats.milestoneHeadline}
                  onOpenDoc={onOpenDoc}
                  onSelectPerson={onSelectPerson}
                />

                {offTheaterEntries.length > 0 && (
                  <section className="utv-psb-pacific-card">
                    <div className="utv-psb-pacific-kicker">
                      <span>⚓ {offTheaterEntries[0].theaterTag}</span>
                      <span>{Math.round(playYear)}</span>
                    </div>
                    <div className="utv-psb-pacific-list">
                      {offTheaterEntries.slice(0, 4).map((oe) => (
                        <button
                          key={oe.track.person.id}
                          type="button"
                          className="utv-psb-pacific-row"
                          onClick={() => onSelectPerson(oe.track.person.id)}
                        >
                          <img
                            src={oe.track.portraitUrl}
                            alt=""
                            style={{ borderColor: oe.track.color }}
                          />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="utv-psb-pacific-name">
                              {oe.track.person.name}
                            </div>
                            <div className="utv-psb-pacific-act">
                              {oe.activityText}
                            </div>
                          </div>
                          <span style={{ opacity: 0.55, fontSize: 12 }}>→</span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}

            {selectedHub ? (
              <section className="utv-psb-hub-inspector">
                <button
                  type="button"
                  className="utv-psb-back-btn"
                  onClick={() => setSelectedHubId(null)}
                >
                  ← {isTimeMode ? 'Back to Live Family Chronicle' : `All ${hubsWithCounts.length} Family Places`}
                </button>

                <div className="utv-psb-hub-photo">
                  <img src={selectedHub.imageUrl} alt={selectedHub.label} />
                  {isAiGeneratedVisual(selectedHub.imageUrl) && (
                    <span className="utv-ai-micro-tag">AI-generated illustration</span>
                  )}
                </div>

                <div className="utv-section-kicker" style={{ marginTop: 10 }}>
                  {selectedHub.regionSub}
                </div>
                <h3 className="utv-place-title" style={{ fontSize: 20 }}>
                  {selectedHub.label}
                </h3>
                <p className="utv-place-desc">{selectedHub.summary}</p>

                {isTimeMode && activeHubResidentsAtYear.length > 0 && (
                  <>
                    <div
                      className="utv-section-kicker"
                      style={{ marginTop: 14, color: '#8E5B3A', opacity: 1 }}
                    >
                      Active Here in {Math.round(playYear)} ({activeHubResidentsAtYear.length}) · Click for Story
                    </div>
                    <div className="utv-rel-list">
                      {activeHubResidentsAtYear.map(({ person: p, age, state }) => {
                        const sn = getPersonSurname(p)
                        const col = getSurnameHex(sn)
                        const stateBadge =
                          state === 'born'
                            ? '✦ Newborn'
                            : state === 'traveling'
                              ? '⛵ Moving'
                              : state === 'died'
                                ? '✝ Passing'
                                : `Age ${age}`
                        return (
                          <button
                            key={`yr-${p.id}`}
                            type="button"
                            className="utv-rel-card"
                            onClick={() => onSelectPerson(p.id)}
                          >
                            <img
                              src={resolveAvatarUrl(p, liveAvatarByPersonId)}
                              alt=""
                              className="utv-rel-avatar"
                              style={{ borderColor: col }}
                              loading="lazy"
                            />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div className="utv-rel-name">{p.name}</div>
                              <div className="utv-rel-meta">
                                <span className="tb-branch-dot" style={{ background: col }} />
                                <span style={{ fontWeight: 700 }}>{stateBadge}</span>
                                <span>· {p.years}</span>
                              </div>
                            </div>
                            <span className="utv-rel-arrow">→</span>
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}

                <div className="utv-section-kicker" style={{ marginTop: 14 }}>
                  All Generations Documented Here ({selectedHub.people.length}) · Click for Story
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
                          src={resolveAvatarUrl(p, liveAvatarByPersonId)}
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
                        .sort(
                          (a, b) =>
                            Number(a.imageUrl?.endsWith('.svg')) -
                            Number(b.imageUrl?.endsWith('.svg'))
                        )
                        .slice(0, 12)
                        .map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            className="utv-place-doc-tile"
                            onClick={() => onOpenDoc(d.id)}
                          >
                            {d.imageUrl && (
                              <img src={d.imageUrl} alt={d.title} loading="lazy" />
                            )}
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
              </section>
            ) : isTimeMode ? (
              <>
                <PlacesLiveChronicleList
                  surface={surface}
                  playYear={playYear}
                  feedEvents={timeHudStats.feedEvents}
                  maxItems={8}
                  onSelectPerson={onSelectPerson}
                />

                <section className="utv-psb-directory" style={{ marginTop: 14 }}>
                  <div className="utv-section-kicker" style={{ marginBottom: 8 }}>
                    Jump to Any Family Hub ({hubsWithCounts.length})
                  </div>
                  <div className="utv-psb-hub-list">
                    {sortedFilteredHubs.map((hub) => (
                      <button
                        key={hub.id}
                        type="button"
                        className="utv-psb-hub-row"
                        onClick={() => selectAndFlyToHub(hub)}
                      >
                        <img
                          src={hub.imageUrl}
                          alt=""
                          className="utv-psb-hub-thumb"
                          loading="lazy"
                        />
                        <div className="utv-psb-hub-copy">
                          <span className="utv-psb-hub-name">{hub.label}</span>
                          <span className="utv-psb-hub-sub">{hub.regionSub}</span>
                        </div>
                        <span className="utv-psb-hub-count">{hub.people.length}</span>
                      </button>
                    ))}
                  </div>
                </section>
              </>
            ) : (
              <section className="utv-psb-directory">
                <input
                  type="search"
                  className="utv-psb-search"
                  placeholder={`Filter ${hubsWithCounts.length} family places or counties…`}
                  value={hubQuery}
                  onChange={(e) => setHubQuery(e.target.value)}
                />

                <div className="utv-psb-hub-list">
                  {sortedFilteredHubs.map((hub) => (
                    <button
                      key={hub.id}
                      type="button"
                      className="utv-psb-hub-row"
                      onClick={() => selectAndFlyToHub(hub)}
                    >
                      <img
                        src={hub.imageUrl}
                        alt=""
                        className="utv-psb-hub-thumb"
                        loading="lazy"
                      />
                      <div className="utv-psb-hub-copy">
                        <span className="utv-psb-hub-name">{hub.label}</span>
                        <span className="utv-psb-hub-sub">{hub.regionSub}</span>
                      </div>
                      <span className="utv-psb-hub-count">
                        {hub.totalRecords.toLocaleString()}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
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
  initialLang = 'en',
  onSelectPerson,
  onOpenDoc,
}: {
  surface: 'paper' | 'dark'
  initialLang?: 'en' | 'fa'
  onSelectPerson: (personId: string) => void
  onOpenDoc?: (docId: string) => void
}) {
  const [activeChapterId, setActiveChapterId] = useState<string>(
    COHESIVE_STORY_CHAPTERS[0]?.id ?? 'chapter-1'
  )
  const [lang, setLang] = useState<'en' | 'fa'>(initialLang)
  useEffect(() => {
    setLang(initialLang)
  }, [initialLang])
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
                      {ch.id === 'chapter-6' && bIdx === 3 && (
                        <figure className="utv-book-figure is-primary-doc-inset">
                          <button
                            type="button"
                            className="utv-book-img-btn"
                            onClick={() => onOpenDoc?.('doc-sagamore-wabash-1976')}
                            title="Inspect Bob Hicks’s original Oct. 13, 1976 Sagamore of the Wabash certificate in full resolution"
                          >
                            <img
                              src="./docs/tree/bob-hicks-sagamore-of-the-wabash-1976.jpg"
                              alt="Original framed October 13, 1976 State of Indiana Sagamore of the Wabash commission awarded to Robert P. Hicks and signed by Governor Otis R. Bowen, M.D."
                              className="utv-book-img is-framed-doc"
                              loading="lazy"
                            />
                          </button>
                          <figcaption className="utv-book-figcaption">
                            <span className="utv-book-plate-label">
                              {lang === 'fa'
                                ? 'سندِ اصلی خانوادگی · ۱۳ اکتبر ۱۹۷۶'
                                : 'Original Family Document · Oct. 13, 1976'}
                            </span>
                            {lang === 'fa'
                              ? 'فرمانِ قاب‌شده و ممهور به مهر برجستهٔ طلاییِ «ساگامورِ واباش» به نام رابرت پی. هیکس (Robert P. Hicks) با امضای فرماندار ایندیانا، دکتر اوتیس آر. بوئن — به‌پاسِ «انسانیت در زیستن، وفاداری در دوستی، خِرَد در مشورت و الهام‌بخشی در رهبری».'
                              : 'Original gold-sealed Sagamore of the Wabash commission bestowed upon twenty-six-year-old Robert P. Hicks at Indianapolis on October 13, 1976, and signed by Governor Otis R. Bowen, M.D., citing “his Humanity in Living, his Loyalty in Friendship, his Wisdom in Council, and his Inspiration in Leadership.”'}
                          </figcaption>
                        </figure>
                      )}
                      {ch.id === 'chapter-6' && bIdx === ch.blocks.length - 1 && (
                        <figure
                          className="utv-book-figure is-primary-doc-inset"
                          style={{ maxWidth: 610 }}
                        >
                          <button
                            type="button"
                            className="utv-book-img-btn"
                            onClick={() => onOpenDoc?.('doc-kyle-gerding-mid-america-emmy')}
                            title="Inspect Kyle Gerding’s 50th Annual Mid-America Emmy Award broadcast card in full resolution"
                          >
                            <img
                              src="./docs/tree/kyle-gerding-mid-america-emmy.jpg"
                              alt="50th Annual Mid-America Emmy Awards presentation card honoring Kyle Gerding and Andrea Firestone at KSDK St. Louis in Category 203 Evening Newscast — Larger Markets (1–49) for House Explosion 5PM"
                              className="utv-book-img is-framed-doc"
                              loading="lazy"
                            />
                          </button>
                          <figcaption className="utv-book-figcaption">
                            <span className="utv-book-plate-label">
                              {lang === 'fa'
                                ? 'افتخارِ نسلِ جوان · پنجاهمین دورهٔ جوایز منطقه‌ای اِمی'
                                : 'Next-Generation Milestone · 50th Annual Mid-America Emmy Awards'}
                            </span>
                            {lang === 'fa'
                              ? 'لوحِ معرفیِ پنجاهمین دورهٔ جوایز اِمی (Mid-America Emmys) در بخش ۲۰۳ «خبر شامگاهی — بازارهای بزرگ»: برنامهٔ «House Explosion 5PM» از شبکهٔ KSDK سنت‌لوئیس به تهیه‌کنندگیِ کایل گردینگ (Kyle Gerding) و آندریا فایرستون — پیش از همکار شدن کایل با مادرش کِلی (هیکس) گردینگ در یک سازمان خبری.'
                              : '50th Annual Mid-America Emmy Awards presentation card honoring Kyle Gerding and Andrea Firestone at KSDK (5 On Your Side, St. Louis) in Category 203: Evening Newscast — Larger Markets (1–49) for “House Explosion 5PM,” ahead of Kyle teaming up at a news organization alongside his mother Kelly (Hicks) Gerding.'}
                          </figcaption>
                        </figure>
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
