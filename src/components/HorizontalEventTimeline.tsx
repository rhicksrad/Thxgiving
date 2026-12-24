import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  HORIZONTAL_TIMELINE_EVENTS,
  TIMELINE_ERA_ZONES,
  type HorizontalTimelineEvent,
  type TimelineEraZone,
  type TimelineLensKey,
} from '../data/familyHorizontalTimelineData'
import {
  PEOPLE_MAP,
  isDocumentedSlaveholder,
} from '../data/familyTreePeople'
import {
  getPersonSurname,
  getSurnameHex,
} from '../data/familySurnameColors'
import { getPersonVisual, isAiGeneratedVisual } from '../data/familyTreeDocs'

export interface HorizontalEventTimelineProps {
  surface: 'paper' | 'dark'
  lens: TimelineLensKey
  liveAvatarByPersonId?: Record<string, string>
  onSelectPerson: (personId: string) => void
  onOpenDoc: (docId: string) => void
}

interface PositionedTimelineEvent {
  event: HorizontalTimelineEvent
  x: number
  side: 'above' | 'below'
  stemTier: 'short' | 'tall'
}

interface EraDividerMarker {
  zone: TimelineEraZone
  x: number
}

const TRACK_LEFT_PAD = 220
const TRACK_RIGHT_PAD = 260
const MIN_STEP_X = 202
const MIN_CHRONO_YEAR = 1598
const MAX_CHRONO_YEAR = 2026

function resolvePersonThumb(
  personId: string,
  liveAvatarByPersonId?: Record<string, string>
): string {
  if (liveAvatarByPersonId?.[personId]) return liveAvatarByPersonId[personId]
  const p = PEOPLE_MAP[personId]
  if (!p) return './docs/tree/purdue-university-hall.jpg'
  return getPersonVisual(p.id, p.branch, p.gen).imageUrl
}

function computeEraBackdropWeights(year: number): Record<string, number> {
  // Smooth cross-dissolve across all 7 historical era zones based on viewport center year
  const weights: Record<string, number> = {}
  let total = 0
  for (const z of TIMELINE_ERA_ZONES) {
    const mid = (z.startYear + z.endYear) * 0.5
    const halfSpan = Math.max(14, (z.endYear - z.startYear) * 0.5)
    const distOutside =
      year < z.startYear
        ? z.startYear - year
        : year > z.endYear
          ? year - z.endYear
          : 0
    // Inside the era zone weight is 1.0, with an 18-year smooth cosine-like falloff outside
    const fadeWindow = 20
    let w = 0
    if (distOutside === 0) {
      // Slight gentle peak near center so ties resolve cleanly
      const centerBonus = 0.15 * (1 - Math.min(1, Math.abs(year - mid) / halfSpan))
      w = 1 + centerBonus
    } else if (distOutside < fadeWindow) {
      const t = 1 - distOutside / fadeWindow
      w = t * t * (3 - 2 * t)
    }
    weights[z.id] = w
    total += w
  }
  if (total <= 0) {
    weights[TIMELINE_ERA_ZONES[0].id] = 1
    return weights
  }
  for (const k of Object.keys(weights)) {
    weights[k] = weights[k] / total
  }
  return weights
}

export function HorizontalEventTimeline({
  surface,
  lens,
  liveAvatarByPersonId,
  onSelectPerson,
  onOpenDoc,
}: HorizontalEventTimelineProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const dragStateRef = useRef<{
    active: boolean
    moved: boolean
    startX: number
    startScrollLeft: number
  }>({
    active: false,
    moved: false,
    startX: 0,
    startScrollLeft: 0,
  })

  const [activeEventId, setActiveEventId] = useState<string | null>(null)
  const [centerYear, setCenterYear] = useState<number>(1608)
  const [scrollRatio, setScrollRatio] = useState<number>(0)
  const [isDragging, setIsDragging] = useState<boolean>(false)

  // Filter events by top lens pill ('all' | 'wars' | 'crossed' | 'crises')
  const filteredEvents = useMemo(() => {
    const sorted = [...HORIZONTAL_TIMELINE_EVENTS].sort(
      (a, b) => a.yearSort - b.yearSort
    )
    if (lens === 'all') return sorted
    return sorted.filter((ev) => ev.lenses.includes(lens))
  }, [lens])

  // Compute monotonic horizontal layout so popup cards NEVER overlap while preserving chronological rhythm
  const layout = useMemo(() => {
    const items: PositionedTimelineEvent[] = []
    let prevX = TRACK_LEFT_PAD - MIN_STEP_X

    for (let i = 0; i < filteredEvents.length; i++) {
      const ev = filteredEvents[i]
      // Blend chronological spacing with guaranteed minimum horizontal cadence so cards on the same side
      // (even indices above, odd indices below) always have >= 2 * MIN_STEP_X (404px) center-to-center (> 264px card + 140px air!)
      const prevYear = i > 0 ? filteredEvents[i - 1].yearSort : ev.yearSort
      const yearGap = Math.max(0, ev.yearSort - prevYear)
      const extraChronoGap = Math.min(130, yearGap * 3.1)
      const x =
        i === 0
          ? TRACK_LEFT_PAD
          : Math.round(prevX + MIN_STEP_X + extraChronoGap)
      prevX = x

      const side: 'above' | 'below' = i % 2 === 0 ? 'above' : 'below'
      // Alternate short & tall popup stem lines on each side for a classic museum frieze silhouette
      const sideIndex = Math.floor(i / 2)
      const stemTier: 'short' | 'tall' = sideIndex % 2 === 0 ? 'short' : 'tall'

      items.push({
        event: ev,
        x,
        side,
        stemTier,
      })
    }

    const totalWidth =
      items.length > 0
        ? items[items.length - 1].x + TRACK_RIGHT_PAD
        : 1400

    // Piecewise linear mapping from any year -> track X (for decade ticks & era dividers!)
    const yearToX = (yr: number): number => {
      if (items.length === 0) return TRACK_LEFT_PAD
      if (yr <= items[0].event.yearSort) {
        return Math.max(
          48,
          items[0].x - (items[0].event.yearSort - yr) * 7.5
        )
      }
      const last = items[items.length - 1]
      if (yr >= last.event.yearSort) {
        return Math.min(
          totalWidth - 48,
          last.x + (yr - last.event.yearSort) * 7.5
        )
      }
      for (let i = 0; i < items.length - 1; i++) {
        const a = items[i]
        const b = items[i + 1]
        if (yr >= a.event.yearSort && yr <= b.event.yearSort) {
          const span = Math.max(0.1, b.event.yearSort - a.event.yearSort)
          const t = (yr - a.event.yearSort) / span
          return a.x + t * (b.x - a.x)
        }
      }
      return items[0].x
    }

    // Inverse mapping: track X -> historical year (drives live cross-fading period background!)
    const xToYear = (px: number): number => {
      if (items.length === 0) return 1620
      if (px <= items[0].x) return items[0].event.yearSort
      const last = items[items.length - 1]
      if (px >= last.x) return last.event.yearSort
      for (let i = 0; i < items.length - 1; i++) {
        const a = items[i]
        const b = items[i + 1]
        if (px >= a.x && px <= b.x) {
          const spanX = Math.max(1, b.x - a.x)
          const t = (px - a.x) / spanX
          return a.event.yearSort + t * (b.event.yearSort - a.event.yearSort)
        }
      }
      return items[0].event.yearSort
    }

    // Quarter-century & decade ruler ticks along the central horizontal rail (filtered so labels don't crowd)
    const axisTicks: { year: number; x: number; isCentury: boolean; showLabel: boolean }[] = []
    let lastLabeledTickX = -999
    for (let yr = 1600; yr <= 2020; yr += 10) {
      if (yr < MIN_CHRONO_YEAR || yr > MAX_CHRONO_YEAR) continue
      const tx = Math.round(yearToX(yr))
      const isCentury = yr % 100 === 0
      const isQuarter = yr % 25 === 0 || yr === 1775 || yr === 1860 || yr === 1945
      // Avoid tick label collision with event axis pills
      const nearEventNode = items.some((it) => Math.abs(it.x - tx) < 42)
      const showLabel =
        !nearEventNode &&
        (isCentury || (isQuarter && tx - lastLabeledTickX >= 105))
      if (showLabel) lastLabeledTickX = tx
      axisTicks.push({ year: yr, x: tx, isCentury, showLabel })
    }

    const eraDividers: EraDividerMarker[] = TIMELINE_ERA_ZONES.map((zone, idx) => ({
      zone,
      x: idx === 0 ? 36 : Math.round(yearToX(zone.startYear)),
    }))

    return {
      items,
      totalWidth,
      yearToX,
      xToYear,
      axisTicks,
      eraDividers,
    }
  }, [filteredEvents])

  const syncScrollMetrics = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth)
    const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll))
    setScrollRatio(ratio)
    const viewportCenterX = el.scrollLeft + el.clientWidth * 0.5
    setCenterYear(layout.xToYear(viewportCenterX))
  }, [layout])

  // Reset scroll smoothly when lens switches & initialize metrics
  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollTo({ left: 0, behavior: 'smooth' })
    const id = window.setTimeout(syncScrollMetrics, 60)
    return () => window.clearTimeout(id)
  }, [lens, syncScrollMetrics])

  useEffect(() => {
    syncScrollMetrics()
    window.addEventListener('resize', syncScrollMetrics)
    return () => window.removeEventListener('resize', syncScrollMetrics)
  }, [syncScrollMetrics])

  // Translate vertical mouse-wheel scrolling smoothly into horizontal timeline movement when no modal is open
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (activeEventId) return
      const el = scrollerRef.current
      if (!el) return
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && Math.abs(e.deltaY) > 0) {
        el.scrollLeft += e.deltaY * 1.15
      }
    },
    [activeEventId]
  )

  // Keyboard navigation: Left/Right steps along timeline; Escape closes open Event Story modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }

      if (activeEventId) {
        if (e.key === 'Escape') {
          // Only close Event Story if no higher drawer/lightbox is open on body
          const hasHigherDrawer = document.querySelector(
            '.utv-person-drawer, .utv-museum-lightbox'
          )
          if (!hasHigherDrawer) {
            e.preventDefault()
            setActiveEventId(null)
          }
        } else if (e.key === 'ArrowRight') {
          const idx = filteredEvents.findIndex((ev) => ev.id === activeEventId)
          if (idx >= 0 && idx < filteredEvents.length - 1) {
            setActiveEventId(filteredEvents[idx + 1].id)
          }
        } else if (e.key === 'ArrowLeft') {
          const idx = filteredEvents.findIndex((ev) => ev.id === activeEventId)
          if (idx > 0) {
            setActiveEventId(filteredEvents[idx - 1].id)
          }
        }
        return
      }

      const el = scrollerRef.current
      if (!el) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        el.scrollBy({ left: 380, behavior: 'smooth' })
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        el.scrollBy({ left: -380, behavior: 'smooth' })
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeEventId, filteredEvents])

  // Mouse grab-to-pan on the background track (ignores interactive card buttons cleanly)
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const target = e.target as HTMLElement | null
    if (target?.closest('button, a')) return
    const el = scrollerRef.current
    if (!el) return
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    }
    setIsDragging(true)
  }, [])

  useEffect(() => {
    if (!isDragging) return
    const onMove = (e: MouseEvent) => {
      const st = dragStateRef.current
      const el = scrollerRef.current
      if (!st.active || !el) return
      const dx = e.clientX - st.startX
      if (Math.abs(dx) > 4) st.moved = true
      el.scrollLeft = st.startScrollLeft - dx
    }
    const onUp = () => {
      dragStateRef.current.active = false
      setIsDragging(false)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [isDragging])

  const jumpToEra = useCallback(
    (zone: TimelineEraZone) => {
      const el = scrollerRef.current
      if (!el) return
      // Find first event in or after this zone, or map zone.startYear
      const firstMatch = layout.items.find(
        (it) => it.event.yearSort >= zone.startYear
      )
      const targetX = firstMatch
        ? Math.max(0, firstMatch.x - Math.min(260, el.clientWidth * 0.25))
        : Math.max(0, layout.yearToX(zone.startYear) - 120)
      el.scrollTo({ left: targetX, behavior: 'smooth' })
    },
    [layout]
  )

  const focusAndOpenEvent = useCallback(
    (evId: string, xPos?: number) => {
      setActiveEventId(evId)
      const el = scrollerRef.current
      if (el && typeof xPos === 'number') {
        el.scrollTo({
          left: Math.max(0, xPos - el.clientWidth * 0.5),
          behavior: 'smooth',
        })
      }
    },
    []
  )

  const eraWeights = useMemo(
    () => computeEraBackdropWeights(centerYear),
    [centerYear]
  )

  const dominantEra = useMemo(() => {
    let best = TIMELINE_ERA_ZONES[0]
    let bestVal = -1
    for (const z of TIMELINE_ERA_ZONES) {
      const w = eraWeights[z.id] ?? 0
      if (w > bestVal) {
        bestVal = w
        best = z
      }
    }
    return best
  }, [eraWeights])

  const activeEventIndex = useMemo(
    () =>
      activeEventId
        ? filteredEvents.findIndex((ev) => ev.id === activeEventId)
        : -1,
    [activeEventId, filteredEvents]
  )
  const activeEvent =
    activeEventIndex >= 0 ? filteredEvents[activeEventIndex] : null

  return (
    <div className={`htl-stage is-${surface}`}>
      <style>{HTL_CSS}</style>

      {/* =================================================================== */}
      {/* 1. FULL-BLEED CROSS-FADING HISTORICAL PERIOD BACKDROP ART & WASHES  */}
      {/* =================================================================== */}
      <div className="htl-backdrop-stack" aria-hidden="true">
        {TIMELINE_ERA_ZONES.map((zone) => {
          const op = eraWeights[zone.id] ?? 0
          if (op <= 0.006) return null
          return (
            <div
              key={zone.id}
              className="htl-backdrop-layer"
              style={{ opacity: Number(op.toFixed(3)) }}
            >
              <img
                src={zone.backdropImageUrl}
                alt=""
                className="htl-backdrop-img"
                style={{
                  transform: `scale(1.05) translate3d(${((0.5 - scrollRatio) * 26).toFixed(1)}px, 0, 0)`,
                }}
              />
              <div
                className="htl-backdrop-wash"
                style={{
                  background:
                    surface === 'dark' ? zone.darkWashCss : zone.paperWashCss,
                }}
              />
            </div>
          )
        })}
        <div className="htl-backdrop-vignette" />
        <span className="htl-backdrop-ai-note">
          Period background art · AI-generated historical illustration
        </span>
      </div>

      {/* =================================================================== */}
      {/* 2. TOP PERIOD CONTEXT BANNER (ESTABLISHES ERA & WORLD ONGOINGS)     */}
      {/* =================================================================== */}
      <header
        className="htl-era-banner"
        style={{ '--htl-era-col': dominantEra.accentHex } as React.CSSProperties}
      >
        <div className="htl-era-banner-top">
          <span className="htl-era-roman">{dominantEra.romanLabel}</span>
          <span className="htl-era-dot">·</span>
          <h1 className="htl-era-title">{dominantEra.eraTitle}</h1>
          <span className="htl-era-count">
            {filteredEvents.length} Event Stories · Scroll or drag left → right
          </span>
        </div>
        <p className="htl-era-ongoings">{dominantEra.worldOngoings}</p>
      </header>

      {/* Left / Right Floating Step Arrows */}
      <button
        type="button"
        className="htl-step-arrow is-left"
        onClick={() =>
          scrollerRef.current?.scrollBy({ left: -460, behavior: 'smooth' })
        }
        aria-label="Scroll earlier in timeline"
        title="Earlier events (←)"
      >
        ‹
      </button>
      <button
        type="button"
        className="htl-step-arrow is-right"
        onClick={() =>
          scrollerRef.current?.scrollBy({ left: 460, behavior: 'smooth' })
        }
        aria-label="Scroll later in timeline"
        title="Later events (→)"
      >
        ›
      </button>

      {/* =================================================================== */}
      {/* 3. LEFT-TO-RIGHT CHRONOLOGICAL TIMELINE TRACK & POPUP STEM CARDS    */}
      {/* =================================================================== */}
      <div
        ref={scrollerRef}
        className={`htl-scroller ${isDragging ? 'is-dragging' : ''}`}
        onScroll={syncScrollMetrics}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
      >
        <div
          className="htl-track"
          style={{ width: `${layout.totalWidth}px` }}
        >
          {/* Subtle Vertical Era Boundary Markers Along the Frieze */}
          {layout.eraDividers.map(({ zone, x }) => (
            <div
              key={`div-${zone.id}`}
              className="htl-era-divider"
              style={{ left: `${x}px` }}
              aria-hidden="true"
            >
              <span className="htl-era-divider-tag">
                {zone.yearsLabel} · {zone.eraTitle}
              </span>
            </div>
          ))}

          {/* Engraved Central Horizontal Timeline Axis (1588 ── 2026) */}
          <div className="htl-axis-rail" aria-hidden="true">
            <div className="htl-axis-line" />

            {layout.axisTicks.map((tk) => (
              <div
                key={tk.year}
                className={`htl-axis-tick ${tk.isCentury ? 'is-century' : ''}`}
                style={{ left: `${tk.x}px` }}
              >
                <span className="htl-axis-tick-mark" />
                {tk.showLabel && (
                  <span className="htl-axis-tick-label">{tk.year}</span>
                )}
              </div>
            ))}
          </div>

          {/* Events Mounted on Staggered Vertical Popup Stem Lines Above & Below Axis */}
          {layout.items.map(({ event: ev, x, side, stemTier }) => {
            const isSelected = activeEventId === ev.id
            const previewParticipants = ev.participants.slice(0, 4)
            const extraCount = Math.max(
              0,
              ev.participants.length - previewParticipants.length
            )

            return (
              <div
                key={ev.id}
                className={`htl-node is-${side} is-${stemTier} ${
                  isSelected ? 'is-selected' : ''
                }`}
                style={
                  {
                    left: `${x}px`,
                    '--htl-accent': ev.accentHex,
                  } as React.CSSProperties
                }
              >
                {/* Glowing Year Node Right on the Horizontal Axis */}
                <button
                  type="button"
                  className="htl-axis-dot-btn"
                  onClick={() => focusAndOpenEvent(ev.id, x)}
                  title={`${ev.yearsSpanLabel}: ${ev.headline}`}
                >
                  <span className="htl-axis-dot" />
                  <span className="htl-axis-year-pill">{ev.axisYearLabel}</span>
                </button>

                {/* Vertical Popup Stem Line Connecting Axis to Event Card */}
                <span className="htl-popup-stem" aria-hidden="true" />

                {/* Clickable Popup Event Story Card */}
                <button
                  type="button"
                  className="htl-event-card"
                  onClick={() => focusAndOpenEvent(ev.id, x)}
                >
                  <div className="htl-card-media">
                    <img src={ev.imageUrl} alt="" loading="lazy" />
                    <div className="htl-card-media-scrim" />
                    <span className="htl-card-cat-badge">{ev.categoryBadge}</span>
                    <span className="htl-card-span-tag">{ev.yearsSpanLabel}</span>
                    {isAiGeneratedVisual(ev.imageUrl, ev.imageDocId) && (
                      <span className="htl-ai-tag">AI art</span>
                    )}
                  </div>

                  <div className="htl-card-body">
                    <h2 className="htl-card-title">{ev.headline}</h2>
                    <p className="htl-card-hook">{ev.popupHook}</p>

                    <div className="htl-card-footer">
                      <div className="htl-card-avatars">
                        {previewParticipants.map((pt) => {
                          const p = PEOPLE_MAP[pt.personId]
                          const col = p
                            ? getSurnameHex(getPersonSurname(p))
                            : ev.accentHex
                          return (
                            <img
                              key={pt.personId}
                              src={resolvePersonThumb(
                                pt.personId,
                                liveAvatarByPersonId
                              )}
                              alt={p?.name ?? ''}
                              title={p ? `${p.name} — ${pt.roleInEvent}` : ''}
                              className="htl-mini-face"
                              style={{ borderColor: col }}
                              loading="lazy"
                            />
                          )
                        })}
                        {extraCount > 0 && (
                          <span className="htl-more-faces">+{extraCount}</span>
                        )}
                      </div>
                      <span className="htl-card-cta">Event Story →</span>
                    </div>
                  </div>
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4. BOTTOM ERA & PROGRESS NAVIGATOR (CLEARS BOTTOM-LEFT 5-TAB DOCK)  */}
      {/* =================================================================== */}
      <nav className="htl-era-nav" aria-label="Jump to historical period">
        <div className="htl-era-nav-pills">
          {TIMELINE_ERA_ZONES.map((zone) => {
            const isCurrent = dominantEra.id === zone.id
            return (
              <button
                key={zone.id}
                type="button"
                className={`htl-era-jump-btn ${isCurrent ? 'is-active' : ''}`}
                onClick={() => jumpToEra(zone)}
                title={`${zone.eraTitle} (${zone.yearsLabel})`}
              >
                <span
                  className="htl-era-jump-dot"
                  style={{ background: zone.accentHex }}
                />
                <span>{zone.yearsLabel}</span>
              </button>
            )
          })}
        </div>
        <div className="htl-progress-track" aria-hidden="true">
          <div
            className="htl-progress-fill"
            style={{
              width: `${Math.max(4, scrollRatio * 100).toFixed(1)}%`,
              background: dominantEra.accentHex,
            }}
          />
        </div>
      </nav>

      {/* =================================================================== */}
      {/* 5. CLICKABLE EVENT STORY DISPATCH MODAL / EDITORIAL READER          */}
      {/* =================================================================== */}
      {activeEvent && (
        <div
          className="htl-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeEvent.headline}
          onClick={() => setActiveEventId(null)}
        >
          <article
            className={`htl-story-modal is-${surface}`}
            style={
              { '--htl-accent': activeEvent.accentHex } as React.CSSProperties
            }
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Editorial Top Bar */}
            <header className="htl-modal-topbar">
              <div className="htl-modal-nav-group">
                <button
                  type="button"
                  className="htl-modal-step-btn"
                  disabled={activeEventIndex <= 0}
                  onClick={() => {
                    if (activeEventIndex > 0) {
                      const prev = filteredEvents[activeEventIndex - 1]
                      const pos = layout.items.find(
                        (it) => it.event.id === prev.id
                      )?.x
                      focusAndOpenEvent(prev.id, pos)
                    }
                  }}
                >
                  ← Earlier Event
                </button>
                <span className="htl-modal-counter">
                  Event {activeEventIndex + 1} of {filteredEvents.length}
                </span>
                <button
                  type="button"
                  className="htl-modal-step-btn"
                  disabled={activeEventIndex >= filteredEvents.length - 1}
                  onClick={() => {
                    if (activeEventIndex < filteredEvents.length - 1) {
                      const nxt = filteredEvents[activeEventIndex + 1]
                      const pos = layout.items.find(
                        (it) => it.event.id === nxt.id
                      )?.x
                      focusAndOpenEvent(nxt.id, pos)
                    }
                  }}
                >
                  Next Event →
                </button>
              </div>

              <button
                type="button"
                className="htl-modal-close"
                onClick={() => setActiveEventId(null)}
                aria-label="Close event story"
              >
                ✕
              </button>
            </header>

            <div className="htl-modal-scroll">
              {/* Hero Plate */}
              <figure className="htl-modal-hero">
                <button
                  type="button"
                  className="htl-modal-hero-btn"
                  onClick={() => onOpenDoc(activeEvent.imageDocId)}
                  title="Inspect full-resolution plate in archive viewer"
                >
                  <img
                    src={activeEvent.imageUrl}
                    alt={activeEvent.headline}
                  />
                  <span className="htl-modal-zoom-pill">
                    🔍 View Full Archival Plate
                  </span>
                </button>
                <figcaption className="htl-modal-caption">
                  {activeEvent.imageCaption}
                  {isAiGeneratedVisual(
                    activeEvent.imageUrl,
                    activeEvent.imageDocId
                  ) && (
                    <span className="utv-ai-fineprint">
                      AI-generated historical illustration
                    </span>
                  )}
                </figcaption>
              </figure>

              {/* Event Masthead */}
              <div className="htl-modal-mast">
                <div className="htl-modal-kicker-row">
                  <span className="htl-modal-badge">
                    {activeEvent.categoryBadge}
                  </span>
                  <span className="htl-modal-years">
                    {activeEvent.yearsSpanLabel}
                  </span>
                  <span className="htl-modal-loc">
                    · {activeEvent.locationLabel}
                  </span>
                </div>
                <h2 className="htl-modal-headline">{activeEvent.headline}</h2>
                <div className="htl-modal-stakes">
                  ✦ {activeEvent.stakesBadge}
                </div>
              </div>

              {/* Section I: What Was Happening in the World & Why It Erupted */}
              <section className="htl-modal-section">
                <div className="htl-sec-kicker">
                  I. The Historical Moment · When &amp; Why It Happened
                </div>
                {activeEvent.worldWhyItHappened.map((para, idx) => (
                  <p key={idx} className="htl-modal-p">
                    {para}
                  </p>
                ))}
              </section>

              {/* Section II: How, When & Why Our Families Participated */}
              <section className="htl-modal-section is-family-highlight">
                <div className="htl-sec-kicker is-accent">
                  II. How, When &amp; Why Our Families Participated
                </div>

                {activeEvent.showRevWarAllegianceBreakdown && (
                  <div className="utv-civil-allegiance-box" style={{ marginTop: 8, marginBottom: 16 }}>
                    <div className="utv-civil-allegiance-head">
                      <span className="utv-union-badge" style={{ background: '#8F3124' }}>
                        ★ DIRECT GRANDFATHERS: 22 PATRIOTS · 0 LOYALISTS | BROTHERS, IN-LAWS &amp; COUSINS: 44 PATRIOTS vs. 10 BRITISH LOYALISTS
                      </span>
                    </div>
                    <p className="utv-civil-allegiance-lead">
                      <strong>Revolutionary War Side Breakdown Across Every Branch (1775–1783):</strong> Along the direct bloodline, <strong>all 22 direct grandfathers who took a side in America (19 uniformed Continental/Militia soldiers + 3 Association/Oath/Supply Patriots)</strong> stood for American independence with <strong>0 Loyalist direct grandfathers</strong>. Unlike the Civil War’s 54–0 Union sweep, however, auditing <strong>brothers, brothers-in-law, uncles, and 1st cousins</strong> uncovers <strong>44 Patriot kin</strong> (including NYC British POW martyr Sgt. Daniel Blodgett III and frontier martyr Thomas Hughes Sr.) alongside <strong>10 verified British Crown Loyalists ("Tories")</strong> across three colonial New Jersey, Hudson Highlands, and Mohawk Valley families:
                    </p>
                    <div className="utv-civil-state-grid">
                      <div className="utv-civil-state-item">
                        <strong>Hicks side · New England MA, RI, CT &amp; NH (9 Direct Patriots · 0 Loyalists)</strong>
                        <span>Lexington Alarm Drummer Abial Dunham Sr., Continental Pvt. Levi Bliss (R.I.), Capt. Najah Bennett (4th Conn.), father-and-son Sgt. Joshua Totman (2nd Mass. Continentals) &amp; Pvt. Stoddard Totman, father-and-son Cpl. Nehemiah Bosworth Jr. &amp; teenage Pvt. John Bosworth, Pvt./Deacon John Call Sr. (Colrain), and Capt. John Blodgett (Stafford) — plus 25+ Patriot brothers &amp; cousins led by British NYC POW martyr Sgt. Daniel Blodgett III (d. Nov. 12, 1776), Lexington Minuteman Capt. Samuel Bliss, and 2nd Conn. Continental Lt. Matthew Buell.</span>
                      </div>
                      <div className="utv-civil-state-item">
                        <strong>Hicks side · NJ &amp; Mohawk Palatines (3 Direct Patriots vs. 9 Loyalist Brothers &amp; Cousins!)</strong>
                        <span>Direct Patriots Pvt. George Teeple &amp; Pvt. Edward Montanye (1st Bn. Somerset N.J. Militia) and Pvt. John Nicholas Dockstader (2nd Tryon N.Y. Militia) — <strong>vs. 9 Loyalist kin:</strong> Sgt./Capt. Peter Teeple (King’s American Dragoons after Patriot cavalry seized his Pluckemin horse → Ontario UEL!), Cpl. Luke Teeple &amp; Pvt. William Teeple (3rd Bn. N.J. Volunteers / Skinner’s Greens at Ninety Six, S.C.), Casselman brothers Warner, William &amp; Suffrenus (Sir John Johnson’s King’s Royal Regt. of N.Y. → Ontario), and cousins Capt. John, 2nd Lt. Frederick (KIA 1781 at Otsego Lake), &amp; Sgt. John Dockstader (Butler’s Rangers / KRRNY).</span>
                      </div>
                      <div className="utv-civil-state-item">
                        <strong>Kimbrell &amp; Holt side · NY, NJ, MD &amp; Virginia (10 Direct Patriots vs. 1 Loyalist Son-in-Law!)</strong>
                        <span>British Brooklyn POW martyr Capt. Garrett Miller Sr. (d. Oct. 6, 1777) &amp; son Pvt. Peter Miller (West Point), 5-year Detroit/Quebec POW survivor Capt. Nathaniel Cochran, Pvt. Abraham Rundle Jr. (N.Y.), pensioner Pvt. Thomas McGee Sr. (N.J.), Pvt. William David Coy (Md.), Pvt. John Adam Stutler Jr. (Va., alongside famed scouts Jesse &amp; Capt. Elias/Ellis Hughes), plus Goshen signer Jasper Writer, Md. Oath signer Stephen Lanham Sr. &amp; Va. supplier Matthias Pitzer — while Capt. Garrett Miller’s own son-in-law <strong>Philip Roblin UEL</strong> joined the British Barrack Master’s Dept. in NYC, causing NY to confiscate his wife Elizabeth Miller’s inherited share of the family mills!</span>
                      </div>
                      <div className="utv-civil-state-item">
                        <strong>3 Quaker Pacifist Branches &amp; 0 German "Hessian" Mercenaries</strong>
                        <span>Quaker ancestors Ratcliff (N.C.), Paxson (Pa./Va.) &amp; Hartley refused arms for both King and Congress under the Quaker Peace Testimony. In Europe, Gerding/Biesemeier/Schroer lived in Lippe-Detmold &amp; Prussian Westphalia — neither rented Hessian troops to Britain (Prussia’s Frederick the Great actively blocked Hessian marches!).</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeEvent.showCivilWarUnionBreakdown && (
                  <div className="utv-civil-allegiance-box" style={{ marginTop: 8, marginBottom: 16 }}>
                    <div className="utv-civil-allegiance-head">
                      <span className="utv-union-badge">
                        ★ 100% UNION (UNITED STATES) · 47 UNIFORMED UNION KIN (+1 DRAFT &amp; +7 2ND COUSINS) · 0 CONFEDERATE
                      </span>
                    </div>
                    <p className="utv-civil-allegiance-lead">
                      <strong>Direct ancestors, brothers, uncles &amp; first cousins found so far:</strong> The tree counts <strong>47 uniformed Union soldiers &amp; sailors</strong> (plus <strong>1 July 1863 Union Draft registrant</strong> and <strong>7 verified 2nd-cousin Union soldiers</strong> = <strong>54 uniformed Union men</strong>) and has found <strong>no Confederates</strong>. A few of these men, John B. Kimbrell among them, still need a record tying the soldier to the family—even across bitterly divided slaveholding Border States (<strong>Kentucky</strong>, <strong>breakaway Western Virginia</strong>, and <strong>Missouri</strong>):
                    </p>
                    <div className="utv-civil-state-grid">
                      <div className="utv-civil-state-item">
                        <strong>Hicks side · NY, MI, OH &amp; W.Va. (15 Uniformed + 1 Draft · 0 CSA)</strong>
                        <span>Pvt. James B. Hicks (16th N.Y. Heavy Art.), brother Robert Hicks Sr. (July 1863 N.Y. Draft), Lt. Samuel L. Bliss (N.Y. Militia), Seaman Jesse M. Buell (U.S. Navy), Sarah Dockstader Bliss’s 3 brothers—Pvt. Daniel Doxtader (36th Ind., d. Nashville 1862), Pvt. Philander Doxtader (115th N.Y., arm lost Deep Bottom) &amp; Shiloh survivor Sgt. Albert Doxtader (36th Ind.)—plus Pvt. Dexter E. Buell (14th N.Y. Heavy Art.), Maj. M. D. L. Buell (144th Ohio), 1st Lt. Homer D. Call (76th N.Y. POW), and Henry Call’s 6 Purinton 1st cousins (led by 1st Lt. Alfred B. Purinton, 4th Mich. Cav. at Jefferson Davis’s capture, Pvt. Joel Purinton [61st N.Y., d. 1864], and Pvts. Thomas &amp; Oscar Purinton in the 6th W.Va. Inf.).</span>
                      </div>
                      <div className="utv-civil-state-item">
                        <strong>Kimbrell &amp; Holt side · IN, OH, KY &amp; W.Va. (27 Uniformed Union · 0 CSA)</strong>
                        <span>Direct ancestors Pvt. Adam Ferrell (34th Ind., d. Vicksburg 1863), Pvt. John A. Pittser (60th Ohio), Pvt. John B. Kimbrell (14th Ky. Cav.) &amp; Capt. Samuel Holt (6th &amp; 17th W.Va. Inf.), plus 23 brothers &amp; 1st cousins: brother Cpl. David B. Kimbrell (8th Ky. Inf., Lookout Mountain), uncle Cpl. Edom Ratcliff III (101st Ind.), Gold-Star kin Pvt. George A. Coy (123rd Ind., d. 1864), Pvt. John Coy (Ind. Inf.), Andersonville martyr Pvt. Joseph N. Stutler (W.Va., d. 1864) &amp; Pvt. William H. Cochran (4th W.Va. Cav., d. 1865), alongside 17 more Pitzer, Shrack, Stutler, Upton, McGee, Gandy, Howard, Hartley, Orr &amp; Cochran Union soldiers.</span>
                      </div>
                      <div className="utv-civil-state-item">
                        <strong>Gerding side · MO &amp; IA (5 Uniformed Union · 0 CSA / 0 MSG)</strong>
                        <span>Pvt. Christian Heinrich Gerding (Co. I, 54th Enrolled Mo. Militia), Cpl. Conrad Biesemeier (Co. D, 5th Iowa Cav.), Gold-Star brother Pvt. Friedrich Christian Biesemeier (Co. D, 5th Iowa Cav., mortally wounded Pulaski, d. Jan. 14, 1865), Gerding son-in-law Cpl. August Phillip Altheide (Co. D, 4th Mo. Cav., Pea Ridge), and Schroer brother-in-law Pvt. Herman Rudolph Lefholz (Co. K, 49th Mo. Inf., Spanish Fort).</span>
                      </div>
                      <div className="utv-civil-state-item">
                        <strong>Woody side · Western Missouri (0 Civil War Combatants)</strong>
                        <span>Tiedt ancestors immigrated from Germany post-war; pre-1900 offline vital-record brick walls behind Merle/Mickey Woody &amp; Adria Harris link to 0 Union or Confederate soldiers, with military service beginning in WWII (Ronald H. Woody, U.S. Army 1945–47).</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeEvent.familyHowAndWhy.map((para, idx) => (
                  <p key={idx} className="htl-modal-p">
                    {para}
                  </p>
                ))}

                {activeEvent.primaryQuote && (
                  <blockquote className="htl-modal-quote">
                    <p>“{activeEvent.primaryQuote.quote}”</p>
                    <cite>— {activeEvent.primaryQuote.citation}</cite>
                  </blockquote>
                )}

                <div className="htl-modal-proof">
                  <strong>Primary Archival Sources:</strong>{' '}
                  {activeEvent.primaryProof}
                </div>
              </section>

              {/* Section III: Participating Relatives & Their Specific Role in This Event */}
              <section className="htl-modal-section">
                <div className="htl-sec-kicker">
                  III. Family Participants &amp; Their Specific Role in This Event ({activeEvent.participants.length}) · Click Any Relative for Full Life Story
                </div>
                <div className="htl-participant-grid">
                  {activeEvent.participants.map((pt) => {
                    const p = PEOPLE_MAP[pt.personId]
                    const col = p
                      ? getSurnameHex(getPersonSurname(p))
                      : activeEvent.accentHex
                    const hasBlackMark = p ? isDocumentedSlaveholder(p) : false

                    return (
                      <button
                        key={pt.personId}
                        type="button"
                        className="htl-participant-card"
                        style={{ borderLeftColor: col }}
                        onClick={() => onSelectPerson(pt.personId)}
                      >
                        <div className="htl-part-head">
                          <img
                            src={resolvePersonThumb(
                              pt.personId,
                              liveAvatarByPersonId
                            )}
                            alt=""
                            className="htl-part-avatar"
                            style={{ borderColor: col }}
                            loading="lazy"
                          />
                          <div className="htl-part-meta">
                            <div className="htl-part-name">
                              {p ? p.name : pt.personId}
                              {p?.years ? (
                                <span className="htl-part-yrs">
                                  {' '}
                                  ({p.years})
                                </span>
                              ) : null}
                              {hasBlackMark && (
                                <span
                                  className="tb-blackmark-pill"
                                  title="Verified colonial/antebellum slaveholder in primary records"
                                >
                                  ● Slaveholder
                                </span>
                              )}
                            </div>
                            <div
                              className="htl-part-role"
                              style={{ color: col }}
                            >
                              {pt.roleInEvent}
                            </div>
                            <div className="htl-part-branch">{pt.branchTag}</div>
                          </div>
                          <span className="htl-part-arrow">→</span>
                        </div>
                        <p className="htl-part-detail">{pt.detail}</p>
                      </button>
                    )
                  })}
                </div>
              </section>
            </div>
          </article>
        </div>
      )}
    </div>
  )
}

const HTL_CSS = `
/* ========================================================================= */
/* LEFT-TO-RIGHT EVENT-DRIVEN HISTORICAL TIMELINE FRIEZE (1588 → 2026)       */
/* ========================================================================= */

.htl-stage {
  --htl-ink: #1E1C18;
  --htl-muted: rgba(38, 34, 29, 0.7);
  --htl-card-bg: rgba(251, 249, 243, 0.94);
  --htl-card-border: rgba(120, 106, 86, 0.28);
  --htl-rail: rgba(112, 88, 58, 0.42);
  --htl-stem-short: 20px;
  --htl-stem-tall: 40px;

  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  color: var(--htl-ink);
  font-family: 'Libre Franklin', -apple-system, BlinkMacSystemFont, sans-serif;
  user-select: none;
}

.htl-stage.is-dark {
  --htl-ink: #F3EFE6;
  --htl-muted: rgba(236, 230, 218, 0.7);
  --htl-card-bg: rgba(24, 22, 19, 0.93);
  --htl-card-border: rgba(230, 206, 174, 0.22);
  --htl-rail: rgba(218, 186, 142, 0.36);
}

/* 1. Cross-Fading Period Backgrounds */
.htl-backdrop-stack {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.htl-backdrop-layer {
  position: absolute;
  inset: 0;
  transition: opacity 0.32s ease-out;
}

.htl-backdrop-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 38%;
  filter: saturate(1.06) contrast(1.05);
  will-change: transform;
}

.htl-stage.is-dark .htl-backdrop-img {
  filter: saturate(1.02) brightness(0.84) contrast(1.08);
}

.htl-backdrop-wash {
  position: absolute;
  inset: 0;
}

.htl-backdrop-vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse at 50% 52%,
    transparent 35%,
    rgba(24, 20, 15, 0.14) 100%
  );
}

.htl-stage.is-dark .htl-backdrop-vignette {
  background: radial-gradient(
    ellipse at 50% 52%,
    transparent 30%,
    rgba(0, 0, 0, 0.45) 100%
  );
}

.htl-backdrop-ai-note {
  position: absolute;
  right: 16px;
  bottom: 54px;
  font-size: 8.5px;
  letter-spacing: 0.03em;
  opacity: 0.42;
}

/* 2. Top Period Context Banner (sits cleanly at top of timeline with zero floating filter pill above it) */
.htl-era-banner {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 12;
  width: min(940px, calc(100vw - 32px));
  padding: 5px 15px 6px;
  border-radius: 12px;
  background: var(--htl-card-bg);
  border: 1px solid var(--htl-card-border);
  border-left: 4px solid var(--htl-era-col, #8E5B3A);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(20, 17, 13, 0.1);
  pointer-events: none;
}

.htl-era-banner-top {
  display: flex;
  align-items: baseline;
  flex-wrap: nowrap;
  gap: 7px;
  overflow: hidden;
}

.htl-era-roman {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--htl-era-col, #8E5B3A);
}

.htl-stage.is-dark .htl-era-roman {
  color: #E5B68A;
}

.htl-era-dot {
  opacity: 0.4;
}

.htl-era-title {
  margin: 0;
  font-family: 'Newsreader', Georgia, serif;
  font-size: clamp(14.5px, 1.45vw, 18px);
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.htl-era-count {
  margin-left: auto;
  font-size: 10.5px;
  font-weight: 700;
  opacity: 0.62;
  white-space: nowrap;
}

.htl-era-ongoings {
  margin: 3px 0 0;
  font-size: 11.5px;
  line-height: 1.35;
  color: var(--htl-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Floating Left/Right Step Arrows */
.htl-step-arrow {
  position: absolute;
  top: 54%;
  transform: translateY(-50%);
  z-index: 15;
  appearance: none;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--htl-card-border);
  background: var(--htl-card-bg);
  color: var(--htl-ink);
  font-size: 22px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.16);
  backdrop-filter: blur(10px);
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.htl-step-arrow:hover {
  transform: translateY(-50%) scale(1.07);
  border-color: #8E5B3A;
}

.htl-step-arrow.is-left {
  left: 14px;
}

.htl-step-arrow.is-right {
  right: 14px;
}

/* 3. Horizontal Scrollable Track */
.htl-scroller {
  position: relative;
  z-index: 5;
  flex: 1;
  width: 100%;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  cursor: grab;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.htl-scroller::-webkit-scrollbar {
  display: none;
}

.htl-scroller.is-dragging {
  cursor: grabbing;
}

.htl-track {
  position: relative;
  height: 100%;
  min-height: 540px;
}

/* Subtle Era Boundary Vertical Hairlines */
.htl-era-divider {
  position: absolute;
  top: 124px;
  bottom: 66px;
  width: 1px;
  border-left: 1px dashed rgba(130, 112, 88, 0.28);
  pointer-events: none;
}

.htl-era-divider-tag {
  position: absolute;
  top: 4px;
  left: 8px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(130, 112, 88, 0.11);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--htl-muted);
  white-space: nowrap;
}

/* Central Horizontal Timeline Axis */
.htl-axis-rail {
  position: absolute;
  left: 36px;
  right: 36px;
  top: 55.5%;
  height: 0;
  pointer-events: none;
}

.htl-axis-line {
  position: absolute;
  left: 0;
  right: 0;
  top: -1.5px;
  height: 3px;
  border-radius: 999px;
  background: var(--htl-rail);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.35);
}

.htl-stage.is-dark .htl-axis-line {
  box-shadow: 0 0 12px rgba(218, 186, 142, 0.18);
}

.htl-axis-tick {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
}

.htl-axis-tick-mark {
  display: block;
  width: 1px;
  height: 10px;
  margin-top: -5px;
  background: var(--htl-rail);
}

.htl-axis-tick.is-century .htl-axis-tick-mark {
  width: 2px;
  height: 18px;
  margin-top: -9px;
}

.htl-axis-tick-label {
  position: absolute;
  top: 9px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 9.5px;
  font-weight: 700;
  color: var(--htl-muted);
  opacity: 0.75;
  font-variant-numeric: tabular-nums;
}

.htl-axis-tick.is-century .htl-axis-tick-label {
  font-size: 11px;
  font-weight: 800;
  opacity: 0.95;
}

/* Event Popup Stem Nodes (Above & Below Central Rail) */
.htl-node {
  position: absolute;
  top: 55.5%;
  width: 0;
  height: 0;
  z-index: 8;
}

.htl-node:hover,
.htl-node.is-selected {
  z-index: 22;
}

.htl-axis-dot-btn {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, -50%);
  appearance: none;
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  z-index: 3;
}

.htl-axis-dot {
  display: block;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--htl-accent, #8E5B3A);
  border: 2.5px solid #FAF8F3;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.htl-stage.is-dark .htl-axis-dot {
  border-color: #181614;
}

.htl-node:hover .htl-axis-dot,
.htl-node.is-selected .htl-axis-dot {
  transform: scale(1.28);
  box-shadow:
    0 0 0 4px color-mix(in srgb, var(--htl-accent, #8E5B3A) 32%, transparent),
    0 4px 12px rgba(0, 0, 0, 0.35);
}

.htl-axis-year-pill {
  position: absolute;
  left: 50%;
  padding: 1.5px 6.5px;
  border-radius: 999px;
  background: var(--htl-card-bg);
  border: 1px solid color-mix(in srgb, var(--htl-accent, #8E5B3A) 55%, transparent);
  color: var(--htl-ink);
  font-size: 10px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
}

/* Place axis year label opposite the popup stem so it never touches the stem! */
.htl-node.is-above .htl-axis-year-pill {
  top: 13px;
  transform: translateX(-50%);
}

.htl-node.is-below .htl-axis-year-pill {
  bottom: 13px;
  transform: translateX(-50%);
}

/* Vertical Popup Stem Line */
.htl-popup-stem {
  position: absolute;
  left: -1px;
  width: 2px;
  background: linear-gradient(
    180deg,
    var(--htl-accent, #8E5B3A),
    color-mix(in srgb, var(--htl-accent, #8E5B3A) 45%, transparent)
  );
  pointer-events: none;
}

.htl-node.is-above.is-short .htl-popup-stem {
  bottom: 7px;
  height: var(--htl-stem-short);
}

.htl-node.is-above.is-tall .htl-popup-stem {
  bottom: 7px;
  height: var(--htl-stem-tall);
}

.htl-node.is-below.is-short .htl-popup-stem {
  top: 7px;
  height: var(--htl-stem-short);
}

.htl-node.is-below.is-tall .htl-popup-stem {
  top: 7px;
  height: var(--htl-stem-tall);
}

/* Clickable Popup Event Card */
.htl-event-card {
  position: absolute;
  left: 0;
  transform: translateX(-50%);
  width: 266px;
  appearance: none;
  padding: 0;
  border-radius: 13px;
  overflow: hidden;
  text-align: left;
  background: var(--htl-card-bg);
  border: 1.5px solid color-mix(in srgb, var(--htl-accent, #8E5B3A) 42%, var(--htl-card-border));
  color: var(--htl-ink);
  box-shadow:
    0 12px 28px rgba(18, 15, 11, 0.16),
    0 2px 6px rgba(18, 15, 11, 0.08);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: pointer;
  transition: transform 0.18s cubic-bezier(0.2, 0.85, 0.3, 1),
              box-shadow 0.18s ease,
              border-color 0.18s ease;
}

.htl-stage.is-dark .htl-event-card {
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.52);
}

.htl-node.is-above.is-short .htl-event-card {
  bottom: calc(7px + var(--htl-stem-short));
}

.htl-node.is-above.is-tall .htl-event-card {
  bottom: calc(7px + var(--htl-stem-tall));
}

.htl-node.is-below.is-short .htl-event-card {
  top: calc(7px + var(--htl-stem-short));
}

.htl-node.is-below.is-tall .htl-event-card {
  top: calc(7px + var(--htl-stem-tall));
}

.htl-event-card:hover,
.htl-node.is-selected .htl-event-card {
  transform: translateX(-50%) translateY(-3px);
  border-color: var(--htl-accent, #8E5B3A);
  box-shadow:
    0 18px 40px rgba(18, 15, 11, 0.26),
    0 0 0 2px color-mix(in srgb, var(--htl-accent, #8E5B3A) 28%, transparent);
}

.htl-card-media {
  position: relative;
  width: 100%;
  height: 62px;
  overflow: hidden;
  background: #2C2721;
}

.htl-card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 28%;
  display: block;
}

.htl-card-media-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(14, 12, 10, 0.48) 0%,
    rgba(14, 12, 10, 0.14) 50%,
    rgba(14, 12, 10, 0.62) 100%
  );
}

.htl-card-cat-badge {
  position: absolute;
  top: 6px;
  left: 7px;
  padding: 2px 6.5px;
  border-radius: 5px;
  background: var(--htl-accent, #8E5B3A);
  color: #FAF8F3;
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.htl-card-span-tag {
  position: absolute;
  bottom: 5px;
  left: 8px;
  color: #FAF8F3;
  font-size: 10px;
  font-weight: 700;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.75);
}

.htl-ai-tag {
  position: absolute;
  bottom: 5px;
  right: 6px;
  padding: 1px 4.5px;
  border-radius: 3px;
  background: rgba(16, 14, 12, 0.62);
  color: rgba(250, 248, 243, 0.85);
  font-size: 7.5px;
  font-weight: 600;
}

.htl-card-body {
  padding: 8px 10px 9px;
}

.htl-card-title {
  margin: 0 0 4px;
  font-family: 'Newsreader', Georgia, serif;
  font-size: 13.8px;
  font-weight: 600;
  line-height: 1.22;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.htl-card-hook {
  margin: 0 0 7px;
  font-size: 10.8px;
  line-height: 1.34;
  color: var(--htl-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.htl-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.htl-card-avatars {
  display: inline-flex;
  align-items: center;
}

.htl-mini-face {
  width: 21px;
  height: 21px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 20%;
  border: 1.5px solid #8E5B3A;
  margin-left: -5px;
  background: #D8CFC0;
}

.htl-mini-face:first-child {
  margin-left: 0;
}

.htl-more-faces {
  margin-left: 4px;
  font-size: 9.5px;
  font-weight: 800;
  color: var(--htl-muted);
}

.htl-card-cta {
  font-size: 10px;
  font-weight: 800;
  color: var(--htl-accent, #8E5B3A);
  white-space: nowrap;
}

.htl-stage.is-dark .htl-card-cta {
  color: #E6B58A;
}

/* 4. Bottom Era Jump Navigator (centered cleanly across bottom of timeline) */
.htl-era-nav {
  position: absolute;
  left: 50%;
  right: auto;
  transform: translateX(-50%);
  width: min(960px, calc(100vw - 28px));
  bottom: 12px;
  z-index: 14;
  padding: 5px 8px 6px;
  border-radius: 999px;
  background: var(--htl-card-bg);
  border: 1px solid var(--htl-card-border);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 6px 20px rgba(18, 15, 11, 0.12);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.htl-era-nav-pills {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 3px;
  overflow-x: auto;
  scrollbar-width: none;
}

.htl-era-nav-pills::-webkit-scrollbar {
  display: none;
}

.htl-era-jump-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--htl-muted);
  padding: 3.5px 8px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.htl-era-jump-btn:hover {
  color: var(--htl-ink);
  background: rgba(142, 91, 58, 0.1);
}

.htl-era-jump-btn.is-active {
  background: rgba(142, 91, 58, 0.16);
  color: var(--htl-ink);
}

.htl-era-jump-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.htl-progress-track {
  height: 2.5px;
  margin: 0 8px;
  border-radius: 999px;
  background: rgba(130, 116, 98, 0.18);
  overflow: hidden;
}

.htl-progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.08s linear;
}

/* 5. Event Story Dispatch Modal Reader (z-index 1060 — below Person Drawer 1140 & Lightbox 1250!) */
.htl-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1060;
  background: rgba(16, 14, 11, 0.62);
  backdrop-filter: blur(7px);
  -webkit-backdrop-filter: blur(7px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--topbar-h, 56px) + 14px) 16px 18px;
  user-select: text;
}

.htl-story-modal {
  width: min(850px, 100%);
  max-height: calc(100dvh - var(--topbar-h, 56px) - 32px);
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #FAF8F3;
  color: #1D1B18;
  border: 1px solid rgba(120, 106, 86, 0.3);
  box-shadow: 0 28px 72px rgba(0, 0, 0, 0.42);
}

.htl-story-modal.is-dark {
  background: #181614;
  color: #F3EFE6;
  border-color: rgba(235, 214, 184, 0.2);
}

.htl-modal-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 16px;
  border-bottom: 1px solid rgba(128, 116, 98, 0.2);
  flex-shrink: 0;
}

.htl-modal-nav-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.htl-modal-step-btn {
  appearance: none;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(128, 116, 98, 0.28);
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.htl-modal-step-btn:hover:not(:disabled) {
  border-color: var(--htl-accent, #8E5B3A);
  background: rgba(142, 91, 58, 0.1);
}

.htl-modal-step-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.htl-modal-counter {
  font-size: 11px;
  font-weight: 700;
  opacity: 0.62;
}

.htl-modal-close {
  appearance: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(128, 116, 98, 0.26);
  background: rgba(128, 116, 98, 0.08);
  color: inherit;
  font-size: 15px;
  cursor: pointer;
}

.htl-modal-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 18px 26px 30px;
}

.htl-modal-hero {
  margin: 0 0 18px;
}

.htl-modal-hero-btn {
  appearance: none;
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 1px solid rgba(128, 116, 98, 0.22);
  border-radius: 13px;
  overflow: hidden;
  background: #221F1B;
  cursor: zoom-in;
}

.htl-modal-hero-btn img {
  display: block;
  width: 100%;
  max-height: 270px;
  object-fit: cover;
  object-position: center 16%;
}

.htl-modal-zoom-pill {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(18, 16, 14, 0.78);
  color: #FAF8F3;
  font-size: 10.5px;
  font-weight: 700;
  backdrop-filter: blur(6px);
}

.htl-modal-caption {
  margin-top: 7px;
  font-family: 'Newsreader', Georgia, serif;
  font-style: italic;
  font-size: 13px;
  line-height: 1.45;
  opacity: 0.78;
}

.htl-modal-mast {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(128, 116, 98, 0.2);
}

.htl-modal-kicker-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.htl-modal-badge {
  padding: 3px 9px;
  border-radius: 6px;
  background: var(--htl-accent, #8E5B3A);
  color: #FAF8F3;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.htl-modal-years {
  font-size: 12.5px;
  font-weight: 800;
}

.htl-modal-loc {
  font-size: 12px;
  opacity: 0.72;
}

.htl-modal-headline {
  margin: 0 0 10px;
  font-family: 'Newsreader', Georgia, serif;
  font-size: clamp(23px, 2.7vw, 31px);
  font-weight: 500;
  line-height: 1.16;
}

.htl-modal-stakes {
  display: inline-flex;
  align-items: center;
  padding: 5px 11px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--htl-accent, #8E5B3A) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--htl-accent, #8E5B3A) 32%, transparent);
  font-size: 12px;
  font-weight: 700;
}

.htl-modal-section {
  margin-bottom: 22px;
}

.htl-modal-section.is-family-highlight {
  padding: 16px 18px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--htl-accent, #8E5B3A) 7%, transparent);
  border: 1px solid color-mix(in srgb, var(--htl-accent, #8E5B3A) 24%, transparent);
}

.htl-sec-kicker {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.72;
  margin-bottom: 9px;
}

.htl-sec-kicker.is-accent {
  opacity: 1;
  color: var(--htl-accent, #8E5B3A);
}

.htl-story-modal.is-dark .htl-sec-kicker.is-accent {
  color: #E6B58A;
}

.htl-modal-p {
  margin: 0 0 13px;
  font-family: 'Newsreader', Georgia, serif;
  font-size: 17px;
  line-height: 1.66;
}

.htl-modal-quote {
  margin: 14px 0 14px;
  padding: 6px 0 6px 16px;
  border-left: 3px solid var(--htl-accent, #8E5B3A);
}

.htl-modal-quote p {
  margin: 0 0 4px;
  font-family: 'Newsreader', Georgia, serif;
  font-style: italic;
  font-size: 16px;
  line-height: 1.56;
}

.htl-modal-quote cite {
  font-style: normal;
  font-size: 11.5px;
  opacity: 0.68;
}

.htl-modal-proof {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(128, 116, 98, 0.2);
  font-size: 11.5px;
  line-height: 1.48;
  opacity: 0.8;
}

.htl-participant-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 10px;
}

.htl-participant-card {
  appearance: none;
  padding: 11px 12px;
  border-radius: 12px;
  border: 1px solid rgba(128, 116, 98, 0.22);
  border-left: 4px solid #8E5B3A;
  background: rgba(128, 116, 98, 0.05);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.14s ease, border-color 0.14s ease, background-color 0.14s ease;
}

.htl-participant-card:hover {
  transform: translateY(-1.5px);
  background: rgba(142, 91, 58, 0.1);
}

.htl-part-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.htl-part-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 20%;
  border: 2px solid #8E5B3A;
  flex-shrink: 0;
}

.htl-part-meta {
  flex: 1;
  min-width: 0;
}

.htl-part-name {
  font-size: 13px;
  font-weight: 800;
  line-height: 1.24;
}

.htl-part-yrs {
  font-weight: 600;
  opacity: 0.68;
  font-size: 11.5px;
}

.htl-part-role {
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.28;
  margin-top: 1px;
}

.htl-part-branch {
  font-size: 10.5px;
  opacity: 0.66;
}

.htl-part-arrow {
  font-size: 14px;
  opacity: 0.55;
}

.htl-part-detail {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  opacity: 0.86;
}

/* Laptop & Compact Height Adjustment so Cards Never Clip Top/Bottom */
@media (max-height: 790px) {
  .htl-stage {
    --htl-stem-short: 18px;
    --htl-stem-tall: 40px;
  }
  .htl-card-media {
    height: 50px;
  }
}

/* Tablet & Phone Responsive Adjustments */
@media (max-width: 980px) {
  .htl-era-nav {
    left: 12px;
    right: 12px;
    bottom: 62px;
  }
}

@media (max-width: 720px) {
  .htl-stage {
    --htl-stem-short: 16px;
    --htl-stem-tall: 32px;
  }
  .htl-era-banner {
    top: 94px;
    width: calc(100vw - 20px);
    padding: 6px 11px;
  }
  .htl-era-count,
  .htl-era-ongoings {
    display: none;
  }
  .htl-axis-rail,
  .htl-node {
    top: 53%;
  }
  .htl-event-card {
    width: 232px;
  }
  .htl-card-media {
    height: 46px;
  }
  .htl-step-arrow {
    width: 32px;
    height: 32px;
    font-size: 18px;
  }
  .htl-era-nav {
    bottom: calc(54px + env(safe-area-inset-bottom, 0px));
    padding: 4px 6px;
  }
  .htl-modal-backdrop {
    padding: 0;
    align-items: flex-end;
  }
  .htl-story-modal {
    max-height: 90dvh;
    border-radius: 20px 20px 0 0;
  }
  .htl-modal-scroll {
    padding: 14px 16px 26px;
  }
  .htl-participant-grid {
    grid-template-columns: 1fr;
  }
}
`

export default HorizontalEventTimeline
