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
  isTimeMode: boolean
  isPlaying: boolean
  playYear: number
  playSpeed: 0.5 | 1 | 2 | 4 | 8
  autoSlowCrossings: boolean
  followCamera: boolean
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
  onChangeClarityLens: (lens: TimelapseClarityLens) => void
  onFocusTheater: (theater: AtlasTheaterFocus) => void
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
  { year: 1795, label: '1795 Donegal→WV' },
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
  hint: string
}[] = [
  {
    id: 'smart',
    label: '✦ Smart Clusters',
    hint: 'Group co-travelers into expedition convoys and merge nearby settlements with zero overlapping labels',
  },
  {
    id: 'movers',
    label: '⛵ Movers & Wars',
    hint: 'Spotlight active Atlantic voyages, frontier migrations, and wartime deployments while quieting settled towns',
  },
  {
    id: 'photos',
    label: '📸 Real Photos',
    hint: 'Prioritize relatives with verified historical & modern photographs',
  },
]

const THEATER_FOCUS_OPTIONS: readonly {
  id: AtlasTheaterFocus
  label: string
  hint: string
}[] = [
  {
    id: 'atlantic',
    label: '🌊 Atlantic',
    hint: 'Frame the full Euro-American family corridor (Missouri ↔ Westphalia)',
  },
  {
    id: 'europe',
    label: '⛪ Old World',
    hint: 'Zoom to Ireland (Cavan & Donegal), England, Leiden & Westphalia',
  },
  {
    id: 'colonial',
    label: '⛵ New England & NY',
    hint: 'Zoom to Plymouth, Boston, Rehoboth, Connecticut, New Jersey & Mohawk Valley',
  },
  {
    id: 'heartland',
    label: '🌾 Heartland',
    hint: 'Zoom to Indiana (Lafayette & Purdue), Ohio, Kentucky, West Virginia & Missouri',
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

export function PlacesTimelapsePlayer({
  surface,
  isTimeMode,
  isPlaying,
  playYear,
  playSpeed,
  autoSlowCrossings,
  followCamera,
  clarityLens,
  milestoneHeadline,
  aliveCount,
  bornCount,
  travelCount,
  diedCount,
  waveSeries,
  feedEvents,
  onStartTimeLapse,
  onExitTimeLapse,
  onTogglePlay,
  onRestart,
  onChangeYear,
  onStepYears,
  onChangeSpeed,
  onToggleAutoSlow,
  onToggleFollowCamera,
  onChangeClarityLens,
  onFocusTheater,
  onSelectPerson,
}: PlacesTimelapsePlayerProps) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const isDraggingRef = useRef(false)
  const [hoverYear, setHoverYear] = useState<number | null>(null)
  const [isScrubbing, setIsScrubbing] = useState(false)
  const [brokenPortraits, setBrokenPortraits] = useState<Record<string, boolean>>({})
  const [feedCollapsed, setFeedCollapsed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth <= 860
    }
    return false
  })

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
        // Let focused buttons handle Space natively without double-triggering play/pause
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

  // Build normalized SVG paths for the 38px-tall population & migration wave sparkline
  const sparklineGeometry = useMemo(() => {
    const W = YEAR_SPAN
    const H = 38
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

    // Scale migration spikes up to 84% of chart height so oceanic & frontier waves pop crisply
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
    // Quarter-year precision for ultra-smooth 60fps portrait glide during scrubbing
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

  const visibleFeed = useMemo(() => feedEvents.slice(0, 5), [feedEvents])
  const displayYearInt = Math.round(clampedYear)

  return (
    <>
      <style>{PTP_PLAYER_CSS}</style>

      {/* ================================================================= */}
      {/* TOP-CENTER NYT CINEMA CONTROLLER DOCK (COLLAPSED OR EXPANDED)     */}
      {/* ================================================================= */}
      <div
        className={`ptp-dock-wrap is-${surface} ${isTimeMode ? 'is-expanded' : 'is-collapsed'}`}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        {!isTimeMode ? (
          <div className="ptp-collapsed-stack">
            <button
              type="button"
              className="ptp-launch-pill"
              onClick={onStartTimeLapse}
              aria-label="Play Living Portrait Time-Lapse from 1555 to 2026"
            >
              <span className="ptp-mini-stack" aria-hidden="true">
                <span className="ptp-mini-ring is-r1">✦</span>
                <span className="ptp-mini-ring is-r2">⛵</span>
                <span className="ptp-mini-ring is-play">▶</span>
              </span>
              <span className="ptp-launch-label">Play Living Portrait Time-Lapse</span>
              <span className="ptp-launch-years">1555 → 2026</span>
            </button>

            <div className="ptp-theater-bar" role="group" aria-label="Focus family map theater">
              {THEATER_FOCUS_OPTIONS.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  className="ptp-theater-chip is-floating"
                  onClick={() => onFocusTheater(th.id)}
                  title={th.hint}
                >
                  {th.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="ptp-hud-card" role="region" aria-label="Living Portrait Time-Lapse Controls">
            {/* ROW 1: Precision Transport, Big Newsreader Year, Milestone, Speed & Mode Toggles */}
            <div className="ptp-row-1">
              <div className="ptp-transport-cluster">
                <button
                  type="button"
                  className="ptp-tbtn is-restart"
                  onClick={onRestart}
                  title="Restart from 1555"
                  aria-label="Restart time-lapse from 1555"
                >
                  ↺
                </button>
                <button
                  type="button"
                  className="ptp-tbtn is-step"
                  onClick={() => onStepYears(-10)}
                  title="Back 10 years (Shift + ←)"
                  aria-label="Step back 10 years"
                >
                  «
                </button>
                <button
                  type="button"
                  className="ptp-tbtn is-step"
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
                  className="ptp-tbtn is-step"
                  onClick={() => onStepYears(1)}
                  title="Forward 1 year (→)"
                  aria-label="Step forward 1 year"
                >
                  ›
                </button>
                <button
                  type="button"
                  className="ptp-tbtn is-step"
                  onClick={() => onStepYears(10)}
                  title="Forward 10 years (Shift + →)"
                  aria-label="Step forward 10 years"
                >
                  »
                </button>
              </div>

              <div className="ptp-year-banner">
                <span className="ptp-big-year">{displayYearInt}</span>
                <span className="ptp-milestone-text" title={milestoneHeadline}>
                  {milestoneHeadline}
                </span>
              </div>

              <div className="ptp-modes-cluster">
                <div className="ptp-speed-seg" role="group" aria-label="Playback speed">
                  {SPEED_OPTIONS.map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      className={`ptp-speed-opt ${playSpeed === spd ? 'is-active' : ''}`}
                      onClick={() => onChangeSpeed(spd)}
                      title={
                        spd === 1
                          ? '1× Cinematic pace (recommended)'
                          : `${spd}× playback speed`
                      }
                      aria-pressed={playSpeed === spd}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className={`ptp-toggle-pill ${followCamera ? 'is-copper' : ''}`}
                  onClick={onToggleFollowCamera}
                  aria-pressed={followCamera}
                  title="Automatically glide camera across oceans and frontiers with moving branches"
                >
                  <span aria-hidden="true">🎥</span>
                  <span>Follow</span>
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

                <button
                  type="button"
                  className="ptp-exit-btn"
                  onClick={onExitTimeLapse}
                  title="Exit time-lapse and show all-years gazetteer"
                >
                  All years ✕
                </button>
              </div>
            </div>

            {/* Mobile-only headline strip so phone screens still read the active milestone */}
            <div className="ptp-mobile-headline" title={milestoneHeadline}>
              {milestoneHeadline}
            </div>

            {/* ROW 2: Interactive 38px SVG Population & Migration Wave Sparkline Scrubber */}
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

                {/* Century vertical guide hairlines */}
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

                {/* Base full-span alive population area & stroke */}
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

                {/* Migration & deployment wave spikes */}
                <path d={sparklineGeometry.movingArea} fill="url(#ptpMoveGrad)" />
                <path
                  d={sparklineGeometry.movingLine}
                  fill="none"
                  stroke={surface === 'dark' ? '#EB7F63' : '#D45D42'}
                  strokeWidth="1.35"
                  vectorEffect="non-scaling-stroke"
                  opacity={0.88}
                />

                {/* Crisp brightened played-history overlay up to current playYear */}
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

              {/* Century micro-labels inside track */}
              <div className="ptp-century-labels" aria-hidden="true">
                <span style={{ left: '0%' }} className="is-edge-start">
                  1555
                </span>
                {CENTURY_TICKS.map((yr) => (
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

              {/* Hover guide & preview year badge */}
              {hoverPct !== null && hoverYear !== null && (
                <div
                  className="ptp-hover-cursor"
                  style={{ left: `${hoverPct.toFixed(3)}%` }}
                  aria-hidden="true"
                >
                  <div
                    className={`ptp-hover-badge ${
                      hoverPct < 10 ? 'is-clamp-left' : hoverPct > 90 ? 'is-clamp-right' : ''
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

              {/* Synced vertical playhead line + glowing circular playhead dot */}
              <div
                className="ptp-playhead"
                style={{ left: `${playPct.toFixed(3)}%` }}
                aria-hidden="true"
              >
                <span className="ptp-playhead-line" />
                <span className="ptp-playhead-dot" />
              </div>
            </div>

            {/* ROW 3: Live Status Counters & 10 Quick-Jump Era Bookmark Chips */}
            <div className="ptp-row-3">
              <div className="ptp-counters">
                <span className="ptp-counter is-alive" title="Living ancestors in this year">
                  <i aria-hidden="true">●</i> {aliveCount} Living
                </span>
                <span className="ptp-counter is-born" title="Recent births within 3 years">
                  <i aria-hidden="true">✦</i> {bornCount} Born
                </span>
                <span
                  className="ptp-counter is-moving"
                  title="Ancestors actively migrating or deployed"
                >
                  <i aria-hidden="true">⛵</i> {travelCount} Moving
                </span>
                <span className="ptp-counter is-died" title="Ancestors passing away">
                  <i aria-hidden="true">✝</i> {diedCount} Passing
                </span>
              </div>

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
            </div>

            {/* ROW 4: Declutter Clarity Lens Switcher + Bounded Theater Quick-Focus */}
            <div className="ptp-row-4">
              <div className="ptp-lens-seg" role="group" aria-label="Map clarity lens">
                <span className="ptp-row4-kicker">View:</span>
                {CLARITY_LENS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`ptp-lens-btn ${clarityLens === opt.id ? 'is-active' : ''}`}
                    onClick={() => onChangeClarityLens(opt.id)}
                    aria-pressed={clarityLens === opt.id}
                    title={opt.hint}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="ptp-theater-pills" role="group" aria-label="Focus map region">
                <span className="ptp-row4-kicker">Theater:</span>
                {THEATER_FOCUS_OPTIONS.map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    className="ptp-theater-chip"
                    onClick={() => onFocusTheater(th.id)}
                    title={th.hint}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* FLOATING LEFT-SIDE "LIVE FAMILY CHRONICLE" PORTRAIT FEED          */}
      {/* ================================================================= */}
      {isTimeMode && (
        <aside
          className={`ptp-feed-wrap is-${surface} ${feedCollapsed ? 'is-collapsed' : 'is-open'}`}
          aria-label="Live Family Chronicle"
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          {feedCollapsed ? (
            <button
              type="button"
              className="ptp-feed-pill"
              onClick={() => setFeedCollapsed(false)}
              title="Expand Live Family Chronicle portrait feed"
            >
              <span aria-hidden="true">📜</span>
              <span>Live Feed ({feedEvents.length})</span>
            </button>
          ) : (
            <div className="ptp-feed-card">
              <div className="ptp-feed-header">
                <div className="ptp-feed-title-group">
                  <span className="ptp-feed-live-dot" aria-hidden="true" />
                  <span className="ptp-feed-kicker">Live Family Chronicle</span>
                  <span className="ptp-feed-year-tag">{displayYearInt}</span>
                </div>
                <button
                  type="button"
                  className="ptp-feed-collapse-btn"
                  onClick={() => setFeedCollapsed(true)}
                  title="Collapse Live Feed"
                  aria-label="Collapse Live Family Chronicle"
                >
                  −
                </button>
              </div>

              {visibleFeed.length === 0 ? (
                <div className="ptp-feed-empty">
                  Quiet homestead years around <strong>{displayYearInt}</strong> — generations
                  tending farms, workshops, and parish life.
                </div>
              ) : (
                <div className="ptp-feed-list">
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
                        className="ptp-feed-row"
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
                                <i aria-hidden="true" />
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
            </div>
          )}
        </aside>
      )}
    </>
  )
}

const PTP_PLAYER_CSS = `
/* ========================================================================= */
/* PLACES WORLD ATLAS — NYT CINEMA CONTROLLER & LIVE CHRONICLE TICKER        */
/* Scoped strictly to .ptp-* prefixes for paper & dark surfaces              */
/* ========================================================================= */

.ptp-dock-wrap {
  --ptp-bg: rgba(250, 248, 243, 0.95);
  --ptp-bg-elev: rgba(124, 112, 96, 0.08);
  --ptp-bg-hover: rgba(142, 91, 58, 0.13);
  --ptp-border: rgba(120, 110, 95, 0.26);
  --ptp-border-strong: rgba(142, 91, 58, 0.42);
  --ptp-ink: #1F1D1A;
  --ptp-muted: rgba(45, 41, 36, 0.68);
  --ptp-copper: #8E5B3A;
  --ptp-copper-bright: #A96B43;
  --ptp-amber: #B97B2F;
  --ptp-sage: #3D756A;
  --ptp-terracotta: #C9553B;
  --ptp-shadow: 0 14px 36px rgba(20, 18, 15, 0.18), 0 2px 8px rgba(20, 18, 15, 0.08);

  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 525;
  pointer-events: auto;
  font-family: 'Libre Franklin', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  color: var(--ptp-ink);
}

.ptp-dock-wrap.is-dark,
.ptp-feed-wrap.is-dark {
  --ptp-bg: rgba(21, 19, 17, 0.94);
  --ptp-bg-elev: rgba(255, 255, 255, 0.07);
  --ptp-bg-hover: rgba(226, 171, 128, 0.17);
  --ptp-border: rgba(255, 255, 255, 0.15);
  --ptp-border-strong: rgba(226, 171, 128, 0.48);
  --ptp-ink: #F3EFE6;
  --ptp-muted: rgba(235, 229, 217, 0.66);
  --ptp-copper: #C88355;
  --ptp-copper-bright: #E2AB80;
  --ptp-amber: #E0A34E;
  --ptp-sage: #73BAA9;
  --ptp-terracotta: #EA7B60;
  --ptp-shadow: 0 16px 40px rgba(0, 0, 0, 0.48), 0 2px 10px rgba(0, 0, 0, 0.28);
}

/* ---------------- A. COLLAPSED LAUNCH PILL ---------------- */

.ptp-collapsed-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.ptp-theater-bar {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 5px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg);
  box-shadow: 0 6px 18px rgba(20, 18, 15, 0.12);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.ptp-launch-pill {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 16px 6px 8px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border-strong);
  background: var(--ptp-bg);
  color: var(--ptp-ink);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.005em;
  box-shadow: var(--ptp-shadow);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.16s cubic-bezier(0.2, 0.85, 0.3, 1),
              box-shadow 0.16s ease,
              border-color 0.16s ease;
}

.ptp-launch-pill:hover {
  transform: translateY(-1.5px);
  border-color: var(--ptp-copper);
  box-shadow: 0 16px 36px rgba(24, 20, 16, 0.24);
}

.ptp-mini-stack {
  display: inline-flex;
  align-items: center;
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
  width: 26px;
  height: 26px;
  margin-left: -6px;
  padding-left: 1.5px;
  background: #8E5B3A;
  color: #FAF8F3;
  font-size: 10.5px;
  box-shadow: 0 0 0 2px rgba(142, 91, 58, 0.22);
}

.ptp-dock-wrap.is-dark .ptp-mini-ring.is-play {
  background: #C47C4D;
  box-shadow: 0 0 12px rgba(226, 171, 128, 0.36);
}

.ptp-launch-label {
  color: var(--ptp-ink);
}

.ptp-launch-years {
  font-size: 11px;
  font-weight: 600;
  color: var(--ptp-muted);
  padding-left: 2px;
  font-variant-numeric: tabular-nums;
}

/* ---------------- B. EXPANDED CINEMA HUD DOCK ---------------- */

.ptp-hud-card {
  width: min(790px, calc(100vw - 370px));
  padding: 9px 13px 8px;
  border-radius: 15px;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg);
  color: var(--ptp-ink);
  box-shadow: var(--ptp-shadow);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* Row 1: Precision Transport + Big Serif Year + Milestone + Speed + Toggles */
.ptp-row-1 {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.ptp-transport-cluster {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}

.ptp-tbtn {
  appearance: none;
  width: 26px;
  height: 26px;
  padding: 0;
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
  transition: background-color 0.14s ease, border-color 0.14s ease, transform 0.12s ease;
}

.ptp-tbtn:hover {
  background: var(--ptp-bg-hover);
  border-color: var(--ptp-border-strong);
}

.ptp-tbtn:active {
  transform: scale(0.95);
}

.ptp-tbtn.is-play {
  width: 31px;
  height: 31px;
  margin: 0 2px;
  background: #8E5B3A;
  border-color: #8E5B3A;
  color: #FAF8F3;
  font-size: 12px;
  box-shadow: 0 3px 10px rgba(142, 91, 58, 0.32);
}

.ptp-dock-wrap.is-dark .ptp-tbtn.is-play {
  background: #C47C4D;
  border-color: #D99668;
  color: #161412;
}

.ptp-tbtn.is-play:hover {
  filter: brightness(1.07);
}

.ptp-year-banner {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.ptp-big-year {
  font-family: 'Newsreader', Georgia, 'Times New Roman', serif;
  font-size: 25px;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: #8E5B3A;
  min-width: 55px;
  flex-shrink: 0;
}

.ptp-dock-wrap.is-dark .ptp-big-year {
  color: #E5AF85;
}

.ptp-milestone-text {
  font-family: 'Newsreader', Georgia, 'Times New Roman', serif;
  font-style: italic;
  font-size: 13.5px;
  line-height: 1.25;
  color: var(--ptp-ink);
  opacity: 0.88;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.ptp-mobile-headline {
  display: none;
  font-family: 'Newsreader', Georgia, 'Times New Roman', serif;
  font-style: italic;
  font-size: 12.5px;
  line-height: 1.25;
  color: var(--ptp-ink);
  opacity: 0.86;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 2px;
}

.ptp-modes-cluster {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.ptp-speed-seg {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg-elev);
}

.ptp-speed-opt {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--ptp-muted);
  padding: 2.5px 6px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.ptp-speed-opt:hover {
  color: var(--ptp-ink);
}

.ptp-speed-opt.is-active {
  background: #8E5B3A;
  color: #FAF8F3;
}

.ptp-dock-wrap.is-dark .ptp-speed-opt.is-active {
  background: #C88355;
  color: #171513;
}

.ptp-toggle-pill,
.ptp-exit-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 25px;
  padding: 0 8.5px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: transparent;
  color: var(--ptp-ink);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.ptp-toggle-pill:hover,
.ptp-exit-btn:hover {
  background: var(--ptp-bg-hover);
  border-color: var(--ptp-border-strong);
}

.ptp-toggle-pill.is-copper {
  background: rgba(142, 91, 58, 0.18);
  border-color: #8E5B3A;
  color: #7A4A2B;
}

.ptp-dock-wrap.is-dark .ptp-toggle-pill.is-copper {
  background: rgba(200, 131, 85, 0.24);
  border-color: #D89668;
  color: #F4C9A8;
}

.ptp-toggle-pill.is-amber {
  background: rgba(185, 123, 47, 0.17);
  border-color: rgba(185, 123, 47, 0.65);
  color: #845418;
}

.ptp-dock-wrap.is-dark .ptp-toggle-pill.is-amber {
  background: rgba(224, 163, 78, 0.22);
  border-color: rgba(224, 163, 78, 0.62);
  color: #F2CA8B;
}

/* Row 2: 38px Interactive SVG Population & Migration Wave Sparkline Scrubber */
.ptp-spark-scrubber {
  position: relative;
  height: 38px;
  border-radius: 8px;
  border: 1px solid var(--ptp-border);
  background: rgba(125, 114, 98, 0.06);
  cursor: ew-resize;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  overflow: visible;
}

.ptp-dock-wrap.is-dark .ptp-spark-scrubber {
  background: rgba(255, 255, 255, 0.04);
}

.ptp-spark-scrubber:focus-visible {
  outline: 2px solid var(--ptp-copper);
  outline-offset: 1px;
}

.ptp-spark-svg {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 7px;
  overflow: hidden;
  pointer-events: none;
}

.ptp-century-line {
  stroke: rgba(120, 110, 95, 0.2);
  stroke-width: 1;
  stroke-dasharray: 2 2;
  vector-effect: non-scaling-stroke;
}

.ptp-dock-wrap.is-dark .ptp-century-line {
  stroke: rgba(255, 255, 255, 0.13);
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
  font-variant-numeric: tabular-nums;
  color: var(--ptp-muted);
  opacity: 0.72;
  letter-spacing: 0.01em;
}

.ptp-century-labels span.is-edge-start {
  transform: none;
  margin-left: 4px;
}

.ptp-century-labels span.is-edge-end {
  transform: translateX(-100%);
  margin-left: -4px;
}

.ptp-hover-cursor {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: rgba(142, 91, 58, 0.55);
  pointer-events: none;
  z-index: 3;
}

.ptp-dock-wrap.is-dark .ptp-hover-cursor {
  background: rgba(226, 171, 128, 0.6);
}

.ptp-hover-badge {
  position: absolute;
  bottom: calc(100% + 5px);
  left: 0;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 2.5px 8px;
  border-radius: 6px;
  background: #23201C;
  color: #FAF8F3;
  font-size: 10px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);
}

.ptp-hover-badge.is-clamp-left {
  transform: translateX(-10%);
}

.ptp-hover-badge.is-clamp-right {
  transform: translateX(-90%);
}

.ptp-hover-badge strong {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 12.5px;
  font-weight: 600;
  color: #F0BE95;
}

.ptp-playhead {
  position: absolute;
  top: -1px;
  bottom: -1px;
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
  background: #8E5B3A;
  box-shadow: 0 0 8px rgba(142, 91, 58, 0.55);
}

.ptp-dock-wrap.is-dark .ptp-playhead-line {
  background: #E8B184;
  box-shadow: 0 0 10px rgba(232, 177, 132, 0.65);
}

.ptp-playhead-dot {
  position: absolute;
  top: 50%;
  left: 0;
  width: 12px;
  height: 12px;
  margin-top: -6px;
  margin-left: -6px;
  border-radius: 50%;
  background: #8E5B3A;
  border: 2px solid #FAF8F3;
  box-shadow: 0 0 0 3px rgba(142, 91, 58, 0.25), 0 2px 6px rgba(0, 0, 0, 0.3);
  transition: transform 0.12s ease;
}

.ptp-dock-wrap.is-dark .ptp-playhead-dot {
  background: #E8B184;
  border-color: #1A1815;
  box-shadow: 0 0 0 3.5px rgba(232, 177, 132, 0.3), 0 2px 8px rgba(0, 0, 0, 0.5);
}

.ptp-spark-scrubber:hover .ptp-playhead-dot,
.ptp-spark-scrubber.is-scrubbing .ptp-playhead-dot {
  transform: scale(1.2);
}

/* Row 3: Live Status Counters & 10 Quick-Jump Era Bookmark Chips */
.ptp-row-3 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.ptp-counters {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  font-size: 10.5px;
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
  font-size: 10px;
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

.ptp-counter.is-died {
  opacity: 0.78;
}

.ptp-bookmarks {
  display: flex;
  align-items: center;
  gap: 3.5px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding: 1px 0;
}

.ptp-bookmarks::-webkit-scrollbar {
  display: none;
}

.ptp-bookmark-chip {
  appearance: none;
  padding: 2px 6.5px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: transparent;
  color: var(--ptp-ink);
  font-family: inherit;
  font-size: 9.8px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  opacity: 0.76;
  flex-shrink: 0;
  transition: opacity 0.14s ease, background-color 0.14s ease, border-color 0.14s ease;
}

.ptp-bookmark-chip:hover,
.ptp-bookmark-chip.is-near {
  opacity: 1;
  background: var(--ptp-bg-hover);
  border-color: var(--ptp-border-strong);
}

/* Row 4: Declutter Clarity Lens + Bounded Theater Focus Strip */
.ptp-row-4 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 5px;
  border-top: 1px solid var(--ptp-border);
  min-width: 0;
  flex-wrap: wrap;
}

.ptp-row4-kicker {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ptp-muted);
  margin-right: 2px;
  white-space: nowrap;
}

.ptp-lens-seg {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex-wrap: wrap;
}

.ptp-lens-btn {
  appearance: none;
  padding: 2.5px 8px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg-elev);
  color: var(--ptp-ink);
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  opacity: 0.84;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease, opacity 0.14s ease;
}

.ptp-lens-btn:hover {
  opacity: 1;
  border-color: var(--ptp-border-strong);
}

.ptp-lens-btn.is-active {
  opacity: 1;
  background: #8E5B3A;
  border-color: #8E5B3A;
  color: #FAF8F3;
}

.ptp-dock-wrap.is-dark .ptp-lens-btn.is-active {
  background: #C88355;
  border-color: #D99668;
  color: #161412;
}

.ptp-theater-pills {
  display: inline-flex;
  align-items: center;
  gap: 3.5px;
  overflow-x: auto;
  scrollbar-width: none;
}

.ptp-theater-pills::-webkit-scrollbar {
  display: none;
}

.ptp-theater-chip {
  appearance: none;
  padding: 2.5px 7.5px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border);
  background: transparent;
  color: var(--ptp-ink);
  font-family: inherit;
  font-size: 10px;
  font-weight: 650;
  white-space: nowrap;
  cursor: pointer;
  opacity: 0.82;
  transition: opacity 0.14s ease, background-color 0.14s ease, border-color 0.14s ease;
}

.ptp-theater-chip.is-floating {
  border-color: transparent;
  font-weight: 700;
}

.ptp-theater-chip:hover {
  opacity: 1;
  background: var(--ptp-bg-hover);
  border-color: var(--ptp-border-strong);
}

/* ---------------- C. FLOATING LEFT-SIDE LIVE CHRONICLE FEED ---------------- */

.ptp-feed-wrap {
  --ptp-bg: rgba(250, 248, 243, 0.94);
  --ptp-bg-elev: rgba(124, 112, 96, 0.08);
  --ptp-bg-hover: rgba(142, 91, 58, 0.11);
  --ptp-border: rgba(120, 110, 95, 0.25);
  --ptp-border-strong: rgba(142, 91, 58, 0.42);
  --ptp-ink: #1F1D1A;
  --ptp-muted: rgba(45, 41, 36, 0.66);
  --ptp-shadow: 0 12px 30px rgba(20, 18, 15, 0.16), 0 2px 6px rgba(20, 18, 15, 0.07);

  position: absolute;
  top: 74px;
  left: 16px;
  width: 276px;
  z-index: 518;
  pointer-events: auto;
  font-family: 'Libre Franklin', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  color: var(--ptp-ink);
}

.ptp-feed-wrap.is-collapsed {
  width: auto;
}

.ptp-feed-pill {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--ptp-border-strong);
  background: var(--ptp-bg);
  color: var(--ptp-ink);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  box-shadow: var(--ptp-shadow);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: pointer;
}

.ptp-feed-card {
  width: 276px;
  border-radius: 14px;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg);
  color: var(--ptp-ink);
  box-shadow: var(--ptp-shadow);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  overflow: hidden;
}

.ptp-feed-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px 7px 12px;
  border-bottom: 1px solid var(--ptp-border);
}

.ptp-feed-title-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.ptp-feed-live-dot {
  width: 6.5px;
  height: 6.5px;
  border-radius: 50%;
  background: #C9553B;
  box-shadow: 0 0 0 2.5px rgba(201, 85, 59, 0.22);
  flex-shrink: 0;
}

.ptp-feed-kicker {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ptp-ink);
}

.ptp-feed-year-tag {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--ptp-muted);
}

.ptp-feed-collapse-btn {
  appearance: none;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid var(--ptp-border);
  background: var(--ptp-bg-elev);
  color: var(--ptp-ink);
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ptp-feed-collapse-btn:hover {
  background: var(--ptp-bg-hover);
}

.ptp-feed-empty {
  padding: 12px 13px;
  font-family: 'Newsreader', Georgia, serif;
  font-style: italic;
  font-size: 12.8px;
  line-height: 1.42;
  color: var(--ptp-muted);
}

.ptp-feed-list {
  display: flex;
  flex-direction: column;
  padding: 4px;
  gap: 2px;
}

.ptp-feed-row {
  appearance: none;
  width: 100%;
  border: none;
  background: transparent;
  color: inherit;
  text-align: left;
  padding: 6px 8px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  transition: background-color 0.13s ease;
}

.ptp-feed-row:hover {
  background: var(--ptp-bg-hover);
}

.ptp-feed-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid #8E5B3A;
  overflow: hidden;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--ptp-bg-elev);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
}

.ptp-feed-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ptp-feed-initials {
  width: 100%;
  height: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #FAF8F3;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.03em;
}

.ptp-feed-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1.5px;
}

.ptp-feed-top {
  display: flex;
  align-items: center;
  gap: 5px;
}

.ptp-event-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 5.5px;
  border-radius: 999px;
  font-size: 8.8px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.ptp-event-badge.is-born {
  background: rgba(185, 123, 47, 0.16);
  color: #8E5A17;
}

.ptp-feed-wrap.is-dark .ptp-event-badge.is-born {
  background: rgba(232, 176, 75, 0.2);
  color: #F2C97D;
}

.ptp-event-badge.is-voyage {
  background: rgba(201, 85, 59, 0.15);
  color: #A43D26;
}

.ptp-feed-wrap.is-dark .ptp-event-badge.is-voyage {
  background: rgba(234, 123, 96, 0.22);
  color: #F5A38E;
}

.ptp-event-badge.is-war {
  background: rgba(38, 76, 122, 0.15);
  color: #214875;
}

.ptp-feed-wrap.is-dark .ptp-event-badge.is-war {
  background: rgba(94, 156, 230, 0.22);
  color: #9BC5F7;
}

.ptp-event-badge.is-died {
  background: rgba(120, 112, 100, 0.16);
  color: #5C554B;
}

.ptp-feed-wrap.is-dark .ptp-event-badge.is-died {
  background: rgba(180, 172, 160, 0.18);
  color: #C7C0B5;
}

.ptp-feed-yr {
  font-size: 10px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--ptp-muted);
}

.ptp-ai-micro {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--ptp-muted);
  opacity: 0.52;
  transition: opacity 0.14s ease;
}

.ptp-feed-row:hover .ptp-ai-micro {
  opacity: 0.9;
}

.ptp-ai-micro i {
  width: 4.5px;
  height: 4.5px;
  border-radius: 50%;
  background: #8E5B3A;
  display: inline-block;
}

.ptp-feed-wrap.is-dark .ptp-ai-micro i {
  background: #E2AB80;
}

.ptp-feed-name {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.18;
  color: var(--ptp-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ptp-feed-desc {
  font-size: 10.5px;
  line-height: 1.28;
  color: var(--ptp-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------------- RESPONSIVE BREAKPOINTS ---------------- */

/* Medium desktop / laptop: dock sits cleanly below top-left & top-right pills */
@media (max-width: 1220px) {
  .ptp-dock-wrap.is-expanded {
    top: 58px;
  }
  .ptp-hud-card {
    width: min(760px, calc(100vw - 24px));
  }
  .ptp-feed-wrap {
    top: 236px;
  }
}

@media (max-width: 860px) {
  .ptp-dock-wrap {
    top: 56px;
  }
  .ptp-row-1 {
    flex-wrap: wrap;
    row-gap: 6px;
  }
  .ptp-milestone-text {
    display: none;
  }
  .ptp-mobile-headline {
    display: block;
  }
  .ptp-modes-cluster {
    margin-left: auto;
  }
  .ptp-row-3 {
    flex-direction: column;
    align-items: stretch;
    gap: 5px;
  }
  .ptp-counters {
    justify-content: space-between;
  }
  .ptp-feed-wrap {
    top: auto;
    left: 10px;
    bottom: calc(96px + env(safe-area-inset-bottom, 0px));
    max-width: calc(100vw - 20px);
  }
  .ptp-feed-card {
    width: min(286px, calc(100vw - 20px));
    max-height: 44dvh;
    overflow-y: auto;
  }
}

@media (max-width: 560px) {
  .ptp-hud-card {
    width: calc(100vw - 16px);
    padding: 8px 10px 7px;
    gap: 5px;
  }
  .ptp-launch-pill {
    padding: 5px 12px 5px 6px;
    font-size: 11.5px;
    gap: 7px;
  }
  .ptp-tbtn.is-step {
    width: 24px;
    height: 24px;
    font-size: 11.5px;
  }
  .ptp-big-year {
    font-size: 22px;
    min-width: 48px;
  }
  .ptp-modes-cluster {
    width: 100%;
    justify-content: space-between;
    gap: 4px;
  }
  .ptp-speed-opt {
    padding: 2px 4.5px;
    font-size: 9.8px;
  }
  .ptp-toggle-pill,
  .ptp-exit-btn {
    padding: 0 7px;
    font-size: 10px;
    height: 24px;
  }
}
`

export default PlacesTimelapsePlayer
