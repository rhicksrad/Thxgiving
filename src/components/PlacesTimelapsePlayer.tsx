import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FeedEventItem } from '../data/familyTimelapseRoutes'
import type { TimelapseClarityLens } from './PlacesTimelapseOverlay'

export type AtlasTheaterFocus = 'atlantic' | 'europe' | 'colonial' | 'heartland'

export interface WaveSeriesPoint {
  year: number
  alive: number
  moving: number
}

export interface PlacesTimelapsePlayerProps {
  surface: 'paper' | 'dark'
  variant?: 'sidebar' | 'floating'
  isTimeMode: boolean
  isPlaying: boolean
  playYear: number
  playSpeed: 0.5 | 1 | 2 | 4 | 8
  autoSlowCrossings: boolean
  followCamera: boolean
  showHistoricalCartography?: boolean
  clarityLens: TimelapseClarityLens
  milestoneHeadline: string
  aliveCount: number
  bornCount: number
  travelCount: number
  diedCount: number
  waveSeries: WaveSeriesPoint[]
  feedEvents: FeedEventItem[]
  onStartTimeLapse: () => void
  onExitTimeLapse: () => void
  onTogglePlay: () => void
  onRestart: () => void
  onChangeYear: (nextYear: number) => void
  onStepYears: (delta: number) => void
  onChangeSpeed: (speed: 0.5 | 1 | 2 | 4 | 8) => void
  onToggleAutoSlow: () => void
  onToggleFollowCamera: () => void
  onToggleHistoricalCartography?: () => void
  onChangeClarityLens: (lens: TimelapseClarityLens) => void
  onFocusTheater?: (theater: AtlasTheaterFocus) => void
  onSelectPerson: (personId: string) => void
}

const MIN_YEAR = 1555
const MAX_YEAR = 2026
const YEAR_SPAN = MAX_YEAR - MIN_YEAR

const SPEED_OPTIONS: readonly (0.5 | 1 | 2 | 4 | 8)[] = [0.5, 1, 2, 4, 8]

const ERA_BOOKMARKS: readonly { year: number; label: string }[] = [
  { year: 1609, label: '1609 Leiden' },
  { year: 1620, label: '1620 Mayflower' },
  { year: 1675, label: '1675 Rehoboth' },
  { year: 1776, label: '1776 Rev. War' },
  { year: 1795, label: '1795 Donegal' },
  { year: 1849, label: '1849 Cavan & Mo.' },
  { year: 1863, label: '1863 Union' },
  { year: 1944, label: '1944 WWII' },
  { year: 1953, label: '1953 Purdue' },
  { year: 2026, label: '2026 Today' },
]

const CENTURY_TICKS: readonly number[] = [1600, 1700, 1800, 1900, 2000]

const CLARITY_LENS_OPTIONS: readonly {
  id: TimelapseClarityLens
  label: string
  shortLabel: string
  hint: string
}[] = [
  {
    id: 'smart',
    label: '✦ Smart Clusters',
    shortLabel: '✦ Smart',
    hint: 'Group co-travelers into expedition convoys and merge nearby settlements with zero overlapping labels',
  },
  {
    id: 'movers',
    label: '⛵ Movers & Wars',
    shortLabel: '⛵ Movers',
    hint: 'Spotlight active Atlantic voyages, frontier migrations, and wartime deployments while quieting settled towns',
  },
  {
    id: 'photos',
    label: '📸 Real Photos',
    shortLabel: '📸 Photos',
    hint: 'Prioritize relatives with verified historical & modern photographs',
  },
]

const EVENT_BADGE_META: Record<
  FeedEventItem['kind'],
  { icon: string; label: string; className: string }
> = {
  born: { icon: '✦', label: 'BORN', className: 'is-born' },
  voyage: { icon: '⛵', label: 'VOYAGE', className: 'is-voyage' },
  war: { icon: '⚔', label: 'SERVICE', className: 'is-war' },
  died: { icon: '✝', label: 'PASSED', className: 'is-died' },
}

function clampYear(y: number): number {
  if (!Number.isFinite(y)) return MIN_YEAR
  return Math.min(MAX_YEAR, Math.max(MIN_YEAR, y))
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'H'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
}

export function PlacesLiveChronicleList({
  surface,
  playYear,
  feedEvents,
  maxItems = 8,
  onSelectPerson,
}: {
  surface: 'paper' | 'dark'
  playYear: number
  feedEvents: FeedEventItem[]
  maxItems?: number
  onSelectPerson: (personId: string) => void
}) {
  const [brokenPortraits, setBrokenPortraits] = useState<Record<string, boolean>>({})
  const displayYearInt = Math.round(clampYear(playYear))
  const visibleFeed = useMemo(
    () => feedEvents.slice(0, maxItems),
    [feedEvents, maxItems]
  )

  return (
    <section className={`ptp-sb-feed is-${surface}`} aria-label="Live Family Chronicle">
      <div className="ptp-sb-feed-head">
        <span className="ptp-feed-live-dot" aria-hidden="true" />
        <span className="ptp-sb-feed-kicker">Live Family Chronicle</span>
        <span className="ptp-sb-feed-yr">{displayYearInt}</span>
      </div>

      {visibleFeed.length === 0 ? (
        <div className="ptp-sb-feed-empty">
          Quiet homestead years around <strong>{displayYearInt}</strong> — generations tending
          farms, workshops, and parish life.
        </div>
      ) : (
        <div className="ptp-sb-feed-list">
          {visibleFeed.map((ev) => {
            const badge = EVENT_BADGE_META[ev.kind]
            const showImg = Boolean(ev.portraitUrl) && !brokenPortraits[ev.id]
            const descriptionLine =
              ev.headline && ev.subline
                ? `${ev.headline} · ${ev.subline}`
                : ev.headline || ev.subline

            return (
              <button
                key={ev.id}
                type="button"
                className="ptp-sb-feed-row"
                onClick={() => onSelectPerson(ev.personId)}
                title={`${ev.personName} (${ev.year}) — ${descriptionLine}${
                  ev.isAiArt ? ' · Illustrated portrait' : ''
                }`}
              >
                <span
                  className="ptp-feed-avatar"
                  style={{ borderColor: ev.color || '#8E5B3A' }}
                >
                  {showImg ? (
                    <img
                      src={ev.portraitUrl}
                      alt=""
                      loading="lazy"
                      onError={() =>
                        setBrokenPortraits((prev) => ({ ...prev, [ev.id]: true }))
                      }
                    />
                  ) : (
                    <span
                      className="ptp-feed-initials"
                      style={{ background: ev.color || '#8E5B3A' }}
                    >
                      {getInitials(ev.personName)}
                    </span>
                  )}
                </span>

                <span className="ptp-feed-main">
                  <span className="ptp-feed-top">
                    <span className={`ptp-event-badge ${badge.className}`}>
                      {badge.icon} {badge.label}
                    </span>
                    <span className="ptp-feed-yr">{ev.year}</span>
                    {ev.isAiArt && (
                      <span
                        className="ptp-ai-micro"
                        title="Period-accurate archival portrait illustration"
                      >
                        AI
                      </span>
                    )}
                  </span>

                  <span className="ptp-feed-name">{ev.personName}</span>
                  <span className="ptp-feed-desc">{descriptionLine}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}

export function PlacesTimelapsePlayer({
  surface,
  variant = 'sidebar',
  isTimeMode,
  isPlaying,
  playYear,
  playSpeed,
  autoSlowCrossings,
  followCamera,
  showHistoricalCartography = true,
  clarityLens,
  aliveCount,
  bornCount,
  travelCount,
  diedCount,
  waveSeries,
  onStartTimeLapse,
  onExitTimeLapse,
  onTogglePlay,
  onRestart,
  onChangeYear,
  onStepYears,
  onChangeSpeed,
  onToggleAutoSlow,
  onToggleFollowCamera,
  onToggleHistoricalCartography,
  onChangeClarityLens,
}: PlacesTimelapsePlayerProps) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const isDraggingRef = useRef(false)
  const [hoverYear, setHoverYear] = useState<number | null>(null)
  const [isScrubbing, setIsScrubbing] = useState(false)

  // Keyboard shortcuts when time-lapse is active
  useEffect(() => {
    if (!isTimeMode) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return

      const target = e.target as HTMLElement | null
      if (target) {
        const tag = target.tagName
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return
        }
        if ((e.code === 'Space' || e.key === ' ') && tag === 'BUTTON') {
          return
        }
      }

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault()
        onTogglePlay()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        onStepYears(e.shiftKey ? -10 : -1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        onStepYears(e.shiftKey ? 10 : 1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isTimeMode, onTogglePlay, onStepYears])

  // Build normalized SVG paths for the 40px-tall population & migration wave sparkline
  const sparklineGeometry = useMemo(() => {
    const W = YEAR_SPAN
    const H = 40
    const TOP_PAD = 3.5
    const USABLE_H = H - TOP_PAD - 1.5

    const pts =
      waveSeries.length >= 2
        ? [...waveSeries].sort((a, b) => a.year - b.year)
        : [
            { year: 1555, alive: 4, moving: 0 },
            { year: 1609, alive: 18, moving: 3 },
            { year: 1620, alive: 26, moving: 9 },
            { year: 1638, alive: 34, moving: 7 },
            { year: 1675, alive: 48, moving: 4 },
            { year: 1710, alive: 58, moving: 8 },
            { year: 1776, alive: 76, moving: 6 },
            { year: 1795, alive: 84, moving: 11 },
            { year: 1849, alive: 112, moving: 16 },
            { year: 1863, alive: 118, moving: 14 },
            { year: 1900, alive: 104, moving: 6 },
            { year: 1944, alive: 92, moving: 10 },
            { year: 1953, alive: 96, moving: 12 },
            { year: 2026, alive: 64, moving: 2 },
          ]

    let maxAlive = 1
    let maxMoving = 1
    for (const p of pts) {
      if (p.alive > maxAlive) maxAlive = p.alive
      if (p.moving > maxMoving) maxMoving = p.moving
    }

    const toX = (yr: number) =>
      Math.min(W, Math.max(0, ((yr - MIN_YEAR) / YEAR_SPAN) * W))

    const toAliveY = (val: number) =>
      H - 1 - (Math.max(0, val) / maxAlive) * USABLE_H

    const movingDenominator = Math.max(4, maxMoving)
    const toMovingY = (val: number) =>
      H - 1 - (Math.max(0, val) / movingDenominator) * (USABLE_H * 0.84)

    const aliveCoords = pts.map((p) => `${toX(p.year).toFixed(2)},${toAliveY(p.alive).toFixed(2)}`)
    const movingCoords = pts.map((p) => `${toX(p.year).toFixed(2)},${toMovingY(p.moving).toFixed(2)}`)

    const firstX = toX(pts[0].year).toFixed(2)
    const lastX = toX(pts[pts.length - 1].year).toFixed(2)
    const baseY = (H - 0.5).toFixed(1)

    const aliveLine = `M ${aliveCoords.join(' L ')}`
    const aliveArea = `M ${firstX},${baseY} L ${aliveCoords.join(' L ')} L ${lastX},${baseY} Z`

    const movingLine = `M ${movingCoords.join(' L ')}`
    const movingArea = `M ${firstX},${baseY} L ${movingCoords.join(' L ')} L ${lastX},${baseY} Z`

    return {
      W,
      H,
      pts,
      aliveLine,
      aliveArea,
      movingLine,
      movingArea,
    }
  }, [waveSeries])

  const clientXToYear = useCallback((clientX: number): number => {
    const el = trackRef.current
    if (!el) return MIN_YEAR
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0) return MIN_YEAR
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    const rawYear = MIN_YEAR + ratio * YEAR_SPAN
    return clampYear(Math.round(rawYear * 4) / 4)
  }, [])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation()
      if (e.button !== 0 && e.pointerType === 'mouse') return
      isDraggingRef.current = true
      setIsScrubbing(true)
      e.currentTarget.setPointerCapture(e.pointerId)
      const nextYr = clientXToYear(e.clientX)
      setHoverYear(nextYr)
      onChangeYear(nextYr)
    },
    [clientXToYear, onChangeYear]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const yr = clientXToYear(e.clientX)
      setHoverYear(yr)
      if (isDraggingRef.current) {
        e.stopPropagation()
        onChangeYear(yr)
      }
    },
    [clientXToYear, onChangeYear]
  )

  const handlePointerUpOrCancel = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isDraggingRef.current) {
        e.stopPropagation()
        isDraggingRef.current = false
        setIsScrubbing(false)
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId)
        }
        if (e.pointerType !== 'mouse') {
          setHoverYear(null)
        }
      }
    },
    []
  )

  const handlePointerLeave = useCallback(() => {
    if (!isDraggingRef.current) {
      setHoverYear(null)
    }
  }, [])

  const clampedYear = clampYear(playYear)
  const playPct = ((clampedYear - MIN_YEAR) / YEAR_SPAN) * 100
  const hoverPct =
    hoverYear !== null ? ((clampYear(hoverYear) - MIN_YEAR) / YEAR_SPAN) * 100 : null

  const hoveredSample = useMemo(() => {
    if (hoverYear === null || sparklineGeometry.pts.length === 0) return null
    const target = Math.round(hoverYear)
    let best = sparklineGeometry.pts[0]
    let bestDist = Math.abs(best.year - target)
    for (let i = 1; i < sparklineGeometry.pts.length; i++) {
      const candidate = sparklineGeometry.pts[i]
      const dist = Math.abs(candidate.year - target)
      if (dist < bestDist) {
        best = candidate
        bestDist = dist
      }
    }
    return best
  }, [hoverYear, sparklineGeometry.pts])

  const displayYearInt = Math.round(clampedYear)

  return (
    <>
      <style>{PTP_SIDEBAR_CSS}</style>

      <div
        className={`ptp-sb-deck is-${surface} is-${variant}`}
        role="region"
        aria-label="Living Portrait Time-Lapse Controls"
      >
        {!isTimeMode ? (
          <button
            type="button"
            className="ptp-sb-launch-btn"
            onClick={onStartTimeLapse}
            aria-label="Play Living Portrait Time-Lapse from 1555 to 2026"
          >
            <span className="ptp-mini-stack" aria-hidden="true">
              <span className="ptp-mini-ring is-r1">✦</span>
              <span className="ptp-mini-ring is-r2">⛵</span>
              <span className="ptp-mini-ring is-play">▶</span>
            </span>
            <span className="ptp-sb-launch-copy">
              <span className="ptp-sb-launch-title">Play Living Portrait Time-Lapse</span>
              <span className="ptp-sb-launch-sub">
                1555 → 2026 · Cross-fading borders, wars, towns &amp; portraits
              </span>
            </span>
          </button>
        ) : (
          <div className="ptp-sb-active">
            {/* Row A: Big Newsreader Year, Transport Cluster & Exit */}
            <div className="ptp-sb-top-row">
              <span className="ptp-big-year">{displayYearInt}</span>

              <div className="ptp-transport-cluster">
                <button
                  type="button"
                  className="ptp-tbtn"
                  onClick={onRestart}
                  title="Restart from 1555"
                  aria-label="Restart time-lapse from 1555"
                >
                  ↺
                </button>
                <button
                  type="button"
                  className="ptp-tbtn"
                  onClick={() => onStepYears(-10)}
                  title="Back 10 years (Shift + ←)"
                  aria-label="Step back 10 years"
                >
                  «
                </button>
                <button
                  type="button"
                  className="ptp-tbtn"
                  onClick={() => onStepYears(-1)}
                  title="Back 1 year (←)"
                  aria-label="Step back 1 year"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className={`ptp-tbtn is-play ${isPlaying ? 'is-active' : ''}`}
                  onClick={onTogglePlay}
                  title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                  aria-label={isPlaying ? 'Pause time-lapse' : 'Play time-lapse'}
                >
                  {isPlaying ? '⏸' : '▶'}
                </button>
                <button
                  type="button"
                  className="ptp-tbtn"
                  onClick={() => onStepYears(1)}
                  title="Forward 1 year (→)"
                  aria-label="Step forward 1 year"
                >
                  ›
                </button>
                <button
                  type="button"
                  className="ptp-tbtn"
                  onClick={() => onStepYears(10)}
                  title="Forward 10 years (Shift + →)"
                  aria-label="Step forward 10 years"
                >
                  »
                </button>
              </div>

              <button
                type="button"
                className="ptp-exit-btn"
                onClick={onExitTimeLapse}
                title="Exit time-lapse and return to All-Years Gazetteer"
              >
                All years ✕
              </button>
            </div>

            {/* Row B: Interactive 40px SVG Population & Migration Wave Sparkline Scrubber */}
            <div
              ref={trackRef}
              className={`ptp-spark-scrubber ${isScrubbing ? 'is-scrubbing' : ''}`}
              role="slider"
              tabIndex={0}
              aria-label="Timeline year scrubber from 1555 to 2026"
              aria-valuemin={MIN_YEAR}
              aria-valuemax={MAX_YEAR}
              aria-valuenow={displayYearInt}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUpOrCancel}
              onPointerCancel={handlePointerUpOrCancel}
              onPointerLeave={handlePointerLeave}
            >
              <svg
                className="ptp-spark-svg"
                viewBox={`0 0 ${sparklineGeometry.W} ${sparklineGeometry.H}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="ptpAliveGradPaper" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4B8378" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#4B8378" stopOpacity="0.05" />
                  </linearGradient>
                  <linearGradient id="ptpAliveGradDark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#63A89A" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#63A89A" stopOpacity="0.05" />
                  </linearGradient>
                  <linearGradient id="ptpMoveGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D9644A" stopOpacity="0.62" />
                    <stop offset="100%" stopColor="#E09A48" stopOpacity="0.08" />
                  </linearGradient>
                  <clipPath id="ptpPlayedClip">
                    <rect
                      x="0"
                      y="0"
                      width={((playPct / 100) * sparklineGeometry.W).toFixed(2)}
                      height={sparklineGeometry.H}
                    />
                  </clipPath>
                </defs>

                {CENTURY_TICKS.map((yr) => {
                  const x = (((yr - MIN_YEAR) / YEAR_SPAN) * sparklineGeometry.W).toFixed(2)
                  return (
                    <line
                      key={yr}
                      x1={x}
                      y1={0}
                      x2={x}
                      y2={sparklineGeometry.H}
                      className="ptp-century-line"
                    />
                  )
                })}

                <path
                  d={sparklineGeometry.aliveArea}
                  fill={
                    surface === 'dark'
                      ? 'url(#ptpAliveGradDark)'
                      : 'url(#ptpAliveGradPaper)'
                  }
                  opacity={0.55}
                />
                <path
                  d={sparklineGeometry.aliveLine}
                  fill="none"
                  stroke={surface === 'dark' ? '#6DB3A5' : '#4B8378'}
                  strokeWidth="1.25"
                  vectorEffect="non-scaling-stroke"
                  opacity={0.55}
                />

                <path d={sparklineGeometry.movingArea} fill="url(#ptpMoveGrad)" />
                <path
                  d={sparklineGeometry.movingLine}
                  fill="none"
                  stroke={surface === 'dark' ? '#EB7F63' : '#D45D42'}
                  strokeWidth="1.35"
                  vectorEffect="non-scaling-stroke"
                  opacity={0.88}
                />

                <g clipPath="url(#ptpPlayedClip)">
                  <path
                    d={sparklineGeometry.aliveArea}
                    fill={
                      surface === 'dark'
                        ? 'url(#ptpAliveGradDark)'
                        : 'url(#ptpAliveGradPaper)'
                    }
                  />
                  <path
                    d={sparklineGeometry.aliveLine}
                    fill="none"
                    stroke={surface === 'dark' ? '#82C9BA' : '#3A6F64'}
                    strokeWidth="1.7"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              </svg>

              <div className="ptp-century-labels" aria-hidden="true">
                <span style={{ left: '0%' }} className="is-edge-start">
                  1555
                </span>
                {[1700, 1800, 1900].map((yr) => (
                  <span
                    key={yr}
                    style={{ left: `${((yr - MIN_YEAR) / YEAR_SPAN) * 100}%` }}
                  >
                    {yr}
                  </span>
                ))}
                <span style={{ left: '100%' }} className="is-edge-end">
                  2026
                </span>
              </div>

              {hoverPct !== null && hoverYear !== null && (
                <div
                  className="ptp-hover-cursor"
                  style={{ left: `${hoverPct.toFixed(3)}%` }}
                  aria-hidden="true"
                >
                  <div
                    className={`ptp-hover-badge ${
                      hoverPct < 14 ? 'is-clamp-left' : hoverPct > 86 ? 'is-clamp-right' : ''
                    }`}
                  >
                    <strong>{Math.round(hoverYear)}</strong>
                    {hoveredSample && Math.abs(hoveredSample.year - hoverYear) <= 8 && (
                      <span>
                        {hoveredSample.alive} living
                        {hoveredSample.moving > 0 ? ` · ${hoveredSample.moving} moving` : ''}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div
                className="ptp-playhead"
                style={{ left: `${playPct.toFixed(3)}%` }}
                aria-hidden="true"
              >
                <span className="ptp-playhead-line" />
                <span className="ptp-playhead-dot" />
              </div>
            </div>

            {/* Row C: Quick-Jump Era Bookmark Chips */}
            <div className="ptp-bookmarks" role="navigation" aria-label="Historical era bookmarks">
              {ERA_BOOKMARKS.map((bm) => {
                const isNear = Math.abs(clampedYear - bm.year) <= 4.5
                return (
                  <button
                    key={bm.year}
                    type="button"
                    className={`ptp-bookmark-chip ${isNear ? 'is-near' : ''}`}
                    onClick={() => onChangeYear(bm.year)}
                    title={`Jump to ${bm.label}`}
                  >
                    {bm.label}
                  </button>
                )
              })}
            </div>

            {/* Row D: Speed & Clarity Lens */}
            <div className="ptp-sb-controls-row">
              <div className="ptp-speed-seg" role="group" aria-label="Playback speed">
                {SPEED_OPTIONS.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    className={`ptp-speed-opt ${playSpeed === spd ? 'is-active' : ''}`}
                    onClick={() => onChangeSpeed(spd)}
                    title={spd === 1 ? '1× Cinematic pace' : `${spd}× playback speed`}
                    aria-pressed={playSpeed === spd}
                  >
                    {spd}×
                  </button>
                ))}
              </div>

              <div className="ptp-lens-seg" role="group" aria-label="Map clarity lens">
                {CLARITY_LENS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`ptp-lens-btn ${clarityLens === opt.id ? 'is-active' : ''}`}
                    onClick={() => onChangeClarityLens(opt.id)}
                    aria-pressed={clarityLens === opt.id}
                    title={opt.hint}
                  >
                    {opt.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Row E: Smart Camera & Historical Cartography Toggles */}
            <div className="ptp-sb-toggles-row">
              <button
                type="button"
                className={`ptp-toggle-pill ${followCamera ? 'is-copper' : ''}`}
                onClick={onToggleFollowCamera}
                aria-pressed={followCamera}
                title="Automatically and gently expand & contract map zoom around all living ancestors"
              >
                <span aria-hidden="true">🎥</span>
                <span>Auto-Zoom</span>
              </button>

              <button
                type="button"
                className={`ptp-toggle-pill ${autoSlowCrossings ? 'is-amber' : ''}`}
                onClick={onToggleAutoSlow}
                aria-pressed={autoSlowCrossings}
                title="Automatically slow pace during peak Atlantic voyages and Civil War / WWII deployments"
              >
                <span aria-hidden="true">⏳</span>
                <span>Auto-Slow</span>
              </button>

              {onToggleHistoricalCartography && (
                <button
                  type="button"
                  className={`ptp-toggle-pill ${showHistoricalCartography ? 'is-copper' : ''}`}
                  onClick={onToggleHistoricalCartography}
                  aria-pressed={showHistoricalCartography}
                  title="Fade historical borders & territorial ownership, family conflicts, and family towns onto the map as they are founded"
                >
                  <span aria-hidden="true">🗺️</span>
                  <span>Borders, Wars &amp; Towns</span>
                </button>
              )}
            </div>

            {/* Row F: Live Counters Strip */}
            <div className="ptp-counters">
              <span className="ptp-counter is-alive" title="Living ancestors in this year">
                <i aria-hidden="true">●</i> {aliveCount} Living
              </span>
              <span className="ptp-counter is-born" title="Recent births within 3 years">
                <i aria-hidden="true">✦</i> {bornCount} Born
              </span>
              <span className="ptp-counter is-moving" title="Ancestors actively migrating or deployed">
                <i aria-hidden="true">⛵</i> {travelCount} Moving
              </span>
              <span className="ptp-counter is-died" title="Ancestors passing away">
                <i aria-hidden="true">✝</i> {diedCount} Passing
              </span>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

const PTP_SIDEBAR_CSS = `
/* ========================================================================= */
/* CONSOLIDATED PLACES SIDEBAR — TIME-LAPSE DECK & LIVE FAMILY CHRONICLE     */
/* ========================================================================= */

.ptp-sb-deck,
.ptp-sb-feed {
  --ptp-bg: #FAF8F3;
  --ptp-bg-elev: rgba(124, 112, 96, 0.08);
  --ptp-bg-hover: rgba(142, 91, 58, 0.13);
  --ptp-border: rgba(120, 110, 95, 0.22);
  --ptp-border-strong: rgba(142, 91, 58, 0.44);
  --ptp-ink: #1F1D1A;
  --ptp-muted: rgba(45, 41, 36, 0.66);
  --ptp-copper: #8E5B3A;
  --ptp-copper-bright: #A96B43;
  --ptp-amber: #B97B2F;
  --ptp-sage: #3D756A;
  --ptp-terracotta: #C9553B;

  font-family: 'Libre Franklin', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--ptp-ink);
}

.ptp-sb-deck.is-dark,
.ptp-sb-feed.is-dark {
  --ptp-bg: #181614;
  --ptp-bg-elev: rgba(255, 255, 255, 0.07);
  --ptp-bg-hover: rgba(226, 171, 128, 0.16);
  --ptp-border: rgba(255, 255, 255, 0.14);
  --ptp-border-strong: rgba(226, 171, 128, 0.46);
  --ptp-ink: #F3EFE6;
  --ptp-muted: rgba(235, 229, 217, 0.64);
  --ptp-copper: #C88355;
  --ptp-copper-bright: #E2AB80;
  --ptp-amber: #E0A34E;
  --ptp-sage: #73BAA9;
  --ptp-terracotta: #EA7B60;
}

.ptp-sb-launch-btn {
  appearance: none;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 12px;
  border-radius: 13px;
  border: 1.5px solid var(--ptp-border-strong);
  background: linear-gradient(
    135deg,
    rgba(142, 91, 58, 0.12) 0%,
    rgba(75, 131, 120, 0.08) 100%
  );
  color: var(--ptp-ink);
  text-align: left;
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
}

.ptp-sb-launch-btn:hover {
  transform: translateY(-1px);
  border-color: var(--ptp-copper);
}

.ptp-mini-stack {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.ptp-mini-ring {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  border: 1.75px solid var(--ptp-bg);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.18);
  flex-shrink: 0;
}

.ptp-mini-ring.is-r1 {
  background: #4B8378;
  color: #FAF8F3;
}

.ptp-mini-ring.is-r2 {
  margin-left: -7px;
  background: #5B7E96;
  color: #FAF8F3;
}

.ptp-mini-ring.is-play {
  width: 27px;
  height: 27px;
  margin-left: -6px;
  padding-left: 1.5px;
  background: #8E5B3A;
  color: #FAF8F3;
  font-size: 11px;
}

.ptp-sb-deck.is-dark .ptp-mini-ring.is-play {
  background: #C47C4D;
}

.ptp-sb-launch-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ptp-sb-launch-title {
  font-size: 12.5px;
  font-weight: 800;
  line-height: 1.2;
}

.ptp-sb-launch-sub {
  font-size: 10.5px;
  color: var(--ptp-muted);
  line-height: 1.25;
}

/* Active Time-Lapse Deck */
.ptp-sb-active {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ptp-sb-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.ptp-big-year {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 29px;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1;
  color: var(--ptp-copper);
  font-variant-numeric: tabular-nums;
  min-width: 64px;
}

.ptp-transport-cluster {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.ptp-tbtn {
  appearance: none;
  width: 27px;
  height: 27px;
  border-radius: 50%;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg-elev);
  color: var(--ptp-ink);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.ptp-tbtn:hover {
  background: var(--ptp-bg-hover);
  border-color: var(--ptp-border-strong);
}

.ptp-tbtn.is-play {
  width: 32px;
  height: 32px;
  background: var(--ptp-copper);
  border-color: var(--ptp-copper);
  color: #FAF8F3;
  font-size: 12px;
}

.ptp-exit-btn {
  appearance: none;
  padding: 4px 8.5px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: transparent;
  color: var(--ptp-muted);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.ptp-exit-btn:hover {
  color: var(--ptp-ink);
  border-color: var(--ptp-border-strong);
}

/* Interactive 40px SVG Sparkline Scrubber */
.ptp-spark-scrubber {
  position: relative;
  height: 40px;
  border-radius: 9px;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg-elev);
  cursor: ew-resize;
  touch-action: none;
  user-select: none;
  overflow: visible;
}

.ptp-spark-svg {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
}

.ptp-century-line {
  stroke: rgba(120, 110, 95, 0.24);
  stroke-width: 1;
  stroke-dasharray: 2 2;
  vector-effect: non-scaling-stroke;
}

.ptp-sb-deck.is-dark .ptp-century-line {
  stroke: rgba(255, 255, 255, 0.16);
}

.ptp-century-labels {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.ptp-century-labels span {
  position: absolute;
  top: 2.5px;
  transform: translateX(-50%);
  font-size: 8.5px;
  font-weight: 700;
  color: var(--ptp-muted);
  opacity: 0.78;
  font-variant-numeric: tabular-nums;
}

.ptp-century-labels span.is-edge-start {
  transform: none;
  margin-left: 4px;
}

.ptp-century-labels span.is-edge-end {
  transform: translateX(-100%);
  margin-left: -4px;
}

.ptp-playhead {
  position: absolute;
  top: -2px;
  bottom: -2px;
  width: 0;
  pointer-events: none;
  z-index: 4;
}

.ptp-playhead-line {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -1px;
  width: 2px;
  border-radius: 2px;
  background: var(--ptp-copper);
}

.ptp-playhead-dot {
  position: absolute;
  top: 50%;
  left: 0;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  background: var(--ptp-copper);
  border: 2px solid #FAF8F3;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

.ptp-hover-cursor {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: rgba(142, 91, 58, 0.55);
  pointer-events: none;
  z-index: 5;
}

.ptp-hover-badge {
  position: absolute;
  bottom: calc(100% + 5px);
  left: 0;
  transform: translateX(-50%);
  padding: 3px 7px;
  border-radius: 6px;
  background: #1F1D1A;
  color: #FAF8F3;
  font-size: 9.5px;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);
}

.ptp-hover-badge.is-clamp-left {
  transform: translateX(-10%);
}

.ptp-hover-badge.is-clamp-right {
  transform: translateX(-90%);
}

/* Quick-Jump Era Bookmark Chips */
.ptp-bookmarks {
  display: flex;
  flex-wrap: wrap;
  gap: 3.5px;
}

.ptp-bookmark-chip {
  appearance: none;
  padding: 2.5px 6.5px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: transparent;
  color: var(--ptp-muted);
  font-family: inherit;
  font-size: 9.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.ptp-bookmark-chip:hover,
.ptp-bookmark-chip.is-near {
  color: var(--ptp-ink);
  background: var(--ptp-bg-hover);
  border-color: var(--ptp-border-strong);
}

.ptp-bookmark-chip.is-near {
  color: var(--ptp-copper);
}

/* Speed + Clarity Lens Row */
.ptp-sb-controls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  flex-wrap: wrap;
}

.ptp-speed-seg,
.ptp-lens-seg {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg-elev);
}

.ptp-speed-opt,
.ptp-lens-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--ptp-muted);
  padding: 3px 6px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 9.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.ptp-speed-opt.is-active,
.ptp-lens-btn.is-active {
  background: var(--ptp-copper);
  color: #FAF8F3;
}

/* Smart Toggles Row */
.ptp-sb-toggles-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.ptp-toggle-pill {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3.5px 7.5px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: transparent;
  color: var(--ptp-muted);
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
}

.ptp-toggle-pill.is-copper {
  background: rgba(142, 91, 58, 0.15);
  border-color: var(--ptp-border-strong);
  color: var(--ptp-copper);
}

.ptp-toggle-pill.is-amber {
  background: rgba(185, 123, 47, 0.15);
  border-color: rgba(185, 123, 47, 0.45);
  color: var(--ptp-amber);
}

/* Live Counters Strip */
.ptp-counters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 8px;
  border-radius: 8px;
  background: var(--ptp-bg-elev);
  font-size: 10px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.ptp-counter {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  white-space: nowrap;
}

.ptp-counter i {
  font-style: normal;
}

.ptp-counter.is-alive i {
  color: var(--ptp-sage);
}
.ptp-counter.is-born i {
  color: var(--ptp-amber);
}
.ptp-counter.is-moving i {
  color: var(--ptp-terracotta);
}
.ptp-counter.is-died i {
  opacity: 0.65;
}

/* Sidebar Live Family Chronicle Feed */
.ptp-sb-feed {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ptp-sb-feed-head {
  display: flex;
  align-items: center;
  gap: 7px;
}

.ptp-feed-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #C9553B;
  box-shadow: 0 0 0 3px rgba(201, 85, 59, 0.2);
}

.ptp-sb-feed-kicker {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  opacity: 0.78;
}

.ptp-sb-feed-yr {
  margin-left: auto;
  padding: 1.5px 7px;
  border-radius: 999px;
  background: var(--ptp-bg-elev);
  font-size: 10.5px;
  font-weight: 800;
  color: var(--ptp-copper);
}

.ptp-sb-feed-empty {
  padding: 12px;
  border-radius: 10px;
  border: 1px dashed var(--ptp-border);
  font-size: 12px;
  line-height: 1.45;
  color: var(--ptp-muted);
}

.ptp-sb-feed-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ptp-sb-feed-row {
  appearance: none;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 9px;
  border-radius: 10px;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg-elev);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}

.ptp-sb-feed-row:hover {
  border-color: var(--ptp-border-strong);
  background: var(--ptp-bg-hover);
}

.ptp-feed-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid #8E5B3A;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ptp-feed-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
}

.ptp-feed-initials {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FAF8F3;
  font-size: 11px;
  font-weight: 800;
}

.ptp-feed-main {
  display: flex;
  flex-direction: column;
  gap: 1.5px;
  min-width: 0;
  flex: 1;
}

.ptp-feed-top {
  display: flex;
  align-items: center;
  gap: 5px;
}

.ptp-event-badge {
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.05em;
  padding: 1px 5.5px;
  border-radius: 4px;
}

.ptp-event-badge.is-born {
  background: rgba(185, 123, 47, 0.18);
  color: var(--ptp-amber);
}
.ptp-event-badge.is-voyage {
  background: rgba(201, 85, 59, 0.16);
  color: var(--ptp-terracotta);
}
.ptp-event-badge.is-war {
  background: rgba(176, 48, 38, 0.16);
  color: #C73E32;
}
.ptp-event-badge.is-died {
  background: rgba(120, 110, 95, 0.18);
  color: var(--ptp-muted);
}

.ptp-feed-yr {
  font-size: 10px;
  font-weight: 700;
  color: var(--ptp-muted);
}

.ptp-ai-micro {
  margin-left: auto;
  font-size: 8.5px;
  font-weight: 700;
  opacity: 0.55;
}

.ptp-feed-name {
  font-size: 12px;
  font-weight: 700;
  line-height: 1.22;
}

.ptp-feed-desc {
  font-size: 10.8px;
  color: var(--ptp-muted);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
`
