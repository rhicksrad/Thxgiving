import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type L from 'leaflet'
import {
  evaluateTrackAtYear,
  type ChronoMotionKind,
  type PersonMotionLeg,
  type PersonPortraitTrack,
  type WaypointCoord,
} from '../data/familyTimelapseRoutes'
import { isDocumentedSlaveholder } from '../data/familyTreePeople'

export type TimelapseClarityLens = 'smart' | 'movers' | 'photos'

export interface OverlayHubInput {
  id: string
  label: string
  lat: number
  lng: number
  peopleIds: string[]
}

export interface CustomBookViewport {
  width: number
  height: number
  spineX: number
  projectLatLng: (
    lat: number,
    lng: number
  ) => {
    x: number
    y: number
    pane: 'west' | 'east'
    inOwnPane: boolean
  }
}

export interface PlacesTimelapseOverlayProps {
  map: L.Map | null
  eastMap?: L.Map | null
  splitSeamX?: number | null
  bookViewport?: CustomBookViewport | null
  projTick: number
  surface: 'paper' | 'dark'
  zoomLevel: number
  playYear: number
  clarityLens: TimelapseClarityLens
  tracks: PersonPortraitTrack[]
  hubs: OverlayHubInput[]
  selectedHubId: string | null
  hideFloatingInset?: boolean
  onSelectHub: (hubId: string) => void
  onSelectPerson: (personId: string) => void
}

type AncestorEvalState = 'born' | 'resident' | 'traveling' | 'died'

interface ScreenPoint {
  x: number
  y: number
}

interface OccupiedRect {
  x0: number
  y0: number
  x1: number
  y1: number
}

interface EvaluatedEntry {
  track: PersonPortraitTrack
  state: AncestorEvalState
  lat: number
  lng: number
  pane: 'west' | 'east' | 'bridge'
  screenX: number
  screenY: number
  screenHeadingRight?: boolean
  bridgeArc?: {
    start: ScreenPoint
    ctrl: ScreenPoint
    end: ScreenPoint
    progress: number
  }
  age: number
  placeLabel: string
  activityText: string
  fadeAlpha: number
  activeLeg?: PersonMotionLeg
  legProgress?: number
  completedPath?: WaypointCoord[]
}

interface TravelWakeRender {
  id: string
  color: string
  kind: ChronoMotionKind
  fullPreviewD: string
  completedWakeD: string
  originPt: ScreenPoint | null
  destPt: ScreenPoint | null
  memberCount: number
}

interface MergedSettlementCluster {
  id: string
  primaryHubId: string | null
  pane: 'west' | 'east'
  label: string
  shortLabel: string
  x: number
  y: number
  isSelected: boolean
  members: EvaluatedEntry[]
  bornCount: number
  diedCount: number
}

interface HubBadgeRender {
  id: string
  hubId: string | null
  label: string
  shortLabel: string
  x: number
  y: number
  aliveCount: number
  bornCount: number
  hiddenCount: number
  isSelected: boolean
  labelMode: 'full' | 'compact' | 'dot'
  pillOffsetY: number
}

interface DisplayedOrbitalMedallion {
  id: string
  track: PersonPortraitTrack
  state: 'resident' | 'born' | 'died'
  age: number
  placeLabel: string
  activityText: string
  fadeAlpha: number
  size: number
  anchorX: number
  anchorY: number
  x: number
  y: number
  showTether: boolean
}

interface ConvoyVesselSpriteRender {
  src: string
  label: string
  widthPx: number
  flipX: boolean
  watercraft: boolean
}

interface DisplayedConvoy {
  id: string
  members: EvaluatedEntry[]
  lead: EvaluatedEntry
  kind: ChronoMotionKind
  shortDest: string
  headline: string
  subline: string
  x: number
  y: number
  avatarSize: number
  stackWidth: number
  vessel: ConvoyVesselSpriteRender | null
  pillPlacement: { dx: number; dy: number } | null
}

export interface OffTheaterInsetEntry {
  track: PersonPortraitTrack
  state: AncestorEvalState
  age: number
  theaterTag: string
  activityText: string
}

export function getOffTheaterEntriesAtYear(
  tracks: PersonPortraitTrack[],
  playYear: number,
  clarityLens: TimelapseClarityLens
): OffTheaterInsetEntry[] {
  const out: OffTheaterInsetEntry[] = []
  for (let i = 0; i < tracks.length; i++) {
    const track = tracks[i]
    if (clarityLens === 'photos' && track.isAiArt) continue
    const snap = evaluateTrackAtYear(track, playYear)
    if (!snap) continue
    if (snap.lng < -105.5 || snap.lng > 22.5) {
      out.push({
        track,
        state: snap.state,
        age: snap.age,
        theaterTag:
          snap.lng < -128 || snap.lng > 100
            ? 'WWII Pacific Theater'
            : 'San Diego (U.S. Navy) & Pacific Coast',
        activityText: snap.activityText,
      })
    }
  }
  return out
}

function normalizeAngle(rad: number): number {
  return Math.atan2(Math.sin(rad), Math.cos(rad))
}

function getTransportBadge(kind: ChronoMotionKind, playYear = 1850): string {
  switch (kind) {
    case 'ocean':
      return playYear >= 1956 ? '✈' : '⛵'
    case 'river':
      return '〰'
    case 'military':
      return '⚔'
    case 'overland':
    default:
      if (playYear >= 1958) return '🚗'
      if (playYear >= 1916) return '🚗'
      if (playYear >= 1862) return '🚂'
      return '🐎'
  }
}

function getTransportLabel(kind: ChronoMotionKind): string {
  switch (kind) {
    case 'ocean':
      return 'Ocean Voyage'
    case 'river':
      return 'River & Canal'
    case 'military':
      return 'Wartime Duty'
    case 'overland':
    default:
      return 'Pioneer Trail'
  }
}

interface RawVesselSpec {
  src: string
  label: string
  baseWidth: number
  facesRight: boolean
  watercraft: boolean
}

function resolveConvoyVesselSprite(
  kind: ChronoMotionKind,
  playYear: number,
  lead: EvaluatedEntry,
  isWide: boolean
): ConvoyVesselSpriteRender | null {
  const leg = lead.activeLeg
  const routeText = `${leg?.fromLabel ?? ''} ${leg?.toLabel ?? ''} ${leg?.narrative ?? ''} ${lead.activityText ?? ''}`.toLowerCase()
  const fromPt = leg && leg.path.length > 0 ? leg.path[0] : null
  const toPt = leg && leg.path.length > 1 ? leg.path[leg.path.length - 1] : null

  let headingRight = false
  if (typeof lead.screenHeadingRight === 'boolean') {
    headingRight = lead.screenHeadingRight
  } else if (lead.completedPath && lead.completedPath.length >= 2) {
    const prev = lead.completedPath[lead.completedPath.length - 2]
    const dLocal = lead.lng - prev.lng
    if (Math.abs(dLocal) > 0.08) {
      headingRight = dLocal > 0
    } else if (fromPt && toPt) {
      headingRight = toPt.lng - fromPt.lng >= 0
    }
  } else if (fromPt && toPt) {
    headingRight = toPt.lng - fromPt.lng >= 0
  }

  const distDeg =
    fromPt && toPt
      ? Math.hypot(toPt.lat - fromPt.lat, (toPt.lng - fromPt.lng) * 0.78)
      : 0

  let spec: RawVesselSpec | null = null
  if (kind === 'ocean') {
    if (playYear >= 1956) {
      // Modern transatlantic & international travel (e.g. Heidelberg & Berlin Opera!) flies by airliner
      spec = {
        src: './docs/tree/plates/vessels/vessel-1968-passenger-airliner.svg',
        label: 'Transatlantic Passenger Airliner',
        baseWidth: 68,
        facesRight: true,
        watercraft: false,
      }
    } else if (playYear < 1690) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1620-mayflower-galleon.png',
        label: '17th-Century Merchant Galleon',
        baseWidth: 70,
        facesRight: true,
        watercraft: true,
      }
    } else if (playYear < 1836) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1710-colonial-brigantine.png',
        label: '18th-Century Colonial Brigantine',
        baseWidth: 68,
        facesRight: true,
        watercraft: true,
      }
    } else if (playYear < 1910) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1849-liverpool-packet.png',
        label: 'Transatlantic Packet Clipper',
        baseWidth: 70,
        facesRight: false,
        watercraft: true,
      }
    } else {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1944-wwii-navy-ship.png',
        label: 'Ocean Transport / Naval Ship',
        baseWidth: 72,
        facesRight: false,
        watercraft: true,
      }
    }
  } else if (kind === 'river') {
    if (
      playYear < 1838 ||
      (/canal|erie|syracuse|onondaga|mohawk|albany|wabash/.test(routeText) && playYear < 1858)
    ) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1825-erie-canal-boat.png',
        label: 'Canal Packet Barge',
        baseWidth: 68,
        facesRight: true,
        watercraft: true,
      }
    } else {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1848-missouri-steamboat.png',
        label: 'River Paddlewheel Steamboat',
        baseWidth: 68,
        facesRight: false,
        watercraft: true,
      }
    }
  } else if (kind === 'military') {
    const spanLng = fromPt && toPt ? Math.abs(toPt.lng - fromPt.lng) : 0
    const isExplicitNavy = /navy|naval|uss\b|seaman|destroyer|fleet/.test(routeText)
    const isOverseas =
      spanLng > 16 ||
      /pacific|pearl|hawaii|tokyo|japan|atlantic|france|europe|convoy/.test(routeText)
    if (isExplicitNavy || (isOverseas && playYear < 1956)) {
      spec =
        playYear >= 1905
          ? {
              src: './docs/tree/plates/vessels/vessel-1944-wwii-navy-ship.png',
              label: 'U.S. Naval Destroyer / Transport',
              baseWidth: 72,
              facesRight: false,
              watercraft: true,
            }
          : {
              src: './docs/tree/plates/vessels/vessel-1710-colonial-brigantine.png',
              label: 'Naval Sloop / Transport',
              baseWidth: 64,
              facesRight: true,
              watercraft: true,
            }
    } else if (isOverseas && playYear >= 1956) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1968-passenger-airliner.svg',
        label: 'Military Air Transport',
        baseWidth: 66,
        facesRight: true,
        watercraft: false,
      }
    } else if (
      playYear >= 1861 &&
      playYear <= 1865 &&
      /vicksburg|new orleans|mississippi|memphis|cairo/.test(routeText)
    ) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1848-missouri-steamboat.png',
        label: 'Union River Transport Steamboat',
        baseWidth: 66,
        facesRight: false,
        watercraft: true,
      }
    } else if (playYear < 1914) {
      // Overland militia marches & Civil War cavalry/campaigns ride on horseback
      spec = {
        src: './docs/tree/plates/vessels/vessel-1650-horse-rider.svg',
        label: 'Cavalry & Campaign Mount',
        baseWidth: 58,
        facesRight: true,
        watercraft: false,
      }
    } else if (playYear < 1939) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1885-steam-locomotive.png',
        label: 'Troop Train Locomotive',
        baseWidth: 66,
        facesRight: false,
        watercraft: false,
      }
    } else {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1935-touring-automobile.svg',
        label: 'Staff / Overland Motor Transport',
        baseWidth: 60,
        facesRight: true,
        watercraft: false,
      }
    }
  } else if (kind === 'overland') {
    // Strictly land-based travel: Horse -> Pioneer Wagon -> Locomotive -> Automobile -> Airplane!
    if (playYear < 1775 || (playYear < 1862 && distDeg < 2.2)) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1650-horse-rider.svg',
        label: 'Saddle Horse & Bridle Trail',
        baseWidth: 58,
        facesRight: true,
        watercraft: false,
      }
    } else if (playYear < 1862) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1800-conestoga-wagon.png',
        label: 'Pioneer Covered Wagon',
        baseWidth: 64,
        facesRight: true,
        watercraft: false,
      }
    } else if (
      playYear < 1916 &&
      distDeg < 1.1 &&
      !/rail|katy|train|depot/.test(routeText)
    ) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1650-horse-rider.svg',
        label: 'Horseback & County Road',
        baseWidth: 56,
        facesRight: true,
        watercraft: false,
      }
    } else if (playYear < 1916) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1885-steam-locomotive.png',
        label: 'American 4-4-0 Steam Locomotive',
        baseWidth: 68,
        facesRight: false,
        watercraft: false,
      }
    } else if (
      playYear >= 1958 &&
      (distDeg >= 8.2 || /flight|air|plane|berlin|heidelberg|germany|california|pepperdine/.test(routeText))
    ) {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1968-passenger-airliner.svg',
        label: 'Passenger Airliner',
        baseWidth: 66,
        facesRight: true,
        watercraft: false,
      }
    } else {
      spec = {
        src: './docs/tree/plates/vessels/vessel-1935-touring-automobile.svg',
        label: 'Automobile / Highway Travel',
        baseWidth: 60,
        facesRight: true,
        watercraft: false,
      }
    }
  }

  if (!spec) return null
  return {
    src: spec.src,
    label: spec.label,
    widthPx: isWide ? spec.baseWidth - 6 : spec.baseWidth + 4,
    flipX: spec.facesRight !== headingRight,
    watercraft: spec.watercraft,
  }
}

function shortenPlaceLabel(raw: string | undefined, maxLen = 22): string {
  if (!raw) return 'Frontier'
  const cleaned = raw
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*·.*$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return 'Frontier'
  if (cleaned.length <= maxLen) return cleaned

  const segments = cleaned
    .split(/,|&|\/|->|→/)
    .map((s) => s.trim())
    .filter(Boolean)
  const primary = segments[0] ?? cleaned
  if (primary.length <= maxLen) return primary
  return `${primary.slice(0, Math.max(11, maxLen - 1)).trimEnd()}…`
}

function getInitials(firstName: string, surname: string): string {
  const f = firstName.trim().charAt(0).toUpperCase()
  const s = surname.trim().charAt(0).toUpperCase()
  return `${f}${s}` || '✦'
}

function rectsOverlap(a: OccupiedRect, b: OccupiedRect, pad = 3): boolean {
  return !(
    a.x1 + pad < b.x0 ||
    a.x0 - pad > b.x1 ||
    a.y1 + pad < b.y0 ||
    a.y0 - pad > b.y1
  )
}

function hitsAnyOccupied(cand: OccupiedRect, occupied: OccupiedRect[], pad = 3): boolean {
  for (let i = 0; i < occupied.length; i++) {
    if (rectsOverlap(cand, occupied[i], pad)) return true
  }
  return false
}

function projectWaypointsToSvgPath(
  projectCoord: (lat: number, lng: number) => ScreenPoint,
  coords: WaypointCoord[],
  tailScreenPt?: ScreenPoint
): { d: string; first: ScreenPoint | null; last: ScreenPoint | null } {
  const pts: ScreenPoint[] = []
  for (let i = 0; i < coords.length; i++) {
    const wp = coords[i]
    const p = projectCoord(wp.lat, wp.lng)
    if (
      pts.length === 0 ||
      Math.hypot(p.x - pts[pts.length - 1].x, p.y - pts[pts.length - 1].y) >= 0.8
    ) {
      pts.push({ x: p.x, y: p.y })
    }
  }
  if (tailScreenPt) {
    if (
      pts.length === 0 ||
      Math.hypot(
        tailScreenPt.x - pts[pts.length - 1].x,
        tailScreenPt.y - pts[pts.length - 1].y
      ) >= 0.6
    ) {
      pts.push(tailScreenPt)
    }
  }
  if (pts.length < 2) {
    return {
      d: '',
      first: pts[0] ?? null,
      last: pts[pts.length - 1] ?? null,
    }
  }

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`
  }
  return {
    d,
    first: pts[0],
    last: pts[pts.length - 1],
  }
}

function buildQuadraticBezierWakeSvg(
  start: ScreenPoint,
  ctrl: ScreenPoint,
  end: ScreenPoint,
  progress: number,
  currentCenter: ScreenPoint
): { fullPreviewD: string; completedWakeD: string } {
  const evalAt = (u: number): ScreenPoint => {
    const om = 1 - u
    return {
      x: om * om * start.x + 2 * om * u * ctrl.x + u * u * end.x,
      y: om * om * start.y + 2 * om * u * ctrl.y + u * u * end.y,
    }
  }
  const STEPS = 20
  let fullD = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)}`
  for (let s = 1; s <= STEPS; s++) {
    const p = evalAt(s / STEPS)
    fullD += ` L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
  }

  const clampedT = Math.max(0, Math.min(1, progress))
  const compSteps = Math.max(2, Math.round(clampedT * STEPS))
  let wakeD = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)}`
  for (let s = 1; s < compSteps; s++) {
    const p = evalAt((s / compSteps) * clampedT)
    wakeD += ` L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
  }
  wakeD += ` L ${currentCenter.x.toFixed(1)} ${currentCenter.y.toFixed(1)}`
  return { fullPreviewD: fullD, completedWakeD: wakeD }
}

/**
 * Evenly distribute `count` orbital angles in the upper/side arc around a settlement pin,
 * leaving 6 o'clock (+90deg) clear for the settlement title pill.
 */
function computeHaloAngles(count: number): number[] {
  if (count <= 0) return []
  if (count === 1) return [-Math.PI * 0.5]
  if (count === 2) return [-Math.PI * 0.76, -Math.PI * 0.24]
  if (count === 3) return [-Math.PI * 0.84, -Math.PI * 0.5, -Math.PI * 0.16]
  // Spread across a 270-degree horseshoe from +135deg around the top (-90deg) to +45deg
  const start = -Math.PI * 1.22
  const end = Math.PI * 0.22
  const span = end - start
  const out: number[] = []
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1)
    out.push(normalizeAngle(start + t * span))
  }
  return out
}

export const PTL_OVERLAY_CSS = `
.ptl-overlay {
  position: absolute;
  inset: 0;
  z-index: 420;
  pointer-events: none;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
}

.ptl-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

/* Settlement Hub Badges */
.ptl-hub-btn {
  position: absolute;
  left: 0;
  top: 0;
  appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  margin: 0;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  pointer-events: auto;
  will-change: transform;
  z-index: 4;
}

.ptl-hub-pin-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #8E5B3A;
  border: 2px solid #FAF8F3;
  box-shadow: 0 2px 7px rgba(0, 0, 0, 0.3);
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.ptl-overlay.is-dark .ptl-hub-pin-dot {
  background: #D99B6C;
  border-color: #181614;
}

.ptl-hub-btn:hover .ptl-hub-pin-dot,
.ptl-hub-btn.is-selected .ptl-hub-pin-dot {
  transform: scale(1.22);
  background: #C87D3B;
  box-shadow: 0 0 0 4px rgba(200, 125, 59, 0.28), 0 3px 10px rgba(0, 0, 0, 0.38);
}

.ptl-hub-pill {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  padding: 2.5px 8.5px;
  border-radius: 999px;
  background: rgba(250, 247, 240, 0.95);
  border: 1px solid rgba(124, 106, 84, 0.34);
  color: #231F1B;
  font-family: 'Libre Franklin', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.22;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 4.5px;
  box-shadow: 0 3px 10px rgba(20, 17, 13, 0.15);
  backdrop-filter: blur(6px);
}

.ptl-overlay.is-dark .ptl-hub-pill {
  background: rgba(22, 20, 17, 0.93);
  border-color: rgba(226, 198, 160, 0.28);
  color: #F2EDE2;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.48);
}

.ptl-hub-btn.is-selected .ptl-hub-pill {
  background: #8E5B3A;
  border-color: #FAF8F3;
  color: #FAF8F3;
}

.ptl-hub-count {
  color: #8E5B3A;
  font-weight: 800;
}

.ptl-overlay.is-dark .ptl-hub-count {
  color: #E7AF80;
}

.ptl-hub-btn.is-selected .ptl-hub-count {
  color: #FFE7C7;
}

.ptl-hub-born-dot {
  color: #C4821A;
  font-size: 9.5px;
  font-weight: 800;
}

/* Orbital Resident / Newborn / Memorial Portrait Medallions */
.ptl-medallion-btn {
  position: absolute;
  left: 0;
  top: 0;
  appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: auto;
  will-change: transform, opacity;
  outline: none;
  z-index: 6;
}

.ptl-medallion-btn.is-born {
  z-index: 8;
}

.ptl-medallion-btn.is-hovered,
.ptl-medallion-btn:hover,
.ptl-medallion-btn:focus-visible {
  z-index: 34;
}

.ptl-avatar-stage {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ptl-avatar-ring {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: hidden;
  box-sizing: border-box;
  background: var(--ptl-col, #7C5A3B);
  box-shadow:
    0 0 0 1.5px rgba(255, 252, 245, 0.94),
    0 4px 11px rgba(16, 14, 11, 0.28);
  transition: transform 0.15s cubic-bezier(0.2, 0.9, 0.3, 1), box-shadow 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ptl-overlay.is-dark .ptl-avatar-ring {
  box-shadow:
    0 0 0 1.5px rgba(20, 18, 15, 0.94),
    0 5px 14px rgba(0, 0, 0, 0.56);
}

.ptl-medallion-btn:hover .ptl-avatar-ring,
.ptl-medallion-btn.is-hovered .ptl-avatar-ring {
  transform: scale(1.16);
  box-shadow:
    0 0 0 2.5px #FAF8F3,
    0 0 0 5px var(--ptl-col, #8E5B3A),
    0 8px 22px rgba(0, 0, 0, 0.38);
}

.ptl-medallion-btn.is-died .ptl-avatar-img {
  filter: sepia(0.5) contrast(0.94);
}

.ptl-avatar-initials {
  color: #FAF8F3;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.ptl-avatar-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
  display: block;
}

.ptl-state-micro {
  position: absolute;
  right: -3px;
  bottom: -3px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  font-size: 8.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid #FAF8F3;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
  pointer-events: none;
}

.ptl-state-micro.is-born {
  background: #D99626;
  color: #FFFFFF;
}

.ptl-state-micro.is-died {
  background: #5E564B;
  color: #FAF8F3;
}

.ptl-blackmark-corner {
  position: absolute;
  left: -3px;
  top: -3px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #0E0D0C;
  color: #FAF6EE;
  border: 1.5px solid #FAF6EE;
  font-size: 8px;
  font-weight: 900;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.45);
  z-index: 9;
  pointer-events: none;
}

.ptl-blackmark-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1.5px 6.5px;
  border-radius: 999px;
  background: #121110;
  color: #F6F1E7;
  border: 1px solid rgba(255, 255, 255, 0.24);
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.ptl-birth-ripple {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 2px solid #E5A93C;
  pointer-events: none;
  animation: ptlBirthRipple 1.9s cubic-bezier(0.16, 0.72, 0.34, 1) infinite;
}

@keyframes ptlBirthRipple {
  0% {
    transform: scale(0.8);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.65);
    opacity: 0;
  }
}

/* Expedition / Convoy Grouped Travelers (Zero Overlap Ships, Wagons & Regiments) */
.ptl-convoy-wrap {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 14;
  pointer-events: auto;
  will-change: transform;
}

.ptl-convoy-wrap:hover,
.ptl-convoy-wrap.is-active {
  z-index: 38;
}

.ptl-vessel-stage {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, -44%);
  pointer-events: none;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ptl-vessel-stage.is-watercraft .ptl-vessel-bob {
  animation: ptlVesselBob 3.4s ease-in-out infinite;
}

@keyframes ptlVesselBob {
  0%, 100% {
    transform: translateY(0px) rotate(-1.1deg);
  }
  50% {
    transform: translateY(-2.5px) rotate(1.2deg);
  }
}

.ptl-vessel-sprite {
  display: block;
  height: auto;
  object-fit: contain;
  filter:
    drop-shadow(0 1px 0 rgba(255, 250, 238, 0.72))
    drop-shadow(0 5px 10px rgba(20, 14, 8, 0.38));
  user-select: none;
}

.ptl-overlay.is-dark .ptl-vessel-sprite {
  filter:
    drop-shadow(0 0 2px rgba(250, 236, 205, 0.45))
    drop-shadow(0 6px 12px rgba(0, 0, 0, 0.72));
}

.ptl-convoy-btn {
  appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  margin: 0;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  position: relative;
  z-index: 3;
}

.ptl-convoy-stack {
  display: inline-flex;
  align-items: center;
  position: relative;
}

.ptl-convoy-face {
  position: relative;
  border-radius: 50%;
  overflow: hidden;
  box-sizing: border-box;
  background: #7C5A3B;
  box-shadow:
    0 0 0 2px rgba(255, 252, 245, 0.96),
    0 6px 16px rgba(14, 12, 9, 0.36);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 0.15s ease;
}

.ptl-overlay.is-dark .ptl-convoy-face {
  box-shadow:
    0 0 0 2px rgba(20, 18, 15, 0.96),
    0 7px 18px rgba(0, 0, 0, 0.6);
}

.ptl-convoy-btn:hover .ptl-convoy-face {
  transform: scale(1.08);
}

.ptl-convoy-count-badge {
  margin-left: -8px;
  height: 24px;
  min-width: 24px;
  padding: 0 6px;
  border-radius: 999px;
  background: #241F1A;
  color: #FAF8F3;
  border: 2px solid #FAF8F3;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 10px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  box-shadow: 0 3px 9px rgba(0, 0, 0, 0.34);
}

.ptl-transport-corner {
  position: absolute;
  right: -4px;
  bottom: -4px;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: var(--ptl-col, #8E5B3A);
  border: 1.8px solid #FAF8F3;
  color: #FFFFFF;
  font-size: 10px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  z-index: 6;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.34);
  pointer-events: none;
}

.ptl-convoy-callout {
  position: absolute;
  padding: 3.5px 9px;
  border-radius: 10px;
  background: rgba(251, 248, 242, 0.96);
  border: 1.5px solid color-mix(in srgb, var(--ptl-col, #8E5B3A) 58%, rgba(120, 108, 92, 0.32));
  color: #1C1916;
  font-family: 'Libre Franklin', -apple-system, BlinkMacSystemFont, sans-serif;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  white-space: nowrap;
  box-shadow: 0 5px 15px rgba(16, 13, 10, 0.2);
  backdrop-filter: blur(8px);
  cursor: pointer;
}

.ptl-overlay.is-dark .ptl-convoy-callout {
  background: rgba(22, 20, 17, 0.95);
  border-color: color-mix(in srgb, var(--ptl-col, #D4936A) 62%, rgba(255, 255, 255, 0.18));
  color: #F6F2E9;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.56);
}

.ptl-travel-name {
  font-size: 10.5px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.ptl-travel-dest {
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1.2;
  color: #70523A;
}

.ptl-overlay.is-dark .ptl-travel-dest {
  color: #DFB58E;
}

/* Hover / Click Tooltip & Multi-Traveler Convoy Roster Card */
.ptl-tooltip-card {
  position: absolute;
  left: 0;
  top: 0;
  width: 316px;
  max-width: calc(100vw - 24px);
  padding: 12px 13px 11px;
  border-radius: 14px;
  background: rgba(251, 248, 241, 0.98);
  border: 1px solid rgba(132, 112, 86, 0.36);
  color: #1F1C18;
  box-shadow:
    0 16px 38px rgba(18, 15, 11, 0.25),
    0 2px 8px rgba(18, 15, 11, 0.1);
  backdrop-filter: blur(12px);
  pointer-events: auto;
  z-index: 55;
}

.ptl-overlay.is-dark .ptl-tooltip-card {
  background: rgba(23, 21, 18, 0.97);
  border-color: rgba(232, 206, 170, 0.28);
  color: #F4EFE5;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.65);
}

.ptl-tooltip-head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.ptl-tooltip-portrait-wrap {
  position: relative;
  width: 54px;
  height: 54px;
  flex-shrink: 0;
}

.ptl-tooltip-portrait {
  position: relative;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  overflow: hidden;
  box-sizing: border-box;
  background: var(--ptl-col, #7C5A3B);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ptl-tooltip-portrait img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
}

.ptl-ai-micro-tag {
  position: absolute;
  left: 50%;
  bottom: -5px;
  transform: translateX(-50%);
  padding: 1px 5px;
  border-radius: 999px;
  background: #2A2520;
  border: 1px solid rgba(255, 244, 224, 0.55);
  color: #F7E8CC;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 7.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
}

.ptl-tooltip-name {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.18;
  margin: 0;
}

.ptl-tooltip-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-top: 3px;
}

.ptl-surname-pill {
  display: inline-flex;
  align-items: center;
  padding: 1.5px 7px;
  border-radius: 999px;
  color: #FFFFFF;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.ptl-age-readout {
  font-family: 'Libre Franklin', sans-serif;
  font-size: 11px;
  font-weight: 700;
  opacity: 0.82;
}

.ptl-tooltip-activity {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(132, 112, 86, 0.2);
  font-family: 'Newsreader', Georgia, serif;
  font-size: 13px;
  line-height: 1.4;
}

.ptl-convoy-roster-list {
  margin-top: 8px;
  max-height: 215px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ptl-convoy-roster-row {
  appearance: none;
  border: 1px solid rgba(130, 116, 98, 0.2);
  background: rgba(130, 116, 98, 0.07);
  color: inherit;
  border-radius: 9px;
  padding: 5px 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  cursor: pointer;
  font-family: 'Libre Franklin', sans-serif;
}

.ptl-convoy-roster-row:hover {
  background: rgba(142, 91, 58, 0.16);
}

.ptl-convoy-roster-row img {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 20%;
  flex-shrink: 0;
}

.ptl-tooltip-cta {
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 10.5px;
  font-weight: 800;
  color: #8E5B3A;
}

.ptl-overlay.is-dark .ptl-tooltip-cta {
  color: #E7AF80;
}

/* Picture-in-Picture Pacific & Far-West Theater Inset Card (WWII Fleet / California / Pacific NW) */
.ptl-pacific-inset {
  position: absolute;
  right: 18px;
  bottom: 72px;
  width: 256px;
  padding: 9px 11px;
  border-radius: 13px;
  background: rgba(248, 245, 237, 0.95);
  border: 1px solid rgba(71, 106, 99, 0.38);
  color: #1F1D19;
  box-shadow: 0 10px 26px rgba(18, 16, 12, 0.2);
  backdrop-filter: blur(10px);
  pointer-events: auto;
  z-index: 42;
  font-family: 'Libre Franklin', sans-serif;
}

.ptl-overlay.is-dark .ptl-pacific-inset {
  background: rgba(20, 23, 24, 0.94);
  border-color: rgba(115, 186, 169, 0.32);
  color: #EEF2F0;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.56);
}

.ptl-pacific-kicker {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: #3D6B62;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ptl-overlay.is-dark .ptl-pacific-kicker {
  color: #7CC2B2;
}

.ptl-pacific-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.ptl-pacific-row {
  appearance: none;
  border: 1px solid rgba(120, 114, 102, 0.2);
  background: rgba(120, 114, 102, 0.07);
  color: inherit;
  border-radius: 9px;
  padding: 5px 7px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  text-align: left;
}

.ptl-pacific-row:hover {
  background: rgba(71, 106, 99, 0.16);
}

.ptl-pacific-row img {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 20%;
  flex-shrink: 0;
}

@media (max-width: 760px) {
  .ptl-pacific-inset {
    display: none;
  }
}
`

export function PlacesTimelapseOverlay({
  map,
  eastMap = null,
  splitSeamX = null,
  bookViewport = null,
  projTick,
  surface,
  zoomLevel,
  playYear,
  clarityLens,
  tracks,
  hubs,
  selectedHubId,
  hideFloatingInset = false,
  onSelectHub,
  onSelectPerson,
}: PlacesTimelapseOverlayProps): React.ReactElement | null {
  const [hoveredPersonId, setHoveredPersonId] = useState<string | null>(null)
  const [hoveredConvoyId, setHoveredConvoyId] = useState<string | null>(null)
  const [pinnedConvoyId, setPinnedConvoyId] = useState<string | null>(null)
  const [failedPortraits, setFailedPortraits] = useState<Record<string, true>>({})
  const leaveTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current)
      }
    }
  }, [])

  const clearLeaveTimer = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current)
      leaveTimerRef.current = null
    }
  }, [])

  const scheduleClearHover = useCallback(() => {
    clearLeaveTimer()
    leaveTimerRef.current = window.setTimeout(() => {
      setHoveredPersonId(null)
      setHoveredConvoyId(null)
    }, 130)
  }, [clearLeaveTimer])

  const handleImgError = useCallback((url: string) => {
    if (!url) return
    setFailedPortraits((prev) => (prev[url] ? prev : { ...prev, [url]: true }))
  }, [])

  const frameLayout = useMemo(() => {
    if (!map && !bookViewport) return null
    void projTick

    const westSize = map ? map.getSize() : null
    const isBook = Boolean(bookViewport && bookViewport.width > 0 && bookViewport.height > 0)
    const isSplit = isBook || Boolean(eastMap && splitSeamX !== null && splitSeamX > 0)
    const eastSize = !isBook && isSplit && eastMap ? eastMap.getSize() : null
    const seamX = isBook ? bookViewport!.spineX : isSplit ? splitSeamX! : null
    const viewW = isBook
      ? bookViewport!.width
      : isSplit
        ? seamX! + (eastSize?.x || 480)
        : westSize?.x || 1200
    const viewH = isBook ? bookViewport!.height : westSize?.y || 800
    const pad = 160
    const inPaddedView = (x: number, y: number) =>
      x >= -pad && x <= viewW + pad && y >= -pad && y <= viewH + pad

    const projectGeo = (
      lat: number,
      lng: number
    ): { x: number; y: number; pane: 'west' | 'east'; inOwnPane: boolean } => {
      if (isBook && bookViewport) {
        return bookViewport.projectLatLng(lat, lng)
      }
      if (isSplit && eastMap && seamX !== null && map) {
        if (lng < -30) {
          const p = map.latLngToContainerPoint([lat, lng])
          const inOwn = p.x >= -28 && p.x <= seamX - 4 && p.y >= -40 && p.y <= viewH + 40
          return { x: p.x, y: p.y, pane: 'west', inOwnPane: inOwn }
        }
        const p = eastMap.latLngToContainerPoint([lat, lng])
        const sx = seamX + p.x
        const inOwn = sx >= seamX + 4 && sx <= viewW + 28 && p.y >= -40 && p.y <= viewH + 40
        return { x: sx, y: p.y, pane: 'east', inOwnPane: inOwn }
      }
      const p = map!.latLngToContainerPoint([lat, lng])
      return {
        x: p.x,
        y: p.y,
        pane: lng < -30 ? 'west' : 'east',
        inOwnPane: inPaddedView(p.x, p.y),
      }
    }

    const zTier = Math.round(zoomLevel)
    const isWide = zTier <= 4
    const isRegional = zTier === 5 || zTier === 6

    // Cap orbital portraits per settlement strictly so neighboring towns NEVER collide
    const maxHaloPerSettlement =
      clarityLens === 'movers'
        ? 0
        : isBook && zoomLevel < 5.2
          ? 2
          : isWide
            ? 3
            : isRegional
              ? 5
              : 9
    const haloMedallionSize =
      isBook && zoomLevel < 5.2 ? 23 : isWide ? 27 : isRegional ? 30 : 33

    // 1. Evaluate all active tracks at `playYear`
    const settledEntries: EvaluatedEntry[] = []
    const travelingEntries: EvaluatedEntry[] = []
    const offTheaterEntries: OffTheaterInsetEntry[] = []

    for (let i = 0; i < tracks.length; i++) {
      const track = tracks[i]
      if (clarityLens === 'photos' && track.isAiArt) continue

      const snap = evaluateTrackAtYear(track, playYear)
      if (!snap) continue

      // Any Pacific / Far-West deployment outside the Euro-American corridor (-105°W .. +22°E)
      // renders inside the Picture-in-Picture Pacific Theater Inset so we never zoom out across Russia/China
      if (snap.lng < -105.5 || snap.lng > 22.5) {
        offTheaterEntries.push({
          track,
          state: snap.state,
          age: snap.age,
          theaterTag:
          snap.lng < -128 || snap.lng > 100
            ? 'WWII Pacific Theater'
            : 'San Diego (U.S. Navy) & Pacific Coast',
          activityText: snap.activityText,
        })
        continue
      }

      if (
        isSplit &&
        seamX !== null &&
        snap.state === 'traveling' &&
        snap.activeLeg &&
        snap.activeLeg.path.length >= 2
      ) {
        const p0 = snap.activeLeg.path[0]
        const pN = snap.activeLeg.path[snap.activeLeg.path.length - 1]
        const crossesFoldedAtlantic = (p0.lng < -30) !== (pN.lng < -30)
        if (crossesFoldedAtlantic) {
          const startProj = projectGeo(p0.lat, p0.lng)
          const endProj = projectGeo(pN.lat, pN.lng)
          const startPt: ScreenPoint = {
            x: Math.max(24, Math.min(viewW - 24, startProj.x)),
            y: Math.max(76, Math.min(viewH - 64, startProj.y)),
          }
          const endPt: ScreenPoint = {
            x: Math.max(24, Math.min(viewW - 24, endProj.x)),
            y: Math.max(76, Math.min(viewH - 64, endProj.y)),
          }
          const ctrlPt: ScreenPoint = {
            x: seamX,
            y: Math.max(
              72,
              (startPt.y + endPt.y) * 0.5 -
                Math.min(46, Math.abs(endPt.x - startPt.x) * 0.085)
            ),
          }
          const prog = Math.max(0, Math.min(1, snap.legProgress ?? 0.5))
          const om = 1 - prog
          const bx = om * om * startPt.x + 2 * om * prog * ctrlPt.x + prog * prog * endPt.x
          const by = om * om * startPt.y + 2 * om * prog * ctrlPt.y + prog * prog * endPt.y

          travelingEntries.push({
            track,
            state: snap.state,
            lat: snap.lat,
            lng: snap.lng,
            pane: 'bridge',
            screenX: bx,
            screenY: by,
            screenHeadingRight: endPt.x >= startPt.x,
            bridgeArc: {
              start: startPt,
              ctrl: ctrlPt,
              end: endPt,
              progress: prog,
            },
            age: snap.age,
            placeLabel: snap.placeLabel,
            activityText: snap.activityText,
            fadeAlpha: snap.fadeAlpha,
            activeLeg: snap.activeLeg,
            legProgress: snap.legProgress,
            completedPath: snap.completedPath,
          })
          continue
        }
      }

      const proj = projectGeo(snap.lat, snap.lng)
      const entry: EvaluatedEntry = {
        track,
        state: snap.state,
        lat: snap.lat,
        lng: snap.lng,
        pane: proj.pane,
        screenX: proj.x,
        screenY: proj.y,
        age: snap.age,
        placeLabel: snap.placeLabel,
        activityText: snap.activityText,
        fadeAlpha: snap.fadeAlpha,
        activeLeg: snap.activeLeg,
        legProgress: snap.legProgress,
        completedPath: snap.completedPath,
      }

      if (snap.state === 'traveling') {
        if (proj.inOwnPane) {
          travelingEntries.push(entry)
        }
      } else if (proj.inOwnPane) {
        settledEntries.push(entry)
      }
    }

    // 2. Group co-traveling ancestors along shared corridors into clean Expedition Convoys
    const sortedTravelers = [...travelingEntries].sort(
      (a, b) => b.track.priority - a.track.priority
    )
    const convoyBuckets: {
      entries: EvaluatedEntry[]
      sumX: number
      sumY: number
      destPt: ScreenPoint | null
      kind: ChronoMotionKind
    }[] = []

    for (let i = 0; i < sortedTravelers.length; i++) {
      const tr = sortedTravelers[i]
      const leg = tr.activeLeg
      const lastWp = leg && leg.path.length > 0 ? leg.path[leg.path.length - 1] : null
      const destPt = tr.bridgeArc
        ? tr.bridgeArc.end
        : lastWp
          ? projectGeo(lastWp.lat, lastWp.lng)
          : null
      const kind = leg?.kind ?? 'overland'

      let matchedIdx = -1
      let bestD = 54
      for (let c = 0; c < convoyBuckets.length; c++) {
        const b = convoyBuckets[c]
        if (b.kind !== kind) continue
        const cx = b.sumX / b.entries.length
        const cy = b.sumY / b.entries.length
        const dPos = Math.hypot(tr.screenX - cx, tr.screenY - cy)
        if (dPos > bestD) continue
        if (destPt && b.destPt) {
          const dDest = Math.hypot(destPt.x - b.destPt.x, destPt.y - b.destPt.y)
          if (dDest > 82) continue
        }
        bestD = dPos
        matchedIdx = c
      }

      if (matchedIdx !== -1) {
        const b = convoyBuckets[matchedIdx]
        b.entries.push(tr)
        b.sumX += tr.screenX
        b.sumY += tr.screenY
      } else {
        convoyBuckets.push({
          entries: [tr],
          sumX: tr.screenX,
          sumY: tr.screenY,
          destPt,
          kind,
        })
      }
    }

    const travelWakes: TravelWakeRender[] = []
    const convoys: DisplayedConvoy[] = []

    for (let c = 0; c < convoyBuckets.length; c++) {
      const bucket = convoyBuckets[c]
      const lead = bucket.entries[0]
      const cx = bucket.sumX / bucket.entries.length
      const cy = bucket.sumY / bucket.entries.length

      if (lead.bridgeArc) {
        const bw = buildQuadraticBezierWakeSvg(
          lead.bridgeArc.start,
          lead.bridgeArc.ctrl,
          lead.bridgeArc.end,
          lead.bridgeArc.progress,
          { x: cx, y: cy }
        )
        travelWakes.push({
          id: `wake-${lead.track.person.id}`,
          color: lead.track.color,
          kind: bucket.kind,
          fullPreviewD: bw.fullPreviewD,
          completedWakeD: bw.completedWakeD,
          originPt: lead.bridgeArc.start,
          destPt: lead.bridgeArc.end,
          memberCount: bucket.entries.length,
        })
      } else if (lead.activeLeg && lead.activeLeg.path.length >= 2) {
        const projSimple = (lat: number, lng: number): ScreenPoint => {
          const p = projectGeo(lat, lng)
          return { x: p.x, y: p.y }
        }
        const preview = projectWaypointsToSvgPath(projSimple, lead.activeLeg.path)
        const completedSeed =
          lead.completedPath && lead.completedPath.length > 0
            ? lead.completedPath
            : [lead.activeLeg.path[0]]
        const wake = projectWaypointsToSvgPath(projSimple, completedSeed, { x: cx, y: cy })
        const anyVisible =
          inPaddedView(cx, cy) ||
          (preview.first !== null && inPaddedView(preview.first.x, preview.first.y)) ||
          (preview.last !== null && inPaddedView(preview.last.x, preview.last.y))

        if (anyVisible && preview.d) {
          travelWakes.push({
            id: `wake-${lead.track.person.id}`,
            color: lead.track.color,
            kind: bucket.kind,
            fullPreviewD: preview.d,
            completedWakeD: wake.d,
            originPt: preview.first,
            destPt: preview.last,
            memberCount: bucket.entries.length,
          })
        }
      }

      if (!inPaddedView(cx, cy)) continue

      const count = bucket.entries.length
      const shortDest = shortenPlaceLabel(lead.activeLeg?.toLabel || lead.placeLabel, 22)
      let headline: string
      if (count === 1) {
        headline = `${lead.track.firstName} ${lead.track.surname}`
      } else if (count === 2) {
        headline = `${bucket.entries[0].track.firstName} & ${bucket.entries[1].track.firstName} ${lead.track.surname}`
      } else {
        const twoNames = `${bucket.entries[0].track.firstName}, ${bucket.entries[1].track.firstName}`
        headline = `${twoNames} +${count - 2}`
      }

      const shownStackFaces = Math.min(3, count)
      const avatarSize = isBook && zoomLevel < 5.2 ? 28 : isWide ? 34 : 38
      const stackWidth =
        avatarSize +
        (shownStackFaces - 1) * (avatarSize - 11) +
        (count > 3 ? 22 : 0)
      const rawVessel = resolveConvoyVesselSprite(bucket.kind, playYear, lead, isWide)
      const vessel =
        rawVessel && isBook && zoomLevel < 5.2
          ? { ...rawVessel, widthPx: Math.max(46, rawVessel.widthPx - 12) }
          : rawVessel

      convoys.push({
        id: `convoy-${lead.track.person.id}`,
        members: bucket.entries,
        lead,
        kind: bucket.kind,
        shortDest,
        headline,
        subline: `→ ${shortDest}`,
        x: cx,
        y: cy,
        avatarSize,
        stackWidth,
        vessel,
        pillPlacement: null,
      })
    }

    // 3. Build Populated Named Hubs & Dynamically Merge Nearby Hubs so Rings & Labels Never Collide
    const rawHubProjected = hubs.map((h) => {
      const pt = projectGeo(h.lat, h.lng)
      return {
        hub: h,
        pane: pt.pane,
        inOwnPane: pt.inOwnPane,
        x: pt.x,
        y: pt.y,
        entries: [] as EvaluatedEntry[],
      }
    })

    const adHocTowns: {
      label: string
      pane: 'west' | 'east'
      x: number
      y: number
      sumX: number
      sumY: number
      entries: EvaluatedEntry[]
    }[] = []

    const snapHubRadius = isWide ? 62 : isRegional ? 52 : 44
    for (let i = 0; i < settledEntries.length; i++) {
      const e = settledEntries[i]
      const ePane: 'west' | 'east' = e.pane === 'east' ? 'east' : 'west'
      let bestIdx = -1
      let bestD = snapHubRadius
      for (let h = 0; h < rawHubProjected.length; h++) {
        if (rawHubProjected[h].pane !== ePane) continue
        const d = Math.hypot(e.screenX - rawHubProjected[h].x, e.screenY - rawHubProjected[h].y)
        if (d <= bestD) {
          bestD = d
          bestIdx = h
        }
      }
      if (bestIdx !== -1) {
        rawHubProjected[bestIdx].entries.push(e)
      } else {
        let townIdx = -1
        let bestTownD = isWide ? 56 : 44
        for (let t = 0; t < adHocTowns.length; t++) {
          if (adHocTowns[t].pane !== ePane) continue
          const d = Math.hypot(e.screenX - adHocTowns[t].x, e.screenY - adHocTowns[t].y)
          if (d <= bestTownD) {
            bestTownD = d
            townIdx = t
          }
        }
        if (townIdx !== -1) {
          const tb = adHocTowns[townIdx]
          tb.entries.push(e)
          tb.sumX += e.screenX
          tb.sumY += e.screenY
          tb.x = tb.sumX / tb.entries.length
          tb.y = tb.sumY / tb.entries.length
        } else {
          adHocTowns.push({
            label: shortenPlaceLabel(e.placeLabel || e.track.birthPlaceLabel, 19),
            pane: ePane,
            x: e.screenX,
            y: e.screenY,
            sumX: e.screenX,
            sumY: e.screenY,
            entries: [e],
          })
        }
      }
    }

    // Collect only ACTUALLY POPULATED settlements in `playYear` (zero empty ghost hubs!)
    const populatedRaw: MergedSettlementCluster[] = []
    for (let h = 0; h < rawHubProjected.length; h++) {
      const rh = rawHubProjected[h]
      const isSel = rh.hub.id === selectedHubId
      if ((rh.entries.length === 0 && !isSel) || !rh.inOwnPane) continue
      populatedRaw.push({
        id: `hub:${rh.hub.id}`,
        primaryHubId: rh.hub.id,
        pane: rh.pane,
        label: rh.hub.label,
        shortLabel: shortenPlaceLabel(rh.hub.label, 18),
        x: rh.x,
        y: rh.y,
        isSelected: isSel,
        members: rh.entries,
        bornCount: rh.entries.filter((m) => m.state === 'born').length,
        diedCount: rh.entries.filter((m) => m.state === 'died').length,
      })
    }
    for (let t = 0; t < adHocTowns.length; t++) {
      const at = adHocTowns[t]
      populatedRaw.push({
        id: `town:${t}:${Math.round(at.x)}`,
        primaryHubId: null,
        pane: at.pane,
        label: at.label,
        shortLabel: shortenPlaceLabel(at.label, 18),
        x: at.x,
        y: at.y,
        isSelected: false,
        members: at.entries,
        bornCount: at.entries.filter((m) => m.state === 'born').length,
        diedCount: at.entries.filter((m) => m.state === 'died').length,
      })
    }

    // Sort settlements by population descending so major settlements absorb tiny adjacent ones at wide zoom
    populatedRaw.sort(
      (a, b) =>
        Number(b.isSelected) - Number(a.isSelected) ||
        b.members.length - a.members.length
    )

    const mergeDistPx = isWide ? 102 : isRegional ? 78 : 48
    const mergedSettlements: MergedSettlementCluster[] = []

    for (let i = 0; i < populatedRaw.length; i++) {
      const cand = populatedRaw[i]
      let target: MergedSettlementCluster | null = null
      for (let m = 0; m < mergedSettlements.length; m++) {
        const ex = mergedSettlements[m]
        if (cand.pane !== ex.pane) continue
        if (Math.hypot(cand.x - ex.x, cand.y - ex.y) < mergeDistPx) {
          target = ex
          break
        }
      }
      if (target) {
        const totalBefore = Math.max(1, target.members.length)
        const addCount = cand.members.length
        if (!target.isSelected && addCount > 0) {
          target.x = (target.x * totalBefore + cand.x * addCount) / (totalBefore + addCount)
          target.y = (target.y * totalBefore + cand.y * addCount) / (totalBefore + addCount)
        }
        target.members.push(...cand.members)
        target.bornCount += cand.bornCount
        target.diedCount += cand.diedCount
        if (cand.isSelected) {
          target.isSelected = true
          target.primaryHubId = cand.primaryHubId
        } else if (!target.primaryHubId && cand.primaryHubId) {
          target.primaryHubId = cand.primaryHubId
        }
      } else {
        mergedSettlements.push({ ...cand, members: [...cand.members] })
      }
    }

    // 4. Screen-Space Occupied Rectangle Registry (Reserves UI Chrome + Solves All Callout & Hub Labels With Zero Overlap!)
    const occupied: OccupiedRect[] = hideFloatingInset
      ? [
          // Only top-left Family Tree pill & bottom-left 5-tab dock sit near the unobstructed map column!
          { x0: 0, y0: 0, x1: 235, y1: 64 },
          { x0: 0, y0: viewH - 64, x1: 390, y1: viewH },
        ]
      : [
          { x0: viewW * 0.5 - 410, y0: 0, x1: viewW * 0.5 + 410, y1: 148 },
          { x0: 0, y0: 0, x1: 250, y1: 68 },
          { x0: viewW - 220, y0: 0, x1: viewW, y1: 68 },
          { x0: 0, y0: viewH - 68, x1: 390, y1: viewH },
          { x0: viewW - 320, y0: viewH - 68, x1: viewW, y1: viewH },
        ]
    if (!hideFloatingInset && viewW > 900) {
      occupied.push({ x0: 0, y0: 148, x1: 295, y1: 470 })
      occupied.push({ x0: 0, y0: viewH - 250, x1: 268, y1: viewH - 68 })
    }
    if (!hideFloatingInset && offTheaterEntries.length > 0 && viewW > 780) {
      occupied.push({ x0: viewW - 280, y0: viewH - 245, x1: viewW, y1: viewH - 68 })
    }
    if (isSplit && seamX !== null) {
      // Reserve the Atlantic Fold Seam hairline & top ribbon badge so settlement labels stay inside their continent pane
      occupied.push({ x0: seamX - 11, y0: 0, x1: seamX + 11, y1: viewH })
      occupied.push({ x0: seamX - 105, y0: 56, x1: seamX + 105, y1: 92 })
    }

    // Register convoy avatar stacks first (highest visual importance!)
    for (let c = 0; c < convoys.length; c++) {
      const cv = convoys[c]
      const halfW = cv.stackWidth * 0.5
      const halfH = cv.avatarSize * 0.5
      occupied.push({
        x0: cv.x - halfW - 3,
        y0: cv.y - halfH - 3,
        x1: cv.x + halfW + 3,
        y1: cv.y + halfH + 3,
      })
    }

    // Place orbital medallions around merged settlements (newborns -> memorials -> real photos -> highest priority!)
    const orbitalMedallions: DisplayedOrbitalMedallion[] = []
    for (let s = 0; s < mergedSettlements.length; s++) {
      const st = mergedSettlements[s]
      occupied.push({
        x0: st.x - 8,
        y0: st.y - 8,
        x1: st.x + 8,
        y1: st.y + 8,
      })

      if (maxHaloPerSettlement <= 0 || st.members.length === 0) continue

      const ranked = [...st.members].sort((a, b) => {
        const stateRank = (e: EvaluatedEntry) =>
          e.state === 'born' ? 3 : e.state === 'died' ? 2 : 1
        const srDiff = stateRank(b) - stateRank(a)
        if (srDiff !== 0) return srDiff
        const realDiff = Number(!b.track.isAiArt) - Number(!a.track.isAiArt)
        if (realDiff !== 0) return realDiff
        return b.track.priority - a.track.priority
      })

      const chosen = ranked.slice(0, maxHaloPerSettlement)
      const K = chosen.length
      const haloRadius =
        K === 1 ? 24 : K <= 3 ? 28 : K <= 5 ? 34 : 42
      const angles = computeHaloAngles(K)

      for (let j = 0; j < K; j++) {
        const item = chosen[j]
        const ang = angles[j]
        const mx = st.x + Math.cos(ang) * haloRadius
        const my = st.y + Math.sin(ang) * haloRadius
        const sz =
          item.state === 'born'
            ? haloMedallionSize + 3
            : item.state === 'died'
              ? haloMedallionSize - 2
              : haloMedallionSize

        orbitalMedallions.push({
          id: item.track.person.id,
          track: item.track,
          state: item.state === 'born' ? 'born' : item.state === 'died' ? 'died' : 'resident',
          age: item.age,
          placeLabel: item.placeLabel,
          activityText: item.activityText,
          fadeAlpha: item.fadeAlpha,
          size: sz,
          anchorX: st.x,
          anchorY: st.y,
          x: mx,
          y: my,
          showTether: false,
        })
      }
    }

    // Gentle repulsion pass on orbital medallions so neighboring hubs never overlap faces
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < orbitalMedallions.length; i++) {
        const a = orbitalMedallions[i]
        for (let j = i + 1; j < orbitalMedallions.length; j++) {
          const b = orbitalMedallions[j]
          const minDist = (a.size + b.size) * 0.5 + 3
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.hypot(dx, dy)
          if (dist > 0.01 && dist < minDist) {
            const push = (minDist - dist) * 0.5
            const ux = dx / dist
            const uy = dy / dist
            a.x -= ux * push
            a.y -= uy * push
            b.x += ux * push
            b.y += uy * push
          }
        }
      }
    }

    for (let i = 0; i < orbitalMedallions.length; i++) {
      const m = orbitalMedallions[i]
      const r = m.size * 0.5
      if (isSplit && seamX !== null) {
        if (m.anchorX < seamX) {
          m.x = Math.min(seamX - r - 8, Math.max(r + 6, m.x))
        } else {
          m.x = Math.max(seamX + r + 8, Math.min(viewW - r - 6, m.x))
        }
      }
      m.showTether = Math.hypot(m.x - m.anchorX, m.y - m.anchorY) > 18
      occupied.push({
        x0: m.x - r,
        y0: m.y - r,
        x1: m.x + r,
        y1: m.y + r,
      })
    }

    // 5. Solve Non-Overlapping 2D Callout Positions for Every Active Convoy / Traveler!
    for (let c = 0; c < convoys.length; c++) {
      const cv = convoys[c]
      const estW = Math.min(
        186,
        Math.max(cv.headline.length, cv.subline.length) * 6.1 + 20
      )
      const estH = 34
      const vesselHalfW = cv.vessel ? cv.vessel.widthPx * 0.48 : 0
      const halfStack = Math.max(cv.stackWidth * 0.5, vesselHalfW)
      const halfAv = cv.avatarSize * 0.5
      const portraitLift = cv.vessel ? 20 : 0
      const lowerHullReach = cv.vessel ? 24 : halfAv

      occupied.push({
        x0: cv.x - halfStack,
        y0: cv.y - halfAv - portraitLift,
        x1: cv.x + halfStack,
        y1: cv.y + lowerHullReach,
      })

      const candidates: { dx: number; dy: number }[] = [
        { dx: halfStack + 8, dy: -estH * 0.5 - portraitLift * 0.45 }, // Right
        { dx: -halfStack - 8 - estW, dy: -estH * 0.5 - portraitLift * 0.45 }, // Left
        { dx: -estW * 0.5, dy: lowerHullReach + 6 }, // Below hull
        { dx: -estW * 0.5, dy: -halfAv - portraitLift - 7 - estH }, // Above portraits
        { dx: halfStack + 6, dy: lowerHullReach + 3 }, // Bottom-Right
        { dx: -halfStack - 6 - estW, dy: -halfAv - portraitLift - 4 - estH }, // Top-Left
      ]

      for (let k = 0; k < candidates.length; k++) {
        const slot = candidates[k]
        const rect: OccupiedRect = {
          x0: cv.x + slot.dx,
          y0: cv.y + slot.dy,
          x1: cv.x + slot.dx + estW,
          y1: cv.y + slot.dy + estH,
        }
        if (
          rect.x0 >= 8 &&
          rect.x1 <= viewW - 8 &&
          rect.y0 >= 8 &&
          rect.y1 <= viewH - 8 &&
          !hitsAnyOccupied(rect, occupied, 4)
        ) {
          cv.pillPlacement = slot
          occupied.push(rect)
          break
        }
      }
    }

    // 6. Solve Non-Overlapping Settlement Hub Pills (Full Name -> Compact Count -> Dot Only)
    const hubBadges: HubBadgeRender[] = []
    for (let s = 0; s < mergedSettlements.length; s++) {
      const st = mergedSettlements[s]
      const aliveCount = st.members.filter((m) => m.state !== 'died').length
      const shownHere = Math.min(st.members.length, maxHaloPerSettlement)
      const hiddenCount = Math.max(0, st.members.length - shownHere)

      const fullTextLen = st.shortLabel.length + String(aliveCount).length + 4
      const fullW = fullTextLen * 6.2 + 22
      const compactW = String(aliveCount).length * 7 + 20
      const pillH = 21
      const belowY = 9

      const fullBelow: OccupiedRect = {
        x0: st.x - fullW * 0.5,
        y0: st.y + belowY,
        x1: st.x + fullW * 0.5,
        y1: st.y + belowY + pillH,
      }
      const compactBelow: OccupiedRect = {
        x0: st.x - compactW * 0.5,
        y0: st.y + belowY,
        x1: st.x + compactW * 0.5,
        y1: st.y + belowY + pillH,
      }

      let labelMode: 'full' | 'compact' | 'dot' = 'dot'
      if (!hitsAnyOccupied(fullBelow, occupied, 3) || st.isSelected) {
        labelMode = 'full'
        occupied.push(fullBelow)
      } else if (!hitsAnyOccupied(compactBelow, occupied, 2)) {
        labelMode = 'compact'
        occupied.push(compactBelow)
      }

      hubBadges.push({
        id: st.id,
        hubId: st.primaryHubId,
        label: st.label,
        shortLabel: st.shortLabel,
        x: st.x,
        y: st.y,
        aliveCount: Math.max(aliveCount, st.members.length),
        bornCount: st.bornCount,
        hiddenCount,
        isSelected: st.isSelected,
        labelMode,
        pillOffsetY: belowY,
      })
    }

    return {
      viewW,
      viewH,
      yearInt: Math.round(playYear),
      travelWakes,
      hubBadges,
      orbitalMedallions,
      convoys,
      offTheaterEntries,
    }
  }, [
    map,
    eastMap,
    splitSeamX,
    bookViewport,
    projTick,
    zoomLevel,
    playYear,
    clarityLens,
    tracks,
    hubs,
    selectedHubId,
    hideFloatingInset,
  ])

  if ((!map && !bookViewport) || !frameLayout) return null

  // Resolve active hover/pinned tooltip (either a Convoy Roster or a Solo Medallion Card)
  const effectiveConvoyId = pinnedConvoyId ?? hoveredConvoyId
  const activeConvoy = effectiveConvoyId
    ? frameLayout.convoys.find((c) => c.id === effectiveConvoyId) ?? null
    : null

  const activeOrbital =
    !activeConvoy && hoveredPersonId
      ? frameLayout.orbitalMedallions.find((m) => m.id === hoveredPersonId) ?? null
      : null

  const computeCardScreenPos = (
    anchorX: number,
    anchorY: number,
    anchorHalf: number,
    isTallRoster = false
  ) => {
    const cardW = 316
    const x = Math.min(frameLayout.viewW - cardW - 14, Math.max(14, anchorX - cardW * 0.5))
    const topHudClearance = hideFloatingInset
      ? isTallRoster
        ? 300
        : 190
      : isTallRoster
        ? 470
        : 325
    const minTopY = hideFloatingInset ? (isTallRoster ? 285 : 175) : isTallRoster ? 455 : 295
    const placeBelow =
      anchorY < topHudClearance && anchorY + anchorHalf + 295 < frameLayout.viewH
    const y = placeBelow ? anchorY + anchorHalf + 12 : Math.max(minTopY, anchorY - anchorHalf - 12)
    return { x, y, placeBelow }
  }

  return (
    <div className={`ptl-overlay is-${surface}`} aria-live="off">
      <style>{PTL_OVERLAY_CSS}</style>

      {/* SVG Layer: Subtle Orbital Tethers, Leader Ticks & Glowing Multi-Waypoint Wake Trails */}
      <svg className="ptl-svg">
        {frameLayout.orbitalMedallions.map((m) => {
          if (!m.showTether) return null
          return (
            <line
              key={`teth-${m.id}`}
              x1={m.anchorX.toFixed(1)}
              y1={m.anchorY.toFixed(1)}
              x2={m.x.toFixed(1)}
              y2={m.y.toFixed(1)}
              stroke={m.track.color}
              strokeWidth={0.9}
              opacity={m.state === 'died' ? m.fadeAlpha * 0.25 : 0.32}
            />
          )
        })}

        {frameLayout.travelWakes.map((w) => (
          <g key={w.id}>
            <path
              d={w.fullPreviewD}
              fill="none"
              stroke={w.color}
              strokeWidth={1.6}
              strokeDasharray="4 5"
              strokeLinecap="round"
              opacity={0.32}
            />
            {w.completedWakeD && (
              <path
                d={w.completedWakeD}
                fill="none"
                stroke={w.color}
                strokeWidth={w.memberCount > 1 ? 9 : 6.5}
                strokeLinecap="round"
                opacity={0.2}
              />
            )}
            {w.completedWakeD && (
              <path
                d={w.completedWakeD}
                fill="none"
                stroke={w.color}
                strokeWidth={w.memberCount > 1 ? 3.4 : 2.6}
                strokeLinecap="round"
                opacity={0.88}
              />
            )}
          </g>
        ))}
      </svg>

      {/* Populated Settlement Hub Badges (Collision-Solved, Zero Ghost Clutter) */}
      {frameLayout.hubBadges.map((hb) => (
        <button
          key={hb.id}
          type="button"
          className={`ptl-hub-btn ${hb.isSelected ? 'is-selected' : ''}`}
          style={{
            transform: `translate3d(${hb.x.toFixed(1)}px, ${hb.y.toFixed(1)}px, 0) translate(-50%, -50%)`,
          }}
          title={`${hb.label}: ${hb.aliveCount} relatives in ${frameLayout.yearInt} (click to inspect)`}
          onClick={(e) => {
            e.stopPropagation()
            if (hb.hubId) onSelectHub(hb.hubId)
          }}
        >
          <span className="ptl-hub-pin-dot" />
          {hb.labelMode === 'full' && (
            <span
              className="ptl-hub-pill"
              style={{ top: `${hb.pillOffsetY}px` }}
            >
              <span>{hb.shortLabel}</span>
              <span>·</span>
              <span className="ptl-hub-count">{hb.aliveCount}</span>
              {hb.bornCount > 0 && <span className="ptl-hub-born-dot">✦{hb.bornCount}</span>}
            </span>
          )}
          {hb.labelMode === 'compact' && (
            <span
              className="ptl-hub-pill"
              style={{ top: `${hb.pillOffsetY}px` }}
            >
              <span className="ptl-hub-count">{hb.aliveCount}</span>
            </span>
          )}
        </button>
      ))}

      {/* Unified Orbital Settlement Portrait Medallions */}
      {frameLayout.orbitalMedallions.map((m) => {
        const { track } = m
        const hasValidImg =
          Boolean(track.portraitUrl) && !failedPortraits[track.portraitUrl]
        const isHovered = hoveredPersonId === m.id
        const half = m.size * 0.5

        return (
          <button
            key={`orb-${m.id}`}
            type="button"
            className={`ptl-medallion-btn is-${m.state} ${isHovered ? 'is-hovered' : ''}`}
            style={
              {
                transform: `translate3d(${(m.x - half).toFixed(1)}px, ${(m.y - half).toFixed(1)}px, 0)`,
                opacity: m.state === 'died' ? m.fadeAlpha : 1,
                '--ptl-col': track.color,
              } as React.CSSProperties
            }
            aria-label={`${track.person.name} — ${m.activityText}`}
            onMouseEnter={() => {
              clearLeaveTimer()
              setHoveredConvoyId(null)
              setHoveredPersonId(m.id)
            }}
            onMouseLeave={scheduleClearHover}
            onClick={(e) => {
              e.stopPropagation()
              onSelectPerson(track.person.id)
            }}
          >
            <span className="ptl-avatar-stage" style={{ width: m.size, height: m.size }}>
              {m.state === 'born' && <span className="ptl-birth-ripple" />}
              <span
                className="ptl-avatar-ring"
                style={{
                  border: `2.5px solid ${
                    isDocumentedSlaveholder(track.person)
                      ? '#0E0D0C'
                      : m.state === 'died'
                        ? '#EFE6D4'
                        : m.state === 'born'
                          ? '#E5A93C'
                          : track.color
                  }`,
                }}
              >
                <span className="ptl-avatar-initials">
                  {getInitials(track.firstName, track.surname)}
                </span>
                {hasValidImg && (
                  <img
                    className="ptl-avatar-img"
                    src={track.portraitUrl}
                    alt=""
                    decoding="async"
                    onError={() => handleImgError(track.portraitUrl)}
                  />
                )}
              </span>
              {isDocumentedSlaveholder(track.person) && (
                <span className="ptl-blackmark-corner" title="Black Mark · Documented Slaveholder">
                  ●
                </span>
              )}
              {m.state === 'born' && <span className="ptl-state-micro is-born">✦</span>}
              {m.state === 'died' && <span className="ptl-state-micro is-died">✝</span>}
            </span>
          </button>
        )
      })}

      {/* Grouped Expedition Convoys & Solo Voyagers/Soldiers (Illustrated Period Ships/Wagons + Collision-Solved Callouts) */}
      {frameLayout.convoys.map((cv) => {
        const stackFaces = cv.members.slice(0, 3)
        const extraCount = Math.max(0, cv.members.length - stackFaces.length)
        const isActive = effectiveConvoyId === cv.id
        const halfW = cv.stackWidth * 0.5
        const halfH = cv.avatarSize * 0.5
        const hasVessel = Boolean(cv.vessel) && !failedPortraits[cv.vessel?.src ?? '']
        const portraitLiftY = hasVessel ? 20 : 0

        return (
          <div
            key={cv.id}
            className={`ptl-convoy-wrap ${isActive ? 'is-active' : ''}`}
            style={
              {
                transform: `translate3d(${cv.x.toFixed(1)}px, ${cv.y.toFixed(1)}px, 0)`,
                '--ptl-col': cv.lead.track.color,
              } as React.CSSProperties
            }
            onMouseEnter={() => {
              clearLeaveTimer()
              setHoveredPersonId(null)
              setHoveredConvoyId(cv.id)
            }}
            onMouseLeave={scheduleClearHover}
          >
            {hasVessel && cv.vessel && (
              <span
                className={`ptl-vessel-stage ${cv.vessel.watercraft ? 'is-watercraft' : ''}`}
                aria-hidden="true"
              >
                <span className="ptl-vessel-bob">
                  <img
                    className="ptl-vessel-sprite"
                    src={cv.vessel.src}
                    alt=""
                    decoding="async"
                    style={{
                      width: `${cv.vessel.widthPx}px`,
                      transform: cv.vessel.flipX ? 'scaleX(-1)' : undefined,
                    }}
                    onError={() => handleImgError(cv.vessel!.src)}
                  />
                </span>
              </span>
            )}

            <button
              type="button"
              className="ptl-convoy-btn"
              style={{
                transform: `translate(${(-halfW).toFixed(1)}px, ${(-halfH - portraitLiftY).toFixed(1)}px)`,
              }}
              onClick={(e) => {
                e.stopPropagation()
                if (cv.members.length === 1) {
                  onSelectPerson(cv.lead.track.person.id)
                } else {
                  setPinnedConvoyId((prev) => (prev === cv.id ? null : cv.id))
                }
              }}
            >
              <span className="ptl-convoy-stack">
                {stackFaces.map((entry, idx) => {
                  const u = entry.track.portraitUrl
                  const ok = Boolean(u) && !failedPortraits[u]
                  return (
                    <span
                      key={entry.track.person.id}
                      className="ptl-convoy-face"
                      style={{
                        width: cv.avatarSize,
                        height: cv.avatarSize,
                        marginLeft: idx === 0 ? 0 : -11,
                        zIndex: 4 - idx,
                        border: `2.5px solid ${entry.track.color}`,
                      }}
                    >
                      <span className="ptl-avatar-initials">
                        {getInitials(entry.track.firstName, entry.track.surname)}
                      </span>
                      {ok && (
                        <img
                          className="ptl-avatar-img"
                          src={u}
                          alt=""
                          decoding="async"
                          onError={() => handleImgError(u)}
                        />
                      )}
                    </span>
                  )
                })}
                {extraCount > 0 && (
                  <span className="ptl-convoy-count-badge">+{extraCount}</span>
                )}
              </span>
              <span
                className="ptl-transport-corner"
                title={getTransportLabel(cv.kind)}
              >
                {getTransportBadge(cv.kind, playYear)}
              </span>
            </button>

            {cv.pillPlacement && (
              <div
                className="ptl-convoy-callout"
                style={{
                  left: `${cv.pillPlacement.dx.toFixed(1)}px`,
                  top: `${cv.pillPlacement.dy.toFixed(1)}px`,
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  if (cv.members.length === 1) {
                    onSelectPerson(cv.lead.track.person.id)
                  } else {
                    setPinnedConvoyId((prev) => (prev === cv.id ? null : cv.id))
                  }
                }}
              >
                <span className="ptl-travel-name">
                  {cv.members.length > 1 ? `${getTransportBadge(cv.kind, playYear)} ` : ''}
                  {cv.headline}
                </span>
                <span className="ptl-travel-dest">{cv.subline}</span>
              </div>
            )}
          </div>
        )
      })}

      {/* Picture-in-Picture Pacific & Far-West Theater Inset (only when not consolidated into sidebar) */}
      {!hideFloatingInset && frameLayout.offTheaterEntries.length > 0 && (
        <aside
          className="ptl-pacific-inset"
          onClick={(e) => e.stopPropagation()}
          aria-label="Pacific Theater Inset"
        >
          <div className="ptl-pacific-kicker">
            <span>⚓ {frameLayout.offTheaterEntries[0].theaterTag}</span>
            <span>{frameLayout.yearInt}</span>
          </div>
          <div className="ptl-pacific-list">
            {frameLayout.offTheaterEntries.slice(0, 3).map((oe) => (
              <button
                key={oe.track.person.id}
                type="button"
                className="ptl-pacific-row"
                onClick={() => onSelectPerson(oe.track.person.id)}
              >
                <img
                  src={oe.track.portraitUrl}
                  alt=""
                  style={{ border: `2px solid ${oe.track.color}` }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, lineHeight: 1.2 }}>
                    {oe.track.person.name}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      opacity: 0.76,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {oe.activityText}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* Hover Tooltip for Solo Orbital Medallion */}
      {activeOrbital && (() => {
        const pos = computeCardScreenPos(
          activeOrbital.x,
          activeOrbital.y,
          activeOrbital.size * 0.5
        )
        const tr = activeOrbital.track
        const ageSummary =
          activeOrbital.state === 'died'
            ? `Died ${tr.deathYear} at age ${activeOrbital.age}`
            : activeOrbital.state === 'born'
              ? `Born ${tr.birthYear}`
              : `Age ${activeOrbital.age} in ${frameLayout.yearInt}`

        return (
          <div
            role="dialog"
            className="ptl-tooltip-card"
            style={
              {
                transform: pos.placeBelow
                  ? `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`
                  : `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translateY(-100%)`,
                '--ptl-col': tr.color,
                cursor: 'pointer',
              } as React.CSSProperties
            }
            onMouseEnter={clearLeaveTimer}
            onMouseLeave={scheduleClearHover}
            onClick={(e) => {
              e.stopPropagation()
              onSelectPerson(tr.person.id)
            }}
          >
            <div className="ptl-tooltip-head">
              <div className="ptl-tooltip-portrait-wrap">
                <div
                  className="ptl-tooltip-portrait"
                  style={{ border: `2.5px solid ${tr.color}` }}
                >
                  <span className="ptl-avatar-initials">
                    {getInitials(tr.firstName, tr.surname)}
                  </span>
                  {tr.portraitUrl && !failedPortraits[tr.portraitUrl] && (
                    <img
                      src={tr.portraitUrl}
                      alt=""
                      onError={() => handleImgError(tr.portraitUrl)}
                    />
                  )}
                </div>
                {tr.isAiArt && <span className="ptl-ai-micro-tag">AI art</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h4 className="ptl-tooltip-name">{tr.person.name}</h4>
                <div className="ptl-tooltip-badges">
                  <span className="ptl-surname-pill" style={{ background: tr.color }}>
                    {tr.surname}
                  </span>
                  {isDocumentedSlaveholder(tr.person) && (
                    <span className="ptl-blackmark-badge">● Slaveholder</span>
                  )}
                  <span className="ptl-age-readout">{ageSummary}</span>
                </div>
              </div>
            </div>
            <div className="ptl-tooltip-activity">{activeOrbital.activityText}</div>
            <div className="ptl-tooltip-cta">
              <span>Click to open Life Story →</span>
            </div>
          </div>
        )
      })()}

      {/* Hover / Click Popover for Solo Voyager OR Multi-Person Expedition Convoy Roster */}
      {activeConvoy && (() => {
        const pos = computeCardScreenPos(
          activeConvoy.x,
          activeConvoy.y,
          activeConvoy.avatarSize * 0.5,
          activeConvoy.members.length > 1
        )
        const leadTr = activeConvoy.lead.track

        if (activeConvoy.members.length === 1) {
          return (
            <div
              role="dialog"
              className="ptl-tooltip-card"
              style={
                {
                  transform: pos.placeBelow
                    ? `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`
                    : `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translateY(-100%)`,
                  '--ptl-col': leadTr.color,
                  cursor: 'pointer',
                } as React.CSSProperties
              }
              onMouseEnter={clearLeaveTimer}
              onMouseLeave={scheduleClearHover}
              onClick={(e) => {
                e.stopPropagation()
                onSelectPerson(leadTr.person.id)
              }}
            >
              <div className="ptl-tooltip-head">
                <div className="ptl-tooltip-portrait-wrap">
                  <div
                    className="ptl-tooltip-portrait"
                    style={{ border: `2.5px solid ${leadTr.color}` }}
                  >
                    {leadTr.portraitUrl && !failedPortraits[leadTr.portraitUrl] && (
                      <img
                        src={leadTr.portraitUrl}
                        alt=""
                        onError={() => handleImgError(leadTr.portraitUrl)}
                      />
                    )}
                  </div>
                  {leadTr.isAiArt && <span className="ptl-ai-micro-tag">AI art</span>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h4 className="ptl-tooltip-name">{leadTr.person.name}</h4>
                  <div className="ptl-tooltip-badges">
                    <span className="ptl-surname-pill" style={{ background: leadTr.color }}>
                      {leadTr.surname}
                    </span>
                    {isDocumentedSlaveholder(leadTr.person) && (
                      <span className="ptl-blackmark-badge">● Slaveholder</span>
                    )}
                    <span className="ptl-age-readout">
                      Age {activeConvoy.lead.age} in {frameLayout.yearInt}
                    </span>
                  </div>
                </div>
              </div>
              <div className="ptl-tooltip-activity">
                {activeConvoy.vessel ? `${activeConvoy.vessel.label} · ` : ''}
                {activeConvoy.lead.activityText}
              </div>
              <div className="ptl-tooltip-cta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span>Click to open Life Story →</span>
                {activeConvoy.vessel && (
                  <span style={{ fontSize: 9, opacity: 0.52, fontWeight: 500 }}>
                    AI-illustrated vessel
                  </span>
                )}
              </div>
            </div>
          )
        }

        return (
          <div
            role="dialog"
            className="ptl-tooltip-card"
            style={
              {
                transform: pos.placeBelow
                  ? `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`
                  : `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translateY(-100%)`,
                '--ptl-col': leadTr.color,
              } as React.CSSProperties
            }
            onMouseEnter={clearLeaveTimer}
            onMouseLeave={scheduleClearHover}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#8E5B3A',
                }}
              >
                {getTransportBadge(activeConvoy.kind, playYear)}{' '}
                {activeConvoy.vessel ? activeConvoy.vessel.label : getTransportLabel(activeConvoy.kind)} ·{' '}
                {activeConvoy.members.length} Relatives
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.7 }}>
                  {frameLayout.yearInt}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPinnedConvoyId(null)
                    setHoveredConvoyId(null)
                  }}
                  aria-label="Close convoy roster"
                  style={{
                    appearance: 'none',
                    border: '1px solid rgba(130, 116, 98, 0.28)',
                    background: 'rgba(130, 116, 98, 0.1)',
                    color: 'inherit',
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    fontSize: 11,
                    lineHeight: 1,
                    cursor: 'pointer',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
            <h4 className="ptl-tooltip-name" style={{ marginTop: 3 }}>
              Bound for {activeConvoy.shortDest}
            </h4>
            <div className="ptl-convoy-roster-list">
              {activeConvoy.members.map((entry) => (
                <button
                  key={entry.track.person.id}
                  type="button"
                  className="ptl-convoy-roster-row"
                  onClick={() => onSelectPerson(entry.track.person.id)}
                >
                  <img
                    src={entry.track.portraitUrl}
                    alt=""
                    style={{ border: `2px solid ${entry.track.color}` }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.2 }}>
                      {entry.track.person.name}
                    </div>
                    <div style={{ fontSize: 10.5, opacity: 0.74 }}>
                      Age {entry.age} · {entry.track.surname}
                      {!entry.track.isAiArt ? ' · Actual Portrait' : ''}
                    </div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.65 }}>→</span>
                </button>
              ))}
            </div>
          </div>
        )
      })()}
    </div>
  )
}

export default PlacesTimelapseOverlay
