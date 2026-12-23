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

export interface OverlayHubInput {
  id: string
  label: string
  lat: number
  lng: number
  peopleIds: string[]
}

export interface PlacesTimelapseOverlayProps {
  map: L.Map | null
  projTick: number
  surface: 'paper' | 'dark'
  zoomLevel: number
  playYear: number
  tracks: PersonPortraitTrack[]
  hubs: OverlayHubInput[]
  selectedHubId: string | null
  onSelectHub: (hubId: string) => void
  onSelectPerson: (personId: string) => void
}

type AncestorEvalState = 'born' | 'resident' | 'traveling' | 'died'

interface ScreenPoint {
  x: number
  y: number
}

interface EvaluatedEntry {
  track: PersonPortraitTrack
  state: AncestorEvalState
  lat: number
  lng: number
  screenX: number
  screenY: number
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
}

interface ClusterBucket {
  id: string
  isNamedHub: boolean
  hubId: string | null
  label: string
  lat: number
  lng: number
  x: number
  y: number
  sumX: number
  sumY: number
  everVisited: number
  regionalAlive: number
  residents: EvaluatedEntry[]
}

interface HubBadgeRender {
  id: string
  hubId: string | null
  isNamedHub: boolean
  label: string
  x: number
  y: number
  aliveCount: number
  hiddenCount: number
  isGhost: boolean
  isSelected: boolean
}

interface DisplayedMedallion {
  id: string
  track: PersonPortraitTrack
  state: AncestorEvalState
  age: number
  placeLabel: string
  activityText: string
  fadeAlpha: number
  activeLeg?: PersonMotionLeg
  legProgress?: number
  shortDest: string
  size: number
  anchorX: number
  anchorY: number
  x: number
  y: number
  showTether: boolean
}

const GOLDEN_ANGLE = 2.399963229728653

function normalizeAngle(rad: number): number {
  return Math.atan2(Math.sin(rad), Math.cos(rad))
}

function getTransportBadge(kind: ChronoMotionKind): string {
  switch (kind) {
    case 'ocean':
      return '⛵'
    case 'river':
      return '〰'
    case 'military':
      return '⚔'
    case 'overland':
    default:
      return '➔'
  }
}

function getTransportLabel(kind: ChronoMotionKind): string {
  switch (kind) {
    case 'ocean':
      return 'Ocean Voyage'
    case 'river':
      return 'River Passage'
    case 'military':
      return 'Military March'
    case 'overland':
    default:
      return 'Overland Trail'
  }
}

function shortenPlaceLabel(raw: string | undefined, maxLen = 24): string {
  if (!raw) return 'Frontier'
  const cleaned = raw
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return 'Frontier'
  if (cleaned.length <= maxLen) return cleaned

  const segments = cleaned
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (segments.length >= 2) {
    const firstTwo = `${segments[0]}, ${segments[1]}`
    if (firstTwo.length <= maxLen) return firstTwo
  }
  const primary = segments[0] ?? cleaned
  if (primary.length <= maxLen) return primary
  return `${primary.slice(0, Math.max(12, maxLen - 1)).trimEnd()}…`
}

function getInitials(firstName: string, surname: string): string {
  const f = firstName.trim().charAt(0).toUpperCase()
  const s = surname.trim().charAt(0).toUpperCase()
  return `${f}${s}` || '✦'
}

function projectWaypointsToSvgPath(
  map: L.Map,
  coords: WaypointCoord[],
  tailScreenPt?: ScreenPoint
): { d: string; first: ScreenPoint | null; last: ScreenPoint | null } {
  const pts: ScreenPoint[] = []
  for (let i = 0; i < coords.length; i++) {
    const wp = coords[i]
    const p = map.latLngToContainerPoint([wp.lat, wp.lng])
    if (
      pts.length === 0 ||
      Math.hypot(p.x - pts[pts.length - 1].x, p.y - pts[pts.length - 1].y) >= 0.6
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
      ) >= 0.5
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

/**
 * Compute slot angles on a ring of size `count` that deliberately straddle +90deg (6 o'clock)
 * so the central Hub Badge label pill directly beneath the hub center is never occluded.
 */
function computeRingAngles(count: number, ringIdx = 0): number[] {
  if (count <= 0) return []
  if (count === 1) {
    return [ringIdx % 2 === 0 ? -Math.PI * 0.26 : -Math.PI * 0.74]
  }
  if (count === 2) {
    return [-Math.PI * 0.8, -Math.PI * 0.2]
  }
  const step = (2 * Math.PI) / count
  // Choose startAngle so +PI/2 sits halfway between two consecutive slots:
  // We want +PI/2 = startAngle + (m + 0.5) * step for integer m
  const m = Math.floor(count / 2)
  const startAngle = Math.PI / 2 - (m + 0.5) * step
  const angles: number[] = []
  for (let i = 0; i < count; i++) {
    angles.push(normalizeAngle(startAngle + i * step))
  }
  angles.sort((a, b) => a - b)
  return angles
}

export const PTL_OVERLAY_CSS = `
.ptl-overlay {
  position: absolute;
  inset: 0;
  z-index: 410;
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

/* Central Regional Hub & Town Cluster Badges */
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
  gap: 2px;
  cursor: pointer;
  pointer-events: auto;
  will-change: transform;
  z-index: 3;
}

.ptl-hub-btn.is-town-cluster {
  cursor: default;
  pointer-events: none;
  z-index: 2;
}

.ptl-hub-pin-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #8E5B3A;
  border: 2px solid #FAF8F3;
  box-shadow: 0 2px 7px rgba(0, 0, 0, 0.28);
  transition: transform 0.16s ease, background-color 0.16s ease;
}

.ptl-overlay.is-dark .ptl-hub-pin-dot {
  background: #D99B6C;
  border-color: #181614;
}

.ptl-hub-btn.is-selected .ptl-hub-pin-dot {
  width: 13px;
  height: 13px;
  background: #C87D3B;
  box-shadow: 0 0 0 4px rgba(200, 125, 59, 0.28), 0 3px 10px rgba(0, 0, 0, 0.36);
}

.ptl-hub-btn.is-ghost .ptl-hub-pin-dot {
  width: 8px;
  height: 8px;
  background: rgba(126, 118, 106, 0.42);
  border: 1.5px dashed rgba(90, 82, 72, 0.56);
  box-shadow: none;
}

.ptl-hub-pill {
  margin-top: 2px;
  padding: 2.5px 8.5px;
  border-radius: 999px;
  background: rgba(250, 247, 240, 0.94);
  border: 1px solid rgba(124, 106, 84, 0.32);
  color: #231F1B;
  font-family: 'Libre Franklin', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.25;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  box-shadow: 0 3px 10px rgba(20, 17, 13, 0.14);
  backdrop-filter: blur(6px);
  transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.ptl-overlay.is-dark .ptl-hub-pill {
  background: rgba(22, 20, 17, 0.92);
  border-color: rgba(226, 198, 160, 0.26);
  color: #F2EDE2;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.46);
}

.ptl-hub-btn:hover .ptl-hub-pill,
.ptl-hub-btn:focus-visible .ptl-hub-pill {
  transform: translateY(-1px);
  border-color: #8E5B3A;
  box-shadow: 0 6px 16px rgba(20, 17, 13, 0.22);
}

.ptl-hub-btn.is-selected .ptl-hub-pill {
  background: #8E5B3A;
  border-color: #FAF8F3;
  color: #FAF8F3;
}

.ptl-overlay.is-dark .ptl-hub-btn.is-selected .ptl-hub-pill {
  background: #A96B42;
  border-color: rgba(255, 248, 236, 0.85);
  color: #FFFDF9;
}

.ptl-hub-label-text {
  max-width: 176px;
  overflow: hidden;
  text-overflow: ellipsis;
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

.ptl-hub-more {
  padding: 0.5px 5px;
  border-radius: 999px;
  background: rgba(142, 91, 58, 0.13);
  color: #7A4B2C;
  font-size: 9.5px;
  font-weight: 800;
}

.ptl-overlay.is-dark .ptl-hub-more {
  background: rgba(231, 175, 128, 0.18);
  color: #ECC09A;
}

.ptl-hub-btn.is-selected .ptl-hub-more {
  background: rgba(255, 255, 255, 0.22);
  color: #FFFFFF;
}

/* Portrait Medallion Buttons */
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
  gap: 5px;
  cursor: pointer;
  pointer-events: auto;
  will-change: transform, opacity;
  outline: none;
  z-index: 5;
}

.ptl-medallion-btn.is-resident {
  z-index: 5;
}

.ptl-medallion-btn.is-died {
  z-index: 6;
}

.ptl-medallion-btn.is-born {
  z-index: 8;
}

.ptl-medallion-btn.is-traveling {
  z-index: 10;
}

.ptl-medallion-btn.is-hovered,
.ptl-medallion-btn:hover,
.ptl-medallion-btn:focus-visible {
  z-index: 28;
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
    0 0 0 1.5px rgba(255, 252, 245, 0.92),
    0 4px 12px rgba(16, 14, 11, 0.28);
  transition: transform 0.16s cubic-bezier(0.2, 0.9, 0.3, 1), box-shadow 0.16s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ptl-overlay.is-dark .ptl-avatar-ring {
  box-shadow:
    0 0 0 1.5px rgba(20, 18, 15, 0.92),
    0 5px 14px rgba(0, 0, 0, 0.55);
}

.ptl-medallion-btn:hover .ptl-avatar-ring,
.ptl-medallion-btn:focus-visible .ptl-avatar-ring,
.ptl-medallion-btn.is-hovered .ptl-avatar-ring {
  transform: scale(1.13);
  box-shadow:
    0 0 0 2.5px #FAF8F3,
    0 0 0 5px var(--ptl-col, #8E5B3A),
    0 8px 22px rgba(0, 0, 0, 0.38);
}

/* Traveling 40px Glowing Halo */
.ptl-medallion-btn.is-traveling .ptl-avatar-ring {
  box-shadow:
    0 0 0 2px rgba(255, 252, 245, 0.95),
    0 0 0 6px color-mix(in srgb, var(--ptl-col, #C97A3E) 30%, transparent),
    0 0 18px color-mix(in srgb, var(--ptl-col, #C97A3E) 52%, transparent),
    0 7px 18px rgba(0, 0, 0, 0.36);
}

/* Passing 30px Ivory Memorial Ring & Sepia Filter */
.ptl-medallion-btn.is-died .ptl-avatar-ring {
  border-color: #EFE6D4 !important;
  box-shadow:
    0 0 0 1.5px rgba(96, 88, 76, 0.48),
    0 3px 10px rgba(18, 16, 14, 0.24);
}

.ptl-medallion-btn.is-died .ptl-avatar-img {
  filter: sepia(0.45) contrast(0.95);
}

.ptl-avatar-initials {
  color: #FAF8F3;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
}

.ptl-avatar-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 22%;
  display: block;
}

/* Corner Transport Badge on Traveling Medallions */
.ptl-transport-corner {
  position: absolute;
  right: -3px;
  bottom: -3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--ptl-col, #8E5B3A);
  border: 1.8px solid #FAF8F3;
  color: #FFFFFF;
  font-size: 10px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.34);
  pointer-events: none;
}

.ptl-overlay.is-dark .ptl-transport-corner {
  border-color: #1A1815;
}

/* Expanding Golden / Surname Birth Ripple Rings */
.ptl-birth-ripple {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 2px solid #E5A93C;
  pointer-events: none;
  animation: ptlBirthRipple 1.85s cubic-bezier(0.16, 0.72, 0.34, 1) infinite;
}

.ptl-birth-ripple.is-second {
  border-color: var(--ptl-col, #C98A3E);
  animation-delay: 0.62s;
}

@keyframes ptlBirthRipple {
  0% {
    transform: scale(0.78);
    opacity: 0.92;
  }
  100% {
    transform: scale(1.72);
    opacity: 0;
  }
}

/* Floating Pill Tags Next to Medallions */
.ptl-tag-pill {
  padding: 2px 7.5px;
  border-radius: 999px;
  background: rgba(250, 248, 243, 0.94);
  border: 1px solid rgba(120, 108, 92, 0.28);
  color: #1F1C18;
  font-family: 'Libre Franklin', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.22;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(15, 13, 10, 0.14);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.ptl-overlay.is-dark .ptl-tag-pill {
  background: rgba(24, 22, 19, 0.92);
  border-color: rgba(235, 220, 196, 0.22);
  color: #F3EFE6;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.45);
}

.ptl-tag-age {
  opacity: 0.68;
  font-weight: 600;
}

/* Traveling Two-Line Floating Pill */
.ptl-travel-pill {
  padding: 3.5px 9px;
  border-radius: 10px;
  background: rgba(251, 248, 242, 0.96);
  border: 1.5px solid color-mix(in srgb, var(--ptl-col, #8E5B3A) 58%, rgba(120, 108, 92, 0.3));
  color: #1C1916;
  font-family: 'Libre Franklin', -apple-system, BlinkMacSystemFont, sans-serif;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  white-space: nowrap;
  box-shadow: 0 5px 15px rgba(16, 13, 10, 0.19);
  backdrop-filter: blur(6px);
}

.ptl-overlay.is-dark .ptl-travel-pill {
  background: rgba(22, 20, 17, 0.95);
  border-color: color-mix(in srgb, var(--ptl-col, #D4936A) 62%, rgba(255, 255, 255, 0.18));
  color: #F6F2E9;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.54);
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

/* Newborn Pill */
.ptl-born-pill {
  border-color: rgba(217, 155, 48, 0.58);
  background: linear-gradient(135deg, rgba(255, 251, 240, 0.97) 0%, rgba(250, 242, 222, 0.96) 100%);
  color: #4A3211;
}

.ptl-overlay.is-dark .ptl-born-pill {
  background: linear-gradient(135deg, rgba(38, 31, 20, 0.95) 0%, rgba(28, 23, 16, 0.95) 100%);
  border-color: rgba(230, 174, 76, 0.55);
  color: #F8E5BE;
}

.ptl-born-spark {
  padding: 0.5px 4.5px;
  border-radius: 999px;
  background: rgba(221, 155, 42, 0.2);
  color: #9E650E;
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.ptl-overlay.is-dark .ptl-born-spark {
  background: rgba(235, 177, 74, 0.24);
  color: #F5C975;
}

/* Passing Memorial Pill */
.ptl-died-pill {
  background: rgba(245, 240, 230, 0.92);
  border-color: rgba(150, 138, 120, 0.42);
  color: #4E463C;
  font-weight: 600;
}

.ptl-overlay.is-dark .ptl-died-pill {
  background: rgba(29, 27, 24, 0.9);
  border-color: rgba(196, 184, 166, 0.28);
  color: #D7CFC1;
}

/* Interactive Hover / Focus Live Portrait Tooltip Card */
.ptl-tooltip-card {
  position: absolute;
  left: 0;
  top: 0;
  width: 308px;
  max-width: calc(100vw - 24px);
  padding: 12px 13px 11px;
  border-radius: 14px;
  background: rgba(251, 248, 241, 0.98);
  border: 1px solid rgba(132, 112, 86, 0.34);
  color: #1F1C18;
  box-shadow:
    0 16px 38px rgba(18, 15, 11, 0.24),
    0 2px 8px rgba(18, 15, 11, 0.1);
  backdrop-filter: blur(12px);
  pointer-events: auto;
  cursor: pointer;
  z-index: 45;
  animation: ptlTooltipIn 0.14s cubic-bezier(0.2, 0.85, 0.3, 1);
}

.ptl-overlay.is-dark .ptl-tooltip-card {
  background: rgba(23, 21, 18, 0.97);
  border-color: rgba(232, 206, 170, 0.26);
  color: #F4EFE5;
  box-shadow:
    0 18px 42px rgba(0, 0, 0, 0.62),
    0 2px 10px rgba(0, 0, 0, 0.4);
}

@keyframes ptlTooltipIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.ptl-tooltip-caret {
  position: absolute;
  width: 11px;
  height: 11px;
  background: rgba(251, 248, 241, 0.98);
  border-right: 1px solid rgba(132, 112, 86, 0.34);
  border-bottom: 1px solid rgba(132, 112, 86, 0.34);
  pointer-events: none;
}

.ptl-overlay.is-dark .ptl-tooltip-caret {
  background: rgba(23, 21, 18, 0.97);
  border-color: rgba(232, 206, 170, 0.26);
}

.ptl-tooltip-card.is-above .ptl-tooltip-caret {
  bottom: -6.5px;
  transform: translateX(-50%) rotate(45deg);
}

.ptl-tooltip-card.is-below .ptl-tooltip-caret {
  top: -6.5px;
  transform: translateX(-50%) rotate(225deg);
}

.ptl-tooltip-head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.ptl-tooltip-portrait-wrap {
  position: relative;
  width: 56px;
  height: 56px;
  flex-shrink: 0;
}

.ptl-tooltip-portrait {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  overflow: hidden;
  box-sizing: border-box;
  background: var(--ptl-col, #7C5A3B);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22);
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
  object-position: center 22%;
  display: block;
}

.ptl-tooltip-portrait.is-died img {
  filter: sepia(0.45) contrast(0.95);
}

.ptl-ai-micro-tag {
  position: absolute;
  left: 50%;
  bottom: -5px;
  transform: translateX(-50%);
  padding: 1px 5.5px;
  border-radius: 999px;
  background: #2A2520;
  border: 1px solid rgba(255, 244, 224, 0.55);
  color: #F7E8CC;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.32);
}

.ptl-tooltip-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ptl-tooltip-name {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.01em;
  margin: 0;
}

.ptl-tooltip-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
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
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px solid rgba(132, 112, 86, 0.2);
  font-family: 'Newsreader', Georgia, serif;
  font-size: 13.5px;
  line-height: 1.42;
  opacity: 0.92;
}

.ptl-overlay.is-dark .ptl-tooltip-activity {
  border-top-color: rgba(255, 255, 255, 0.13);
}

.ptl-tooltip-leg-sub {
  margin-top: 4px;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 10px;
  font-weight: 600;
  opacity: 0.7;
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
`

export function PlacesTimelapseOverlay({
  map,
  projTick,
  surface,
  zoomLevel,
  playYear,
  tracks,
  hubs,
  selectedHubId,
  onSelectHub,
  onSelectPerson,
}: PlacesTimelapseOverlayProps): React.ReactElement | null {
  const [hoveredPersonId, setHoveredPersonId] = useState<string | null>(null)
  const [focusedPersonId, setFocusedPersonId] = useState<string | null>(null)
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

  const handleMedallionEnter = useCallback(
    (personId: string) => {
      clearLeaveTimer()
      setHoveredPersonId(personId)
    },
    [clearLeaveTimer]
  )

  const handleMedallionLeave = useCallback(() => {
    clearLeaveTimer()
    leaveTimerRef.current = window.setTimeout(() => {
      setHoveredPersonId(null)
    }, 85)
  }, [clearLeaveTimer])

  const handleImgError = useCallback((url: string) => {
    if (!url) return
    setFailedPortraits((prev) => (prev[url] ? prev : { ...prev, [url]: true }))
  }, [])

  const trackById = useMemo(() => {
    const m = new Map<string, PersonPortraitTrack>()
    for (let i = 0; i < tracks.length; i++) {
      m.set(tracks[i].person.id, tracks[i])
    }
    return m
  }, [tracks])

  const hubMembershipByPerson = useMemo(() => {
    const m = new Map<string, Set<string>>()
    for (let i = 0; i < hubs.length; i++) {
      const h = hubs[i]
      for (let j = 0; j < h.peopleIds.length; j++) {
        const pid = h.peopleIds[j]
        let set = m.get(pid)
        if (!set) {
          set = new Set<string>()
          m.set(pid, set)
        }
        set.add(h.id)
      }
    }
    return m
  }, [hubs])

  const frameLayout = useMemo(() => {
    if (!map) return null
    // Reference projTick & zoomLevel so pan/zoom/resize re-projects every coordinate cleanly
    void projTick

    const containerSize = map.getSize()
    const viewW = containerSize.x || 1200
    const viewH = containerSize.y || 800
    const pad = 210
    const inPaddedView = (x: number, y: number) =>
      x >= -pad && x <= viewW + pad && y >= -pad && y <= viewH + pad

    const zTier = Math.round(zoomLevel)
    const isGlobal = zTier <= 4
    const isRegional = zTier === 5 || zTier === 6
    const maxResidentsPerCluster = isGlobal ? 5 : isRegional ? 10 : Number.POSITIVE_INFINITY
    const residentMedallionSize = isGlobal ? 28 : isRegional ? 30 : 34

    // 1. Initialize named hub cluster buckets
    const clusters: ClusterBucket[] = hubs.map((h) => {
      const pt = map.latLngToContainerPoint([h.lat, h.lng])
      let everVisited = 0
      for (let i = 0; i < h.peopleIds.length; i++) {
        const tr = trackById.get(h.peopleIds[i])
        if (tr && tr.birthYear <= playYear) {
          everVisited++
        }
      }
      return {
        id: `hub:${h.id}`,
        isNamedHub: true,
        hubId: h.id,
        label: h.label,
        lat: h.lat,
        lng: h.lng,
        x: pt.x,
        y: pt.y,
        sumX: pt.x,
        sumY: pt.y,
        everVisited,
        regionalAlive: 0,
        residents: [],
      }
    })
    const namedHubCount = clusters.length

    // 2. Evaluate all tracks at playYear
    const specialEntries: EvaluatedEntry[] = []
    const travelWakes: TravelWakeRender[] = []

    for (let i = 0; i < tracks.length; i++) {
      const track = tracks[i]
      const snap = evaluateTrackAtYear(track, playYear)
      if (!snap) continue

      const pt = map.latLngToContainerPoint([snap.lat, snap.lng])
      const entry: EvaluatedEntry = {
        track,
        state: snap.state,
        lat: snap.lat,
        lng: snap.lng,
        screenX: pt.x,
        screenY: pt.y,
        age: snap.age,
        placeLabel: snap.placeLabel,
        activityText: snap.activityText,
        fadeAlpha: snap.fadeAlpha,
        activeLeg: snap.activeLeg,
        legProgress: snap.legProgress,
        completedPath: snap.completedPath,
      }

      if (
        snap.state === 'traveling' ||
        snap.state === 'born' ||
        snap.state === 'died'
      ) {
        if (snap.state === 'traveling' && snap.activeLeg && snap.activeLeg.path.length >= 2) {
          const preview = projectWaypointsToSvgPath(map, snap.activeLeg.path)
          const completedSeed =
            snap.completedPath && snap.completedPath.length > 0
              ? snap.completedPath
              : [snap.activeLeg.path[0]]
          const wake = projectWaypointsToSvgPath(map, completedSeed, {
            x: pt.x,
            y: pt.y,
          })

          const anyVisible =
            inPaddedView(pt.x, pt.y) ||
            (preview.first !== null && inPaddedView(preview.first.x, preview.first.y)) ||
            (preview.last !== null && inPaddedView(preview.last.x, preview.last.y))

          if (anyVisible && preview.d) {
            travelWakes.push({
              id: track.person.id,
              color: track.color,
              kind: snap.activeLeg.kind,
              fullPreviewD: preview.d,
              completedWakeD: wake.d,
              originPt: preview.first,
              destPt: preview.last,
            })
          }
        }

        if (inPaddedView(pt.x, pt.y)) {
          specialEntries.push(entry)
        }
        continue
      }

      // Resident living ancestor: tally regional hub presence + assign to screen cluster
      const memberHubs = hubMembershipByPerson.get(track.person.id)
      for (let hIdx = 0; hIdx < namedHubCount; hIdx++) {
        const hb = clusters[hIdx]
        const degDist = Math.hypot(snap.lat - hb.lat, snap.lng - hb.lng)
        if (degDist <= 2.25 || (memberHubs && hb.hubId && memberHubs.has(hb.hubId) && degDist <= 3.4)) {
          hb.regionalAlive++
        }
      }

      if (!inPaddedView(pt.x, pt.y)) continue

      // Match nearest named hub within zoom-appropriate screen radius (44px at close zoom, 50px regional/global)
      const hubSnapPx = isGlobal ? 52 : isRegional ? 48 : 44
      let bestClusterIdx = -1
      let bestDist = hubSnapPx

      for (let hIdx = 0; hIdx < namedHubCount; hIdx++) {
        const hb = clusters[hIdx]
        const dPx = Math.hypot(pt.x - hb.x, pt.y - hb.y)
        if (dPx <= bestDist) {
          bestDist = dPx
          bestClusterIdx = hIdx
        }
      }

      // Otherwise match or create an ad-hoc town cluster within 44px
      if (bestClusterIdx === -1) {
        let bestTownDist = 44
        for (let cIdx = namedHubCount; cIdx < clusters.length; cIdx++) {
          const cb = clusters[cIdx]
          const dPx = Math.hypot(pt.x - cb.x, pt.y - cb.y)
          if (dPx <= bestTownDist) {
            bestTownDist = dPx
            bestClusterIdx = cIdx
          }
        }
      }

      if (bestClusterIdx !== -1) {
        const target = clusters[bestClusterIdx]
        target.residents.push(entry)
        if (!target.isNamedHub) {
          target.sumX += pt.x
          target.sumY += pt.y
          const count = target.residents.length + 1
          target.x = target.sumX / count
          target.y = target.sumY / count
        }
      } else {
        clusters.push({
          id: `town:${clusters.length}:${Math.round(pt.x)}:${Math.round(pt.y)}`,
          isNamedHub: false,
          hubId: null,
          label: shortenPlaceLabel(snap.placeLabel || track.birthPlaceLabel, 22),
          lat: snap.lat,
          lng: snap.lng,
          x: pt.x,
          y: pt.y,
          sumX: pt.x * 2,
          sumY: pt.y * 2,
          everVisited: 1,
          regionalAlive: 1,
          residents: [entry],
        })
      }
    }

    // 3. Build Hub Badges & place Resident Constellation Medallions
    const hubBadges: HubBadgeRender[] = []
    const medallions: DisplayedMedallion[] = []

    for (let cIdx = 0; cIdx < clusters.length; cIdx++) {
      const cluster = clusters[cIdx]
      const resCount = cluster.residents.length
      const isSelected = cluster.hubId !== null && cluster.hubId === selectedHubId

      if (cluster.isNamedHub) {
        const aliveDisplayCount =
          resCount > 0 ? Math.max(resCount, cluster.regionalAlive) : cluster.regionalAlive
        const shownHere = Math.min(resCount, maxResidentsPerCluster)
        const hiddenHere = Math.max(0, resCount - shownHere)
        const shouldRenderHub =
          aliveDisplayCount > 0 || cluster.everVisited > 0 || isSelected

        if (shouldRenderHub && inPaddedView(cluster.x, cluster.y)) {
          hubBadges.push({
            id: cluster.id,
            hubId: cluster.hubId,
            isNamedHub: true,
            label: cluster.label,
            x: cluster.x,
            y: cluster.y,
            aliveCount: aliveDisplayCount,
            hiddenCount: hiddenHere,
            isGhost: aliveDisplayCount === 0,
            isSelected,
          })
        }
      }

      if (resCount === 0) continue

      // Deterministic priority sort so highest-priority portraits are always featured
      const sortedByPriority = [...cluster.residents].sort(
        (a, b) =>
          b.track.priority - a.track.priority ||
          a.track.orbitRank - b.track.orbitRank ||
          a.track.person.id.localeCompare(b.track.person.id)
      )

      const chosen = sortedByPriority.slice(0, maxResidentsPerCluster)
      const hiddenCount = Math.max(0, resCount - chosen.length)

      if (!cluster.isNamedHub && hiddenCount > 0 && inPaddedView(cluster.x, cluster.y)) {
        hubBadges.push({
          id: cluster.id,
          hubId: null,
          isNamedHub: false,
          label: cluster.label,
          x: cluster.x,
          y: cluster.y,
          aliveCount: resCount,
          hiddenCount,
          isGhost: false,
          isSelected: false,
        })
      }

      const K = chosen.length
      if (isGlobal) {
        // Global zoom (<= 4): up to 5 highest-priority 28px medallions in an orbital ring (radius 24px-38px)
        const ringRadius =
          K === 1 ? 26 : K === 2 ? 29 : K === 3 ? 32 : K === 4 ? 35 : 37
        const orderedByAngle = [...chosen].sort(
          (a, b) => normalizeAngle(a.track.orbitAngle) - normalizeAngle(b.track.orbitAngle)
        )
        const slotAngles = computeRingAngles(K, 0)
        for (let j = 0; j < K; j++) {
          const item = orderedByAngle[j]
          const ang = slotAngles[j]
          medallions.push({
            id: item.track.person.id,
            track: item.track,
            state: 'resident',
            age: item.age,
            placeLabel: item.placeLabel,
            activityText: item.activityText,
            fadeAlpha: item.fadeAlpha,
            shortDest: '',
            size: residentMedallionSize,
            anchorX: cluster.x,
            anchorY: cluster.y,
            x: cluster.x + Math.cos(ang) * ringRadius,
            y: cluster.y + Math.sin(ang) * ringRadius,
            showTether: false,
          })
        }
      } else if (isRegional) {
        // Regional zoom (5-6): up to 10 medallions (30px) fanned out around hub with first-name pills
        const rings: { items: EvaluatedEntry[]; radius: number }[] =
          K <= 6
            ? [
                {
                  items: chosen,
                  radius: K <= 2 ? 36 : K <= 4 ? 42 : 48,
                },
              ]
            : [
                { items: chosen.slice(0, 5), radius: 38 },
                { items: chosen.slice(5), radius: 68 },
              ]

        for (let rIdx = 0; rIdx < rings.length; rIdx++) {
          const ring = rings[rIdx]
          const ordered = [...ring.items].sort(
            (a, b) =>
              normalizeAngle(a.track.orbitAngle) - normalizeAngle(b.track.orbitAngle)
          )
          const slotAngles = computeRingAngles(ordered.length, rIdx)
          for (let j = 0; j < ordered.length; j++) {
            const item = ordered[j]
            const ang = slotAngles[j]
            medallions.push({
              id: item.track.person.id,
              track: item.track,
              state: 'resident',
              age: item.age,
              placeLabel: item.placeLabel,
              activityText: item.activityText,
              fadeAlpha: item.fadeAlpha,
              shortDest: '',
              size: residentMedallionSize,
              anchorX: cluster.x,
              anchorY: cluster.y,
              x: cluster.x + Math.cos(ang) * ring.radius,
              y: cluster.y + Math.sin(ang) * ring.radius,
              showTether: false,
            })
          }
        }
      } else {
        // Close zoom (>= 7): ALL resident living portraits (34px) in concentric collision-free rings
        if (K === 1 && !cluster.isNamedHub) {
          const solo = chosen[0]
          medallions.push({
            id: solo.track.person.id,
            track: solo.track,
            state: 'resident',
            age: solo.age,
            placeLabel: solo.placeLabel,
            activityText: solo.activityText,
            fadeAlpha: solo.fadeAlpha,
            shortDest: '',
            size: residentMedallionSize,
            anchorX: solo.screenX,
            anchorY: solo.screenY,
            x: solo.screenX,
            y: solo.screenY,
            showTether: false,
          })
        } else {
          let cursor = 0
          let ringIdx = 0
          const baseRadius = cluster.isNamedHub ? 46 : 38
          while (cursor < K) {
            const cap = 6 + ringIdx * 4
            const slice = chosen.slice(cursor, cursor + cap)
            const radius = baseRadius + ringIdx * 40
            const ordered = [...slice].sort(
              (a, b) =>
                normalizeAngle(a.track.orbitAngle) - normalizeAngle(b.track.orbitAngle)
            )
            const slotAngles = computeRingAngles(ordered.length, ringIdx)
            for (let j = 0; j < ordered.length; j++) {
              const item = ordered[j]
              const ang = slotAngles[j]
              medallions.push({
                id: item.track.person.id,
                track: item.track,
                state: 'resident',
                age: item.age,
                placeLabel: item.placeLabel,
                activityText: item.activityText,
                fadeAlpha: item.fadeAlpha,
                shortDest: '',
                size: residentMedallionSize,
                anchorX: cluster.x,
                anchorY: cluster.y,
                x: cluster.x + Math.cos(ang) * radius,
                y: cluster.y + Math.sin(ang) * radius,
                showTether: false,
              })
            }
            cursor += slice.length
            ringIdx++
          }
        }
      }
    }

    // 4. Add ALL individual Traveling (40px), Newborn (34px), and Passing (30px) medallions
    // Pre-seed a tiny deterministic golden-angle micro-offset if multiple travelers share the exact same ship/road pixel
    for (let i = 0; i < specialEntries.length; i++) {
      const sp = specialEntries[i]
      const sz = sp.state === 'traveling' ? 40 : sp.state === 'born' ? 34 : 30
      const seedAng = sp.track.orbitAngle || i * GOLDEN_ANGLE
      const seedR = 2.5 + (i % 5) * 1.1
      const shortDest =
        sp.state === 'traveling'
          ? shortenPlaceLabel(sp.activeLeg?.toLabel || sp.placeLabel, 24)
          : ''

      medallions.push({
        id: sp.track.person.id,
        track: sp.track,
        state: sp.state,
        age: sp.age,
        placeLabel: sp.placeLabel,
        activityText: sp.activityText,
        fadeAlpha: sp.fadeAlpha,
        activeLeg: sp.activeLeg,
        legProgress: sp.legProgress,
        shortDest,
        size: sz,
        anchorX: sp.screenX,
        anchorY: sp.screenY,
        x: sp.screenX + Math.cos(seedAng) * seedR,
        y: sp.screenY + Math.sin(seedAng) * seedR,
        showTether: false,
      })
    }

    // 5. Fast 2-pass screen-space repulsion nudge (minDist >= 26px, scaled to medallion radii)
    const count = medallions.length
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < count; i++) {
        const a = medallions[i]
        for (let j = i + 1; j < count; j++) {
          const b = medallions[j]
          const minDist = Math.max(26, (a.size + b.size) * 0.5 + 3)
          let dx = b.x - a.x
          let dy = b.y - a.y
          let dist = Math.hypot(dx, dy)
          if (dist >= minDist) continue

          if (dist < 0.01) {
            const fallbackAng = normalizeAngle(
              a.track.orbitAngle - b.track.orbitAngle + (i + j + 1) * GOLDEN_ANGLE
            )
            dx = Math.cos(fallbackAng)
            dy = Math.sin(fallbackAng)
            dist = 1
          } else {
            dx /= dist
            dy /= dist
          }

          const push = (minDist - dist) * 0.52
          // Keep traveling/born medallions slightly more anchored than orbiting residents
          const wA = a.state === 'resident' ? 0.56 : 0.44
          const wB = 1 - wA
          a.x -= dx * push * (wA * 2) * 0.5
          a.y -= dy * push * (wA * 2) * 0.5
          b.x += dx * push * (wB * 2) * 0.5
          b.y += dy * push * (wB * 2) * 0.5
        }
      }

      // Gently keep medallions off populated Hub Badge center pins
      for (let h = 0; h < hubBadges.length; h++) {
        const hb = hubBadges[h]
        if (hb.isGhost) continue
        for (let i = 0; i < count; i++) {
          const m = medallions[i]
          const hubClear = 21 + m.size * 0.25
          const dx = m.x - hb.x
          const dy = m.y - hb.y
          const dist = Math.hypot(dx, dy)
          if (dist > 0.01 && dist < hubClear) {
            const push = (hubClear - dist) * 0.65
            m.x += (dx / dist) * push
            m.y += (dy / dist) * push
          }
        }
      }
    }

    // 6. Flag any medallion nudged > 16px from its anchor point for an ultra-thin SVG tether line
    for (let i = 0; i < count; i++) {
      const m = medallions[i]
      m.showTether = Math.hypot(m.x - m.anchorX, m.y - m.anchorY) > 16
    }

    return {
      viewW,
      viewH,
      yearInt: Math.round(playYear),
      isGlobal,
      isRegional,
      travelWakes,
      hubBadges,
      medallions,
    }
  }, [
    map,
    projTick,
    zoomLevel,
    playYear,
    tracks,
    hubs,
    selectedHubId,
    trackById,
    hubMembershipByPerson,
  ])

  if (!map || !frameLayout) return null

  const activeTooltipId = hoveredPersonId ?? focusedPersonId
  const activeTooltipItem = activeTooltipId
    ? frameLayout.medallions.find((m) => m.id === activeTooltipId) ?? null
    : null

  // Compute clamped screen coordinates for the floating Live Portrait Tooltip Card
  let tooltipRender: {
    item: DisplayedMedallion
    cardX: number
    cardY: number
    caretLeftPx: number
    placeBelow: boolean
    ageSummary: string
  } | null = null

  if (activeTooltipItem) {
    const item = activeTooltipItem
    const cardWidth = 308
    const halfCard = cardWidth / 2
    const edgeMargin = 14
    const minCenterX = halfCard + edgeMargin
    const maxCenterX = Math.max(minCenterX, frameLayout.viewW - halfCard - edgeMargin)
    const clampedCenterX = Math.min(maxCenterX, Math.max(minCenterX, item.x))
    const cardLeft = clampedCenterX - halfCard
    const caretLeftPx = Math.min(
      cardWidth - 22,
      Math.max(22, item.x - cardLeft)
    )
    const placeBelow = item.y < 195
    const verticalGap = item.size / 2 + 12
    const cardY = placeBelow ? item.y + verticalGap : item.y - verticalGap

    const tr = item.track
    let ageSummary: string
    if (item.state === 'died') {
      ageSummary = `Died ${tr.deathYear} at age ${item.age}`
    } else if (item.state === 'born') {
      ageSummary =
        item.age <= 0
          ? `Born ${tr.birthYear}`
          : `Born ${tr.birthYear} · Age ${item.age} in ${frameLayout.yearInt}`
    } else {
      ageSummary = `Age ${item.age} in ${frameLayout.yearInt}`
    }

    tooltipRender = {
      item,
      cardX: cardLeft,
      cardY,
      caretLeftPx,
      placeBelow,
      ageSummary,
    }
  }

  return (
    <div className={`ptl-overlay is-${surface}`} aria-live="off">
      <style>{PTL_OVERLAY_CSS}</style>

      {/* SVG Layer: Ultra-Thin Constellation Tether Lines & Curved Multi-Segment Wake Trails */}
      <svg className="ptl-svg">
        {/* Ultra-thin tether lines back to anchor points whenever nudged > 16px */}
        {frameLayout.medallions.map((m) => {
          if (!m.showTether) return null
          return (
            <line
              key={`tether-${m.id}`}
              x1={m.anchorX.toFixed(1)}
              y1={m.anchorY.toFixed(1)}
              x2={m.x.toFixed(1)}
              y2={m.y.toFixed(1)}
              stroke={m.track.color}
              strokeWidth={0.9}
              opacity={m.state === 'died' ? m.fadeAlpha * 0.28 : 0.34}
            />
          )
        })}

        {/* Travel Route Previews & Glowing Surname-Colored Wake Trails */}
        {frameLayout.travelWakes.map((w) => (
          <g key={`wake-${w.id}`}>
            {/* Faint dashed full route preview */}
            <path
              d={w.fullPreviewD}
              fill="none"
              stroke={w.color}
              strokeWidth={1.65}
              strokeDasharray="4 5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.32}
            />
            {w.destPt && (
              <circle
                cx={w.destPt.x.toFixed(1)}
                cy={w.destPt.y.toFixed(1)}
                r={3}
                fill="none"
                stroke={w.color}
                strokeWidth={1.4}
                opacity={0.45}
              />
            )}
            {/* Soft glow backdrop along completed path */}
            {w.completedWakeD && (
              <path
                d={w.completedWakeD}
                fill="none"
                stroke={w.color}
                strokeWidth={7.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.22}
              />
            )}
            {/* Rich glowing solid surname-colored wake trail */}
            {w.completedWakeD && (
              <path
                d={w.completedWakeD}
                fill="none"
                stroke={w.color}
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.86}
              />
            )}
            {w.originPt && (
              <circle
                cx={w.originPt.x.toFixed(1)}
                cy={w.originPt.y.toFixed(1)}
                r={2.5}
                fill={w.color}
                opacity={0.75}
              />
            )}
          </g>
        ))}
      </svg>

      {/* Central Regional Hub Badges & Overflow Town Cluster Badges */}
      {frameLayout.hubBadges.map((hb) => {
        const showPill =
          !hb.isGhost || zoomLevel >= 5 || hb.isSelected
        if (hb.isNamedHub && hb.hubId) {
          const hubId = hb.hubId
          return (
            <button
              key={hb.id}
              type="button"
              className={`ptl-hub-btn ${hb.isGhost ? 'is-ghost' : ''} ${
                hb.isSelected ? 'is-selected' : ''
              }`}
              style={{
                transform: `translate3d(${hb.x.toFixed(1)}px, ${hb.y.toFixed(1)}px, 0) translate(-50%, -4px)`,
              }}
              title={`${hb.label}: ${hb.aliveCount} living in ${frameLayout.yearInt}`}
              onClick={(e) => {
                e.stopPropagation()
                onSelectHub(hubId)
              }}
            >
              <span className="ptl-hub-pin-dot" />
              {showPill && (
                <span className="ptl-hub-pill">
                  <span className="ptl-hub-label-text">{hb.label}</span>
                  <span>·</span>
                  <span className="ptl-hub-count">{hb.aliveCount}</span>
                  {hb.hiddenCount > 0 && (
                    <span className="ptl-hub-more">+{hb.hiddenCount} more</span>
                  )}
                </span>
              )}
            </button>
          )
        }

        return (
          <div
            key={hb.id}
            className="ptl-hub-btn is-town-cluster"
            style={{
              transform: `translate3d(${hb.x.toFixed(1)}px, ${hb.y.toFixed(1)}px, 0) translate(-50%, -4px)`,
            }}
          >
            <span className="ptl-hub-pin-dot" />
            <span className="ptl-hub-pill">
              <span className="ptl-hub-label-text">{hb.label}</span>
              <span>·</span>
              <span className="ptl-hub-count">{hb.aliveCount}</span>
              {hb.hiddenCount > 0 && (
                <span className="ptl-hub-more">+{hb.hiddenCount} more</span>
              )}
            </span>
          </div>
        )
      })}

      {/* Living, Newborn, Traveling & Passing Real-Art Portrait Medallions */}
      {frameLayout.medallions.map((m) => {
        const { track } = m
        const hasValidImg =
          Boolean(track.portraitUrl) && !failedPortraits[track.portraitUrl]
        const isHovered = activeTooltipId === m.id
        const half = m.size / 2

        const showResidentFirstPill =
          m.state === 'resident' && frameLayout.isRegional
        const showResidentDetailPill =
          m.state === 'resident' && !frameLayout.isGlobal && !frameLayout.isRegional

        return (
          <button
            key={`med-${m.id}`}
            type="button"
            className={`ptl-medallion-btn is-${m.state} ${
              isHovered ? 'is-hovered' : ''
            }`}
            style={
              {
                transform: `translate3d(${(m.x - half).toFixed(1)}px, ${(
                  m.y - half
                ).toFixed(1)}px, 0)`,
                opacity: m.state === 'died' ? m.fadeAlpha : 1,
                '--ptl-col': track.color,
              } as React.CSSProperties
            }
            aria-label={`${track.person.name} — ${m.activityText}`}
            onMouseEnter={() => handleMedallionEnter(m.id)}
            onMouseLeave={handleMedallionLeave}
            onFocus={() => setFocusedPersonId(m.id)}
            onBlur={() =>
              setFocusedPersonId((prev) => (prev === m.id ? null : prev))
            }
            onClick={(e) => {
              e.stopPropagation()
              onSelectPerson(track.person.id)
            }}
          >
            <span
              className="ptl-avatar-stage"
              style={{ width: m.size, height: m.size }}
            >
              {m.state === 'born' && (
                <>
                  <span className="ptl-birth-ripple" />
                  <span className="ptl-birth-ripple is-second" />
                </>
              )}

              <span
                className="ptl-avatar-ring"
                style={{
                  border: `2.5px solid ${
                    m.state === 'died' ? '#EFE6D4' : track.color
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

              {m.state === 'traveling' && (
                <span
                  className="ptl-transport-corner"
                  title={getTransportLabel(m.activeLeg?.kind ?? 'overland')}
                >
                  {getTransportBadge(m.activeLeg?.kind ?? 'overland')}
                </span>
              )}
            </span>

            {m.state === 'traveling' && (
              <span className="ptl-travel-pill">
                <span className="ptl-travel-name">
                  {track.firstName} {track.surname}
                </span>
                <span className="ptl-travel-dest">→ {m.shortDest}</span>
              </span>
            )}

            {m.state === 'born' && (
              <span className="ptl-tag-pill ptl-born-pill">
                <span>+ {track.firstName}</span>
                <span className="ptl-born-spark">✦ Born</span>
              </span>
            )}

            {m.state === 'died' && (
              <span className="ptl-tag-pill ptl-died-pill">
                ✝ {track.firstName} ({m.age})
              </span>
            )}

            {showResidentFirstPill && (
              <span className="ptl-tag-pill">{track.firstName}</span>
            )}

            {showResidentDetailPill && (
              <span className="ptl-tag-pill">
                <span>{track.firstName}</span>
                <span className="ptl-tag-age">· {m.age}y</span>
              </span>
            )}
          </button>
        )
      })}

      {/* Floating Live Portrait Tooltip Card on Hover / Focus */}
      {tooltipRender && (
        <div
          role="dialog"
          aria-label={`${tooltipRender.item.track.person.name} live status`}
          className={`ptl-tooltip-card ${
            tooltipRender.placeBelow ? 'is-below' : 'is-above'
          }`}
          style={
            {
              transform: tooltipRender.placeBelow
                ? `translate3d(${tooltipRender.cardX.toFixed(1)}px, ${tooltipRender.cardY.toFixed(1)}px, 0)`
                : `translate3d(${tooltipRender.cardX.toFixed(1)}px, ${tooltipRender.cardY.toFixed(1)}px, 0) translateY(-100%)`,
              '--ptl-col': tooltipRender.item.track.color,
            } as React.CSSProperties
          }
          onMouseEnter={clearLeaveTimer}
          onMouseLeave={handleMedallionLeave}
          onClick={(e) => {
            e.stopPropagation()
            onSelectPerson(tooltipRender.item.track.person.id)
          }}
        >
          <span
            className="ptl-tooltip-caret"
            style={{ left: `${tooltipRender.caretLeftPx.toFixed(1)}px` }}
          />

          <div className="ptl-tooltip-head">
            <div className="ptl-tooltip-portrait-wrap">
              <div
                className={`ptl-tooltip-portrait ${
                  tooltipRender.item.state === 'died' ? 'is-died' : ''
                }`}
                style={{
                  border: `2.5px solid ${
                    tooltipRender.item.state === 'died'
                      ? '#EFE6D4'
                      : tooltipRender.item.track.color
                  }`,
                }}
              >
                <span className="ptl-avatar-initials">
                  {getInitials(
                    tooltipRender.item.track.firstName,
                    tooltipRender.item.track.surname
                  )}
                </span>
                {tooltipRender.item.track.portraitUrl &&
                  !failedPortraits[tooltipRender.item.track.portraitUrl] && (
                    <img
                      src={tooltipRender.item.track.portraitUrl}
                      alt=""
                      decoding="async"
                      onError={() =>
                        handleImgError(tooltipRender.item.track.portraitUrl)
                      }
                    />
                  )}
              </div>
              {tooltipRender.item.track.isAiArt && (
                <span className="ptl-ai-micro-tag">AI art</span>
              )}
            </div>

            <div className="ptl-tooltip-meta">
              <h4 className="ptl-tooltip-name">
                {tooltipRender.item.track.person.name}
              </h4>
              <div className="ptl-tooltip-badges">
                <span
                  className="ptl-surname-pill"
                  style={{ background: tooltipRender.item.track.color }}
                >
                  {tooltipRender.item.track.surname}
                </span>
                <span className="ptl-age-readout">
                  {tooltipRender.ageSummary}
                </span>
              </div>
            </div>
          </div>

          <div className="ptl-tooltip-activity">
            {tooltipRender.item.activityText}
            {tooltipRender.item.state === 'traveling' &&
              tooltipRender.item.activeLeg && (
                <div className="ptl-tooltip-leg-sub">
                  {getTransportBadge(tooltipRender.item.activeLeg.kind)}{' '}
                  {getTransportLabel(tooltipRender.item.activeLeg.kind)} ·{' '}
                  {Math.round(tooltipRender.item.activeLeg.departYear)}–
                  {Math.round(tooltipRender.item.activeLeg.arriveYear)}
                </div>
              )}
          </div>

          <div className="ptl-tooltip-cta">
            <span>Click to open Life Story →</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default PlacesTimelapseOverlay
