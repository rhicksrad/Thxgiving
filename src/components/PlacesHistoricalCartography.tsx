import React, { useMemo, useState } from 'react'
import type L from 'leaflet'
import {
  computeHistoricalFade,
  HISTORICAL_CONFLICTS,
  HISTORICAL_FRONTIER_LINES,
  HISTORICAL_TERRITORIES,
  HISTORICAL_TOWN_FOUNDINGS,
  resolveHistoricalTownName,
  type HistoricalConflictKind,
  type HistoricalConflictSpec,
  type HistoricalTownFoundingSpec,
} from '../data/familyHistoricalMapData'

export interface PlacesHistoricalCartographyProps {
  map: L.Map | null
  projTick: number
  isTimeMode: boolean
  enabled: boolean
  playYear: number
  zoomLevel: number
  surface: 'paper' | 'dark'
  hemisphereFilter?: 'all' | 'west' | 'east'
  populatedHubCoords: { lat: number; lng: number }[]
  onSelectPerson: (personId: string) => void
}

interface ScreenRect {
  x0: number
  y0: number
  x1: number
  y1: number
}

function rectsOverlap(a: ScreenRect, b: ScreenRect, pad = 4): boolean {
  return !(
    a.x1 + pad < b.x0 ||
    a.x0 - pad > b.x1 ||
    a.y1 + pad < b.y0 ||
    a.y0 - pad > b.y1
  )
}

function conflictIcon(kind: HistoricalConflictKind): string {
  switch (kind) {
    case 'battle':
      return '⚔'
    case 'siege':
      return '🔥'
    case 'camp':
      return '⛺'
    case 'famine':
      return '🌾'
    case 'arsenal':
      return '⚙'
  }
}

export function PlacesHistoricalCartography({
  map,
  projTick,
  isTimeMode,
  enabled,
  playYear,
  zoomLevel,
  surface,
  hemisphereFilter = 'all',
  populatedHubCoords,
  onSelectPerson,
}: PlacesHistoricalCartographyProps) {
  const [hoveredConflict, setHoveredConflict] = useState<HistoricalConflictSpec | null>(null)
  const [hoveredTown, setHoveredTown] = useState<HistoricalTownFoundingSpec | null>(null)

  const layout = useMemo(() => {
    void projTick
    if (!map || !isTimeMode || !enabled) return null

    const size = map.getSize()
    const vw = size.x
    const vh = size.y
    if (vw <= 0 || vh <= 0) return null

    const occupied: ScreenRect[] = []

    // Pre-project active populated hub coordinates so background town labels yield gracefully
    const activeHubPts = populatedHubCoords.map((h) => map.latLngToContainerPoint([h.lat, h.lng]))

    // 1. Cross-fading Territorial Ownership Polygons & Vintage Sovereignty Watermarks
    const territories: {
      id: string
      name: string
      ownerLabel: string
      alpha: number
      fillHex: string
      strokeHex: string
      fillOp: number
      strokeWidth: number
      strokeDash?: string
      isIndigenous?: boolean
      pathD: string
      labelPt: { x: number; y: number } | null
    }[] = []

    const matchesHemisphere = (lng: number): boolean => {
      if (hemisphereFilter === 'west') return lng < -30
      if (hemisphereFilter === 'east') return lng >= -30
      return true
    }

    for (const terr of HISTORICAL_TERRITORIES) {
      if (!matchesHemisphere(terr.labelLng)) continue
      const alpha = computeHistoricalFade(
        playYear,
        terr.startYear,
        terr.endYear,
        terr.fadeIn,
        terr.fadeOut
      )
      if (alpha <= 0.015) continue

      let pathD = ''
      for (const ring of terr.rings) {
        if (ring.length < 3) continue
        for (let i = 0; i < ring.length; i++) {
          const pt = map.latLngToContainerPoint([ring[i][0], ring[i][1]])
          pathD += `${i === 0 ? 'M' : ' L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
        }
        pathD += ' Z '
      }
      if (!pathD) continue

      let labelPt: { x: number; y: number } | null = null
      const minZ = terr.minZoomForLabel ?? 4.4
      if (zoomLevel >= minZ - 0.35 && alpha >= 0.22) {
        const lp = map.latLngToContainerPoint([terr.labelLat, terr.labelLng])
        if (lp.x > 60 && lp.x < vw - 60 && lp.y > 85 && lp.y < vh - 55) {
          labelPt = { x: lp.x, y: lp.y }
        }
      }

      territories.push({
        id: terr.id,
        name: terr.name,
        ownerLabel: terr.ownerLabel,
        alpha,
        fillHex: terr.fillHex,
        strokeHex: terr.strokeHex,
        fillOp: terr.fillOpacity * alpha * (surface === 'dark' ? 1.15 : 1.0),
        strokeWidth: terr.strokeWidth ?? 1.45,
        strokeDash: terr.strokeDash,
        isIndigenous: terr.isIndigenous,
        pathD,
        labelPt,
      })
    }

    // 2. Treaty, Proclamation & Front Lines
    const frontierLines: {
      id: string
      label: string
      alpha: number
      strokeHex: string
      strokeWidth: number
      strokeDash?: string
      pathD: string
      labelPt: { x: number; y: number } | null
    }[] = []

    for (const fl of HISTORICAL_FRONTIER_LINES) {
      if (!matchesHemisphere(fl.labelLng)) continue
      const alpha = computeHistoricalFade(playYear, fl.startYear, fl.endYear, fl.fadeIn, fl.fadeOut)
      if (alpha <= 0.015 || fl.coords.length < 2) continue

      let pathD = ''
      for (let i = 0; i < fl.coords.length; i++) {
        const pt = map.latLngToContainerPoint([fl.coords[i][0], fl.coords[i][1]])
        pathD += `${i === 0 ? 'M' : ' L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
      }
      const lp = map.latLngToContainerPoint([fl.labelLat, fl.labelLng])
      const inView = lp.x > 70 && lp.x < vw - 70 && lp.y > 90 && lp.y < vh - 55
      frontierLines.push({
        id: fl.id,
        label: fl.label,
        alpha,
        strokeHex: fl.strokeHex,
        strokeWidth: fl.strokeWidth,
        strokeDash: fl.strokeDash,
        pathD,
        labelPt: inView ? { x: lp.x, y: lp.y } : null,
      })
    }

    // 3. Active Historical Conflicts, Sieges & Crises (Highest Priority Interactive Callouts)
    const conflicts: {
      spec: HistoricalConflictSpec
      alpha: number
      x: number
      y: number
      showPill: boolean
      pillOffsetY: number
    }[] = []

    for (const conf of HISTORICAL_CONFLICTS) {
      if (!matchesHemisphere(conf.lng)) continue
      const alpha = computeHistoricalFade(playYear, conf.startYear, conf.endYear, 1.3, 2.0)
      if (alpha <= 0.02) continue
      const pt = map.latLngToContainerPoint([conf.lat, conf.lng])
      if (pt.x < -30 || pt.x > vw + 30 || pt.y < -30 || pt.y > vh + 30) continue

      const estHalfW = Math.min(115, conf.title.length * 3.1 + 18)
      const candAbove: ScreenRect = {
        x0: pt.x - estHalfW,
        y0: pt.y - 35,
        x1: pt.x + estHalfW,
        y1: pt.y - 13,
      }
      const candBelow: ScreenRect = {
        x0: pt.x - estHalfW,
        y0: pt.y + 13,
        x1: pt.x + estHalfW,
        y1: pt.y + 35,
      }

      let showPill = false
      let pillOffsetY = -24
      if (!occupied.some((r) => rectsOverlap(candAbove, r, 4)) && pt.y > 105) {
        showPill = true
        pillOffsetY = -24
        occupied.push(candAbove)
      } else if (!occupied.some((r) => rectsOverlap(candBelow, r, 4)) && pt.y < vh - 68) {
        showPill = true
        pillOffsetY = 20
        occupied.push(candBelow)
      }

      conflicts.push({
        spec: conf,
        alpha,
        x: pt.x,
        y: pt.y,
        showPill,
        pillOffsetY,
      })
    }

    // 4. Family Towns & Universities Blooming Onto the Map as They Are Founded
    const towns: {
      spec: HistoricalTownFoundingSpec
      displayName: string
      alpha: number
      isNewlyFounded: boolean
      bloomProgress: number
      x: number
      y: number
      showRibbon: boolean
      showEngravedLabel: boolean
    }[] = []

    const FOUNDING_CELEBRATION_YRS = 14

    for (const town of HISTORICAL_TOWN_FOUNDINGS) {
      if (!matchesHemisphere(town.lng)) continue
      if (playYear < town.foundedYear - 0.8) continue
      const fadeInAlpha =
        playYear >= town.foundedYear + 1.2
          ? 1
          : Math.max(0, Math.min(1, (playYear - (town.foundedYear - 0.8)) / 2.0))
      if (fadeInAlpha <= 0.02) continue

      const pt = map.latLngToContainerPoint([town.lat, town.lng])
      if (pt.x < -20 || pt.x > vw + 20 || pt.y < -20 || pt.y > vh + 20) continue

      const displayName = resolveHistoricalTownName(town, playYear)
      const ageSinceFounding = playYear - town.foundedYear
      const isNewlyFounded = town.foundedYear >= 1555 && ageSinceFounding >= -0.4 && ageSinceFounding <= FOUNDING_CELEBRATION_YRS
      const bloomProgress = isNewlyFounded
        ? Math.max(0, Math.min(1, (ageSinceFounding + 0.4) / (FOUNDING_CELEBRATION_YRS + 0.4)))
        : 1

      // Yield engraved town text if an active populated settlement hub badge is right here
      const nearActiveHub = activeHubPts.some(
        (hp) => Math.hypot(hp.x - pt.x, hp.y - pt.y) < 42
      )

      let showRibbon = false
      let showEngravedLabel = false

      if (isNewlyFounded) {
        const halfW = Math.min(118, (displayName.length + town.foundedTag.length) * 2.9 + 18)
        const rect: ScreenRect = {
          x0: pt.x - halfW,
          y0: pt.y + 8,
          x1: pt.x + halfW,
          y1: pt.y + 28,
        }
        if (pt.y > 68 && pt.y < vh - 58 && !occupied.some((r) => rectsOverlap(rect, r, 3))) {
          showRibbon = true
          occupied.push(rect)
        }
      } else if (!nearActiveHub && (town.tier === 1 || zoomLevel >= 5.25)) {
        const halfW = Math.min(78, displayName.length * 3.0 + 8)
        const rect: ScreenRect = {
          x0: pt.x + 6,
          y0: pt.y - 8,
          x1: pt.x + 6 + halfW * 2,
          y1: pt.y + 8,
        }
        if (pt.y > 64 && pt.y < vh - 52 && !occupied.some((r) => rectsOverlap(rect, r, 3))) {
          showEngravedLabel = true
          occupied.push(rect)
        }
      }

      towns.push({
        spec: town,
        displayName,
        alpha: fadeInAlpha,
        isNewlyFounded,
        bloomProgress,
        x: pt.x,
        y: pt.y,
        showRibbon,
        showEngravedLabel,
      })
    }

    return {
      vw,
      vh,
      territories,
      frontierLines,
      conflicts,
      towns,
    }
  }, [map, projTick, isTimeMode, enabled, playYear, zoomLevel, surface, hemisphereFilter, populatedHubCoords])

  if (!layout) return null

  return (
    <div className={`phc-layer is-${surface}`} aria-hidden="false">
      <style>{PHC_CSS}</style>

      <svg
        className="phc-svg"
        viewBox={`0 0 ${layout.vw} ${layout.vh}`}
        width={layout.vw}
        height={layout.vh}
      >
        {/* 1. Cross-Fading Sovereign Borders & Hand-Tinted Copperplate Boundary Wash */}
        {layout.territories.map((t) => (
          <g key={t.id}>
            <path
              d={t.pathD}
              fill={t.fillHex}
              fillOpacity={Number((t.fillOp * 0.72).toFixed(3))}
              stroke={t.fillHex}
              strokeOpacity={Number((t.alpha * (t.isIndigenous ? 0.16 : 0.28)).toFixed(3))}
              strokeWidth={t.isIndigenous ? 3.5 : 5.2}
              strokeLinejoin="round"
            />
            <path
              d={t.pathD}
              fill="none"
              stroke={t.strokeHex}
              strokeOpacity={Number((t.alpha * (surface === 'dark' ? 0.76 : 0.68)).toFixed(3))}
              strokeWidth={t.strokeWidth}
              strokeDasharray={t.strokeDash}
              strokeLinejoin="round"
            />
            {t.labelPt && (
              <text
                x={t.labelPt.x}
                y={t.labelPt.y}
                textAnchor="middle"
                className={`phc-terr-label ${t.isIndigenous ? 'is-indig' : ''}`}
                fill={surface === 'dark' ? '#EAE2D2' : t.strokeHex}
                opacity={Number((t.alpha * (t.isIndigenous ? 0.68 : 0.84)).toFixed(3))}
              >
                {t.name}
              </text>
            )}
          </g>
        ))}

        {/* 2. Treaty, Royal Proclamation & Civil War / Cold War Front Lines */}
        {layout.frontierLines.map((fl) => (
          <g key={fl.id} opacity={fl.alpha}>
            <path
              d={fl.pathD}
              fill="none"
              stroke={fl.strokeHex}
              strokeWidth={fl.strokeWidth}
              strokeDasharray={fl.strokeDash}
              strokeLinecap="round"
            />
            {fl.labelPt && (
              <text
                x={fl.labelPt.x}
                y={fl.labelPt.y - 6}
                textAnchor="middle"
                className="phc-line-label"
                fill={surface === 'dark' ? '#F5C4B8' : fl.strokeHex}
              >
                {fl.label}
              </text>
            )}
          </g>
        ))}

        {/* 3. Conflict Ember Rings & Town Founding Cartographic Markers */}
        {layout.conflicts.map((c) => (
          <g
            key={`aura-${c.spec.id}`}
            transform={`translate(${c.x.toFixed(1)}, ${c.y.toFixed(1)})`}
            opacity={c.alpha}
          >
            <circle r={24} fill={c.spec.accentHex} fillOpacity={0.14} />
            <circle
              r={15}
              fill="none"
              stroke={c.spec.accentHex}
              strokeWidth={1.3}
              strokeDasharray="3 3"
              opacity={0.72}
            />
          </g>
        ))}

        {layout.towns.map((tw) => (
          <g
            key={`tdot-${tw.spec.id}`}
            transform={`translate(${tw.x.toFixed(1)}, ${tw.y.toFixed(1)})`}
            opacity={tw.alpha}
          >
            {tw.isNewlyFounded && (
              <circle
                r={8 + tw.bloomProgress * 12}
                fill="none"
                stroke="#C8822B"
                strokeWidth={1.6}
                opacity={Math.max(0, 0.85 - tw.bloomProgress * 0.72)}
              />
            )}
            <circle
              r={tw.isNewlyFounded ? 4.4 : tw.spec.tier === 1 ? 3.5 : 2.5}
              fill={tw.isNewlyFounded ? '#C8822B' : surface === 'dark' ? '#DFC39D' : '#5B432C'}
              stroke={surface === 'dark' ? '#171512' : '#FAF6EE'}
              strokeWidth={1.3}
            />
            {tw.spec.tier === 1 && !tw.isNewlyFounded && (
              <circle
                r={6}
                fill="none"
                stroke={surface === 'dark' ? '#DFC39D' : '#5B432C'}
                strokeWidth={0.8}
                opacity={0.55}
              />
            )}
            {tw.showEngravedLabel && (
              <text
                x={8}
                y={3.5}
                className={`phc-town-engraved ${tw.spec.tier === 1 ? 'is-tier1' : ''}`}
                fill={surface === 'dark' ? '#E9E0CF' : '#3C2E20'}
              >
                {tw.displayName}
              </text>
            )}
          </g>
        ))}
      </svg>

      {/* Interactive Conflict Markers & Callouts (Click to open Ancestor Soldier/Survivor Story) */}
      {layout.conflicts.map((c) => (
        <button
          key={`cbtn-${c.spec.id}`}
          type="button"
          className="phc-conflict-btn"
          style={
            {
              transform: `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0) translate(-50%, -50%)`,
              opacity: c.alpha,
              '--phc-col': c.spec.accentHex,
            } as React.CSSProperties
          }
          onMouseEnter={() => {
            setHoveredTown(null)
            setHoveredConflict(c.spec)
          }}
          onMouseLeave={() =>
            setHoveredConflict((prev) => (prev?.id === c.spec.id ? null : prev))
          }
          onClick={(e) => {
            e.stopPropagation()
            onSelectPerson(c.spec.primaryPersonId)
          }}
          title={`${c.spec.title} (${c.spec.yearsLabel}) — ${c.spec.ancestorNote}`}
        >
          <span className="phc-conflict-core">{conflictIcon(c.spec.kind)}</span>
          {c.showPill && (
            <span
              className="phc-conflict-pill"
              style={{ top: `${c.pillOffsetY}px` }}
            >
              <span className="phc-conflict-icon">{conflictIcon(c.spec.kind)}</span>
              <span>{c.spec.title}</span>
            </span>
          )}
        </button>
      ))}

      {/* Newly-Founded Family Town Ribbons ("✦ Lafayette, Indiana · Platted May 1825") */}
      {layout.towns
        .filter((tw) => tw.isNewlyFounded && tw.showRibbon)
        .map((tw) => (
          <button
            key={`tbtn-${tw.spec.id}`}
            type="button"
            className="phc-founding-ribbon"
            style={{
              transform: `translate3d(${tw.x.toFixed(1)}px, ${(tw.y + 10).toFixed(1)}px, 0) translateX(-50%)`,
              opacity: tw.alpha,
            }}
            onMouseEnter={() => {
              setHoveredConflict(null)
              setHoveredTown(tw.spec)
            }}
            onMouseLeave={() =>
              setHoveredTown((prev) => (prev?.id === tw.spec.id ? null : prev))
            }
            onClick={(e) => {
              e.stopPropagation()
              onSelectPerson(tw.spec.primaryPersonId)
            }}
            title={`${tw.spec.name} (${tw.spec.foundedTag}) — ${tw.spec.familySignificance}`}
          >
            <span className="phc-founding-star">✦</span>
            <strong>{tw.displayName}</strong>
            <span className="phc-founding-yr">· {tw.spec.foundedTag}</span>
          </button>
        ))}

      {/* Hover Historical Detail Card for Conflict or Newly-Founded Town */}
      {(hoveredConflict || hoveredTown) && (
        <aside className="phc-detail-toast" onClick={(e) => e.stopPropagation()}>
          {hoveredConflict ? (
            <>
              <div className="phc-toast-kicker" style={{ color: hoveredConflict.accentHex }}>
                {conflictIcon(hoveredConflict.kind)} Historical Conflict · {hoveredConflict.yearsLabel}
              </div>
              <div className="phc-toast-title">{hoveredConflict.title}</div>
              <div className="phc-toast-body">{hoveredConflict.ancestorNote}</div>
              <div className="phc-toast-cta">Click marker on map to open ancestor’s story →</div>
            </>
          ) : hoveredTown ? (
            <>
              <div className="phc-toast-kicker" style={{ color: '#B4721E' }}>
                ✦ Family Town Founded · {hoveredTown.foundedTag}
              </div>
              <div className="phc-toast-title">{resolveHistoricalTownName(hoveredTown, playYear)}</div>
              <div className="phc-toast-body">{hoveredTown.familySignificance}</div>
              <div className="phc-toast-cta">Click ribbon to open pioneer ancestor’s story →</div>
            </>
          ) : null}
        </aside>
      )}
    </div>
  )
}

const PHC_CSS = `
.phc-layer {
  position: absolute;
  inset: 0;
  z-index: 405;
  pointer-events: none;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
}

.phc-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.phc-terr-label {
  font-family: 'Newsreader', Georgia, 'Times New Roman', serif;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  paint-order: stroke;
  stroke: rgba(250, 246, 236, 0.84);
  stroke-width: 3px;
  stroke-linejoin: round;
}

.phc-layer.is-dark .phc-terr-label {
  stroke: rgba(18, 16, 14, 0.86);
}

.phc-terr-label.is-indig {
  font-style: italic;
  font-weight: 600;
  letter-spacing: 0.09em;
  font-size: 11px;
}

.phc-line-label {
  font-family: 'Newsreader', Georgia, serif;
  font-style: italic;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  paint-order: stroke;
  stroke: rgba(250, 246, 236, 0.88);
  stroke-width: 3px;
}

.phc-layer.is-dark .phc-line-label {
  stroke: rgba(18, 16, 14, 0.88);
}

.phc-town-engraved {
  font-family: 'Newsreader', Georgia, serif;
  font-style: italic;
  font-size: 10.5px;
  font-weight: 600;
  paint-order: stroke;
  stroke: rgba(250, 246, 236, 0.86);
  stroke-width: 2.6px;
}

.phc-town-engraved.is-tier1 {
  font-style: normal;
  font-size: 11px;
  font-weight: 700;
}

.phc-layer.is-dark .phc-town-engraved {
  stroke: rgba(18, 16, 14, 0.88);
}

/* Interactive Conflict Markers */
.phc-conflict-btn {
  position: absolute;
  left: 0;
  top: 0;
  appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  margin: 0;
  cursor: pointer;
  pointer-events: auto;
  z-index: 5;
}

.phc-conflict-core {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--phc-col, #B53426);
  color: #FFFDF8;
  border: 1.8px solid #FAF6EE;
  font-size: 10px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--phc-col, #B53426) 24%, transparent),
              0 3px 9px rgba(0, 0, 0, 0.34);
  animation: phcConflictPulse 2.1s ease-in-out infinite;
}

@keyframes phcConflictPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.13);
  }
}

.phc-conflict-pill {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(252, 246, 238, 0.95);
  border: 1.2px solid var(--phc-col, #B53426);
  color: #2B1814;
  font-family: 'Libre Franklin', -apple-system, sans-serif;
  font-size: 9.8px;
  font-weight: 800;
  letter-spacing: 0.01em;
  white-space: nowrap;
  box-shadow: 0 3px 10px rgba(24, 14, 10, 0.2);
}

.phc-layer.is-dark .phc-conflict-pill {
  background: rgba(26, 18, 16, 0.94);
  color: #F9EBE6;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.52);
}

.phc-conflict-icon {
  font-size: 9.5px;
}

/* Newly-Founded Family Town Ribbon */
.phc-founding-ribbon {
  position: absolute;
  left: 0;
  top: 0;
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8.5px;
  border-radius: 999px;
  background: rgba(253, 247, 232, 0.95);
  border: 1.2px solid rgba(186, 122, 34, 0.72);
  color: #3D2810;
  font-family: 'Newsreader', Georgia, serif;
  font-size: 10.8px;
  white-space: nowrap;
  cursor: pointer;
  pointer-events: auto;
  z-index: 4;
  box-shadow: 0 3px 10px rgba(42, 28, 10, 0.18);
}

.phc-layer.is-dark .phc-founding-ribbon {
  background: rgba(28, 23, 16, 0.94);
  border-color: rgba(224, 165, 74, 0.68);
  color: #F7E8CC;
}

.phc-founding-star {
  color: #C47E1E;
  font-size: 9.5px;
  font-style: normal;
}

.phc-founding-yr {
  font-family: 'Libre Franklin', sans-serif;
  font-size: 9.2px;
  font-weight: 700;
  opacity: 0.78;
}

/* Hover Historical Context Toast (Bottom-Center above attribution) */
.phc-detail-toast {
  position: absolute;
  bottom: 66px;
  left: 50%;
  transform: translateX(-50%);
  max-width: min(440px, calc(100vw - 28px));
  padding: 9px 14px;
  border-radius: 12px;
  background: rgba(251, 248, 241, 0.97);
  border: 1px solid rgba(140, 108, 72, 0.36);
  color: #1F1B17;
  box-shadow: 0 10px 28px rgba(18, 14, 10, 0.24);
  pointer-events: auto;
  z-index: 40;
  text-align: center;
}

.phc-layer.is-dark .phc-detail-toast {
  background: rgba(22, 20, 17, 0.96);
  border-color: rgba(226, 188, 140, 0.3);
  color: #F3EEE4;
}

.phc-toast-kicker {
  font-family: 'Libre Franklin', sans-serif;
  font-size: 9.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.07em;
}

.phc-toast-title {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 14.5px;
  font-weight: 700;
  margin-top: 1px;
}

.phc-toast-body {
  font-family: 'Libre Franklin', sans-serif;
  font-size: 11px;
  line-height: 1.35;
  opacity: 0.84;
  margin-top: 2px;
}

.phc-toast-cta {
  font-family: 'Libre Franklin', sans-serif;
  font-size: 9.8px;
  font-weight: 700;
  color: #8E5B3A;
  margin-top: 4px;
}

.phc-layer.is-dark .phc-toast-cta {
  color: #E3AC80;
}
`
