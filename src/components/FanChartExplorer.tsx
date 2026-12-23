import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import {
  ARCHIVAL_DOCS,
  getPersonVisual,
} from '../data/familyTreeDocs'
import {
  getPersonFirstName,
  getPersonSurname,
  getPersonSurnameColor,
  getSurnameHex,
} from '../data/familySurnameColors'
import {
  getSlaveholdingCitation,
  isDocumentedSlaveholder,
  LINEAGE_PATHWAYS,
  PEOPLE,
  PEOPLE_MAP,
  type PersonNode,
} from '../data/familyTreePeople'
import {
  getChildrenOfPerson,
  getLifespanRange,
  getRelationshipToEgo,
} from '../data/familyTreeStories'

export type TreeChartStyle = 'fan' | 'generations' | 'lifespans' | 'paths'

export function isProvisionalNode(person: PersonNode): boolean {
  const ext = (person as PersonNode & { isProvisionalExtension?: boolean }).isProvisionalExtension
  if (ext) return true
  if (person.evidenceGrade === 'Lead' || person.evidenceGrade === 'Conflicted') return true
  const sc = person.confidenceScore ?? 100
  return sc >= 75 && sc < 90
}

interface FanWedge {
  key: string
  person: PersonNode
  gen: number
  a0: number // degrees
  a1: number // degrees
  r0: number
  r1: number
  quadrant: 0 | 1 | 2 | 3 // 0=FF (terracotta/sand), 1=FM (sage/emerald), 2=MF (slate/sky), 3=MM (rose/mauve)
  lineageChain: string[] // person IDs from ego up to this wedge
  // Precomputed static SVG geometry (eliminates 1,200+ trig/path rebuilds on every mousemove/zoom frame)
  wedgePathD: string
  dottedPathD: string | null
  tx: number
  ty: number
  textRot: number
  arcSpanSvg: number
  ringDepth: number
  computedFontSize: number
  questionFontSize: number
  labelText: string
  surname: string
  isProv: boolean
  isSlaveholder: boolean
  blackMarkX: number
  blackMarkY: number
  blackMarkR: number
  dottedWidth: number
  dottedDash: string
}

const EGO_SWITCHER_IDS = [
  'ryan-hicks',
  'sarah-kimbrell',
  'kelly-gerding',
  'ryan-gerding',
  'kevin-hicks',
  'cindy-hicks',
  'jack-gerding',
  'kyle-gerding',
  'nick-gerding',
  'avery-hicks',
  'carson-hicks',
  'xavier-hicks',
  'maddie-hicks',
  'bob-hicks',
  'charles-hicks',
  'les-kimbrell',
  'bill-hicks',
  'john-c-hicks',
  'mike-gerding',
  'linda-gerding',
]

function ringRadii(gen: number): [number, number] {
  // Generous inner rings for 1st names, tapering smoothly for up to 20 generations (c. 1440s)
  const table: [number, number][] = [
    [0, 54],     // 0: ego center
    [62, 112],   // 1: parents (50)
    [112, 168],  // 2: grandparents (56)
    [168, 226],  // 3: great-grandparents (58)
    [226, 282],  // 4: 2x-great (56)
    [282, 334],  // 5: 3x-great (52)
    [334, 382],  // 6: 4x-great (48)
    [382, 426],  // 7: 5x-great (44)
    [426, 468],  // 8: 6x-great (42)
    [468, 508],  // 9: 7x-great (40)
    [508, 545],  // 10: 8x-great (37)
    [545, 580],  // 11: 9x-great (35)
    [580, 613],  // 12: 10x-great (33)
    [613, 645],  // 13: 11x-great (32)
    [645, 675],  // 14: 12x-great (30)
    [675, 704],  // 15: 13x-great (29)
    [704, 732],  // 16: 14x-great (28)
    [732, 759],  // 17: 15x-great (27)
    [759, 785],  // 18: 16x-great (26)
    [785, 810],  // 19: 17x-great (25)
    [810, 834],  // 20: 18x-great (24)
  ]
  if (gen < table.length) return table[gen]
  const start = 834 + (gen - 20) * 23
  return [start, start + 23]
}

function polarToCartesian(r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180
  return [r * Math.cos(rad), r * Math.sin(rad)]
}

function describeAnnularWedge(r0: number, r1: number, a0: number, a1: number): string {
  // Enforce a subtle minimum visual angle on deep generations so 15th–20th gen spires stay crisp and clickable
  let start = a0
  let end = a1
  const span = end - start
  const minSpan = r0 > 670 ? 0.48 : r0 > 540 ? 0.55 : r0 > 430 ? 0.42 : 0
  if (minSpan > 0 && span < minSpan) {
    const mid = (start + end) / 2
    start = mid - minSpan / 2
    end = mid + minSpan / 2
  }

  const [x0Out, y0Out] = polarToCartesian(r1, start)
  const [x1Out, y1Out] = polarToCartesian(r1, end)
  const [x1In, y1In] = polarToCartesian(r0, end)
  const [x0In, y0In] = polarToCartesian(r0, start)
  const largeArc = end - start > 180 ? 1 : 0

  return [
    `M ${x0Out.toFixed(2)} ${y0Out.toFixed(2)}`,
    `A ${r1} ${r1} 0 ${largeArc} 1 ${x1Out.toFixed(2)} ${y1Out.toFixed(2)}`,
    `L ${x1In.toFixed(2)} ${y1In.toFixed(2)}`,
    `A ${r0} ${r0} 0 ${largeArc} 0 ${x0In.toFixed(2)} ${y0In.toFixed(2)}`,
    'Z',
  ].join(' ')
}

function describeInsetDottedWedge(r0: number, r1: number, a0: number, a1: number): string {
  let start = a0
  let end = a1
  const span = end - start
  const minSpan = r0 > 670 ? 0.48 : r0 > 540 ? 0.55 : r0 > 430 ? 0.42 : 0
  if (minSpan > 0 && span < minSpan) {
    const mid = (start + end) / 2
    start = mid - minSpan / 2
    end = mid + minSpan / 2
  }
  const midR = (r0 + r1) / 2
  const padR = Math.min(1.4, (r1 - r0) * 0.06)
  const padLinear = Math.min(1.1, ((end - start) * Math.PI * midR) / 180 * 0.12)
  const padDeg = (padLinear / Math.max(40, midR)) * (180 / Math.PI)

  const ir0 = r0 + padR
  const ir1 = r1 - padR
  const ia0 = start + padDeg
  const ia1 = end - padDeg
  if (ir1 <= ir0 || ia1 <= ia0) {
    return describeAnnularWedge(r0, r1, start, end)
  }

  const [x0Out, y0Out] = polarToCartesian(ir1, ia0)
  const [x1Out, y1Out] = polarToCartesian(ir1, ia1)
  const [x1In, y1In] = polarToCartesian(ir0, ia1)
  const [x0In, y0In] = polarToCartesian(ir0, ia0)
  const largeArc = ia1 - ia0 > 180 ? 1 : 0

  return [
    `M ${x0Out.toFixed(2)} ${y0Out.toFixed(2)}`,
    `A ${ir1.toFixed(2)} ${ir1.toFixed(2)} 0 ${largeArc} 1 ${x1Out.toFixed(2)} ${y1Out.toFixed(2)}`,
    `L ${x1In.toFixed(2)} ${y1In.toFixed(2)}`,
    `A ${ir0.toFixed(2)} ${ir0.toFixed(2)} 0 ${largeArc} 0 ${x0In.toFixed(2)} ${y0In.toFixed(2)}`,
    'Z',
  ].join(' ')
}

function shortDisplayName(person: PersonNode, compact = false): string {
  if (person.id === 'jane-holt') return compact ? 'Jane' : 'Jane Holt'
  if (person.id === 'robert-h-hicks') return compact ? 'Robert H.' : 'Robert H. Hicks'
  if (person.id === 'robert-hicks-sr') return compact ? 'Robert Sr.' : 'Robert Hicks Sr.'
  if (person.id === 'john-hicks-sr-drumbullion') return compact ? 'John Sr.' : 'John Hicks Sr.'

  const cleaned = person.name
    .replace(/^(Dr\.|Prof\.|Gov\.|Maj\.|Lt\.|Capt\.|Pvt\.|Cpl\.|Drummer|Seaman|Rev\.|Way-Warden)\s+/i, '')
    .replace(/\s*\(".*?"\)/g, '')
    .trim()

  const nickMatch = cleaned.match(/"([^"]+)"/)
  const withoutParens = cleaned.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s*"[^"]*"\s*/g, ' ').replace(/\s+/g, ' ').trim()
  const parts = withoutParens.split(' ')
  const first = nickMatch ? nickMatch[1] : parts[0]
  if (compact || parts.length <= 1) return first
  const last = parts[parts.length - 1]
  return `${first} ${last}`
}

export function FanChartExplorer({
  egoPersonId,
  loggedInName,
  liveAvatarByPersonId,
  surface,
  onToggleSurface,
  onChangeEgoPerson,
  onOpenPersonCard,
  onOpenSearch,
}: {
  egoPersonId: string
  loggedInName?: string | null
  liveAvatarByPersonId?: Record<string, string>
  surface: 'paper' | 'dark'
  onToggleSurface: () => void
  onChangeEgoPerson: (personId: string) => void
  onOpenPersonCard: (personId: string) => void
  onOpenSearch: () => void
}) {
  const [chartStyle, setChartStyle] = useState<TreeChartStyle>('fan')
  const [maxGen, setMaxGen] = useState<number>(19)
  const [showProvisional, setShowProvisional] = useState<boolean>(true)
  const [zoom, setZoom] = useState<number>(1)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  const shellRef = useRef<HTMLDivElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const viewStateRef = useRef<{ zoom: number; x: number; y: number }>({ zoom: 1, x: 0, y: 0 })
  const dragStartRef = useRef<{
    clientX: number
    clientY: number
    svgX: number
    svgY: number
    panX: number
    panY: number
    moved: boolean
  } | null>(null)
  const gestureMovedRef = useRef<boolean>(false)
  const isTouchInteractionRef = useRef<boolean>(false)
  const lastBgTapRef = useRef<{ time: number; x: number; y: number } | null>(null)

  const [egoMenuOpen, setEgoMenuOpen] = useState(false)
  const [kinMenuOpen, setKinMenuOpen] = useState(false)
  const [surnameMenuOpen, setSurnameMenuOpen] = useState(false)
  const [slaveholderMenuOpen, setSlaveholderMenuOpen] = useState(false)
  const [focusSlaveholders, setFocusSlaveholders] = useState<boolean>(false)
  const [focusSurname, setFocusSurname] = useState<string | null>(null)
  const [genMenuOpen, setGenMenuOpen] = useState(false)
  const [styleMenuOpen, setStyleMenuOpen] = useState(false)
  const [hoveredWedge, setHoveredWedge] = useState<FanWedge | null>(null)
  const hoveredWedgeKeyRef = useRef<string | null>(null)
  const hoverCardRef = useRef<HTMLDivElement | null>(null)
  const hoverCoordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  const updateHoverCardPosition = useCallback((clientX: number, clientY: number) => {
    hoverCoordsRef.current = { x: clientX, y: clientY }
    const el = hoverCardRef.current
    if (!el) return
    const left = Math.min(window.innerWidth - 310, Math.max(16, clientX + 18))
    const top = Math.min(window.innerHeight - 175, Math.max(72, clientY - 24))
    el.style.transform = `translate3d(${left}px, ${top}px, 0)`
  }, [])
  const [branchFilter, setBranchFilter] = useState<string>('all')
  const [activePathId, setActivePathId] = useState<string>('path-hicks-brickwall')

  const egoPerson = PEOPLE_MAP[egoPersonId] ?? PEOPLE_MAP['ryan-hicks']

  const resolveAvatar = useCallback(
    (p: PersonNode) =>
      liveAvatarByPersonId?.[p.id] ?? getPersonVisual(p.id, p.branch, p.gen).imageUrl,
    [liveAvatarByPersonId]
  )

  // If a married-in spouse has no parents recorded in PEOPLE, project their household partner's ancestral fan so the chart is always rich
  const fanRootPerson = useMemo(() => {
    if (egoPerson.fatherId || egoPerson.motherId) return egoPerson
    const spId = egoPerson.spouseIds?.find((id) => PEOPLE_MAP[id]?.fatherId || PEOPLE_MAP[id]?.motherId)
    return spId ? PEOPLE_MAP[spId] : egoPerson
  }, [egoPerson])

  // Build radial sunburst wedges up to maxGen (filtering 75–94% provisional extensions when toggled)
  const { wedges, provisionalInFanCount } = useMemo(() => {
    const list: FanWedge[] = []
    let deepest = 1
    let provCount = 0
    const A_MIN = -191
    const A_MAX = 11

    function walk(
      personId: string | undefined,
      gen: number,
      a0: number,
      a1: number,
      quadrant: 0 | 1 | 2 | 3,
      chain: string[],
      slotTag: string
    ) {
      if (!personId || gen > maxGen) return
      const p = PEOPLE_MAP[personId]
      if (!p) return
      const isProv = isProvisionalNode(p)
      if (isProv) {
        provCount++
        if (!showProvisional) return
      }
      if (gen > deepest) deepest = gen
      const [r0, r1] = ringRadii(gen)
      const nextChain = [...chain, p.id]

      const midDeg = (a0 + a1) / 2
      const midR = (r0 + r1) / 2
      const [tx, ty] = polarToCartesian(midR, midDeg)
      const effectiveSpanDeg = Math.max(
        a1 - a0,
        r0 > 670 ? 0.48 : r0 > 540 ? 0.55 : r0 > 430 ? 0.42 : 0
      )
      const arcSpanSvg = (effectiveSpanDeg * Math.PI * midR) / 180
      const ringDepth = r1 - r0
      const firstNameOnly = getPersonFirstName(p)
      const isSlaveholder = isDocumentedSlaveholder(p)
      const baseLabel = isProv ? `${firstNameOnly} ?` : firstNameOnly
      const labelText = isSlaveholder ? `● ${baseLabel}` : baseLabel
      const [blackMarkX, blackMarkY] = polarToCartesian(r1 - Math.min(5.2, ringDepth * 0.2), midDeg)
      const blackMarkR = gen <= 8 ? 3.4 : gen <= 13 ? 2.7 : 2.2
      const computedFontSize =
        gen === 1
          ? 13.5
          : gen === 2
            ? 12.5
            : gen === 3
              ? 11
              : Math.min(9.2, Math.max(2.0, Math.min(ringDepth * 0.34, arcSpanSvg * (isProv ? 0.64 : 0.72))))
      const questionFontSize = Math.min(7.5, Math.max(2.3, Math.min(ringDepth * 0.36, arcSpanSvg * 0.78)))
      const isTangential = gen <= 2
      const textRot = isTangential
        ? midDeg + 90
        : midDeg < -90
          ? midDeg + 180
          : midDeg

      list.push({
        key: `${gen}-${slotTag}-${p.id}`,
        person: p,
        gen,
        a0,
        a1,
        r0,
        r1,
        quadrant,
        lineageChain: nextChain,
        wedgePathD: describeAnnularWedge(r0, r1, a0, a1),
        dottedPathD: isProv ? describeInsetDottedWedge(r0, r1, a0, a1) : null,
        tx,
        ty,
        textRot,
        arcSpanSvg,
        ringDepth,
        computedFontSize,
        questionFontSize,
        labelText,
        surname: getPersonSurname(p),
        isProv,
        isSlaveholder,
        blackMarkX,
        blackMarkY,
        blackMarkR,
        dottedWidth: gen <= 8 ? 0.95 : gen <= 13 ? 0.72 : 0.52,
        dottedDash: gen <= 8 ? '2.1 1.9' : gen <= 13 ? '1.6 1.5' : '1.15 1.15',
      })

      const mid = (a0 + a1) / 2
      const fQuad: 0 | 1 | 2 | 3 = gen === 1 ? (a0 < -90 ? 0 : 2) : quadrant
      const mQuad: 0 | 1 | 2 | 3 = gen === 1 ? (a0 < -90 ? 1 : 3) : quadrant
      walk(p.fatherId, gen + 1, a0, mid, fQuad, nextChain, `${slotTag}0`)
      walk(p.motherId, gen + 1, mid, a1, mQuad, nextChain, `${slotTag}1`)
    }

    const midRoot = (A_MIN + A_MAX) / 2 // -90 (straight up)
    walk(fanRootPerson.fatherId, 1, A_MIN, midRoot, 0, [egoPerson.id], 'F')
    walk(fanRootPerson.motherId, 1, midRoot, A_MAX, 2, [egoPerson.id], 'M')

    list.sort((a, b) => a.gen - b.gen)
    return { wedges: list, actualMaxGen: deepest, provisionalInFanCount: provCount }
  }, [fanRootPerson, egoPerson.id, maxGen, showProvisional])

  // Immediate family & younger generation below ego + allied marriage wing (O(1) graph traversal)
  const belowAndAllied = useMemo(() => {
    const seen = new Set<string>([egoPerson.id])
    const immediate: PersonNode[] = []
    const sibList: PersonNode[] = []

    for (const spId of egoPerson.spouseIds ?? []) {
      const sp = PEOPLE_MAP[spId]
      if (sp && !seen.has(sp.id)) {
        immediate.push(sp)
        seen.add(sp.id)
      }
    }

    const parentIds = [egoPerson.fatherId, egoPerson.motherId].filter((x): x is string => Boolean(x))
    for (const pid of parentIds) {
      for (const sib of getChildrenOfPerson(pid)) {
        if (seen.has(sib.id)) continue
        immediate.push(sib)
        sibList.push(sib)
        seen.add(sib.id)
        for (const spId of sib.spouseIds ?? []) {
          const sp = PEOPLE_MAP[spId]
          if (sp && !seen.has(sp.id)) {
            immediate.push(sp)
            seen.add(sp.id)
          }
        }
      }
    }

    const younger: PersonNode[] = []
    const addDescendants = (parentId: string, depth: number) => {
      if (depth > 3) return
      for (const ch of getChildrenOfPerson(parentId)) {
        if (!seen.has(ch.id)) {
          younger.push(ch)
          seen.add(ch.id)
        }
        addDescendants(ch.id, depth + 1)
      }
    }
    addDescendants(egoPerson.id, 1)
    for (const sib of sibList) {
      addDescendants(sib.id, 1)
    }
    for (const p of PEOPLE) {
      if (!seen.has(p.id) && p.gen < egoPerson.gen && p.gen <= 1) {
        younger.push(p)
        seen.add(p.id)
      }
    }

    // Allied family branch not in direct upward fan (e.g. Gerding ancestors when viewing as Ryan Hicks)
    const inFan = new Set(wedges.map((w) => w.person.id))
    const alliedGerding = PEOPLE.filter(
      (p) => !seen.has(p.id) && !inFan.has(p.id) && p.branch === 'gerding'
    )
    const alliedOther = PEOPLE.filter(
      (p) => !seen.has(p.id) && !inFan.has(p.id) && p.branch !== 'gerding'
    )

    return {
      immediate,
      younger,
      allied: alliedGerding.length > 0 ? alliedGerding : alliedOther.slice(0, 12),
      alliedTitle:
        alliedGerding.length > 0
          ? 'Gerding & Biesemeyer Missouri Family'
          : 'Extended Hicks, Cavan & Pilgrim Kin',
    }
  }, [egoPerson, wedges])

  const hoveredChainSet = useMemo(
    () => new Set(hoveredWedge?.lineageChain ?? []),
    [hoveredWedge]
  )

  useEffect(() => {
    viewStateRef.current = { zoom, x: pan.x, y: pan.y }
  }, [zoom, pan])

  // Convert screen client coordinates into exact SVG root viewBox coordinates (-870..870, -856..190)
  const clientToSvgRoot = useCallback((clientX: number, clientY: number): [number, number] => {
    const svg = svgRef.current
    if (!svg) return [0, 0]
    const ctm = svg.getScreenCTM()
    if (ctm && ctm.a !== 0 && ctm.d !== 0) {
      return [(clientX - ctm.e) / ctm.a, (clientY - ctm.f) / ctm.d]
    }
    const r = svg.getBoundingClientRect()
    const scale = Math.min(r.width / 1740, r.height / 1046) || 1
    const ox = r.left + r.width / 2
    const oy = r.top + r.height / 2 + 333 * scale
    return [(clientX - ox) / scale, (clientY - oy) / scale]
  }, [])

  const applyZoomAtSvgPoint = useCallback((targetZoomRaw: number, svgX: number, svgY: number) => {
    const cur = viewStateRef.current
    const nextZoom = Math.min(7.5, Math.max(0.55, Number(targetZoomRaw.toFixed(4))))
    const worldX = (svgX - cur.x) / cur.zoom
    const worldY = (svgY - cur.y) / cur.zoom
    const nextX = svgX - nextZoom * worldX
    const nextY = svgY - nextZoom * worldY
    viewStateRef.current = { zoom: nextZoom, x: nextX, y: nextY }
    setZoom(nextZoom)
    setPan({ x: nextX, y: nextY })
  }, [])

  const zoomAroundViewportCenter = useCallback(
    (factor: number) => {
      const vp = viewportRef.current
      if (!vp) {
        const nextZ = Math.min(6.5, Math.max(0.55, Number((viewStateRef.current.zoom * factor).toFixed(2))))
        setZoom(nextZ)
        return
      }
      const r = vp.getBoundingClientRect()
      const [cx, cy] = clientToSvgRoot(r.left + r.width / 2, r.top + r.height / 2)
      applyZoomAtSvgPoint(viewStateRef.current.zoom * factor, cx, cy)
    },
    [clientToSvgRoot, applyZoomAtSvgPoint]
  )

  // Prevent iOS Safari native page pinch-zoom anywhere inside the Fan Chart shell so HUD controls stay locked on screen
  useEffect(() => {
    const shell = shellRef.current
    if (!shell) return
    const blockSafariGesture = (e: Event) => {
      if (chartStyle === 'fan') e.preventDefault()
    }
    shell.addEventListener('gesturestart', blockSafariGesture, { passive: false })
    shell.addEventListener('gesturechange', blockSafariGesture, { passive: false })
    shell.addEventListener('gestureend', blockSafariGesture, { passive: false })
    return () => {
      shell.removeEventListener('gesturestart', blockSafariGesture)
      shell.removeEventListener('gesturechange', blockSafariGesture)
      shell.removeEventListener('gestureend', blockSafariGesture)
    }
  }, [chartStyle])

  // Non-passive Wheel + 2-Finger Pinch-Zoom + 1-Finger Touch Pan on the Fan Chart viewport
  useEffect(() => {
    const vp = viewportRef.current
    if (!vp || chartStyle !== 'fan') return

    let pinchSession: {
      startDist: number
      startZoom: number
      worldX: number
      worldY: number
    } | null = null

    let singleSession: {
      startClientX: number
      startClientY: number
      startSvgX: number
      startSvgY: number
      startPanX: number
      startPanY: number
    } | null = null

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const factor = e.ctrlKey
        ? Math.exp(-e.deltaY * 0.011)
        : e.deltaY < 0
          ? 1.14
          : 0.88
      const [sx, sy] = clientToSvgRoot(e.clientX, e.clientY)
      applyZoomAtSvgPoint(viewStateRef.current.zoom * factor, sx, sy)
    }

    const beginPinch = (t0: Touch, t1: Touch) => {
      const dist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY))
      const midClientX = (t0.clientX + t1.clientX) / 2
      const midClientY = (t0.clientY + t1.clientY) / 2
      const [mx, my] = clientToSvgRoot(midClientX, midClientY)
      const cur = viewStateRef.current
      pinchSession = {
        startDist: dist,
        startZoom: cur.zoom,
        worldX: (mx - cur.x) / cur.zoom,
        worldY: (my - cur.y) / cur.zoom,
      }
      singleSession = null
      gestureMovedRef.current = true
    }

    const beginSingle = (t: Touch, preserveMoved: boolean) => {
      const [sx, sy] = clientToSvgRoot(t.clientX, t.clientY)
      const cur = viewStateRef.current
      singleSession = {
        startClientX: t.clientX,
        startClientY: t.clientY,
        startSvgX: sx,
        startSvgY: sy,
        startPanX: cur.x,
        startPanY: cur.y,
      }
      pinchSession = null
      if (!preserveMoved) {
        gestureMovedRef.current = false
      }
    }

    const onTouchStart = (e: TouchEvent) => {
      isTouchInteractionRef.current = true
      setHoveredWedge(null)
      if (e.touches.length >= 2) {
        e.preventDefault()
        beginPinch(e.touches[0], e.touches[1])
      } else if (e.touches.length === 1) {
        beginSingle(e.touches[0], false)
      }
    }

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        e.preventDefault()
        if (!pinchSession) {
          beginPinch(e.touches[0], e.touches[1])
          return
        }
        const t0 = e.touches[0]
        const t1 = e.touches[1]
        const dist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY))
        const midClientX = (t0.clientX + t1.clientX) / 2
        const midClientY = (t0.clientY + t1.clientY) / 2
        const [mx, my] = clientToSvgRoot(midClientX, midClientY)

        const nextZoom = Math.min(
          6.5,
          Math.max(0.55, Number((pinchSession.startZoom * (dist / pinchSession.startDist)).toFixed(4)))
        )
        const nextX = mx - nextZoom * pinchSession.worldX
        const nextY = my - nextZoom * pinchSession.worldY
        viewStateRef.current = { zoom: nextZoom, x: nextX, y: nextY }
        setZoom(nextZoom)
        setPan({ x: nextX, y: nextY })
      } else if (e.touches.length === 1 && singleSession) {
        const t = e.touches[0]
        const pxDist = Math.hypot(
          t.clientX - singleSession.startClientX,
          t.clientY - singleSession.startClientY
        )
        if (pxDist > 7) {
          gestureMovedRef.current = true
        }
        // Prevent browser scroll/pull-to-refresh so the Fan Chart pans smoothly while HUD controls stay fixed
        e.preventDefault()
        const [sx, sy] = clientToSvgRoot(t.clientX, t.clientY)
        const nextX = singleSession.startPanX + (sx - singleSession.startSvgX)
        const nextY = singleSession.startPanY + (sy - singleSession.startSvgY)
        viewStateRef.current = { ...viewStateRef.current, x: nextX, y: nextY }
        setPan({ x: nextX, y: nextY })
      }
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        // Transitioning smoothly from 2-finger pinch down to 1-finger pan without coordinate jump
        beginSingle(e.touches[0], true)
        return
      }
      if (e.touches.length === 0) {
        // Check double-tap on empty background canvas to zoom in / reset
        if (!gestureMovedRef.current && e.changedTouches.length === 1) {
          const targetEl = e.target as Element | null
          const hitWedgeOrCenter = targetEl?.closest('.tb-wedge-group, .tb-ego-medallion')
          if (!hitWedgeOrCenter) {
            const ct = e.changedTouches[0]
            const now = Date.now()
            const prev = lastBgTapRef.current
            if (prev && now - prev.time < 320 && Math.hypot(ct.clientX - prev.x, ct.clientY - prev.y) < 30) {
              lastBgTapRef.current = null
              if (viewStateRef.current.zoom > 1.85) {
                viewStateRef.current = { zoom: 1, x: 0, y: 0 }
                setZoom(1)
                setPan({ x: 0, y: 0 })
              } else {
                const [sx, sy] = clientToSvgRoot(ct.clientX, ct.clientY)
                applyZoomAtSvgPoint(2.5, sx, sy)
              }
            } else {
              lastBgTapRef.current = { time: now, x: ct.clientX, y: ct.clientY }
            }
          }
        }
        pinchSession = null
        singleSession = null
        // Clear gestureMovedRef slightly after synthetic click fires if a drag/pinch occurred
        if (gestureMovedRef.current) {
          window.setTimeout(() => {
            gestureMovedRef.current = false
          }, 80)
        }
      }
    }

    vp.addEventListener('wheel', onWheel, { passive: false })
    vp.addEventListener('touchstart', onTouchStart, { passive: false })
    vp.addEventListener('touchmove', onTouchMove, { passive: false })
    vp.addEventListener('touchend', onTouchEnd)
    vp.addEventListener('touchcancel', onTouchEnd)

    return () => {
      vp.removeEventListener('wheel', onWheel)
      vp.removeEventListener('touchstart', onTouchStart)
      vp.removeEventListener('touchmove', onTouchMove)
      vp.removeEventListener('touchend', onTouchEnd)
      vp.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [chartStyle, clientToSvgRoot, applyZoomAtSvgPoint])

  const handleMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (chartStyle !== 'fan' || e.button !== 0) return
    isTouchInteractionRef.current = false
    setIsDragging(true)
    const [sx, sy] = clientToSvgRoot(e.clientX, e.clientY)
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      svgX: sx,
      svgY: sy,
      panX: viewStateRef.current.x,
      panY: viewStateRef.current.y,
      moved: false,
    }
  }

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!isTouchInteractionRef.current) {
      updateHoverCardPosition(e.clientX, e.clientY)
    }
    if (!isDragging || !dragStartRef.current) return
    const pxDx = e.clientX - dragStartRef.current.clientX
    const pxDy = e.clientY - dragStartRef.current.clientY
    if (Math.abs(pxDx) > 5 || Math.abs(pxDy) > 5) {
      dragStartRef.current.moved = true
    }
    const [sx, sy] = clientToSvgRoot(e.clientX, e.clientY)
    const nextX = dragStartRef.current.panX + (sx - dragStartRef.current.svgX)
    const nextY = dragStartRef.current.panY + (sy - dragStartRef.current.svgY)
    viewStateRef.current = { ...viewStateRef.current, x: nextX, y: nextY }
    setPan({ x: nextX, y: nextY })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const resetView = () => {
    viewStateRef.current = { zoom: 1, x: 0, y: 0 }
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const strokeBg = surface === 'paper' ? '#F7F4EC' : '#131210'
  const textPrimary = surface === 'paper' ? '#221E1A' : '#F3F0E8'

  // Distinct surnames present in the active fan chart, sorted by frequency
  const fanSurnames = useMemo(() => {
    const counts = new Map<string, number>()
    for (const w of wedges) {
      const sn = getPersonSurname(w.person)
      counts.set(sn, (counts.get(sn) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([surname, count]) => ({ surname, count, color: getSurnameHex(surname) }))
  }, [wedges])

  // Distinct surnames across the entire archive for directory/lifespan filters
  const allSurnames = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of PEOPLE) {
      const sn = getPersonSurname(p)
      counts.set(sn, (counts.get(sn) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([surname, count]) => ({ surname, count, color: getSurnameHex(surname) }))
  }, [])

  // Lifespan bars sorted chronologically for 'lifespans' mode
  const lifespanPeople = useMemo(() => {
    return [...PEOPLE]
      .filter((p) => branchFilter === 'all' || getPersonSurname(p) === branchFilter)
      .map((p) => ({ person: p, ...getLifespanRange(p) }))
      .sort((a, b) => a.start - b.start)
  }, [branchFilter])

  // Generation bands for 'generations' mode
  const generationGroups = useMemo(() => {
    const map = new Map<number, PersonNode[]>()
    for (const p of PEOPLE) {
      if (branchFilter !== 'all' && getPersonSurname(p) !== branchFilter) continue
      const arr = map.get(p.gen) ?? []
      arr.push(p)
      map.set(p.gen, arr)
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0])
  }, [branchFilter])

  const activePath = useMemo(
    () => LINEAGE_PATHWAYS.find((pw) => pw.id === activePathId) ?? LINEAGE_PATHWAYS[0],
    [activePathId]
  )

  return (
    <div
      ref={shellRef}
      className={`tb-tree-shell is-${surface}`}
      onClick={() => {
        setEgoMenuOpen(false)
        setKinMenuOpen(false)
        setSurnameMenuOpen(false)
        setGenMenuOpen(false)
        setStyleMenuOpen(false)
      }}
    >
      {/* =================================================================== */}
      {/* TOP-LEFT FLOATING PILLS: "Family Tree ▾" + "Kids & Gerding Kin ▾"   */}
      {/* =================================================================== */}
      <div className="tb-float-tl" onClick={(e) => e.stopPropagation()}>
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="tb-pill tb-brand-pill"
            onClick={() => {
              setEgoMenuOpen((o) => !o)
              setKinMenuOpen(false)
            }}
            aria-expanded={egoMenuOpen}
          >
            <span className="tb-serif-title">
              <span className="tb-hide-mobile">Family </span>Tree
            </span>
            <span className="tb-pill-divider" />
            <img
              src={resolveAvatar(egoPerson)}
              alt=""
              className="tb-mini-avatar"
            />
            <span className="tb-ego-label">
              {getPersonFirstName(egoPerson)}
              <span className="tb-hide-mobile">
                {' '}
                {getPersonSurname(egoPerson)}
                {loggedInName ? ' (You)' : ''}
              </span>
            </span>
            <span className="tb-caret">▾</span>
          </button>

          {egoMenuOpen && (
            <div className="tb-popover tb-ego-popover">
              <div className="tb-popover-kicker">Center Family Tree On</div>
              <div className="tb-ego-list">
                {EGO_SWITCHER_IDS.map((pid) => {
                  const p = PEOPLE_MAP[pid]
                  if (!p) return null
                  const active = p.id === egoPerson.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`tb-pop-item ${active ? 'is-active' : ''}`}
                      onClick={() => {
                        onChangeEgoPerson(p.id)
                        setEgoMenuOpen(false)
                        resetView()
                      }}
                    >
                      <img src={resolveAvatar(p)} alt="" className="tb-mini-avatar" />
                      <span style={{ flex: 1, textAlign: 'left' }}>{p.name}</span>
                      <span
                        className="tb-branch-dot"
                        style={{ background: getSurnameHex(getPersonSurname(p)) }}
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="tb-pill"
            onClick={() => {
              setKinMenuOpen((o) => !o)
              setEgoMenuOpen(false)
            }}
            aria-expanded={kinMenuOpen}
          >
            <span>
              <span className="tb-hide-mobile">Siblings, Kids &amp; Gerding </span>Kin
            </span>
            <span className="tb-caret">▾</span>
          </button>

          {kinMenuOpen && (
            <div className="tb-popover tb-kin-popover">
              {belowAndAllied.immediate.length > 0 && (
                <>
                  <div className="tb-popover-kicker">Immediate Circle</div>
                  <div className="tb-kin-pop-grid">
                    {belowAndAllied.immediate.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="tb-pop-item"
                        onClick={() => {
                          setKinMenuOpen(false)
                          onOpenPersonCard(p.id)
                        }}
                      >
                        <img src={resolveAvatar(p)} alt="" className="tb-mini-avatar" />
                        <span style={{ flex: 1 }}>{shortDisplayName(p, false)}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {belowAndAllied.younger.length > 0 && (
                <>
                  <div className="tb-popover-kicker" style={{ marginTop: 6 }}>
                    Below You · Younger Generation
                  </div>
                  <div className="tb-kin-pop-grid">
                    {belowAndAllied.younger.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="tb-pop-item"
                        onClick={() => {
                          setKinMenuOpen(false)
                          onOpenPersonCard(p.id)
                        }}
                      >
                        <img src={resolveAvatar(p)} alt="" className="tb-mini-avatar" />
                        <span style={{ flex: 1 }}>{shortDisplayName(p, false)}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {belowAndAllied.allied.length > 0 && (
                <>
                  <div className="tb-popover-kicker" style={{ marginTop: 6 }}>
                    {belowAndAllied.alliedTitle}
                  </div>
                  <div className="tb-kin-pop-grid">
                    {belowAndAllied.allied.slice(0, 12).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="tb-pop-item"
                        onClick={() => {
                          setKinMenuOpen(false)
                          onOpenPersonCard(p.id)
                        }}
                      >
                        <img src={resolveAvatar(p)} alt="" className="tb-mini-avatar" />
                        <span style={{ flex: 1 }}>{shortDisplayName(p, false)}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* =================================================================== */}
      {/* TOP-RIGHT FLOATING PILLS: SEARCH ⌘K + LIGHT/DARK CANVAS TOGGLE      */}
      {/* =================================================================== */}
      <div className="tb-float-tr" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="tb-pill tb-search-pill"
          onClick={onOpenSearch}
          title="Search all relatives and archival records (Ctrl+K / ⌘K)"
          aria-label="Search relatives and records"
        >
          <span aria-hidden="true">⌕</span>
          <span className="tb-hide-mobile">Search</span>
          <kbd className="tb-kbd tb-hide-mobile">⌘K</kbd>
        </button>

        <button
          type="button"
          className="tb-pill tb-icon-pill"
          onClick={onToggleSurface}
          title={surface === 'paper' ? 'Switch to dark canvas' : 'Switch to warm paper canvas'}
          aria-label="Toggle canvas theme"
        >
          {surface === 'paper' ? '☾' : '☀'}
        </button>
      </div>

      {/* =================================================================== */}
      {/* MAIN STAGE: 16-GENERATION RADIAL SUNBURST FAN CHART                 */}
      {/* =================================================================== */}
      {chartStyle === 'fan' && (
        <div
          ref={viewportRef}
          className={`tb-fan-viewport ${isDragging ? 'is-dragging' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            handleMouseUp()
            hoveredWedgeKeyRef.current = null
            setHoveredWedge(null)
          }}
        >
          <svg
            ref={svgRef}
            className="tb-fan-svg"
            viewBox="-870 -856 1740 1046"
            preserveAspectRatio="xMidYMid meet"
          >
            <g transform={`translate(${pan.x.toFixed(2)}, ${pan.y.toFixed(2)}) scale(${zoom.toFixed(4)})`}>
              {/* Radial Ancestor Wedges (Precomputed Static SVG Geometry for 120fps Pan/Zoom/Hover) */}
              {wedges.map((w) => {
                const { surname: wSurname, isProv, isSlaveholder } = w
                const matchesSurnameFilter = !focusSurname || wSurname === focusSurname
                const matchesSlaveholderFilter = !focusSlaveholders || isSlaveholder
                const isHighlighted =
                  hoveredWedge?.key === w.key ||
                  hoveredChainSet.has(w.person.id) ||
                  (Boolean(focusSurname) && wSurname === focusSurname) ||
                  (focusSlaveholders && isSlaveholder)
                const isDimmed =
                  (Boolean(focusSurname) && !matchesSurnameFilter) ||
                  (focusSlaveholders && !matchesSlaveholderFilter) ||
                  (Boolean(hoveredWedge) && !isHighlighted)

                const fill = getPersonSurnameColor(
                  w.person,
                  surface,
                  hoveredWedge?.key === w.key || (Boolean(focusSurname) && wSurname === focusSurname)
                )

                const showLabel =
                  w.gen <= 2 ||
                  (w.gen <= 4 && w.arcSpanSvg >= 13) ||
                  w.arcSpanSvg * zoom >= (isProv ? 13.5 : 12.5)

                const showQuestionOnly = !showLabel && isProv && w.arcSpanSvg * zoom >= 3.4
                const dottedStroke = surface === 'paper' ? '#362415' : '#FFE8B8'

                return (
                  <g
                    key={w.key}
                    className={`tb-wedge-group ${isProv ? 'is-provisional-wedge' : ''}`}
                    style={{
                      opacity: isDimmed ? 0.38 : 1,
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      if (isTouchInteractionRef.current) return
                      updateHoverCardPosition(e.clientX, e.clientY)
                      if (hoveredWedgeKeyRef.current !== w.key) {
                        hoveredWedgeKeyRef.current = w.key
                        setHoveredWedge(w)
                      }
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (dragStartRef.current?.moved || gestureMovedRef.current) return
                      hoveredWedgeKeyRef.current = null
                      setHoveredWedge(null)
                      onOpenPersonCard(w.person.id)
                    }}
                  >
                    <path
                      d={w.wedgePathD}
                      fill={fill}
                      fillOpacity={isProv ? 0.82 : 1}
                      stroke={isSlaveholder ? '#0E0D0C' : strokeBg}
                      strokeWidth={isSlaveholder ? (w.gen <= 11 ? 1.85 : 1.35) : w.gen <= 4 ? 1.4 : w.gen <= 8 ? 0.85 : 0.42}
                    />
                    {isSlaveholder && (
                      <circle
                        cx={w.blackMarkX}
                        cy={w.blackMarkY}
                        r={w.blackMarkR}
                        fill="#0E0D0C"
                        stroke="#FAF8F3"
                        strokeWidth={0.85}
                        style={{ pointerEvents: 'none' }}
                      />
                    )}
                    {w.dottedPathD && (
                      <path
                        d={w.dottedPathD}
                        fill="none"
                        stroke={dottedStroke}
                        strokeOpacity={0.82}
                        strokeWidth={w.dottedWidth}
                        strokeDasharray={w.dottedDash}
                        strokeLinecap="round"
                        style={{ pointerEvents: 'none' }}
                      />
                    )}
                    {showLabel && (
                      <text
                        x={w.tx}
                        y={w.ty}
                        transform={`rotate(${w.textRot.toFixed(2)}, ${w.tx.toFixed(2)}, ${w.ty.toFixed(2)})`}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="tb-wedge-label"
                        fill={textPrimary}
                        fontSize={w.computedFontSize}
                        fontWeight={w.gen <= 2 || isProv ? 600 : 500}
                        style={{ pointerEvents: 'none' }}
                      >
                        {w.labelText}
                      </text>
                    )}
                    {showQuestionOnly && (
                      <text
                        x={w.tx}
                        y={w.ty}
                        transform={`rotate(${w.textRot.toFixed(2)}, ${w.tx.toFixed(2)}, ${w.ty.toFixed(2)})`}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="tb-wedge-label"
                        fill={dottedStroke}
                        fontSize={w.questionFontSize}
                        fontWeight={800}
                        style={{ pointerEvents: 'none' }}
                      >
                        ?
                      </text>
                    )}
                  </g>
                )
              })}

              {/* Center Medallion (You / Centered Family Member) */}
              <defs>
                <clipPath id="tb-ego-avatar-clip">
                  <circle cx="0" cy="-4" r="34" />
                </clipPath>
              </defs>
              <g
                className="tb-ego-medallion"
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation()
                  if (dragStartRef.current?.moved || gestureMovedRef.current) return
                  onOpenPersonCard(egoPerson.id)
                }}
              >
                <circle
                  cx="0"
                  cy="-4"
                  r="39"
                  fill={surface === 'paper' ? '#FFFFFF' : '#1E1C19'}
                  stroke={getSurnameHex(getPersonSurname(egoPerson))}
                  strokeWidth="3"
                />
                <image
                  href={resolveAvatar(egoPerson)}
                  x="-34"
                  y="-38"
                  width="68"
                  height="68"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#tb-ego-avatar-clip)"
                />
                <text
                  x="0"
                  y="49"
                  textAnchor="middle"
                  fill={textPrimary}
                  fontFamily="'Newsreader', Georgia, serif"
                  fontSize="15"
                  fontWeight="600"
                >
                  {getPersonFirstName(egoPerson)}
                </text>
                <text
                  x="0"
                  y="63"
                  textAnchor="middle"
                  fill={surface === 'paper' ? '#7A736A' : '#A09A90'}
                  fontFamily="'Libre Franklin', sans-serif"
                  fontSize="10"
                  fontWeight="600"
                >
                  {loggedInName ? 'You · Click for Life Story' : `${egoPerson.years} · Open Story`}
                </text>
              </g>
            </g>
          </svg>

          {/* Floating Cursor Hover Card on Any Fan Wedge (60fps GPU transform, zero React mousemove re-renders) */}
          {hoveredWedge && (
            <div
              ref={hoverCardRef}
              className={`tb-hover-card ${isProvisionalNode(hoveredWedge.person) ? 'is-provisional' : ''}`}
              style={{
                left: 0,
                top: 0,
                transform: `translate3d(${Math.min(window.innerWidth - 310, Math.max(16, hoverCoordsRef.current.x + 18))}px, ${Math.min(window.innerHeight - 175, Math.max(72, hoverCoordsRef.current.y - 24))}px, 0)`,
              }}
            >
              {isProvisionalNode(hoveredWedge.person) && (
                <div className="tb-hover-prov-banner">
                  <span>?</span>
                  <span>
                    Provisional ({hoveredWedge.person.confidenceScore ?? 82}% Confidence · Dotted Border)
                  </span>
                </div>
              )}
              {isDocumentedSlaveholder(hoveredWedge.person) && (
                <div className="tb-hover-blackmark-banner">
                  <span className="tb-blackmark-dot" />
                  <span>Black Mark · Documented Slaveholder in Primary Records</span>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src={resolveAvatar(hoveredWedge.person)}
                  alt=""
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    flexShrink: 0,
                    border: isProvisionalNode(hoveredWedge.person)
                      ? '2px dotted #D89B56'
                      : undefined,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      className="tb-branch-dot"
                      style={{ background: getSurnameHex(getPersonSurname(hoveredWedge.person)) }}
                    />
                    <span className="tb-hover-rel">
                      {getPersonSurname(hoveredWedge.person)} · Gen {hoveredWedge.gen} ·{' '}
                      {getRelationshipToEgo(egoPerson.id, hoveredWedge.person.id)}
                    </span>
                  </div>
                  <div className="tb-hover-name">
                    {hoveredWedge.person.name}
                    {isProvisionalNode(hoveredWedge.person) ? ' (?)' : ''}
                  </div>
                  <div className="tb-hover-meta">
                    {hoveredWedge.person.years} · {hoveredWedge.person.places}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* ALTERNATE TREE VIEW 2: CLEAN COLOR-WASHED GENERATIONS DIRECTORY     */}
      {/* =================================================================== */}
      {chartStyle === 'generations' && (
        <div className="tb-alt-scroll">
          <div className="tb-alt-container">
            <div className="tb-branch-bar">
              <button
                type="button"
                className={`tb-filter-chip ${branchFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setBranchFilter('all')}
              >
                All Surnames ({PEOPLE.length})
              </button>
              {allSurnames.slice(0, 18).map((sn) => (
                <button
                  key={sn.surname}
                  type="button"
                  className={`tb-filter-chip ${branchFilter === sn.surname ? 'is-active' : ''}`}
                  onClick={() => setBranchFilter(branchFilter === sn.surname ? 'all' : sn.surname)}
                >
                  <span className="tb-branch-dot" style={{ background: sn.color }} />
                  {sn.surname} ({sn.count})
                </button>
              ))}
            </div>

            {generationGroups.map(([genNum, people]) => (
              <section key={genNum} className="tb-gen-section">
                <h3 className="tb-gen-heading">
                  {genNum === 0
                    ? 'Youngest Generation'
                    : genNum === 1
                      ? 'Rising Generation'
                      : genNum === 2
                        ? 'Modern Siblings & Spouses'
                        : `Generation ${genNum} · ${people[0]?.genTitle.split('·')[1]?.trim() ?? ''}`}
                  <span>{people.length}</span>
                </h3>
                <div className="tb-people-grid">
                  {people.map((p) => {
                    const surname = getPersonSurname(p)
                    const color = getSurnameHex(surname)
                    const isProv = isProvisionalNode(p)
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`tb-person-tile ${isProv ? 'is-provisional-tile' : ''}`}
                        style={{ '--tile-accent': color } as React.CSSProperties}
                        onClick={() => onOpenPersonCard(p.id)}
                      >
                        <img src={resolveAvatar(p)} alt="" className="tb-tile-avatar" loading="lazy" />
                        <div style={{ minWidth: 0 }}>
                          <div className="tb-tile-name">
                            {getPersonFirstName(p)}{' '}
                            <span style={{ fontWeight: 500, color }}>{surname}</span>
                            {isProv && (
                              <span className="tb-prov-mini-pill">
                                ? {p.confidenceScore ?? 82}%
                              </span>
                            )}
                            {isDocumentedSlaveholder(p) && (
                              <span className="tb-blackmark-pill" title={getSlaveholdingCitation(p) ?? undefined}>
                                ● Slaveholder
                              </span>
                            )}
                          </div>
                          <div className="tb-tile-years">
                            {p.years} · {getRelationshipToEgo(egoPerson.id, p.id)}
                          </div>
                          <div className="tb-tile-place">{p.places}</div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* ALTERNATE TREE VIEW 3: 460-YEAR COLORED LIFESPAN BARS (1560–2026)   */}
      {/* =================================================================== */}
      {chartStyle === 'lifespans' && (
        <div className="tb-alt-scroll">
          <div className="tb-alt-container">
            <div className="tb-branch-bar">
              <button
                type="button"
                className={`tb-filter-chip ${branchFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setBranchFilter('all')}
              >
                All Surnames ({PEOPLE.length})
              </button>
              {allSurnames.slice(0, 18).map((sn) => (
                <button
                  key={sn.surname}
                  type="button"
                  className={`tb-filter-chip ${branchFilter === sn.surname ? 'is-active' : ''}`}
                  onClick={() => setBranchFilter(branchFilter === sn.surname ? 'all' : sn.surname)}
                >
                  <span className="tb-branch-dot" style={{ background: sn.color }} />
                  {sn.surname}
                </button>
              ))}
            </div>

            <div className="tb-lifespan-chart">
              <div className="tb-lifespan-years">
                {[1440, 1500, 1560, 1620, 1675, 1776, 1849, 1865, 1945, 2026].map((yr) => (
                  <span
                    key={yr}
                    style={{ left: `${((yr - 1440) / (2026 - 1440)) * 100}%` }}
                  >
                    {yr}
                  </span>
                ))}
              </div>
              {lifespanPeople.map(({ person, start, end }) => {
                const left = Math.max(0, ((start - 1440) / (2026 - 1440)) * 100)
                const width = Math.max(1.5, ((end - start) / (2026 - 1440)) * 100)
                const surname = getPersonSurname(person)
                const color = getSurnameHex(surname)
                const isProv = isProvisionalNode(person)
                return (
                  <button
                    key={person.id}
                    type="button"
                    className={`tb-life-row ${isProv ? 'is-provisional-life' : ''}`}
                    onClick={() => onOpenPersonCard(person.id)}
                  >
                    <span className="tb-life-name">
                      <img
                        src={resolveAvatar(person)}
                        alt=""
                        className="tb-life-avatar"
                        style={{
                          borderColor: color,
                          borderStyle: isProv ? 'dotted' : 'solid',
                        }}
                        loading="lazy"
                      />
                      <span>
                        {getPersonFirstName(person)}{' '}
                        <span style={{ opacity: 0.65, fontWeight: 500 }}>{surname}</span>
                        {isProv ? ' ?' : ''}
                        {isDocumentedSlaveholder(person) && (
                          <span className="tb-blackmark-pill" style={{ marginLeft: 5 }}>
                            ●
                          </span>
                        )}
                      </span>
                    </span>
                    <div className="tb-life-track">
                      <span
                        className="tb-life-fill"
                        style={{
                          left: `${left}%`,
                          width: `${width}%`,
                          background: color,
                          opacity: isProv ? 0.78 : 1,
                          outline: isProv ? '1.5px dotted #8E5B3A' : undefined,
                        }}
                      />
                    </div>
                    <span className="tb-life-dates">{person.years}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* ALTERNATE TREE VIEW 4: DIRECT LINEAGE STEPPING-STONES (CAVAN/1620)  */}
      {/* =================================================================== */}
      {chartStyle === 'paths' && (
        <div className="tb-alt-scroll">
          <div className="tb-alt-container">
            <div className="tb-branch-bar">
              {LINEAGE_PATHWAYS.map((pw) => (
                <button
                  key={pw.id}
                  type="button"
                  className={`tb-filter-chip ${activePath.id === pw.id ? 'is-active' : ''}`}
                  onClick={() => setActivePathId(pw.id)}
                >
                  {pw.shortLabel}
                </button>
              ))}
            </div>

            <div className="tb-path-header">
              <div className="tb-path-header-art" style={{ position: 'relative' }}>
                <img
                  src={
                    activePath.id.includes('hicks') || activePath.id.includes('cavan') || activePath.id.includes('leeper')
                      ? './docs/tree/summary-art/ch3-drumbullion-salisbury.jpg'
                      : activePath.id.includes('mayflower') || activePath.id.includes('bradford')
                        ? './docs/tree/summary-art/ch1-mayflower-1620.jpg'
                        : activePath.id.includes('gerding') || activePath.id.includes('missouri')
                          ? './docs/tree/summary-art/ch4-missouri-union.jpg'
                          : './docs/tree/summary-art/frontispiece-convergence.jpg'
                  }
                  alt={activePath.title}
                  loading="lazy"
                />
                <span className="utv-ai-micro-tag">AI-generated</span>
              </div>
              <div className="tb-path-header-copy">
                <h3>{activePath.title}</h3>
                <p>{activePath.summary}</p>
              </div>
            </div>

            <div className="tb-path-steps">
              {[...activePath.chainIds].reverse().map((pid) => {
                const p = PEOPLE_MAP[pid]
                if (!p) return null
                const color = getSurnameHex(getPersonSurname(p))
                const isProv = isProvisionalNode(p)
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`tb-path-card ${isProv ? 'is-provisional-tile' : ''}`}
                    style={{ borderLeftColor: color }}
                    onClick={() => onOpenPersonCard(p.id)}
                  >
                    <img src={resolveAvatar(p)} alt="" className="tb-tile-avatar" loading="lazy" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="tb-tile-name">
                        {p.name} <span style={{ fontWeight: 400, opacity: 0.72 }}>({p.years})</span>
                        {isProv && (
                          <span className="tb-prov-mini-pill">
                            ? {p.confidenceScore ?? 82}% Provisional
                          </span>
                        )}
                        {isDocumentedSlaveholder(p) && (
                          <span className="tb-blackmark-pill">● Documented Slaveholder</span>
                        )}
                      </div>
                      <div className="tb-tile-years" style={{ color }}>
                        Gen {p.gen} · {getRelationshipToEgo(egoPerson.id, p.id)}
                      </div>
                      <div className="tb-tile-place">{p.places}</div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.65 }}>Open Story →</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* BOTTOM-RIGHT FLOATING CONTROLS (75-94% ?, GENERATIONS, CHART, ZOOM) */}
      {/* =================================================================== */}
      <div className="tb-float-br" onClick={(e) => e.stopPropagation()}>
        {chartStyle === 'fan' && (
          <button
            type="button"
            className={`tb-pill tb-prov-toggle-pill ${showProvisional ? 'is-active' : ''}`}
            onClick={() => setShowProvisional((v) => !v)}
            title="Toggle 75%–94% confidence provisional ancestors (shown with dotted borders and ?)"
          >
            <span className="tb-prov-qmark">?</span>
            <span>
              <span className="tb-hide-mobile">
                {showProvisional
                  ? `75–94% (+${provisionalInFanCount})`
                  : '95%+ Only'}
              </span>
              <span className="tb-show-mobile-inline">
                {showProvisional ? `75%+` : `95%+`}
              </span>
            </span>
          </button>
        )}

        {chartStyle === 'fan' && (
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className={`tb-pill tb-blackmark-hud-pill ${focusSlaveholders ? 'is-active' : ''}`}
              onClick={() => {
                setSlaveholderMenuOpen((o) => !o)
                setSurnameMenuOpen(false)
                setGenMenuOpen(false)
                setStyleMenuOpen(false)
              }}
              title="Inspect ancestors with verified primary-record slaveholding (marked with ● Black Mark)"
            >
              <span className="tb-blackmark-dot" />
              <span>
                <span className="tb-hide-mobile">
                  {wedges.filter((w) => w.isSlaveholder).length} Black Marks
                </span>
                <span className="tb-show-mobile-inline">
                  {wedges.filter((w) => w.isSlaveholder).length}
                </span>
              </span>
              <span className="tb-caret">▾</span>
            </button>
            {slaveholderMenuOpen && (
              <div className="tb-popover tb-up-popover" style={{ width: 292 }}>
                <div className="tb-popover-kicker">
                  ● Black Mark · Verified Slaveholders
                </div>
                <div className="tb-ego-list">
                  <button
                    type="button"
                    className={`tb-pop-item ${focusSlaveholders ? 'is-active' : ''}`}
                    onClick={() => {
                      setFocusSlaveholders((v) => !v)
                      setSlaveholderMenuOpen(false)
                    }}
                  >
                    <span className="tb-blackmark-dot" />
                    <span>
                      {focusSlaveholders
                        ? 'Clear Black Mark spotlight on fan'
                        : 'Spotlight Black Marks on fan chart'}
                    </span>
                  </button>
                  {PEOPLE.filter((p) => isDocumentedSlaveholder(p)).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="tb-pop-item"
                      onClick={() => {
                        setSlaveholderMenuOpen(false)
                        onOpenPersonCard(p.id)
                      }}
                    >
                      <span className="tb-blackmark-dot" />
                      <div style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 12.5 }}>{p.name}</div>
                        <div style={{ fontSize: 10.5, opacity: 0.72 }}>
                          Gen {p.gen} · {p.years} · {p.places.split('->').pop()?.trim()}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {chartStyle === 'fan' && (
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="tb-pill"
              onClick={() => {
                setSurnameMenuOpen((o) => !o)
                setSlaveholderMenuOpen(false)
                setGenMenuOpen(false)
                setStyleMenuOpen(false)
              }}
            >
              {focusSurname ? (
                <>
                  <span
                    className="tb-branch-dot"
                    style={{ background: getSurnameHex(focusSurname) }}
                  />
                  <span>{focusSurname}</span>
                </>
              ) : (
                <span>
                  ● {fanSurnames.length}
                  <span className="tb-hide-mobile"> surnames</span>
                </span>
              )}
              <span className="tb-caret">▾</span>
            </button>
            {surnameMenuOpen && (
              <div className="tb-popover tb-up-popover" style={{ width: 245 }}>
                <div className="tb-popover-kicker">Color by Last Name</div>
                <div className="tb-ego-list">
                  <button
                    type="button"
                    className={`tb-pop-item ${!focusSurname ? 'is-active' : ''}`}
                    onClick={() => {
                      setFocusSurname(null)
                      setSurnameMenuOpen(false)
                    }}
                  >
                    <span>Show all {fanSurnames.length} surnames</span>
                  </button>
                  {fanSurnames.map((sn) => (
                    <button
                      key={sn.surname}
                      type="button"
                      className={`tb-pop-item ${focusSurname === sn.surname ? 'is-active' : ''}`}
                      onClick={() => {
                        setFocusSurname(focusSurname === sn.surname ? null : sn.surname)
                        setSurnameMenuOpen(false)
                      }}
                    >
                      <span className="tb-branch-dot" style={{ background: sn.color }} />
                      <span style={{ flex: 1 }}>{sn.surname}</span>
                      <span style={{ fontSize: 11, opacity: 0.6 }}>{sn.count}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {chartStyle === 'fan' && (
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="tb-pill"
              onClick={() => {
                setGenMenuOpen((o) => !o)
                setStyleMenuOpen(false)
              }}
            >
              <span>
                <span className="tb-hide-mobile">◈ {maxGen + 1} generations</span>
                <span className="tb-show-mobile-inline">{maxGen + 1}g</span>
              </span>
              <span className="tb-caret">▾</span>
            </button>
            {genMenuOpen && (
              <div className="tb-popover tb-up-popover">
                {[5, 9, 12, 16, 19].map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`tb-pop-item ${maxGen === g ? 'is-active' : ''}`}
                    onClick={() => {
                      setMaxGen(g)
                      setGenMenuOpen(false)
                    }}
                  >
                    {g + 1} generations{' '}
                    {g === 19
                      ? '(to 1440s · max fan)'
                      : g === 16
                        ? '(to 1500s)'
                        : g === 9
                          ? '(to 1760 Cavan)'
                          : ''}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="tb-pill"
            onClick={() => {
              setStyleMenuOpen((o) => !o)
              setGenMenuOpen(false)
            }}
          >
            <span>
              <span className="tb-hide-mobile">
                {chartStyle === 'fan'
                  ? '◐ Fan chart'
                  : chartStyle === 'generations'
                    ? '⊞ Generations'
                    : chartStyle === 'lifespans'
                      ? '▤ Lifespans'
                      : '⑃ Lineage paths'}
              </span>
              <span className="tb-show-mobile-inline">
                {chartStyle === 'fan'
                  ? 'Fan'
                  : chartStyle === 'generations'
                    ? 'Gens'
                    : chartStyle === 'lifespans'
                      ? 'Span'
                      : 'Paths'}
              </span>
            </span>
            <span className="tb-caret">▾</span>
          </button>
          {styleMenuOpen && (
            <div className="tb-popover tb-up-popover">
              <button
                type="button"
                className={`tb-pop-item ${chartStyle === 'fan' ? 'is-active' : ''}`}
                onClick={() => {
                  setChartStyle('fan')
                  setStyleMenuOpen(false)
                }}
              >
                ◐ Fan chart
              </button>
              <button
                type="button"
                className={`tb-pop-item ${chartStyle === 'paths' ? 'is-active' : ''}`}
                onClick={() => {
                  setChartStyle('paths')
                  setStyleMenuOpen(false)
                }}
              >
                ⑃ Lineage paths (Cavan &amp; 1620)
              </button>
              <button
                type="button"
                className={`tb-pop-item ${chartStyle === 'generations' ? 'is-active' : ''}`}
                onClick={() => {
                  setChartStyle('generations')
                  setStyleMenuOpen(false)
                }}
              >
                ⊞ All generations
              </button>
              <button
                type="button"
                className={`tb-pop-item ${chartStyle === 'lifespans' ? 'is-active' : ''}`}
                onClick={() => {
                  setChartStyle('lifespans')
                  setStyleMenuOpen(false)
                }}
              >
                ▤ Lifespan bars (1440–2026)
              </button>
            </div>
          )}
        </div>

        {chartStyle === 'fan' && (
          <>
            <div className="tb-pill tb-zoom-pill">
              <button
                type="button"
                onClick={() => zoomAroundViewportCenter(0.8)}
                aria-label="Zoom out"
              >
                −
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => zoomAroundViewportCenter(1.25)}
                aria-label="Zoom in"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="tb-pill tb-icon-pill"
              onClick={resetView}
              title="Fit fan chart to screen"
              aria-label="Reset zoom"
            >
              ⛶
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export function CommandSearchModal({
  open,
  egoPersonId,
  onClose,
  onSelectPerson,
  onCenterEgo,
  onOpenDoc,
}: {
  open: boolean
  egoPersonId: string
  onClose: () => void
  onSelectPerson: (personId: string) => void
  onCenterEgo: (personId: string) => void
  onOpenDoc: (docId: string) => void
}) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      window.setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (open) onClose()
      } else if (open && e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchedPeople = (
      q
        ? PEOPLE.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.places.toLowerCase().includes(q) ||
              p.years.toLowerCase().includes(q) ||
              (p.role && p.role.toLowerCase().includes(q)) ||
              p.bio.toLowerCase().includes(q)
          )
        : PEOPLE.slice(0, 10)
    ).slice(0, 10)

    const matchedDocs = q
      ? ARCHIVAL_DOCS.filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.year.toLowerCase().includes(q) ||
            d.summary.toLowerCase().includes(q)
        ).slice(0, 6)
      : []

    return { matchedPeople, matchedDocs }
  }, [query])

  if (!open) return null

  return (
    <div
      className="tb-cmd-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="tb-cmd-dialog" role="dialog" aria-modal="true" aria-label="Search family archive">
        <div className="tb-cmd-input-row">
          <span style={{ opacity: 0.55, fontSize: 16 }}>⌕</span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any relative, town (Cavan, Salisbury, Boonville, Lafayette), war, or ship…"
          />
          <button type="button" className="tb-cmd-esc" onClick={onClose}>
            Esc
          </button>
        </div>

        <div className="tb-cmd-results">
          <div className="tb-cmd-section-label">
            Relatives ({results.matchedPeople.length}) · Click to open Life Story
          </div>
          {results.matchedPeople.map((p) => {
            const pCol = getSurnameHex(getPersonSurname(p))
            const pImg = getPersonVisual(p.id, p.branch, p.gen).imageUrl
            return (
              <div key={p.id} className="tb-cmd-row">
                <button
                  type="button"
                  className="tb-cmd-main"
                  onClick={() => {
                    onSelectPerson(p.id)
                    onClose()
                  }}
                >
                  <img
                    src={pImg}
                    alt=""
                    className="tb-cmd-avatar"
                    style={{ borderColor: pCol }}
                    loading="lazy"
                  />
                  <div style={{ minWidth: 0, textAlign: 'left' }}>
                    <div style={{ fontWeight: 600, color: '#F3F0E8', fontSize: 13.5 }}>
                      {p.name} <span style={{ opacity: 0.65, fontWeight: 400 }}>({p.years})</span>
                      {isDocumentedSlaveholder(p) && (
                        <span className="tb-blackmark-pill is-on-dark" style={{ marginLeft: 6 }}>
                          ● Slaveholder
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#A59F95' }}>
                      {getRelationshipToEgo(egoPersonId, p.id)} · {p.places}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  className="tb-cmd-center-btn"
                  onClick={() => {
                    onCenterEgo(p.id)
                    onClose()
                  }}
                >
                  Center tree
                </button>
              </div>
            )
          })}

          {results.matchedDocs.length > 0 && (
            <>
              <div className="tb-cmd-section-label" style={{ marginTop: 10 }}>
                Archival Artifacts &amp; Scans ({results.matchedDocs.length})
              </div>
              {results.matchedDocs.map((d) => (
                <div key={d.id} className="tb-cmd-row">
                  <button
                    type="button"
                    className="tb-cmd-main"
                    onClick={() => {
                      onOpenDoc(d.id)
                      onClose()
                    }}
                  >
                    {d.imageUrl ? (
                      <img src={d.imageUrl} alt="" className="tb-cmd-doc-thumb" loading="lazy" />
                    ) : (
                      <span style={{ fontSize: 13 }}>📄</span>
                    )}
                    <div style={{ minWidth: 0, textAlign: 'left' }}>
                      <div style={{ fontWeight: 600, color: '#F3F0E8', fontSize: 13 }}>
                        {d.title}
                      </div>
                      <div style={{ fontSize: 11, color: '#A59F95' }}>
                        {d.year} · {d.repository}
                      </div>
                    </div>
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
