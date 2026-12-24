import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { getPersonFirstName, getPersonSurname, getSurnameHex } from '../data/familySurnameColors'
import { getPersonVisual } from '../data/familyTreeDocs'
import { PEOPLE_MAP } from '../data/familyTreePeople'
import { getRelationshipToEgo } from '../data/familyTreeStories'
import {
  WAR_CHECK_LABEL,
  WAR_FATE_LABEL,
  WARS,
  type War,
  type WarKin,
  type WarPerson,
} from '../data/familyWars'

const A_MIN = -191
const A_MAX = 11
const FAN = A_MAX - A_MIN
const KIN_ORDER: WarKin[] = ['ancestor', 'brother', 'inlaw', 'cousin']
const KIN_HEADING: Record<WarKin, string> = {
  ancestor: 'Ancestors',
  brother: 'Their brothers, sisters and children',
  inlaw: 'By marriage',
  cousin: 'Cousins and other kin',
}

const byKin = (war: War) =>
  KIN_ORDER.flatMap((kin) => war.people.filter((p) => p.kin === kin))

/** Bigger wars get more of the fan, but the small ones still get room for their name. */
const shareOf = (war: War, even: boolean) => (even ? 1 : Math.max(5.2, war.people.length ** 0.75))

const polar = (r: number, deg: number): [number, number] => {
  const rad = (deg * Math.PI) / 180
  return [r * Math.cos(rad), r * Math.sin(rad)]
}

function wedgePath(r0: number, r1: number, a0: number, a1: number): string {
  const pt = (r: number, a: number) => polar(r, a).map((n) => n.toFixed(2)).join(' ')
  const large = a1 - a0 > 180 ? 1 : 0
  return `M ${pt(r1, a0)} A ${r1} ${r1} 0 ${large} 1 ${pt(r1, a1)} L ${pt(r0, a1)} A ${r0} ${r0} 0 ${large} 0 ${pt(r0, a0)} Z`
}

function arcPath(r: number, a0: number, a1: number): string {
  const pt = (a: number) => polar(r, a).map((n) => n.toFixed(2)).join(' ')
  return `M ${pt(a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(a1)}`
}

/** The box around a slice, so its art can cover it */
function sliceBox(r0: number, r1: number, a0: number, a1: number) {
  const angles = [a0, a1, ...[-180, -90, 0].filter((a) => a > a0 && a < a1)]
  const pts = angles.flatMap((a) => [polar(r0, a), polar(r1, a)])
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y }
}

/** The part of a slice between the names and the edges of the stage, where its art shows clear */
function openArtBox(r0: number, a0: number, a1: number, left: number, top: number, bottom: number) {
  const toEdge = (deg: number) => {
    const [x, y] = polar(1, deg)
    return Math.min(left / Math.max(1e-6, Math.abs(x)), (y < 0 ? top : bottom) / Math.max(1e-6, Math.abs(y)))
  }
  const corner = (Math.atan2(top, left) * 180) / Math.PI
  const angles = [a0, a1, ...[-180, corner - 180, -90, -corner, 0].filter((a) => a > a0 && a < a1)]
  const pts = angles.flatMap((a) => [polar(r0, a), polar(toEdge(a), a)])
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y }
}

/** The name, then a shorter one with an initial for cells too tight for it */
const cellLabels = (p: WarPerson) => {
  const name = p.label ?? p.name
  const mark = p.fate?.includes('died') ? ' †' : ''
  return [name + mark, name.replace(/^(\S)\S*\s+(?=\S)/, '$1. ') + mark]
}

interface Cell {
  person: WarPerson
  r0: number
  r1: number
  a0: number
  a1: number
}

/** Fill one war's slice with its people, nearest kin closest to the middle. */
function layoutCells(people: WarPerson[], rings: number, r0: number, r1: number, a0: number, a1: number): Cell[] {
  const depth = (r1 - r0) / rings
  const mids = Array.from({ length: rings }, (_, i) => r0 + depth * (i + 0.5))
  const total = mids.reduce((a, b) => a + b, 0)
  const cells: Cell[] = []
  let used = 0
  let reach = 0
  mids.forEach((mid, i) => {
    reach += mid
    const upTo = i === rings - 1 ? people.length : Math.round((people.length * reach) / total)
    const row = people.slice(used, upTo)
    used = upTo
    const step = (a1 - a0) / Math.max(1, row.length)
    row.forEach((person, j) =>
      cells.push({
        person,
        r0: r0 + depth * i,
        r1: r0 + depth * (i + 1),
        a0: a0 + step * j,
        a1: a0 + step * (j + 1),
      })
    )
  })
  return cells
}

/** The largest type a cell can hold, and whether it reads along the ring or outward. */
function fitLabel(c: Cell, max: number): { text: string; size: number; along: boolean } {
  const [full, short] = cellLabels(c.person)
  const fit = fitText(c, full, max)
  return fit.size >= Math.min(max, 8.8) ? { text: full, ...fit } : { text: short, ...fitText(c, short, max) }
}

function fitText(c: Cell, text: string, max: number): { size: number; along: boolean } {
  const chars = text.length * 0.54
  const arc = (((c.a1 - c.a0) * Math.PI) / 180) * ((c.r0 + c.r1) / 2)
  const depth = c.r1 - c.r0
  const outward = Math.min((depth - 8) / chars, arc * 0.7, max)
  const along = Math.min((arc * 0.86) / chars, depth * 0.5, max)
  return along >= outward ? { size: along, along: true } : { size: outward, along: false }
}

/** How many rings make the names in this slice easiest to read. */
function bestRings(people: WarPerson[], r0: number, r1: number, span: number, max: number): number {
  let best = 1
  let bestSize = 0
  for (let rings = 1; rings <= Math.min(6, people.length); rings++) {
    const cells = layoutCells(people, rings, r0, r1, 0, span)
    if (cells.some((c) => c.r1 <= c.r0)) continue
    const sizes = cells.map((c) => fitText(c, cellLabels(c.person)[0], max).size).sort((a, b) => a - b)
    const size = sizes[Math.floor(sizes.length * 0.15)]
    if (size > bestSize + 0.2) {
      best = rings
      bestSize = size
    }
  }
  return best
}

export function WarsFan({
  egoPersonId,
  liveAvatarByPersonId,
  surface,
  warId,
  onOpenWar,
  onSelectPerson,
  onOpenDoc,
}: {
  egoPersonId: string
  liveAvatarByPersonId?: Record<string, string>
  surface: 'paper' | 'dark'
  warId: string | null
  onOpenWar: (warId: string | null) => void
  onSelectPerson: (personId: string) => void
  onOpenDoc: (docId: string) => void
}) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [picked, setPicked] = useState<string | null>(null)
  const [hover, setHover] = useState<{ person: WarPerson; x: number; y: number } | null>(null)

  const openWar = WARS.find((w) => w.id === warId) ?? null
  const ego = PEOPLE_MAP[egoPersonId]

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The open war's share of the fan, from 0 (all wars) to 1 (only this one)
  const [opening, setOpening] = useState<{ id: string | null; t: number }>({ id: warId, t: warId ? 1 : 0 })
  const openingRef = useRef(opening)
  useEffect(() => {
    openingRef.current = opening
  }, [opening])
  useEffect(() => {
    const target = warId ? 1 : 0
    const id = warId ?? openingRef.current.id
    const from = openingRef.current.id === id ? openingRef.current.t : 0
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const began = performance.now()
    let frame = 0
    const step = (now: number) => {
      const p = still ? 1 : Math.min(1, Math.max(0, (now - began) / 420))
      const eased = 1 - (1 - p) ** 3
      setOpening({ id, t: from + (target - from) * eased })
      if (p < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [warId])

  useEffect(() => {
    if (!warId) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenWar(null)
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [warId, onOpenWar])

  // Bring the picked person's row into view in the list, without moving anything else
  useEffect(() => {
    const row = picked && panelRef.current?.querySelector(`[data-person="${picked}"]`)
    if (row) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    else panelRef.current?.scrollTo({ top: 0 })
  }, [picked, warId])

  const pick = useCallback(
    (war: War, person: WarPerson) => {
      setHover(null)
      setPicked(person.id)
      if (war.id !== warId) onOpenWar(war.id)
    },
    [warId, onOpenWar]
  )
  const showWar = (id: string | null) => {
    setHover(null)
    setPicked(null)
    onOpenWar(id)
  }

  // "Your 5th-Great-Grandfather" when it holds for the person at the center, the written-out relation otherwise
  const relationOf = (p: WarPerson) => {
    const toEgo = p.personId ? getRelationshipToEgo(egoPersonId, p.personId) : ''
    const own = p.kin === 'ancestor' && /^Your [^(]+$/.test(toEgo)
    return own ? toEgo : (p.relation ?? toEgo)
  }

  const small = size.w > 0 && size.w < 620
  // The names take as much of the stage as they can, and each war's art carries on past them to its edges
  const namesOut = Math.max(50, Math.min(size.w * (small ? 0.41 : 0.43), (size.h - 14) / 1.315))
  const R = namesOut / (small ? 0.82 : 0.86)
  const below = small ? namesOut * 0.191 + 8 : Math.max(namesOut * 0.191 + 14, namesOut * 0.112 + 62)
  const above = size.h - below
  const edge = Math.hypot(size.w, size.h)
  const { id: movingId, t } = opening
  const settled = t === 0 || t === 1
  const bandIn = R * (small ? 0.17 : 0.12)
  const bandOut = R * (small ? 0.58 - 0.29 * t : 0.3 - 0.08 * t)
  const maxType = small ? 13 : Math.max(12.5, Math.min(18, namesOut / 48)) + 4 * t

  const slices = useMemo(() => {
    const shares = WARS.map((w) => shareOf(w, small) * (w.id === movingId ? 1 : 1 - t))
    const total = shares.reduce((a, b) => a + b, 0)
    return WARS.reduce<{ war: War; a0: number; a1: number }[]>((out, war, i) => {
      const a0 = out.length ? out[out.length - 1].a1 : A_MIN
      out.push({ war, a0, a1: a0 + (FAN * shares[i]) / total })
      return out
    }, []).filter((s) => s.a1 - s.a0 > 0.05)
  }, [movingId, t, small])

  const paper = surface === 'paper'
  const ink = paper ? '#221E1A' : '#F3F0E8'
  const gap = paper ? '#F7F4EC' : '#131210'
  const base = paper ? [246, 242, 234] : [28, 26, 24]
  const cellFill = (p: WarPerson, lit: boolean) => {
    const hex = getSurnameHex(p.surname)
    const keep = lit ? 1 : 1 - (paper ? 0.24 : 0.18)
    const mix = [1, 3, 5].map((i, n) =>
      Math.round(parseInt(hex.slice(i, i + 2), 16) * keep + base[n] * (1 - keep))
    )
    return `rgb(${mix.join(',')})`
  }

  const avatar =
    ego && (liveAvatarByPersonId?.[ego.id] ?? getPersonVisual(ego.id, ego.branch, ego.gen).imageUrl)
  const medal = bandIn * 0.8

  return (
    <div className={`tb-tree-shell wars is-${surface} ${openWar ? 'has-war' : ''}`}>
      <div className="wars-stage" ref={stageRef}>
        {size.w > 0 && (
          <svg
            width={size.w}
            height={size.h}
            viewBox={`${-size.w / 2} ${-above} ${size.w} ${size.h}`}
            role="group"
            aria-label="The wars our family was in"
          >
            {slices.map(({ war, a0, a1 }, i) => {
              const people = byKin(war)
              const rings = bestRings(people, bandOut, namesOut, a1 - a0, maxType)
              const cells = layoutCells(people, rings, bandOut, namesOut, a0, a1)
              const readable = !small || cells.every((c) => fitLabel(c, maxType).size >= 7.6)
              const mid = (a0 + a1) / 2
              const isOpen = war.id === movingId && t > 0.5
              const artBox = openArtBox(namesOut, a0, a1, size.w / 2, above, below)
              const bandMid = (bandIn + bandOut) / 2
              const arc = (((a1 - a0) * Math.PI) / 180) * bandMid
              const lineSize = small ? 11 : Math.min(15, arc * 0.4, (bandOut - bandIn) / 6)
              const [lx, ly] = polar(bandMid, mid)
              return (
                <g key={war.id}>
                  <clipPath id={`wars-under-${war.id}`}>
                    <path d={wedgePath(bandOut, namesOut, a0, a1)} />
                  </clipPath>
                  <clipPath id={`wars-art-${war.id}`}>
                    <path d={wedgePath(namesOut, edge, a0, a1)} />
                  </clipPath>
                  {[
                    // An open war is one big picture. Side by side, each slice shows its picture whole, past the names.
                    { part: 'under', box: isOpen ? artBox : sliceBox(bandOut, namesOut, a0, a1) },
                    { part: 'art', box: artBox },
                  ].map(({ part, box }) => (
                    <image
                      key={part}
                      className="wars-art"
                      href={`./docs/tree/wars/${war.id}.webp`}
                      {...box}
                      preserveAspectRatio={`${war.artSide === 'right' ? 'xMax' : 'xMid'}YMin slice`}
                      clipPath={`url(#wars-${part}-${war.id})`}
                    />
                  ))}
                  <path
                    d={wedgePath(bandOut, edge, a0, a1)}
                    fill="transparent"
                    stroke={gap}
                    strokeWidth={small ? 1.5 : 3}
                    style={{ cursor: 'pointer' }}
                    onClick={() => showWar(war.id === warId ? null : war.id)}
                  />
                  <g
                    className="wars-band"
                    role="button"
                    tabIndex={0}
                    aria-label={`${war.title}, ${war.years}`}
                    onClick={() => showWar(war.id === warId ? null : war.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') showWar(war.id === warId ? null : war.id)
                    }}
                  >
                    <path
                      d={wedgePath(bandIn, bandOut, a0, a1)}
                      fill={paper ? (i % 2 ? '#E2D9C7' : '#EAE3D4') : i % 2 ? '#2E2A25' : '#37322C'}
                      stroke={gap}
                      strokeWidth={1.5}
                    />
                    {isOpen ? (
                      <>
                        <path id="wars-title-arc" d={arcPath(bandMid - 5, a0, a1)} fill="none" />
                        <text className="wars-title" fill={ink} fontSize={Math.min(22, (bandOut - bandIn) * 0.42)}>
                          <textPath href="#wars-title-arc" startOffset="50%" textAnchor="middle">
                            {war.title.length > 24 ? war.short.join(' ') : war.title}
                          </textPath>
                        </text>
                      </>
                    ) : (
                      settled && (
                        <text
                          className="wars-title"
                          fill={ink}
                          fontSize={lineSize}
                          textAnchor="middle"
                          dominantBaseline="central"
                          transform={`translate(${lx} ${ly}) rotate(${mid < -90 ? mid + 180 : mid})`}
                        >
                          {war.short.map((line, n) => (
                            <tspan key={line} x={0} y={(n - (war.short.length - 1) / 2) * lineSize * 1.1}>
                              {line}
                            </tspan>
                          ))}
                        </text>
                      )
                    )}
                  </g>

                  {cells.map((c) => {
                    const { person } = c
                    const { text, size: type, along } = fitLabel(c, maxType)
                    const cMid = (c.a0 + c.a1) / 2
                    const [tx, ty] = polar((c.r0 + c.r1) / 2, cMid)
                    const turn = along ? cMid + 90 : cMid < -90 ? cMid + 180 : cMid
                    const lit = picked === person.id || hover?.person.id === person.id
                    const inset = ((1.8 / c.r0) * 180) / Math.PI
                    return (
                      <g
                        key={person.id}
                        className="wars-cell"
                        style={{ opacity: picked && warId && !lit ? 0.62 : 1 }}
                        onClick={() => pick(war, person)}
                        onMouseMove={(e) => setHover({ person, x: e.clientX, y: e.clientY })}
                        onMouseLeave={() => setHover(null)}
                      >
                        <path
                          d={wedgePath(c.r0, c.r1, c.a0, c.a1)}
                          fill={cellFill(person, lit)}
                          fillOpacity={lit ? 1 : 0.76}
                          stroke={gap}
                          strokeWidth={small ? 0.5 : 1.2}
                        />
                        {person.check === 'unproven' && settled && c.a1 - c.a0 > inset * 3 && (
                          <path
                            d={wedgePath(c.r0 + 2, c.r1 - 2, c.a0 + inset, c.a1 - inset)}
                            fill="none"
                            stroke={paper ? '#362415' : '#FFE8B8'}
                            strokeWidth={1.1}
                            strokeDasharray="2 2.4"
                            strokeLinecap="round"
                          />
                        )}
                        {person.crown && (
                          <path
                            d={arcPath(c.r1 - 3, c.a0 + inset, c.a1 - inset)}
                            fill="none"
                            stroke={paper ? '#A3231F' : '#F0645A'}
                            strokeWidth={small ? 2 : 3.5}
                          />
                        )}
                        {settled && readable && (
                          <text
                            className="tb-wedge-label"
                            fill={ink}
                            fontSize={type}
                            fontWeight={500}
                            textAnchor="middle"
                            dominantBaseline="central"
                            transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${turn.toFixed(2)})`}
                          >
                            {text}
                          </text>
                        )}
                      </g>
                    )
                  })}
                </g>
              )
            })}

            {ego && avatar && (
              <g
                className="wars-medal"
                onClick={() => (warId ? showWar(null) : onSelectPerson(ego.id))}
                role="button"
                aria-label={warId ? 'Back to all wars' : ego.name}
              >
                <clipPath id="wars-medal-clip">
                  <circle r={medal * 0.88} />
                </clipPath>
                <circle
                  r={medal}
                  fill={paper ? '#FFFFFF' : '#1E1C19'}
                  stroke={getSurnameHex(getPersonSurname(ego))}
                  strokeWidth={small ? 2 : 3}
                />
                <image
                  href={avatar}
                  x={-medal * 0.88}
                  y={-medal * 0.88}
                  width={medal * 1.76}
                  height={medal * 1.76}
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#wars-medal-clip)"
                />
                {!small && (
                  <text y={medal + 19} textAnchor="middle" fill={ink} className="wars-medal-name">
                    {warId ? 'All wars' : getPersonFirstName(ego)}
                  </text>
                )}
              </g>
            )}
          </svg>
        )}
        {!small && (
          <p className="wars-key">
            Dotted: not proven. †: died in service. Red edge: fought for the British.
          </p>
        )}
      </div>

      {(openWar || small) && (
        <div className="wars-panel" ref={panelRef}>
          {openWar ? (
            <>
              <button type="button" className="wars-back" onClick={() => showWar(null)}>
                ‹ All wars
              </button>
              <h2>{openWar.title}</h2>
              <p className="wars-years">{openWar.years}</p>
              <p className="wars-intro">{openWar.intro}</p>
              {KIN_ORDER.map((kin) => {
                const group = openWar.people.filter((p) => p.kin === kin)
                if (!group.length) return null
                return (
                  <section key={kin}>
                    <h3>{KIN_HEADING[kin]}</h3>
                    {group.map((p) => (
                      <WarRow
                        key={p.id}
                        person={p}
                        relation={relationOf(p)}
                        open={picked === p.id}
                        onToggle={() => setPicked(picked === p.id ? null : p.id)}
                        onSelectPerson={onSelectPerson}
                        onOpenDoc={onOpenDoc}
                      />
                    ))}
                  </section>
                )
              })}
              <p className="wars-line wars-credit">Behind the names: {openWar.art}</p>
              <nav className="wars-next" aria-label="Other wars">
                {[-1, 1].map((d) => {
                  const next = WARS[WARS.indexOf(openWar) + d]
                  return next ? (
                    <button key={d} type="button" onClick={() => showWar(next.id)}>
                      {d < 0 ? `‹ ${next.title}` : `${next.title} ›`}
                    </button>
                  ) : (
                    <span key={d} />
                  )
                })}
              </nav>
            </>
          ) : (
            <>
              {WARS.map((w) => (
                <button key={w.id} type="button" className="wars-pick" onClick={() => showWar(w.id)}>
                  <span>{w.title}</span>
                  <span className="wars-years">{w.years}</span>
                </button>
              ))}
            </>
          )}
          {small && (
            <p className="wars-key">
              Dotted: not proven. †: died in service. Red edge: fought for the British.
            </p>
          )}
        </div>
      )}

      {hover && settled && (
        <div
          className="tb-hover-card"
          style={{
            left: 0,
            top: 0,
            transform: `translate3d(${Math.min(window.innerWidth - 310, hover.x + 18)}px, ${Math.min(window.innerHeight - 150, Math.max(72, hover.y - 24))}px, 0)`,
          }}
        >
          <div className="tb-hover-name">{hover.person.name}</div>
          <div className="tb-hover-meta">{relationOf(hover.person)}</div>
          <div className="tb-hover-meta">{hover.person.service}</div>
        </div>
      )}
    </div>
  )
}

function WarRow({
  person: p,
  relation,
  open,
  onToggle,
  onSelectPerson,
  onOpenDoc,
}: {
  person: WarPerson
  relation: string
  open: boolean
  onToggle: () => void
  onSelectPerson: (personId: string) => void
  onOpenDoc: (docId: string) => void
}) {
  const pageId = p.personId ?? p.viaId
  const page = pageId ? PEOPLE_MAP[pageId] : undefined
  const fate = p.fate?.map((f) => WAR_FATE_LABEL[f]).join(', ')
  return (
    <div className={`wars-row ${open ? 'is-open' : ''}`} data-person={p.id}>
      <button type="button" className="wars-row-head" aria-expanded={open} onClick={onToggle}>
        <i style={{ background: getSurnameHex(p.surname) }} />
        <span>
          <b>
            {p.name}
            {p.fate?.includes('died') ? ' †' : ''}
          </b>
          {p.years && <span className="wars-years"> {p.years}</span>}
          <span className="wars-line">{relation}</span>
          <span className="wars-line">
            {p.service}
            {p.check === 'unproven' ? ' (not proven)' : ''}
          </span>
        </span>
      </button>
      {open && (
        <div className="wars-row-body">
          <p>{p.story}</p>
          {fate && <p className="wars-line">{fate}.</p>}
          <p className="wars-line">
            Source: {p.source}. {WAR_CHECK_LABEL[p.check]}.
          </p>
          <p className="wars-links">
            {page && (
              <button type="button" onClick={() => onSelectPerson(page.id)}>
                {p.personId ? 'Full page' : `${page.name}’s page`}
              </button>
            )}
            {p.docId && (
              <button type="button" onClick={() => onOpenDoc(p.docId!)}>
                See the record
              </button>
            )}
          </p>
        </div>
      )}
    </div>
  )
}

export default WarsFan
