import React, { useMemo, useState } from 'react'
import type L from 'leaflet'
import {
  HISTORICAL_CONFLICTS,
  HISTORICAL_TOWN_FOUNDINGS,
  resolveHistoricalTownName,
} from '../data/familyHistoricalMapData'

interface RenaissanceSeaMonsterSpec {
  id: string
  label: string
  src: string
  lat: number
  lng: number
  baseSizePx: number
  flipX?: boolean
  rotateDeg?: number
}

const RENAISSANCE_SEA_MONSTERS: readonly RenaissanceSeaMonsterSpec[] = [
  {
    id: 'monster-leviathan-mid-atlantic',
    label: 'Leviathan & Tudor Caravel (Mare Atlanticum)',
    src: './docs/tree/plates/renaissance-sea-serpent-caravel.png',
    lat: 45.8,
    lng: -35.5,
    baseSizePx: 196,
  },
  {
    id: 'monster-physeter-north',
    label: 'Physeter Spouting Sea-Monster (Oceanus Septentrionalis)',
    src: './docs/tree/plates/renaissance-physeter-whale.png',
    lat: 55.2,
    lng: -38.5,
    baseSizePx: 156,
  },
  {
    id: 'monster-kraken-sargasso',
    label: 'Kraken, Hippocampus & Mariner’s Rose (Sargasso & Bermuda Sea)',
    src: './docs/tree/plates/renaissance-kraken-hippocampus.png',
    lat: 33.2,
    lng: -48.5,
    baseSizePx: 184,
  },
  {
    id: 'monster-physeter-biscay',
    label: 'Sea Monster off Western Europe',
    src: './docs/tree/plates/renaissance-physeter-whale.png',
    lat: 44.2,
    lng: -19.5,
    baseSizePx: 124,
    flipX: true,
  },
] as const

export interface PeriodEraSpec {
  id: 'sail' | 'colonial' | 'steel' | 'midcentury' | 'modern'
  startYear: number
  endYear: number
  romanLabel: string
  eraTitle: string
  cartographyNote: string
  artUrl: string
  docId: string
  accentHex: string
  tintCss: string
}

export const PERIOD_MAP_ERAS: readonly PeriodEraSpec[] = [
  {
    id: 'sail',
    startYear: 1550,
    endYear: 1645,
    romanLabel: 'ERA I · 1555–1645',
    eraTitle: 'Age of Sail Mariner’s Vellum Chart',
    cartographyNote: 'Loxodrome Rhumb Lines & Physical Coast Relief',
    artUrl: './docs/tree/summary-art/ch1-mayflower-1620.jpg',
    docId: 'doc-summary-art-ch1',
    accentHex: '#8E5B3A',
    tintCss:
      'radial-gradient(ellipse at 50% 48%, rgba(218, 187, 134, 0.22) 0%, rgba(169, 126, 72, 0.34) 72%, rgba(102, 69, 34, 0.48) 100%)',
  },
  {
    id: 'colonial',
    startYear: 1646,
    endYear: 1789,
    romanLabel: 'ERA II · 1646–1789',
    eraTitle: 'Colonial Copperplate & 1776 Survey',
    cartographyNote: 'Hand-Tinted Degree Graticule & Frontier Grants',
    artUrl: './docs/tree/summary-art/ch2-rehoboth-lexington.jpg',
    docId: 'doc-summary-art-ch2',
    accentHex: '#735838',
    tintCss:
      'radial-gradient(ellipse at 50% 50%, rgba(212, 198, 162, 0.16) 0%, rgba(145, 128, 92, 0.28) 76%, rgba(88, 73, 48, 0.4) 100%)',
  },
  {
    id: 'steel',
    startYear: 1790,
    endYear: 1899,
    romanLabel: 'ERA III · 1790–1899',
    eraTitle: 'Packet, Steamboat & Union Steel Engraving',
    cartographyNote: '19th-Century Canal, River & Rail Atlas',
    artUrl: './docs/tree/summary-art/ch4-missouri-union.jpg',
    docId: 'doc-summary-art-ch4',
    accentHex: '#3B6278',
    tintCss:
      'radial-gradient(ellipse at 50% 50%, rgba(226, 217, 196, 0.12) 0%, rgba(124, 145, 156, 0.22) 78%, rgba(62, 79, 92, 0.34) 100%)',
  },
  {
    id: 'midcentury',
    startYear: 1900,
    endYear: 1965,
    romanLabel: 'ERA IV · 1900–1965',
    eraTitle: 'Mid-Century Naval & Highway Plotting Atlas',
    cartographyNote: '1940s Ordnance Range Grid & Postwar Corridors',
    artUrl: './docs/tree/summary-art/ch5-radar-pacific.jpg',
    docId: 'doc-summary-art-ch5',
    accentHex: '#476A63',
    tintCss:
      'radial-gradient(ellipse at 50% 50%, rgba(210, 220, 214, 0.08) 0%, rgba(92, 118, 114, 0.18) 80%, rgba(44, 62, 64, 0.28) 100%)',
  },
  {
    id: 'modern',
    startYear: 1966,
    endYear: 2026,
    romanLabel: 'ERA V · 1966–2026',
    eraTitle: 'Modern Transatlantic Family Gazetteer',
    cartographyNote: 'Wabash, Missouri, U.S. Navy & Berlin Stages',
    artUrl: './docs/tree/summary-art/ch6-wabash-road-ahead.jpg',
    docId: 'doc-summary-art-ch6',
    accentHex: '#4B8378',
    tintCss:
      'radial-gradient(ellipse at 50% 50%, rgba(250, 248, 243, 0) 0%, rgba(140, 134, 122, 0.08) 100%)',
  },
] as const

export interface EraBlendWeights {
  sail: number
  colonial: number
  steel: number
  midcentury: number
  modern: number
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1)))
  return t * t * (3 - 2 * t)
}

/**
 * Computes smoothly cross-fading [0..1] weights (summing to 1) across all 5 historical eras
 * with generous 18-year cross-dissolve windows so map tiles, parchment patinas, graticules,
 * and period artwork fade seamlessly from one century into the next.
 */
export function computePeriodEraWeights(year: number): EraBlendWeights {
  const b1 = 1645.5 // Sail -> Colonial
  const b2 = 1789.5 // Colonial -> Steel Engraving
  const b3 = 1899.5 // Steel Engraving -> Mid-Century
  const b4 = 1965.5 // Mid-Century -> Modern
  const halfFade = 11.0

  const t1 = smoothstep(b1 - halfFade, b1 + halfFade, year)
  const t2 = smoothstep(b2 - halfFade, b2 + halfFade, year)
  const t3 = smoothstep(b3 - halfFade, b3 + halfFade, year)
  const t4 = smoothstep(b4 - halfFade, b4 + halfFade, year)

  const sail = 1 - t1
  const colonial = t1 * (1 - t2)
  const steel = t2 * (1 - t3)
  const midcentury = t3 * (1 - t4)
  const modern = t4

  return { sail, colonial, steel, midcentury, modern }
}

/**
 * Computes dynamic CSS filter string applied directly to the Leaflet tile pane during Time-Lapse
 * so coastlines, rivers, mountains, and borders shift smoothly from warm 1620 vellum sepia
 * to 1776 hand-tinted colonial copperplate, 1850s steel engraving, 1944 plotting slate, and crisp modern paper.
 */
export function computePeriodTileFilterCss(
  year: number,
  surface: 'paper' | 'dark',
  isTimeMode: boolean
): string {
  if (!isTimeMode) return 'none'
  const w = computePeriodEraWeights(year)
  if (surface === 'dark') {
    const histWeight = Math.min(1, w.sail + w.colonial + w.steel + w.midcentury)
    const sepia = (w.sail * 0.52 + w.colonial * 0.38 + w.steel * 0.26 + w.midcentury * 0.1).toFixed(3)
    const sat = (1.0 + w.sail * 0.16 - w.steel * 0.12 - w.midcentury * 0.16).toFixed(3)
    const contrast = (1.0 + histWeight * 0.1).toFixed(3)
    const bright = (1.0 - histWeight * 0.34).toFixed(3)
    return `sepia(${sepia}) saturate(${sat}) contrast(${contrast}) brightness(${bright})`
  }
  const sepia = (w.sail * 0.58 + w.colonial * 0.44 + w.steel * 0.3 + w.midcentury * 0.14).toFixed(3)
  const sat = (1.0 + w.sail * 0.22 - w.colonial * 0.04 - w.steel * 0.14 - w.midcentury * 0.12).toFixed(3)
  const contrast = (1.0 + w.sail * 0.08 + w.colonial * 0.07 + w.steel * 0.08 + w.midcentury * 0.04).toFixed(3)
  const bright = (1.0 - w.sail * 0.04 - w.colonial * 0.02 - w.steel * 0.01).toFixed(3)
  const hue = (w.sail * -5 + w.colonial * -2 + w.steel * 3 + w.midcentury * 8).toFixed(1)
  return `sepia(${sepia}) saturate(${sat}) contrast(${contrast}) brightness(${bright}) hue-rotate(${hue}deg)`
}

export function PlacesPeriodAtmosphere({
  map,
  projTick = 0,
  zoomLevel = 4,
  isTimeMode,
  starterRenaissance = false,
  playYear,
  surface,
  hideFloatingCartouche = false,
  onOpenDoc,
  onSelectPerson,
}: {
  map?: L.Map | null
  projTick?: number
  zoomLevel?: number
  isTimeMode: boolean
  starterRenaissance?: boolean
  playYear: number
  surface: 'paper' | 'dark'
  hideFloatingCartouche?: boolean
  onOpenDoc?: (docId: string) => void
  onSelectPerson?: (personId: string) => void
}) {
  const [cartoucheMinimized, setCartoucheMinimized] = useState(false)

  const effectiveYear = isTimeMode ? playYear : 1585
  const weights = useMemo(() => computePeriodEraWeights(effectiveYear), [effectiveYear])

  // Project georeferenced North Atlantic sea monsters onto live Leaflet screen coordinates
  const projectedMonsters = useMemo(() => {
    void projTick
    const activeAlpha = isTimeMode ? weights.sail : starterRenaissance ? 1 : 0
    if (!map || activeAlpha <= 0.015) return []
    const sz = map.getSize()
    const vw = sz.x || 1000
    const vh = sz.y || 700
    // Scale gently with map zoom so sea monsters feel painted onto the ocean chart
    const zoomScale = Math.max(0.68, Math.min(1.65, Math.pow(1.22, zoomLevel - 4.25)))
    // Fade out at very tight street/county zooms (>= 7.5) where you are inspecting land towns
    const zoomFade =
      zoomLevel <= 6.2 ? 1 : zoomLevel >= 7.6 ? 0 : 1 - (zoomLevel - 6.2) / 1.4
    if (zoomFade <= 0.02) return []

    return RENAISSANCE_SEA_MONSTERS.map((m) => {
      const pt = map.latLngToContainerPoint([m.lat, m.lng])
      const px = Math.round(m.baseSizePx * zoomScale)
      const visible =
        pt.x > -px && pt.x < vw + px && pt.y > -px && pt.y < vh + px
      return {
        spec: m,
        x: pt.x,
        y: pt.y,
        px,
        visible,
        opacity: Number(
          (activeAlpha * zoomFade * (surface === 'dark' ? 0.78 : 0.92)).toFixed(3)
        ),
      }
    }).filter((item) => item.visible && item.opacity > 0.015)
  }, [map, projTick, zoomLevel, isTimeMode, starterRenaissance, weights.sail, surface])

  const liveMapStatus = useMemo(() => {
    const activeConflict =
      HISTORICAL_CONFLICTS.find(
        (c) => playYear >= c.startYear - 0.3 && playYear <= c.endYear + 0.6
      ) ?? null

    let latestTown = null as (typeof HISTORICAL_TOWN_FOUNDINGS)[number] | null
    for (const tw of HISTORICAL_TOWN_FOUNDINGS) {
      if (tw.foundedYear >= 1555 && tw.foundedYear <= playYear + 0.2) {
        if (!latestTown || tw.foundedYear >= latestTown.foundedYear) {
          latestTown = tw
        }
      }
    }
    return { activeConflict, latestTown }
  }, [playYear])

  const dominantEra = useMemo(() => {
    let best = PERIOD_MAP_ERAS[0]
    let bestVal = -1
    for (const era of PERIOD_MAP_ERAS) {
      const v = weights[era.id]
      if (v > bestVal) {
        bestVal = v
        best = era
      }
    }
    return best
  }, [weights])

  if (!isTimeMode && !starterRenaissance) return null

  const renaissanceAlpha = isTimeMode ? weights.sail : 1

  return (
    <>
      {/* ===================================================================== */}
      {/* CROSS-FADING HISTORICAL CARTOGRAPHIC PATINA, SEA MONSTERS & GRATICULE */}
      {/* ===================================================================== */}
      <div
        className={`ppa-atmosphere-layer is-${surface}`}
        aria-hidden="true"
      >
        {/* Cross-fading radial period parchment / engraving / war-room color washes */}
        {PERIOD_MAP_ERAS.map((era) => {
          const op = weights[era.id]
          if (op <= 0.005) return null
          return (
            <div
              key={`wash-${era.id}`}
              className={`ppa-era-wash is-${era.id}`}
              style={{
                opacity: Number((op * (surface === 'dark' ? 0.54 : 0.86)).toFixed(3)),
                background: era.tintCss,
              }}
            />
          )
        })}

        {/* RENAISSANCE STARTER & ERA I (1555–1645): 1570 Ortelius Vellum Frame, Wind Cherubs & Georeferenced Sea Monsters */}
        {renaissanceAlpha > 0.01 && (
          <>
            <img
              src="./docs/tree/plates/renaissance-parchment-frame.jpg"
              alt=""
              className="ppa-renaissance-frame"
              style={{
                opacity: Number(
                  (renaissanceAlpha * (surface === 'dark' ? 0.24 : 0.44)).toFixed(3)
                ),
              }}
            />

            {projectedMonsters.map((pm) => (
              <img
                key={pm.spec.id}
                src={pm.spec.src}
                alt=""
                className="ppa-sea-monster"
                style={{
                  width: `${pm.px}px`,
                  height: `${pm.px}px`,
                  opacity: pm.opacity,
                  transform: `translate3d(${pm.x.toFixed(1)}px, ${pm.y.toFixed(1)}px, 0) translate(-50%, -50%)${
                    pm.spec.flipX ? ' scaleX(-1)' : ''
                  }`,
                }}
              />
            ))}

            <span
              className="ppa-renaissance-fineprint"
              style={{ opacity: Number((renaissanceAlpha * 0.56).toFixed(3)) }}
            >
              AI-generated Renaissance cartographic illustrations
            </span>
          </>
        )}

        {/* ERA I (1555–1645): Subtle Deckled Double Parchment Neatline (compass rose & rhumb lines live in renaissance-parchment-frame.jpg!) */}
        {weights.sail > 0.01 && (
          <svg
            className="ppa-svg-overlay"
            viewBox="0 0 1600 900"
            preserveAspectRatio="none"
            style={{ opacity: Number((weights.sail * (surface === 'dark' ? 0.42 : 0.55)).toFixed(3)) }}
          >
            <rect
              x={16}
              y={16}
              width={1568}
              height={868}
              fill="none"
              stroke="#7A512D"
              strokeWidth={1.6}
              opacity={0.42}
            />
            <rect
              x={23}
              y={23}
              width={1554}
              height={854}
              fill="none"
              stroke="#7A512D"
              strokeWidth={0.75}
              opacity={0.32}
            />
          </svg>
        )}

        {/* ERA II (1646–1789): Colonial Copperplate Latitude/Longitude Degree Survey Frame */}
        {weights.colonial > 0.01 && (
          <svg
            className="ppa-svg-overlay"
            viewBox="0 0 1600 900"
            preserveAspectRatio="none"
            style={{ opacity: Number((weights.colonial * (surface === 'dark' ? 0.52 : 0.72)).toFixed(3)) }}
          >
            {/* Copperplate Survey Graticule Parallels & Meridians */}
            {[180, 340, 500, 660].map((y, i) => (
              <g key={`lat-${y}`}>
                <line
                  x1={22}
                  y1={y}
                  x2={1578}
                  y2={y}
                  stroke="#645036"
                  strokeWidth={0.65}
                  strokeDasharray="6 8"
                  opacity={0.3}
                />
                <text
                  x={32}
                  y={y - 5}
                  fill="#5A462E"
                  fontSize="9.5"
                  fontFamily="Georgia, serif"
                  opacity={0.58}
                >
                  {55 - i * 10}° N. Lat.
                </text>
              </g>
            ))}
            {[280, 560, 840, 1120, 1380].map((x, i) => (
              <g key={`lng-${x}`}>
                <line
                  x1={x}
                  y1={22}
                  x2={x}
                  y2={878}
                  stroke="#645036"
                  strokeWidth={0.65}
                  strokeDasharray="6 8"
                  opacity={0.28}
                />
                <text
                  x={x + 6}
                  y={868}
                  fill="#5A462E"
                  fontSize="9.5"
                  fontFamily="Georgia, serif"
                  opacity={0.55}
                >
                  {90 - i * 20}° W.
                </text>
              </g>
            ))}
            {/* Alternating Black/Ivory Degree Scale Neatline Border */}
            <rect
              x={14}
              y={14}
              width={1572}
              height={872}
              fill="none"
              stroke="#5A462E"
              strokeWidth={3.5}
              strokeDasharray="18 18"
              opacity={0.36}
            />
            <rect
              x={14}
              y={14}
              width={1572}
              height={872}
              fill="none"
              stroke="#5A462E"
              strokeWidth={1}
              opacity={0.45}
            />
          </svg>
        )}

        {/* ERA III (1790–1899): 19th-Century Colton Steel-Engraved Railroad & River Atlas Border */}
        {weights.steel > 0.01 && (
          <svg
            className="ppa-svg-overlay"
            viewBox="0 0 1600 900"
            preserveAspectRatio="none"
            style={{ opacity: Number((weights.steel * (surface === 'dark' ? 0.5 : 0.72)).toFixed(3)) }}
          >
            <rect
              x={14}
              y={14}
              width={1572}
              height={872}
              fill="none"
              stroke="#35586C"
              strokeWidth={1.4}
              opacity={0.42}
            />
            <rect
              x={20}
              y={20}
              width={1560}
              height={860}
              fill="none"
              stroke="#35586C"
              strokeWidth={3}
              strokeDasharray="2 7"
              opacity={0.38}
            />
            <rect
              x={26}
              y={26}
              width={1548}
              height={848}
              fill="none"
              stroke="#35586C"
              strokeWidth={0.8}
              opacity={0.34}
            />
          </svg>
        )}

        {/* ERA IV (1900–1965): Mid-Century Naval Ordnance & Aviation Plotting Grid + Range Rings */}
        {weights.midcentury > 0.01 && (
          <svg
            className="ppa-svg-overlay"
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            style={{ opacity: Number((weights.midcentury * (surface === 'dark' ? 0.48 : 0.62)).toFixed(3)) }}
          >
            <g transform="translate(800, 450)" stroke="#3D5E59" fill="none">
              <circle r={190} strokeWidth={0.7} strokeDasharray="4 6" opacity={0.32} />
              <circle r={370} strokeWidth={0.7} strokeDasharray="4 6" opacity={0.26} />
              <circle r={560} strokeWidth={0.7} strokeDasharray="4 6" opacity={0.2} />
              <line x1={-24} y1={0} x2={24} y2={0} strokeWidth={0.9} opacity={0.35} />
              <line x1={0} y1={-24} x2={0} y2={24} strokeWidth={0.9} opacity={0.35} />
            </g>
            <rect
              x={16}
              y={16}
              width={1568}
              height={868}
              fill="none"
              stroke="#3D5E59"
              strokeWidth={1.1}
              opacity={0.35}
            />
          </svg>
        )}
      </div>

      {/* ===================================================================== */}
      {/* CROSS-FADING HISTORICAL PERIOD ARTWORK CARTOUCHE CARD (OPTIONAL)      */}
      {/* ===================================================================== */}
      {!hideFloatingCartouche && (
      <aside
        className={`ppa-cartouche-card is-${surface} ${cartoucheMinimized ? 'is-minimized' : ''}`}
        style={{ '--ppa-accent': dominantEra.accentHex } as React.CSSProperties}
        onClick={(e) => e.stopPropagation()}
      >
        {cartoucheMinimized ? (
          <button
            type="button"
            className="ppa-cartouche-pill"
            onClick={() => setCartoucheMinimized(false)}
            title="Show historical period artwork cartouche"
          >
            <span className="ppa-pill-dot" style={{ background: dominantEra.accentHex }} />
            <span className="ppa-pill-era">{dominantEra.romanLabel}</span>
            <span className="ppa-pill-title">{dominantEra.eraTitle}</span>
          </button>
        ) : (
          <div className="ppa-cartouche-inner">
            <div className="ppa-art-stack">
              {PERIOD_MAP_ERAS.map((era) => {
                const op = weights[era.id]
                return (
                  <img
                    key={`art-${era.id}`}
                    src={era.artUrl}
                    alt={era.eraTitle}
                    className="ppa-art-img"
                    style={{ opacity: Number(op.toFixed(3)) }}
                    onClick={() => onOpenDoc?.(era.docId)}
                  />
                )
              })}
              <button
                type="button"
                className="ppa-min-btn"
                onClick={() => setCartoucheMinimized(true)}
                title="Minimize period artwork card"
                aria-label="Minimize period artwork card"
              >
                −
              </button>
              <span className="ppa-ai-fineprint">AI-generated period illustration</span>
            </div>
            <div className="ppa-meta">
              <div className="ppa-roman">{dominantEra.romanLabel}</div>
              <div className="ppa-title">{dominantEra.eraTitle}</div>
              <div className="ppa-note">{dominantEra.cartographyNote}</div>
              {liveMapStatus.activeConflict && (
                <button
                  type="button"
                  onClick={() => onSelectPerson?.(liveMapStatus.activeConflict!.primaryPersonId)}
                  style={{
                    marginTop: 6,
                    width: '100%',
                    textAlign: 'left',
                    appearance: 'none',
                    border: '1px solid rgba(181, 52, 38, 0.36)',
                    background: 'rgba(181, 52, 38, 0.1)',
                    color: 'inherit',
                    borderRadius: 7,
                    padding: '3.5px 7px',
                    fontSize: 10,
                    fontWeight: 700,
                    lineHeight: 1.25,
                    cursor: 'pointer',
                  }}
                  title={liveMapStatus.activeConflict.ancestorNote}
                >
                  ⚔ {liveMapStatus.activeConflict.title}
                </button>
              )}
              {liveMapStatus.latestTown && (
                <button
                  type="button"
                  onClick={() => onSelectPerson?.(liveMapStatus.latestTown!.primaryPersonId)}
                  style={{
                    marginTop: 4,
                    width: '100%',
                    textAlign: 'left',
                    appearance: 'none',
                    border: '1px solid rgba(186, 122, 34, 0.34)',
                    background: 'rgba(186, 122, 34, 0.09)',
                    color: 'inherit',
                    borderRadius: 7,
                    padding: '3.5px 7px',
                    fontSize: 10,
                    fontWeight: 600,
                    lineHeight: 1.25,
                    cursor: 'pointer',
                  }}
                  title={liveMapStatus.latestTown.familySignificance}
                >
                  ✦ Town Added: <strong>{liveMapStatus.latestTown.name}</strong> ({liveMapStatus.latestTown.foundedYear})
                </button>
              )}
            </div>
          </div>
        )}
      </aside>
      )}
    </>
  )
}

export function PlacesEraSidebarCard({
  playYear,
  surface,
  milestoneHeadline,
  onOpenDoc,
  onSelectPerson,
}: {
  playYear: number
  surface: 'paper' | 'dark'
  milestoneHeadline: string
  onOpenDoc?: (docId: string) => void
  onSelectPerson?: (personId: string) => void
}) {
  const weights = useMemo(() => computePeriodEraWeights(playYear), [playYear])

  const dominantEra = useMemo(() => {
    let best = PERIOD_MAP_ERAS[0]
    let bestVal = -1
    for (const era of PERIOD_MAP_ERAS) {
      const v = weights[era.id]
      if (v > bestVal) {
        bestVal = v
        best = era
      }
    }
    return best
  }, [weights])

  const liveMapStatus = useMemo(() => {
    const activeConflict =
      HISTORICAL_CONFLICTS.find(
        (c) => playYear >= c.startYear - 0.3 && playYear <= c.endYear + 0.6
      ) ?? null

    let latestTown = null as (typeof HISTORICAL_TOWN_FOUNDINGS)[number] | null
    for (const tw of HISTORICAL_TOWN_FOUNDINGS) {
      if (tw.foundedYear >= 1555 && tw.foundedYear <= playYear + 0.2) {
        if (!latestTown || tw.foundedYear >= latestTown.foundedYear) {
          latestTown = tw
        }
      }
    }
    return { activeConflict, latestTown }
  }, [playYear])

  return (
    <section
      className={`utv-psb-era-card is-${surface}`}
      style={{ '--ppa-accent': dominantEra.accentHex } as React.CSSProperties}
    >
      <div
        className="utv-psb-era-art"
        role="button"
        tabIndex={0}
        title="Open full-resolution period illustration in archive viewer"
        onClick={() => onOpenDoc?.(dominantEra.docId)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpenDoc?.(dominantEra.docId)
          }
        }}
      >
        {PERIOD_MAP_ERAS.map((era) => (
          <img
            key={`sb-art-${era.id}`}
            src={era.artUrl}
            alt={era.eraTitle}
            className="ppa-art-img"
            style={{ opacity: Number(weights[era.id].toFixed(3)) }}
          />
        ))}
        <span className="utv-psb-era-pill">{dominantEra.romanLabel}</span>
        <span className="ppa-ai-fineprint">AI-generated period illustration</span>
      </div>

      <div className="utv-psb-era-body">
        <div className="utv-psb-era-title">{dominantEra.eraTitle}</div>
        <p className="utv-psb-milestone">{milestoneHeadline}</p>

        {(liveMapStatus.activeConflict || liveMapStatus.latestTown) && (
          <div className="utv-psb-era-badges">
            {liveMapStatus.activeConflict && (
              <button
                type="button"
                className="utv-psb-status-btn is-conflict"
                onClick={() => onSelectPerson?.(liveMapStatus.activeConflict!.primaryPersonId)}
                title={liveMapStatus.activeConflict.ancestorNote}
              >
                <span>⚔ {liveMapStatus.activeConflict.title}</span>
                <span className="utv-psb-status-arrow">→</span>
              </button>
            )}
            {liveMapStatus.latestTown && (
              <button
                type="button"
                className="utv-psb-status-btn is-town"
                onClick={() => onSelectPerson?.(liveMapStatus.latestTown!.primaryPersonId)}
                title={liveMapStatus.latestTown.familySignificance}
              >
                <span>
                  ✦ Town Added:{' '}
                  <strong>{resolveHistoricalTownName(liveMapStatus.latestTown, playYear)}</strong> (
                  {liveMapStatus.latestTown.foundedYear})
                </span>
                <span className="utv-psb-status-arrow">→</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
