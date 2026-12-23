import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  computeHistoricalFade,
  HISTORICAL_CONFLICTS,
  HISTORICAL_TOWN_FOUNDINGS,
  resolveHistoricalTownName,
  type HistoricalConflictSpec,
  type HistoricalTownFoundingSpec,
} from '../data/familyHistoricalMapData'
import {
  OPEN_BOOK_EPOCH_SPREADS,
  OPEN_BOOK_HEIGHT,
  OPEN_BOOK_SPINE_X,
  OPEN_BOOK_WIDTH,
  projectLatLngToOpenBook,
  resolveOpenBookSpreadPair,
} from '../data/familyOpenBookEpochs'
import type { PersonPortraitTrack } from '../data/familyTimelapseRoutes'
import {
  PlacesTimelapseOverlay,
  type CustomBookViewport,
  type OverlayHubInput,
  type TimelapseClarityLens,
} from './PlacesTimelapseOverlay'

export interface StaticBookHubItem {
  id: string
  label: string
  lat: number
  lng: number
  totalRecords: number
}

export interface PlacesOpenBookStageProps {
  surface: 'paper' | 'dark'
  isTimeMode: boolean
  playYear: number
  starterSpreadYear?: number
  bookZoom: number
  onChangeBookZoom: (nextZoom: number) => void
  showHistoricalMarkers: boolean
  clarityLens: TimelapseClarityLens
  tracks: PersonPortraitTrack[]
  overlayHubs: OverlayHubInput[]
  staticHubs: StaticBookHubItem[]
  selectedHubId: string | null
  onSelectHub: (hubId: string) => void
  onSelectPerson: (personId: string) => void
}

export function PlacesOpenBookStage({
  surface,
  isTimeMode,
  playYear,
  starterSpreadYear = 1570,
  bookZoom,
  onChangeBookZoom,
  showHistoricalMarkers,
  clarityLens,
  tracks,
  overlayHubs,
  staticHubs,
  selectedHubId,
  onSelectHub,
  onSelectPerson,
}: PlacesOpenBookStageProps) {
  const outerRef = useRef<HTMLDivElement | null>(null)
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 1080, h: 760 })
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const [hoveredConflict, setHoveredConflict] = useState<HistoricalConflictSpec | null>(null)
  const [hoveredTown, setHoveredTown] = useState<HistoricalTownFoundingSpec | null>(null)

  const dragRef = useRef<{
    active: boolean
    startX: number
    startY: number
    origPanX: number
    origPanY: number
  }>({
    active: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  })

  // Measure available map column dynamically
  useEffect(() => {
    const el = outerRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      if (r.width > 40 && r.height > 40) {
        setStageSize({ w: r.width, h: r.height })
      }
    }
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  // Reset pan smoothly when zoom returns to 1.0x
  useEffect(() => {
    if (bookZoom <= 1.02) {
      setPanOffset({ x: 0, y: 0 })
    } else {
      setPanOffset((prev) => clampPan(prev.x, prev.y, bookZoom))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookZoom, stageSize.w, stageSize.h])

  // Compute adaptive royal-folio open-book rect so the open book fills the map column edge-to-edge
  // without dead black letterbox bars above or below while preserving 1:1 sub-pixel georeferencing!
  const bookFrame = useMemo(() => {
    const padX = stageSize.w > 900 ? 10 : 5
    const padYTop = 10
    const padYBottom = 20
    const availW = Math.max(240, stageSize.w - padX * 2)
    const availH = Math.max(180, stageSize.h - padYTop - padYBottom)

    // Allow the two-page folio to adapt smoothly between upright royal-folio (1.33:1) and wide folio (1.82:1)
    const targetAspect = Math.max(1.33, Math.min(1.82, availW / availH))
    let baseW = availW
    let baseH = baseW / targetAspect
    if (baseH > availH) {
      baseH = availH
      baseW = baseH * targetAspect
    }

    const bookW = baseW * bookZoom
    const bookH = baseH * bookZoom
    const scaleX = bookW / OPEN_BOOK_WIDTH
    const scaleY = bookH / OPEN_BOOK_HEIGHT

    const centerX = stageSize.w * 0.5 + panOffset.x
    const centerY = padYTop + availH * 0.5 + panOffset.y
    const left = centerX - bookW * 0.5
    const top = centerY - bookH * 0.5
    const spineScreenX = left + OPEN_BOOK_SPINE_X * scaleX

    return {
      baseW,
      baseH,
      scaleX,
      scaleY,
      bookW,
      bookH,
      left,
      top,
      spineScreenX,
    }
  }, [stageSize.w, stageSize.h, bookZoom, panOffset.x, panOffset.y])

  const clampPan = useCallback(
    (nx: number, ny: number, z: number) => {
      if (z <= 1.01) return { x: 0, y: 0 }
      const maxDx = Math.max(0, (bookFrame.baseW * (z - 1)) * 0.55)
      const maxDy = Math.max(0, (bookFrame.baseH * (z - 1)) * 0.55)
      return {
        x: Math.max(-maxDx, Math.min(maxDx, nx)),
        y: Math.max(-maxDy, Math.min(maxDy, ny)),
      }
    },
    [bookFrame.baseW, bookFrame.baseH]
  )

  // Mouse-wheel zoom on open book
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      const delta = e.deltaY < 0 ? 0.16 : -0.16
      const next = Math.max(1, Math.min(2.75, Number((bookZoom + delta).toFixed(2))))
      if (next !== bookZoom) {
        onChangeBookZoom(next)
      }
    },
    [bookZoom, onChangeBookZoom]
  )

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (bookZoom <= 1.02) return
      const target = e.target as HTMLElement
      if (target.closest('button')) return
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        origPanX: panOffset.x,
        origPanY: panOffset.y,
      }
      setIsDragging(true)
    },
    [bookZoom, panOffset.x, panOffset.y]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current.active) return
      const dx = e.clientX - dragRef.current.startX
      const dy = e.clientY - dragRef.current.startY
      setPanOffset(
        clampPan(dragRef.current.origPanX + dx, dragRef.current.origPanY + dy, bookZoom)
      )
    },
    [bookZoom, clampPan]
  )

  const handlePointerUp = useCallback(() => {
    if (dragRef.current.active) {
      dragRef.current.active = false
      setIsDragging(false)
    }
  }, [])

  // Active cross-fading full-art Open-Book Spread pair (100% full opacity, zero GIS overlay!)
  const effectiveYear = isTimeMode ? playYear : starterSpreadYear
  const spreadPair = useMemo(() => resolveOpenBookSpreadPair(effectiveYear), [effectiveYear])

  // Preload 4 upcoming spreads ahead of the playhead so transitions never flicker
  useEffect(() => {
    for (let k = 1; k <= 4; k++) {
      const idx = spreadPair.idxA + k
      if (idx < OPEN_BOOK_EPOCH_SPREADS.length) {
        const img = new Image()
        img.src = OPEN_BOOK_EPOCH_SPREADS[idx].src
      }
    }
  }, [spreadPair.idxA])

  // Custom book viewport projector passed directly into PlacesTimelapseOverlay
  const bookViewport = useMemo<CustomBookViewport>(() => {
    const { left, top, scaleX, scaleY, spineScreenX } = bookFrame
    return {
      width: stageSize.w,
      height: stageSize.h,
      spineX: spineScreenX,
      projectLatLng: (lat: number, lng: number) => {
        const bp = projectLatLngToOpenBook(lat, lng)
        const sx = left + bp.x * scaleX
        const sy = top + bp.y * scaleY
        const vis =
          bp.inBounds &&
          sx >= -28 &&
          sx <= stageSize.w + 28 &&
          sy >= -28 &&
          sy <= stageSize.h + 28
        return {
          x: sx,
          y: sy,
          pane: bp.pane,
          inOwnPane: vis,
        }
      },
    }
  }, [bookFrame, stageSize.w, stageSize.h])

  // Active historical conflicts & newly founded family towns on the book pages (zero polygon box clutter!)
  const bookEventsOverlay = useMemo(() => {
    if (!isTimeMode || !showHistoricalMarkers) {
      return { conflicts: [], towns: [] }
    }
    const conflicts: {
      spec: HistoricalConflictSpec
      alpha: number
      x: number
      y: number
    }[] = []
    for (const c of HISTORICAL_CONFLICTS) {
      const alpha = computeHistoricalFade(playYear, c.startYear, c.endYear, 1.2, 1.8)
      if (alpha <= 0.03) continue
      const p = bookViewport.projectLatLng(c.lat, c.lng)
      if (!p.inOwnPane) continue
      conflicts.push({ spec: c, alpha, x: p.x, y: p.y })
    }

    const towns: {
      spec: HistoricalTownFoundingSpec
      name: string
      isNewlyFounded: boolean
      x: number
      y: number
    }[] = []
    for (const tw of HISTORICAL_TOWN_FOUNDINGS) {
      if (playYear < tw.foundedYear - 0.6) continue
      const age = playYear - tw.foundedYear
      const isNewlyFounded = tw.foundedYear >= 1555 && age >= -0.4 && age <= 13
      if (!isNewlyFounded && bookZoom < 1.35) continue
      const p = bookViewport.projectLatLng(tw.lat, tw.lng)
      if (!p.inOwnPane) continue
      towns.push({
        spec: tw,
        name: resolveHistoricalTownName(tw, playYear),
        isNewlyFounded,
        x: p.x,
        y: p.y,
      })
    }
    return { conflicts, towns }
  }, [isTimeMode, showHistoricalMarkers, playYear, bookViewport, bookZoom])

  // Static All-Years Place Hubs projected directly onto the open book pages
  const projectedStaticHubs = useMemo(() => {
    if (isTimeMode) return []
    const primaryIds = new Set([
      'hub-lafayette',
      'hub-cavan',
      'hub-donegal',
      'hub-herkimer',
      'hub-nyc-harlem',
      'hub-pennsylvania',
      'hub-plymouth',
      'hub-west-virginia',
      'hub-kentucky',
      'hub-boonville-mizzou',
      'hub-kc-lees-summit',
      'hub-england',
      'hub-netherlands-france',
      'hub-germany',
    ])
    return staticHubs.map((h) => {
      const p = bookViewport.projectLatLng(h.lat, h.lng)
      return {
        hub: h,
        x: p.x,
        y: p.y,
        isSelected: h.id === selectedHubId,
        showLabel: bookZoom >= 1.25 || h.id === selectedHubId || primaryIds.has(h.id),
      }
    })
  }, [isTimeMode, staticHubs, bookViewport, bookZoom, selectedHubId])

  const effectiveOverlayZoom = bookZoom >= 1.65 ? 6 : bookZoom >= 1.2 ? 5 : 4.6

  return (
    <div
      ref={outerRef}
      className={`pob-stage is-${surface} ${bookZoom > 1.02 ? 'is-zoomable' : ''} ${
        isDragging ? 'is-dragging' : ''
      }`}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <style>{POB_STAGE_CSS}</style>

      {/* =================================================================== */}
      {/* THE OPEN HEIRLOOM ATLAS VOLUME (100% FULL-ART SPREADS, NO OVERLAY!) */}
      {/* =================================================================== */}
      <div
        className="pob-book-volume"
        style={{
          left: `${bookFrame.left.toFixed(1)}px`,
          top: `${bookFrame.top.toFixed(1)}px`,
          width: `${bookFrame.bookW.toFixed(1)}px`,
          height: `${bookFrame.bookH.toFixed(1)}px`,
        }}
      >
        {/* Base Spread A — 100% Full Opacity */}
        <img
          key={spreadPair.spreadA.src}
          src={spreadPair.spreadA.src}
          alt={spreadPair.spreadA.title}
          className="pob-spread-img is-base"
          draggable={false}
        />

        {/* Cross-Dissolving Incoming Spread B — Smooth 0 -> 1 Full-Art Dissolve */}
        {spreadPair.spreadB.src !== spreadPair.spreadA.src && spreadPair.blendT > 0.004 && (
          <img
            key={spreadPair.spreadB.src}
            src={spreadPair.spreadB.src}
            alt={spreadPair.spreadB.title}
            className="pob-spread-img is-incoming"
            style={{ opacity: Number(spreadPair.blendT.toFixed(3)) }}
            draggable={false}
          />
        )}

        {/* Tactile Book-Binding Details: Woven Headband, Tailband, Spine Stitch Shadow & Silk Bookmark Ribbon */}
        <div
          className="pob-book-spine-fx"
          style={{ left: `${((OPEN_BOOK_SPINE_X / OPEN_BOOK_WIDTH) * 100).toFixed(3)}%` }}
          aria-hidden="true"
        >
          <span className="pob-headband is-top" />
          <span className="pob-spine-crease" />
          <span className="pob-headband is-bottom" />
          <span className="pob-silk-ribbon" />
        </div>

        {/* Running Heirloom Book Folio Headers Along Top Page Margins */}
        <div
          className={`pob-folio-header is-verso ${
            spreadPair.dominant.isDarkGround ? 'is-on-dark' : ''
          }`}
          aria-hidden="true"
        >
          Folio I · North America
        </div>
        <div
          className={`pob-folio-header is-recto ${
            spreadPair.dominant.isDarkGround ? 'is-on-dark' : ''
          }`}
          aria-hidden="true"
        >
          Folio II · The Old World
        </div>
      </div>

      {/* =================================================================== */}
      {/* ALL-YEARS STATIC HUB MEDALLIONS ON THE OPEN BOOK PAGES              */}
      {/* =================================================================== */}
      {!isTimeMode && (
        <div className="pob-static-hubs-layer">
          {projectedStaticHubs.map(({ hub, x, y, isSelected, showLabel }) => {
            const sz = Math.min(
              50,
              Math.max(30, 26 + Math.round(Math.sqrt(hub.totalRecords) * 1.85))
            )
            return (
              <button
                key={hub.id}
                type="button"
                className={`pob-hub-pin ${isSelected ? 'is-selected' : ''}`}
                style={{
                  transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`,
                }}
                title={`${hub.label} (${hub.totalRecords} relatives & archival records)`}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectHub(hub.id)
                }}
              >
                <span
                  className="pob-hub-circle"
                  style={{ width: `${sz}px`, height: `${sz}px` }}
                >
                  {hub.totalRecords}
                </span>
                {showLabel && <span className="pob-hub-tag">{hub.label}</span>}
              </button>
            )
          })}
        </div>
      )}

      {/* =================================================================== */}
      {/* TIME-LAPSE HISTORICAL CONFLICTS & NEWLY FOUNDED FAMILY TOWNS        */}
      {/* =================================================================== */}
      {isTimeMode && showHistoricalMarkers && (
        <div className="pob-events-layer">
          {bookEventsOverlay.towns.map((tw) => (
            <button
              key={tw.spec.id}
              type="button"
              className={`pob-town-bloom ${tw.isNewlyFounded ? 'is-new' : ''}`}
              style={{
                transform: `translate3d(${tw.x.toFixed(1)}px, ${tw.y.toFixed(1)}px, 0) translate(-50%, -50%)`,
              }}
              onMouseEnter={() => setHoveredTown(tw.spec)}
              onMouseLeave={() => setHoveredTown((prev) => (prev?.id === tw.spec.id ? null : prev))}
              onClick={(e) => {
                e.stopPropagation()
                onSelectPerson(tw.spec.primaryPersonId)
              }}
            >
              <span className="pob-town-star">✦</span>
              {tw.isNewlyFounded && (
                <span className="pob-town-pill">
                  {tw.name} · {tw.spec.foundedYear}
                </span>
              )}
            </button>
          ))}

          {bookEventsOverlay.conflicts.map((cf) => (
            <button
              key={cf.spec.id}
              type="button"
              className="pob-conflict-pin"
              style={{
                opacity: Number(cf.alpha.toFixed(2)),
                transform: `translate3d(${cf.x.toFixed(1)}px, ${cf.y.toFixed(1)}px, 0) translate(-50%, -50%)`,
              }}
              onMouseEnter={() => setHoveredConflict(cf.spec)}
              onMouseLeave={() =>
                setHoveredConflict((prev) => (prev?.id === cf.spec.id ? null : prev))
              }
              onClick={(e) => {
                e.stopPropagation()
                onSelectPerson(cf.spec.primaryPersonId)
              }}
            >
              <span className="pob-conflict-burst">⚔</span>
              <span className="pob-conflict-pill">{cf.spec.title}</span>
            </button>
          ))}
        </div>
      )}

      {/* Hover Card for Active Historical Conflict or Newly Founded Family Town */}
      {(hoveredConflict || hoveredTown) && (
        <div className={`pob-hist-toast is-${surface}`}>
          {hoveredConflict ? (
            <>
              <div className="pob-ht-kicker">
                ⚔ {hoveredConflict.yearsLabel} · Historical Conflict
              </div>
              <div className="pob-ht-title">{hoveredConflict.title}</div>
              <div className="pob-ht-body">{hoveredConflict.ancestorNote}</div>
            </>
          ) : hoveredTown ? (
            <>
              <div className="pob-ht-kicker">
                ✦ Founded {hoveredTown.foundedYear} · {hoveredTown.foundedTag}
              </div>
              <div className="pob-ht-title">
                {resolveHistoricalTownName(hoveredTown, playYear)}
              </div>
              <div className="pob-ht-body">{hoveredTown.familySignificance}</div>
            </>
          ) : null}
        </div>
      )}

      {/* =================================================================== */}
      {/* LIVING ANCESTOR PORTRAITS, WAKES & PERIOD SHIPS ACROSS BOOK SPINE   */}
      {/* =================================================================== */}
      {isTimeMode && (
        <PlacesTimelapseOverlay
          map={null}
          bookViewport={bookViewport}
          projTick={Math.round((bookFrame.scaleX + bookFrame.scaleY) * 1000 + panOffset.x + panOffset.y)}
          surface={surface}
          zoomLevel={effectiveOverlayZoom}
          playYear={playYear}
          clarityLens={clarityLens}
          tracks={tracks}
          hubs={overlayHubs}
          selectedHubId={selectedHubId}
          hideFloatingInset
          onSelectHub={onSelectHub}
          onSelectPerson={onSelectPerson}
        />
      )}

      {/* Subtle Fine-Print Disclosure & Active Book Plate Caption (Clears Bottom-Left 5-Tab Dock!) */}
      <div className="pob-fineprint-bar" aria-hidden="true">
        <span>
          📖 {spreadPair.dominant.title} ({spreadPair.dominant.mediumTag}) · AI-generated open-book historical map spread
        </span>
      </div>
    </div>
  )
}

const POB_STAGE_CSS = `
.pob-stage {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  user-select: none;
  background: radial-gradient(
    ellipse at 50% 48%,
    #3B2D22 0%,
    #251B14 62%,
    #18110C 100%
  );
}

.pob-stage.is-dark {
  background: radial-gradient(
    ellipse at 50% 48%,
    #241D18 0%,
    #15110E 65%,
    #0C0A08 100%
  );
}

.pob-stage.is-zoomable {
  cursor: grab;
}

.pob-stage.is-dragging {
  cursor: grabbing;
}

.pob-book-volume {
  position: absolute;
  border-radius: 7px;
  box-shadow:
    0 26px 65px rgba(0, 0, 0, 0.62),
    0 8px 22px rgba(0, 0, 0, 0.45),
    0 0 0 1px rgba(212, 174, 114, 0.28);
  overflow: visible;
  will-change: transform, width, height, left, top;
}

.pob-spread-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: fill;
  border-radius: 6px;
  display: block;
  pointer-events: none;
  user-select: none;
}

.pob-spread-img.is-base {
  z-index: 1;
}

.pob-spread-img.is-incoming {
  z-index: 2;
}

/* Tactile Heirloom Book-Binding Spine Seam, Woven Headbands & Silk Bookmark Ribbon */
.pob-book-spine-fx {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 0;
  z-index: 3;
  pointer-events: none;
}

.pob-spine-crease {
  position: absolute;
  top: 1.8%;
  bottom: 1.8%;
  left: -26px;
  width: 52px;
  background: linear-gradient(
    90deg,
    rgba(30, 20, 10, 0) 0%,
    rgba(30, 20, 10, 0.08) 34%,
    rgba(22, 14, 7, 0.26) 49%,
    rgba(255, 248, 232, 0.22) 50.5%,
    rgba(24, 15, 8, 0.22) 53%,
    rgba(30, 20, 10, 0.07) 68%,
    rgba(30, 20, 10, 0) 100%
  );
}

.pob-headband {
  position: absolute;
  left: -8px;
  width: 16px;
  height: 7px;
  border-radius: 2px;
  background: repeating-linear-gradient(
    90deg,
    #8F2D22 0px,
    #8F2D22 2.5px,
    #E6C687 2.5px,
    #E6C687 5px
  );
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.55);
}

.pob-headband.is-top {
  top: -2px;
}

.pob-headband.is-bottom {
  bottom: -2px;
}

.pob-silk-ribbon {
  position: absolute;
  bottom: -18px;
  left: -4px;
  width: 9px;
  height: 24px;
  background: linear-gradient(180deg, #6E1C15 0%, #9E2B20 65%, #7C1E16 100%);
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.5);
}

.pob-folio-header {
  position: absolute;
  top: 2.3%;
  z-index: 3;
  font-family: 'Newsreader', Georgia, serif;
  font-style: italic;
  font-size: clamp(9.5px, 0.85vw, 12px);
  font-weight: 600;
  letter-spacing: 0.05em;
  color: rgba(68, 48, 28, 0.72);
  pointer-events: none;
  text-shadow: 0 1px 0 rgba(255, 250, 238, 0.55);
}

.pob-folio-header.is-on-dark {
  color: rgba(224, 236, 245, 0.78);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.75);
}

.pob-folio-header.is-verso {
  left: 24%;
  transform: translateX(-50%);
}

.pob-folio-header.is-recto {
  left: 76.5%;
  transform: translateX(-50%);
}

/* All-Years Static Hub Pins on Open Book */
.pob-static-hubs-layer,
.pob-events-layer {
  position: absolute;
  inset: 0;
  z-index: 18;
  pointer-events: none;
}

.pob-hub-pin {
  position: absolute;
  left: 0;
  top: 0;
  appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  pointer-events: auto;
}

.pob-hub-circle {
  border-radius: 50%;
  background: rgba(54, 42, 31, 0.9);
  color: #FAF6EC;
  border: 2px solid #FAF5E8;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 11.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 5px 14px rgba(15, 10, 5, 0.36);
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.pob-hub-pin:hover .pob-hub-circle,
.pob-hub-pin.is-selected .pob-hub-circle {
  transform: scale(1.14);
  background: #8E4B2A;
}

.pob-hub-tag {
  margin-top: 3px;
  padding: 1.5px 7px;
  border-radius: 999px;
  background: rgba(251, 247, 238, 0.93);
  border: 1px solid rgba(112, 84, 52, 0.34);
  color: #241B12;
  font-family: 'Libre Franklin', sans-serif;
  font-size: 10.5px;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 2px 7px rgba(0, 0, 0, 0.22);
}

/* Time-Lapse Historical Conflict & Newly Founded Town Pins */
.pob-conflict-pin,
.pob-town-bloom {
  position: absolute;
  left: 0;
  top: 0;
  appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  pointer-events: auto;
}

.pob-conflict-burst {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #9E2B20;
  color: #FFF7EC;
  border: 1.8px solid #FFF5E4;
  font-size: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 4px rgba(158, 43, 32, 0.24), 0 4px 10px rgba(0, 0, 0, 0.35);
}

.pob-conflict-pill {
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(126, 26, 18, 0.92);
  color: #FFF8EE;
  border: 1px solid rgba(255, 235, 212, 0.45);
  font-family: 'Libre Franklin', sans-serif;
  font-size: 9.8px;
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 3px 9px rgba(0, 0, 0, 0.32);
}

.pob-town-star {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #B8791E;
  color: #FFFDF7;
  border: 1.5px solid #FFFDF7;
  font-size: 9.5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 7px rgba(0, 0, 0, 0.3);
}

.pob-town-pill {
  padding: 1.5px 6.5px;
  border-radius: 999px;
  background: rgba(252, 246, 230, 0.95);
  color: #4A2F0E;
  border: 1px solid rgba(184, 121, 30, 0.55);
  font-family: 'Libre Franklin', sans-serif;
  font-size: 9.5px;
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.22);
}

.pob-hist-toast {
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 460;
  max-width: 390px;
  padding: 9px 13px;
  border-radius: 12px;
  background: rgba(251, 247, 238, 0.97);
  color: #1F1A14;
  border: 1px solid rgba(136, 96, 54, 0.42);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.38);
  font-family: 'Libre Franklin', sans-serif;
  pointer-events: none;
}

.pob-hist-toast.is-dark {
  background: rgba(22, 19, 16, 0.96);
  color: #F4EFE6;
  border-color: rgba(226, 178, 124, 0.36);
}

.pob-ht-kicker {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #9A3B26;
  margin-bottom: 2px;
}

.pob-hist-toast.is-dark .pob-ht-kicker {
  color: #E8A87C;
}

.pob-ht-title {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 14.5px;
  font-weight: 600;
  margin-bottom: 3px;
}

.pob-ht-body {
  font-size: 11.3px;
  line-height: 1.42;
  opacity: 0.88;
}

.pob-fineprint-bar {
  position: absolute;
  right: 12px;
  bottom: 3px;
  z-index: 22;
  padding: 1.5px 7px;
  border-radius: 5px;
  background: rgba(18, 13, 9, 0.54);
  color: rgba(245, 236, 220, 0.68);
  font-family: 'Libre Franklin', sans-serif;
  font-size: 8.5px;
  letter-spacing: 0.02em;
  pointer-events: none;
  max-width: calc(100% - 24px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 820px) {
  .pob-fineprint-bar {
    display: none;
  }
}
`
export default PlacesOpenBookStage
