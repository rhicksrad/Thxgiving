import { BESPOKE_PORTRAITS } from './familyBespokePortraits'
import { getPersonFirstName, getPersonSurname, getSurnameHex } from './familySurnameColors'
import { getPersonVisual, isAiGeneratedVisual } from './familyTreeDocs'
import { PEOPLE, type PersonNode } from './familyTreePeople'
import { buildPersonStandardJourney, type PersonJourneyStop } from './familyTreePlaces'
import { getLifespanRange } from './familyTreeStories'

export interface WaypointCoord {
  lat: number
  lng: number
}

export type ChronoMotionKind = 'ocean' | 'river' | 'overland' | 'military'

export interface PersonMotionLeg {
  id: string
  kind: ChronoMotionKind
  anchorYear: number
  departYear: number
  arriveYear: number
  fromLabel: string
  toLabel: string
  narrative: string
  path: WaypointCoord[]
}

export interface PersonPortraitTrack {
  person: PersonNode
  firstName: string
  surname: string
  color: string
  portraitUrl: string
  isAiArt: boolean
  birthYear: number
  deathYear: number
  isLiving: boolean
  birthPlaceLabel: string
  deathPlaceLabel: string
  birthLat: number
  birthLng: number
  deathLat: number
  deathLng: number
  orbitAngle: number
  orbitRank: number
  laneOffset: number
  priority: number
  legs: PersonMotionLeg[]
}

export type EvaluatedTrackState = 'born' | 'resident' | 'traveling' | 'died'

export interface EvaluatedTrackSnapshot {
  state: EvaluatedTrackState
  lat: number
  lng: number
  age: number
  placeLabel: string
  activityText: string
  fadeAlpha: number
  activeLeg?: PersonMotionLeg
  legProgress?: number
  completedPath?: WaypointCoord[]
}

export interface CameraDirectorKeyframe {
  startYear: number
  endYear: number
  center: [number, number]
  zoom: number
  regionTitle: string
}

export interface GeoEnvelopeBox {
  south: number
  west: number
  north: number
  east: number
}

export interface PopulationWaveSample {
  year: number
  alive: number
  moving: number
}

export interface FeedEventItem {
  id: string
  year: number
  kind: 'born' | 'voyage' | 'war' | 'died'
  personId: string
  personName: string
  portraitUrl: string
  color: string
  isAiArt: boolean
  headline: string
  subline: string
}

const BIRTH_CELEBRATION_WINDOW = 2.8
const DEATH_MEMORIAL_WINDOW = 2.8
const OCEAN_CAMPAIGN_WINDOW = 6.2
const OVERLAND_GLIDE_WINDOW = 4.6
const GOLDEN_ANGLE_RAD = 2.3999632297286533

// Canonical historical waypoints
const WP = {
  // European ports & staging hubs
  leiden: { lat: 52.1601, lng: 4.497 },
  plymouthUk: { lat: 50.37, lng: -4.14 },
  liverpool: { lat: 53.4, lng: -3.0 },
  bremerhaven: { lat: 53.54, lng: 8.58 },
  englishChannel: { lat: 50.8, lng: 0.5 },
  malinHeadUlster: { lat: 55.38, lng: -7.37 },

  // North Atlantic Mayflower & New England corridor
  mayflowerAtl1: { lat: 48.8, lng: -22.5 },
  mayflowerAtl2: { lat: 46.2, lng: -41.0 },
  mayflowerAtl3: { lat: 43.4, lng: -57.5 },
  provincetownHook: { lat: 42.05, lng: -70.18 },
  plymouthMass: { lat: 41.9584, lng: -70.6673 },

  // Liverpool / Ulster Packet -> New York corridor
  irishAtl1: { lat: 51.2, lng: -14.0 },
  irishAtl2: { lat: 47.5, lng: -32.0 },
  irishAtl3: { lat: 43.5, lng: -52.0 },
  nantucketShoals: { lat: 40.5, lng: -69.5 },
  castleGardenNy: { lat: 40.703, lng: -74.017 },

  // Hudson River & Mohawk Valley / Erie Canal
  hudsonHighlands: { lat: 41.45, lng: -73.96 },
  albany: { lat: 42.65, lng: -73.75 },
  mohawkValley: { lat: 43.04, lng: -74.86 },
  syracuse: { lat: 43.0481, lng: -76.1474 },

  // Great Lakes / Erie Shore 1953 Road to Purdue
  buffalo: { lat: 42.88, lng: -78.87 },
  cleveland: { lat: 41.5, lng: -81.69 },
  toledo: { lat: 41.65, lng: -83.53 },
  fortWayne: { lat: 41.08, lng: -85.14 },
  lafayetteIn: { lat: 40.42, lng: -86.88 },

  // Bremen -> Azores -> Florida Straits -> New Orleans -> Mississippi & Missouri Rivers
  azores: { lat: 36.5, lng: -25.0 },
  antillesApproach: { lat: 25.5, lng: -62.0 },
  floridaStraits: { lat: 24.2, lng: -81.8 },
  newOrleans: { lat: 29.95, lng: -90.07 },
  vicksburgRiver: { lat: 32.35, lng: -90.88 },
  memphis: { lat: 35.15, lng: -90.05 },
  cairo: { lat: 37.0, lng: -89.18 },
  stLouis: { lat: 38.63, lng: -90.18 },
  lowerMissouriRiver: { lat: 38.58, lng: -90.95 },

  // Donegal -> New Jersey -> Braddock's Road -> Monongah WV
  delawareCapes: { lat: 38.95, lng: -74.85 },
  centralNewJersey: { lat: 40.35, lng: -74.65 },
  lancasterPa: { lat: 40.04, lng: -76.31 },
  cumberlandMd: { lat: 39.65, lng: -78.76 },
  monongahWv: { lat: 39.485, lng: -80.142 },

  // North Carolina Quakers -> Kanawha -> Free-Soil Southern Ohio
  chathamNc: { lat: 35.72, lng: -79.18 },
  blueRidgeGap: { lat: 36.62, lng: -80.42 },
  kanawhaValley: { lat: 37.8, lng: -81.2 },
  ohioRiverCrossing: { lat: 38.75, lng: -82.99 },
  highlandCoOhio: { lat: 39.202, lng: -83.612 },

  // Wartime Campaign Theaters
  vicksburgBattle: { lat: 32.35, lng: -90.87 },
  cumberlandGap: { lat: 36.6, lng: -83.67 },
  chattanooga: { lat: 35.05, lng: -85.31 },
  andersonvilleGa: { lat: 32.196, lng: -84.13 },
  fortressMonroeVa: { lat: 37.0, lng: -76.3 },
  petersburgVa: { lat: 37.22, lng: -77.4 },
  petersburgWildernessVa: { lat: 37.23, lng: -77.39 },
  wildernessVa: { lat: 38.3, lng: -77.64 },
  fortFisherNc: { lat: 33.97, lng: -77.92 },
  fortDonelsonTn: { lat: 36.49, lng: -87.86 },
  sanFrancisco: { lat: 37.8, lng: -122.42 },
  pearlHarbor: { lat: 21.35, lng: -157.95 },
  midPacificWest: { lat: 30.5, lng: -172.0 },
  tokyoBay: { lat: 35.62, lng: -220.22 }, // 139.78°E unwrapped westward across the Pacific for seamless Leaflet polylines
} as const

// Formation cohorts so families sailing or migrating together travel side-by-side in crisp parallel lanes
const MAYFLOWER_1620_FORMATION: string[] = [
  'gov-william-bradford',
  'john-howland',
  'elizabeth-tilley',
  'francis-cooke',
  'stephen-hopkins',
  'constance-hopkins',
  'john-tilley',
  'joan-hurst-tilley',
  'thomas-rogers-mayflower',
  'joseph-rogers',
]

const HICKS_1953_PURDUE_FORMATION: string[] = [
  'charles-hicks',
  'ruth-muller',
  'bill-hicks',
  'bob-hicks',
  'john-c-hicks',
]

const CAVAN_FAMINE_FORMATION: string[] = [
  'robert-hicks-sr',
  'mary-cassidy',
  'james-b-hicks',
  'william-hicks-salisbury',
  'samuel-hicks',
  'christopher-hicks',
]

const MISSOURI_1848_GERMAN_FORMATION: string[] = [
  'christian-gerding',
  'louise-keisker',
  'christian-friedrich-biesemeier',
  'dorothea-luise-winter',
  'conrad-biesemeier-5th-iowa',
  'christian-ernst-biesemeier',
  'simon-biesemeyer-warren',
  'elizabeth-vieth-biesemeyer',
  'sophia-krone-biesemeyer',
]

const QUAKER_1804_OHIO_FORMATION: string[] = [
  'edom-ratcliff-sr',
  'rachel-cashatt',
  'edom-ratcliff-jr',
]

const CORE_SPOTLIGHT_IDS = new Set<string>([
  'jack-gerding',
  'kyle-gerding',
  'nick-gerding',
  'kelly-gerding',
  'ryan-gerding',
  'bob-hicks',
  'sarah-kimbrell',
  'mike-gerding',
  'linda-gerding',
  'charles-hicks',
  'ruth-muller',
  'les-kimbrell',
  'jane-holt',
  'leroy-gerding',
  'carrie-biesemeyer',
  'ronald-h-woody',
  'louise-tiedt-woody',
  'bill-hicks',
  'john-c-hicks',
  'kevin-hicks',
  'avery-hicks',
  'carson-hicks',
  'xavier-hicks',
  'maddie-hicks',
  'ryan-hicks',
])

function hashString(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function computeDeterministicLaneOffset(personId: string): number {
  const formations = [
    MAYFLOWER_1620_FORMATION,
    HICKS_1953_PURDUE_FORMATION,
    CAVAN_FAMINE_FORMATION,
    MISSOURI_1848_GERMAN_FORMATION,
    QUAKER_1804_OHIO_FORMATION,
  ]
  for (const group of formations) {
    const idx = group.indexOf(personId)
    if (idx !== -1) {
      if (group.length === 1) return 0
      const span = Math.min(0.54, 0.14 * (group.length - 1))
      return Number((-span + (2 * span * idx) / (group.length - 1)).toFixed(3))
    }
  }
  const unit = (hashString(personId) % 1000) / 999 // 0..1
  return Number(((unit * 2 - 1) * 0.52).toFixed(3))
}

function coordsDistanceDeg(a: WaypointCoord, b: WaypointCoord): number {
  const cosLat = Math.cos((((a.lat + b.lat) * 0.5) * Math.PI) / 180)
  const dx = (b.lng - a.lng) * Math.max(0.25, cosLat)
  const dy = b.lat - a.lat
  return Math.hypot(dx, dy)
}

function dedupePolyline(points: WaypointCoord[]): WaypointCoord[] {
  const out: WaypointCoord[] = []
  for (const pt of points) {
    const prev = out[out.length - 1]
    if (!prev || coordsDistanceDeg(prev, pt) > 0.03) {
      out.push({ lat: Number(pt.lat.toFixed(4)), lng: Number(pt.lng.toFixed(4)) })
    }
  }
  if (out.length === 1 && points.length >= 2) {
    const last = points[points.length - 1]
    out.push({ lat: Number(last.lat.toFixed(4)), lng: Number(last.lng.toFixed(4)) })
  }
  return out
}

function unwrapContinuousLongitudes(rawPath: WaypointCoord[]): WaypointCoord[] {
  if (rawPath.length <= 1) return rawPath
  const out: WaypointCoord[] = [{ lat: rawPath[0].lat, lng: rawPath[0].lng }]
  for (let i = 1; i < rawPath.length; i++) {
    const prevLng = out[i - 1].lng
    let lng = rawPath[i].lng
    while (lng - prevLng > 180) lng -= 360
    while (lng - prevLng < -180) lng += 360
    out.push({ lat: rawPath[i].lat, lng })
  }
  return out
}

/**
 * Sample a multi-waypoint sea, river, or overland polyline using cumulative cosine-latitude
 * arc-length parameterization so movement speed is completely smooth and uniform with zero jerky corners.
 */
export function samplePolylineAt(
  rawPath: WaypointCoord[],
  t: number,
  laneOffset = 0
): {
  lat: number
  lng: number
  headingDeg: number
  completedPoints: WaypointCoord[]
} {
  const path = unwrapContinuousLongitudes(rawPath)
  if (path.length === 0) {
    return { lat: 0, lng: 0, headingDeg: 0, completedPoints: [] }
  }
  if (path.length === 1) {
    return {
      lat: path[0].lat,
      lng: path[0].lng,
      headingDeg: 0,
      completedPoints: [{ lat: path[0].lat, lng: path[0].lng }],
    }
  }

  const clampedT = Math.max(0, Math.min(1, t))
  const n = path.length
  const cumLen = new Array<number>(n).fill(0)

  for (let i = 1; i < n; i++) {
    cumLen[i] = cumLen[i - 1] + coordsDistanceDeg(path[i - 1], path[i])
  }

  const totalLen = cumLen[n - 1]
  if (totalLen < 1e-6) {
    return {
      lat: path[0].lat,
      lng: path[0].lng,
      headingDeg: 0,
      completedPoints: [{ lat: path[0].lat, lng: path[0].lng }],
    }
  }

  // Compute smoothed tangent & perpendicular normal at each vertex so formation lanes never kink at corners
  const vertexNormals: { dLat: number; dLng: number }[] = []
  for (let i = 0; i < n; i++) {
    const prev = path[Math.max(0, i - 1)]
    const next = path[Math.min(n - 1, i + 1)]
    const cosLat = Math.max(0.25, Math.cos(((path[i].lat * Math.PI) / 180)))
    const tx = (next.lng - prev.lng) * cosLat
    const ty = next.lat - prev.lat
    const mag = Math.hypot(tx, ty) || 1
    // Left-hand unit normal in isotropic ground space: (-ty, tx)
    const nx = -ty / mag
    const ny = tx / mag
    vertexNormals.push({
      dLat: ny,
      dLng: nx / cosLat,
    })
  }

  const offsetPointAtVertex = (idx: number): WaypointCoord => {
    const s = cumLen[idx] / totalLen
    const env = laneOffset * Math.pow(Math.sin(Math.PI * s), 0.78)
    return {
      lat: path[idx].lat + vertexNormals[idx].dLat * env,
      lng: path[idx].lng + vertexNormals[idx].dLng * env,
    }
  }

  const targetDist = clampedT * totalLen
  let segIdx = 0
  while (segIdx < n - 2 && cumLen[segIdx + 1] < targetDist) {
    segIdx++
  }

  const segStartDist = cumLen[segIdx]
  const segSpan = Math.max(1e-8, cumLen[segIdx + 1] - segStartDist)
  const localU = Math.max(0, Math.min(1, (targetDist - segStartDist) / segSpan))

  const p0 = path[segIdx]
  const p1 = path[segIdx + 1]
  const baseLat = p0.lat + (p1.lat - p0.lat) * localU
  const baseLng = p0.lng + (p1.lng - p0.lng) * localU

  // Blend vertex normals across the active segment for C1-continuous lane curvature
  const n0 = vertexNormals[segIdx]
  const n1 = vertexNormals[segIdx + 1]
  const blendDLat = n0.dLat + (n1.dLat - n0.dLat) * localU
  const blendDLng = n0.dLng + (n1.dLng - n0.dLng) * localU
  const envelope = laneOffset * Math.pow(Math.sin(Math.PI * clampedT), 0.78)

  const lat = baseLat + blendDLat * envelope
  const lng = baseLng + blendDLng * envelope

  const cosMid = Math.max(0.25, Math.cos((baseLat * Math.PI) / 180))
  const dx = (p1.lng - p0.lng) * cosMid
  const dy = p1.lat - p0.lat
  const headingDeg = ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360

  const completedPoints: WaypointCoord[] = []
  for (let i = 0; i <= segIdx; i++) {
    completedPoints.push(offsetPointAtVertex(i))
  }
  const tip = { lat, lng }
  const lastCompleted = completedPoints[completedPoints.length - 1]
  if (!lastCompleted || coordsDistanceDeg(lastCompleted, tip) > 0.002) {
    completedPoints.push(tip)
  }

  return {
    lat,
    lng,
    headingDeg,
    completedPoints,
  }
}

/**
 * Expand an origin -> destination pair into a realistic multi-waypoint maritime, river, or pioneer trail corridor.
 */
function expandHistoricalCorridor(
  from: WaypointCoord,
  to: WaypointCoord,
  person: PersonNode
): { kind: ChronoMotionKind; path: WaypointCoord[] } {
  const isFromEurope = from.lng > -11.5
  const isToAmericas = to.lng < -50

  // 1. Transatlantic Crossings from Europe to North America
  if (isFromEurope && isToAmericas) {
    const isFromIreland = from.lat > 51.4 && from.lng < -5.0
    const isFromGermanyOrContinent = from.lng > 5.0
    const isToGulfOrMissouri = to.lng < -88.5 || (to.lat < 31.5 && to.lng < -85)
    const isToNewEngland =
      (to.lat >= 41.0 && to.lat <= 43.6 && to.lng >= -73.5 && to.lng <= -69.4) ||
      Boolean(person.badges?.includes('MAYFLOWER 1620')) ||
      Boolean(person.badges?.includes('PLYMOUTH COLONY'))
    const isToUpstateNy = to.lat > 42.4 && to.lng < -73.5 && to.lng > -79.8

    // Germany / Bremen -> Azores -> Florida Straits -> New Orleans -> Up Mississippi & Missouri Rivers
    if (isFromGermanyOrContinent && isToGulfOrMissouri) {
      const pts: WaypointCoord[] = [
        from,
        WP.bremerhaven,
        WP.englishChannel,
        WP.azores,
        WP.antillesApproach,
        WP.floridaStraits,
        WP.newOrleans,
      ]
      if (to.lat > 31.5) {
        pts.push(
          WP.vicksburgRiver,
          WP.memphis,
          WP.cairo,
          WP.stLouis,
          WP.lowerMissouriRiver
        )
      }
      pts.push(to)
      return { kind: 'ocean', path: dedupePolyline(pts) }
    }

    // Germany -> Ohio Valley (e.g. Ladbergen -> Cincinnati 1835 via Bremerhaven & Chesapeake/National Road)
    if (isFromGermanyOrContinent && to.lng <= -80 && to.lng >= -88.5) {
      return {
        kind: 'ocean',
        path: dedupePolyline([
          from,
          WP.bremerhaven,
          WP.englishChannel,
          WP.mayflowerAtl1,
          WP.mayflowerAtl2,
          WP.nantucketShoals,
          { lat: 39.28, lng: -76.61 }, // Baltimore / Chesapeake
          WP.cumberlandMd,
          { lat: 40.06, lng: -80.72 }, // Wheeling / Ohio River
          to,
        ]),
      }
    }

    // Ireland (Cavan / Ulster) -> Liverpool Packet -> Castle Garden NY (-> Hudson & Mohawk if Upstate NY)
    if (isFromIreland) {
      const pts: WaypointCoord[] = [
        from,
        WP.liverpool,
        WP.irishAtl1,
        WP.irishAtl2,
        WP.irishAtl3,
        WP.nantucketShoals,
        WP.castleGardenNy,
      ]
      if (isToUpstateNy) {
        pts.push(WP.hudsonHighlands, WP.albany)
        if (to.lng < -74.1) pts.push(WP.mohawkValley)
      }
      pts.push(to)
      return { kind: 'ocean', path: dedupePolyline(pts) }
    }

    // Europe -> New England (1620 Mayflower & 1630-1645 Great Migration)
    if (isToNewEngland) {
      return {
        kind: 'ocean',
        path: dedupePolyline([
          from,
          WP.plymouthUk,
          WP.mayflowerAtl1,
          WP.mayflowerAtl2,
          WP.mayflowerAtl3,
          WP.provincetownHook,
          to,
        ]),
      }
    }

    // Europe -> New Amsterdam / New York / New Jersey / Pennsylvania
    const pts: WaypointCoord[] = [
      from,
      WP.plymouthUk,
      WP.mayflowerAtl1,
      WP.irishAtl2,
      WP.irishAtl3,
      WP.nantucketShoals,
      WP.castleGardenNy,
    ]
    if (isToUpstateNy) {
      pts.push(WP.hudsonHighlands, WP.albany)
      if (to.lng < -74.1) pts.push(WP.mohawkValley)
    }
    pts.push(to)
    return { kind: 'ocean', path: dedupePolyline(pts) }
  }

  // 2. Intra-European North Sea / Channel crossing (e.g. England <-> Leiden)
  if (isFromEurope && to.lng > -11.5 && coordsDistanceDeg(from, to) > 1.8) {
    return {
      kind: 'ocean',
      path: dedupePolyline([
        from,
        { lat: (from.lat + to.lat) * 0.5 - 0.35, lng: (from.lng + to.lng) * 0.5 + 0.4 },
        to,
      ]),
    }
  }

  // 3. Port of New Orleans -> Up the Mississippi & Missouri Rivers to Missouri
  if (from.lat < 31.5 && Math.abs(from.lng - WP.newOrleans.lng) < 2.2 && to.lat > 37.8) {
    const pts: WaypointCoord[] = [
      from,
      WP.vicksburgRiver,
      WP.memphis,
      WP.cairo,
      WP.stLouis,
    ]
    if (to.lng < -90.6) {
      pts.push(WP.lowerMissouriRiver)
    }
    pts.push(to)
    return { kind: 'river', path: dedupePolyline(pts) }
  }

  // 4. Ohio Valley / Cincinnati -> Down Ohio River & Up Mississippi/Missouri to Missouri (Schroer 1837)
  if (
    from.lat >= 38.2 &&
    from.lat <= 40.2 &&
    from.lng >= -85.5 &&
    from.lng <= -83.5 &&
    to.lat >= 38.2 &&
    to.lng <= -90.4
  ) {
    return {
      kind: 'river',
      path: dedupePolyline([
        from,
        { lat: 38.25, lng: -85.76 }, // Louisville Falls of the Ohio
        { lat: 37.97, lng: -87.57 }, // Evansville
        WP.cairo,
        WP.stLouis,
        WP.lowerMissouriRiver,
        to,
      ]),
    }
  }

  // 5. NYC / New Amsterdam / Northern NJ -> Up Hudson River & West along Mohawk Valley / Erie Canal
  if (
    from.lat >= 40.1 &&
    from.lat <= 41.3 &&
    from.lng >= -74.9 &&
    from.lng <= -73.4 &&
    to.lat > 42.4 &&
    to.lng < -73.5
  ) {
    const pts: WaypointCoord[] = [from, WP.hudsonHighlands, WP.albany]
    if (to.lng < -74.2) pts.push(WP.mohawkValley)
    pts.push(to)
    return { kind: 'river', path: dedupePolyline(pts) }
  }

  // 6. Upstate NY / Syracuse -> Erie Shore Corridor to Indiana / Midwest
  if (
    from.lat >= 42.0 &&
    from.lng >= -77.8 &&
    from.lng <= -73.5 &&
    to.lng <= -84.8 &&
    to.lat >= 39.2 &&
    to.lat <= 42.5
  ) {
    return {
      kind: 'overland',
      path: dedupePolyline([
        from,
        WP.buffalo,
        WP.cleveland,
        WP.toledo,
        WP.fortWayne,
        to,
      ]),
    }
  }

  // 7. New England -> Upstate NY (Mohawk Valley / Cortland / Onondaga pioneer turnpike via Albany)
  if (
    from.lng > -73.5 &&
    from.lat >= 41.1 &&
    from.lat <= 43.2 &&
    to.lng < -74.3 &&
    to.lat >= 42.2
  ) {
    return {
      kind: 'overland',
      path: dedupePolyline([from, WP.albany, WP.mohawkValley, to]),
    }
  }

  // 8. North Carolina / Virginia Piedmont -> Free-Soil Southern Ohio / Indiana via Kanawha Valley
  if (
    from.lat >= 34.5 &&
    from.lat <= 37.2 &&
    from.lng >= -81.5 &&
    from.lng <= -77.0 &&
    to.lat >= 38.5 &&
    to.lng <= -82.5
  ) {
    return {
      kind: 'overland',
      path: dedupePolyline([
        from,
        WP.blueRidgeGap,
        WP.kanawhaValley,
        WP.ohioRiverCrossing,
        to,
      ]),
    }
  }

  // 9. Smooth curved overland path for regional migrations
  const dist = coordsDistanceDeg(from, to)
  if (dist > 2.2) {
    const midLat = (from.lat + to.lat) * 0.5 + 0.22
    const midLng = (from.lng + to.lng) * 0.5
    return {
      kind: 'overland',
      path: dedupePolyline([from, { lat: midLat, lng: midLng }, to]),
    }
  }

  return {
    kind: 'overland',
    path: dedupePolyline([from, to]),
  }
}

function parseYearHint(hint: string, placeTitle: string, placesRaw: string, fallbackYear: number): number {
  const m1 = hint.match(/\b(1[5-9]\d{2}|20\d{2})\b/)
  if (m1) return Number(m1[1])
  const m2 = placeTitle.match(/\(.*?\b(1[5-9]\d{2}|20\d{2})\b.*?\)/)
  if (m2) return Number(m2[1])
  const m3 = placesRaw.match(/\(.*?\b(1[5-9]\d{2}|20\d{2})\b.*?\)/)
  if (m3) return Number(m3[1])
  return fallbackYear
}

function resolveRefinedLifespan(person: PersonNode): {
  birthYear: number
  deathYear: number
  isLiving: boolean
} {
  const base = getLifespanRange(person)
  let birthYear = base.start
  if (person.birth) {
    const bm = person.birth.match(/\b(1[5-9]\d{2}|20\d{2})\b/)
    if (bm) birthYear = Number(bm[1])
  }
  return {
    birthYear,
    deathYear: Math.max(birthYear + 1, base.end),
    isLiving: base.isLiving,
  }
}

/**
 * Curated high-precision historical leg builder for signature voyages, pioneer migrations,
 * and wartime campaign round-trips documented in the family archive.
 */
function buildCuratedHistoricalLegs(
  person: PersonNode,
  stops: PersonJourneyStop[],
  birthYear: number,
  deathYear: number
): PersonMotionLeg[] | null {
  const born = { lat: stops[0].lat, lng: stops[0].lng }
  const bornTitle = stops[0].placeTitle
  const finalStop = stops[stops.length - 1]
  const finalCoord = { lat: finalStop.lat, lng: finalStop.lng }
  const finalTitle = finalStop.placeTitle

  // 1. MAYFLOWER 1620 PASSENGERS (10 ancestors sailing in formation across the Atlantic 1619.0 - 1622.5)
  if (person.badges?.includes('MAYFLOWER 1620')) {
    const legs: PersonMotionLeg[] = []
    const viaLeiden = person.places.toLowerCase().includes('leiden')
    let mayflowerOrigin = born
    let mayflowerFromLabel = bornTitle

    if (person.id === 'stephen-hopkins') {
      // 1609-1614 Sea Venture wreck on Bermuda -> Jamestown -> return to London
      legs.push({
        id: `${person.id}-bermuda-jamestown`,
        kind: 'ocean',
        anchorYear: 1610,
        departYear: 1608.5,
        arriveYear: 1612.5,
        fromLabel: 'Hampshire & London, England',
        toLabel: 'Bermuda & Jamestown, Virginia',
        narrative: 'Sailed aboard the Sea Venture (1609), survived the Bermuda hurricane wreck that inspired Shakespeare’s Tempest, and served at Jamestown.',
        path: dedupePolyline([
          born,
          WP.plymouthUk,
          { lat: 38.5, lng: -28.0 },
          { lat: 32.31, lng: -64.75 }, // Bermuda
          { lat: 37.21, lng: -76.78 }, // Jamestown
        ]),
      })
      legs.push({
        id: `${person.id}-jamestown-return-london`,
        kind: 'ocean',
        anchorYear: 1615,
        departYear: 1613.5,
        arriveYear: 1617.5,
        fromLabel: 'Jamestown, Virginia',
        toLabel: 'London, England',
        narrative: 'Returned across the North Atlantic to London to care for his children before joining the 1620 Mayflower voyage.',
        path: dedupePolyline([
          { lat: 37.21, lng: -76.78 },
          { lat: 43.2, lng: -46.0 },
          WP.plymouthUk,
          { lat: 51.51, lng: -0.09 },
        ]),
      })
      mayflowerOrigin = { lat: 51.51, lng: -0.09 }
      mayflowerFromLabel = 'London & Plymouth, England'
    } else if (viaLeiden) {
      const leidenYear = person.id === 'francis-cooke' ? 1604 : person.id === 'gov-william-bradford' ? 1608 : 1613
      const canPreMove = leidenYear > birthYear + 1
      if (canPreMove) {
        legs.push({
          id: `${person.id}-leiden-exile`,
          kind: 'ocean',
          anchorYear: leidenYear,
          departYear: Math.max(birthYear + 0.5, leidenYear - 2.2),
          arriveYear: Math.min(1617.8, leidenYear + 2.2),
          fromLabel: bornTitle,
          toLabel: 'Leiden, Holland',
          narrative: 'Crossed the North Sea to join Rev. John Robinson’s Separatist congregation in Leiden, Holland.',
          path: dedupePolyline([born, { lat: 52.6, lng: 2.1 }, WP.leiden]),
        })
        mayflowerOrigin = WP.leiden
        mayflowerFromLabel = 'Leiden & Plymouth, England'
      }
    }

    legs.push({
      id: `${person.id}-mayflower-1620`,
      kind: 'ocean',
      anchorYear: 1620,
      departYear: 1619.0,
      arriveYear: 1622.5,
      fromLabel: mayflowerFromLabel,
      toLabel: 'Provincetown Hook & Plymouth Colony',
      narrative: 'Sailed 66 days across the North Atlantic aboard the Mayflower (1620), anchoring at Cape Cod Hook to sign the Mayflower Compact before settling Plymouth.',
      path: dedupePolyline([
        mayflowerOrigin,
        WP.plymouthUk,
        WP.mayflowerAtl1,
        WP.mayflowerAtl2,
        WP.mayflowerAtl3,
        WP.provincetownHook,
        WP.plymouthMass,
      ]),
    })

    if (coordsDistanceDeg(WP.plymouthMass, finalCoord) > 0.18 && deathYear > 1635) {
      legs.push({
        id: `${person.id}-colonial-settlement`,
        kind: 'overland',
        anchorYear: 1645,
        departYear: 1642.5,
        arriveYear: 1647.5,
        fromLabel: 'Plymouth Colony',
        toLabel: finalTitle,
        narrative: `Expanded from Plymouth Mother Colony to establish an outer Cape or coastal homestead in ${finalTitle}.`,
        path: dedupePolyline([WP.plymouthMass, finalCoord]),
      })
    }

    return legs
  }

  // 2. HENRY P. LEEPER: County Donegal -> New Jersey -> Braddock's Road -> Monongah, WV (1790-1795)
  if (person.id === 'henry-p-leeper') {
    return [
      {
        id: 'henry-p-leeper-donegal-nj',
        kind: 'ocean',
        anchorYear: 1791,
        departYear: 1787.8,
        arriveYear: 1794.3,
        fromLabel: 'County Donegal, Ulster, Ireland',
        toLabel: 'New Jersey',
        narrative: 'Sailed from Ulster across the North Atlantic into Delaware Bay and New Jersey around 1790–1792.',
        path: dedupePolyline([
          born,
          WP.malinHeadUlster,
          { lat: 52.0, lng: -18.5 },
          { lat: 47.0, lng: -36.0 },
          { lat: 42.4, lng: -54.0 },
          { lat: 39.4, lng: -70.0 },
          WP.delawareCapes,
          WP.centralNewJersey,
        ]),
      },
      {
        id: 'henry-p-leeper-nj-monongah',
        kind: 'overland',
        anchorYear: 1796,
        departYear: 1794.5,
        arriveYear: 1799.5,
        fromLabel: 'New Jersey',
        toLabel: 'Monongah (Yellow Rock Ford), Monongalia Co., Va.',
        narrative: 'Trekking west across Pennsylvania and Cumberland along Braddock’s Road over the Alleghenies to settle Yellow Rock Ford at Monongah (1795).',
        path: dedupePolyline([
          WP.centralNewJersey,
          WP.lancasterPa,
          WP.cumberlandMd,
          WP.monongahWv,
        ]),
      },
    ]
  }

  // 3. NORTH CAROLINA QUAKERS -> FREE-SOIL SOUTHERN OHIO (~1804: Edom Ratcliff Sr., Rachel Cashatt, Edom Ratcliff Jr.)
  if (
    person.id === 'edom-ratcliff-sr' ||
    person.id === 'edom-ratcliff-jr' ||
    person.id === 'rachel-cashatt'
  ) {
    const legs: PersonMotionLeg[] = [
      {
        id: `${person.id}-quaker-nc-ohio-1804`,
        kind: 'overland',
        anchorYear: 1804,
        departYear: 1801.5,
        arriveYear: 1806.5,
        fromLabel: 'Chatham County, North Carolina',
        toLabel: 'Highland County, Ohio',
        narrative: 'Joined the 1804 Quaker conscience migration out of slaveholding North Carolina up the New River & Kanawha Valley across the Ohio River to free-soil Highland County, Ohio.',
        path: dedupePolyline([
          WP.chathamNc,
          WP.blueRidgeGap,
          WP.kanawhaValley,
          WP.ohioRiverCrossing,
          WP.highlandCoOhio,
        ]),
      },
    ]
    if (person.id === 'edom-ratcliff-jr' || person.id === 'rachel-cashatt') {
      if (coordsDistanceDeg(WP.highlandCoOhio, finalCoord) > 0.4) {
        legs.push({
          id: `${person.id}-ohio-howard-indiana`,
          kind: 'overland',
          anchorYear: 1848,
          departYear: 1845.5,
          arriveYear: 1850.5,
          fromLabel: 'Highland County, Ohio',
          toLabel: 'Russiaville, Howard County, Indiana',
          narrative: 'Followed the Quaker National Road frontier west from Highland County, Ohio into Howard County, Indiana.',
          path: dedupePolyline([
            WP.highlandCoOhio,
            { lat: 39.83, lng: -84.89 }, // Richmond IN Quaker hub
            finalCoord,
          ]),
        })
      }
    }
    return legs
  }

  // 4. COUNTY CAVAN IRISH FAMINE EXODUS + JAMES B. HICKS 115TH NY CIVIL WAR CAMPAIGN
  if (CAVAN_FAMINE_FORMATION.includes(person.id)) {
    if (person.id === 'james-b-hicks') {
      return [
        {
          id: 'james-b-hicks-cavan-manhattan-1849',
          kind: 'ocean',
          anchorYear: 1849,
          departYear: 1846.5,
          arriveYear: 1852.2,
          fromLabel: 'Killashandra, County Cavan, Ireland',
          toLabel: 'Castle Garden & Manhattan, New York',
          narrative: 'Departed Killashandra, County Cavan during the Great Famine via Liverpool packet across the Atlantic to New York Harbor (recorded in Manhattan by 1850).',
          path: dedupePolyline([
            born,
            WP.liverpool,
            WP.irishAtl1,
            WP.irishAtl2,
            WP.irishAtl3,
            WP.nantucketShoals,
            WP.castleGardenNy,
          ]),
        },
        {
          id: 'james-b-hicks-hudson-mohawk-1853',
          kind: 'river',
          anchorYear: 1854,
          departYear: 1852.5,
          arriveYear: 1857.5,
          fromLabel: 'Manhattan, New York',
          toLabel: 'Stratford & Salisbury, Herkimer Co., N.Y.',
          narrative: 'Steamed north up the Hudson River to Albany and west through the Mohawk Valley to join his brothers in the Adirondack foothills of Stratford & Salisbury.',
          path: dedupePolyline([
            WP.castleGardenNy,
            WP.hudsonHighlands,
            WP.albany,
            WP.mohawkValley,
            finalCoord,
          ]),
        },
        {
          id: 'james-b-hicks-civil-war-outbound',
          kind: 'military',
          anchorYear: 1864,
          departYear: 1863.2,
          arriveYear: 1865.0,
          fromLabel: 'Stratford & Salisbury, N.Y.',
          toLabel: 'Petersburg, Va. & Fort Fisher, N.C.',
          narrative: 'Marched south with the 115th New York Volunteer Infantry ("Iron Hearted Regiment") to the Siege of Petersburg and the amphibious capture of Fort Fisher, N.C.',
          path: dedupePolyline([
            finalCoord,
            WP.albany,
            WP.castleGardenNy,
            WP.fortressMonroeVa,
            WP.petersburgVa,
            WP.fortFisherNc,
          ]),
        },
        {
          id: 'james-b-hicks-civil-war-return',
          kind: 'military',
          anchorYear: 1865,
          departYear: 1865.0,
          arriveYear: 1866.5,
          fromLabel: 'Fort Fisher, N.C.',
          toLabel: 'Salisbury Center, Herkimer Co., N.Y.',
          narrative: 'Mustered out at the close of the Civil War in 1865 and returned up the Hudson and Mohawk Rivers to Salisbury Center, New York.',
          path: dedupePolyline([
            WP.fortFisherNc,
            WP.petersburgVa,
            WP.castleGardenNy,
            WP.albany,
            WP.mohawkValley,
            finalCoord,
          ]),
        },
      ]
    }

    // Robert Hicks Sr., Mary Cassidy, William Hicks, Samuel Hicks, infant Christopher Hicks
    const cavanAnchor = person.id === 'christopher-hicks' ? 1852 : 1851
    return [
      {
        id: `${person.id}-cavan-salisbury-crossing`,
        kind: 'ocean',
        anchorYear: cavanAnchor,
        departYear: Math.max(birthYear, cavanAnchor - 3.25),
        arriveYear: cavanAnchor + 3.25,
        fromLabel: bornTitle,
        toLabel: finalTitle,
        narrative: 'Crossed from Killashandra Parish, County Cavan via Liverpool to Castle Garden, NY, ascending the Hudson River to Albany and the Mohawk Valley to Herkimer County.',
        path: dedupePolyline([
          born,
          WP.liverpool,
          WP.irishAtl1,
          WP.irishAtl2,
          WP.irishAtl3,
          WP.nantucketShoals,
          WP.castleGardenNy,
          WP.hudsonHighlands,
          WP.albany,
          WP.mohawkValley,
          finalCoord,
        ]),
      },
    ]
  }

  // 4b. 1851-1852 WARWICKSHIRE & WEST SUSSEX -> SYRACUSE / DEWITT ERIE CANAL IMMIGRANTS (Spencer & Jutton)
  if (
    person.id === 'william-spencer' ||
    person.id === 'richard-spencer-dewitt' ||
    person.id === 'sarah-jutton' ||
    person.id === 'jacob-jutton' ||
    person.id === 'sarah-helen-ansell'
  ) {
    const isSpencer = person.id.includes('spencer')
    const anchor = isSpencer ? 1852 : 1851
    return [
      {
        id: `${person.id}-england-syracuse-${anchor}`,
        kind: 'ocean',
        anchorYear: anchor,
        departYear: anchor - 2.8,
        arriveYear: anchor + 2.8,
        fromLabel: bornTitle,
        toLabel: 'Syracuse & DeWitt, Onondaga Co., N.Y.',
        narrative: isSpencer
          ? 'Emigrated from Honington, Warwickshire across the Atlantic to New York and traveled up the Hudson River and Erie Canal to DeWitt and Syracuse, N.Y. (1852).'
          : 'Emigrated from Shipley, West Sussex across the Atlantic to New York and west via the Erie Canal to Syracuse, Onondaga County, N.Y. (1851).',
        path: dedupePolyline([
          born,
          isSpencer ? WP.liverpool : WP.plymouthUk,
          WP.irishAtl1,
          WP.irishAtl2,
          WP.irishAtl3,
          WP.nantucketShoals,
          WP.castleGardenNy,
          WP.hudsonHighlands,
          WP.albany,
          WP.mohawkValley,
          WP.syracuse,
        ]),
      },
    ]
  }

  // 5. GERMAN BREMEN -> NEW ORLEANS -> MISSISSIPPI & MISSOURI RIVER PIONEERS (+ CONRAD BIESEMEIER 5TH IOWA CAVALRY)
  if (person.id === 'conrad-biesemeier-5th-iowa') {
    const pinckneyMo = { lat: 38.6592, lng: -91.1574 }
    return [
      {
        id: 'conrad-biesemeier-1849-bremen-missouri',
        kind: 'ocean',
        anchorYear: 1849,
        departYear: 1846.0,
        arriveYear: 1852.5,
        fromLabel: 'Hummerbruch, Principality of Lippe, Germany',
        toLabel: 'Pinckney, Warren County, Missouri',
        narrative: 'Sailed at age seven with his parents from Bremerhaven via the Azores and New Orleans, steaming up the Mississippi and Missouri Rivers to Warren County (1849).',
        path: dedupePolyline([
          born,
          WP.bremerhaven,
          WP.englishChannel,
          WP.azores,
          WP.antillesApproach,
          WP.floridaStraits,
          WP.newOrleans,
          WP.vicksburgRiver,
          WP.memphis,
          WP.cairo,
          WP.stLouis,
          WP.lowerMissouriRiver,
          pinckneyMo,
        ]),
      },
      {
        id: 'conrad-biesemeier-5th-iowa-outbound',
        kind: 'military',
        anchorYear: 1862,
        departYear: 1861.2,
        arriveYear: 1863.8,
        fromLabel: 'Pinckney, Warren Co., Mo.',
        toLabel: 'Fort Donelson & Tennessee Theater',
        narrative: 'Enlisted in Co. D, 5th Iowa Volunteer Cavalry (1861–1865), riding south from Missouri through Cairo to Fort Donelson and the Tennessee campaigns.',
        path: dedupePolyline([
          pinckneyMo,
          WP.stLouis,
          WP.cairo,
          WP.fortDonelsonTn,
        ]),
      },
      {
        id: 'conrad-biesemeier-5th-iowa-return',
        kind: 'military',
        anchorYear: 1865,
        departYear: 1863.9,
        arriveYear: 1865.8,
        fromLabel: 'Fort Donelson & Tennessee',
        toLabel: 'Warren County, Missouri',
        narrative: 'Completed four years of Union cavalry service in 1865 and returned up the Mississippi to Warren County, Missouri.',
        path: dedupePolyline([
          WP.fortDonelsonTn,
          WP.cairo,
          WP.stLouis,
          pinckneyMo,
        ]),
      },
      {
        id: 'conrad-biesemeier-nebraska-homestead',
        kind: 'overland',
        anchorYear: 1874,
        departYear: 1871.5,
        arriveYear: 1876.5,
        fromLabel: 'Warren County, Missouri',
        toLabel: 'Sterling, Johnson County, Nebraska',
        narrative: 'Pioneered up the Missouri River corridor after the Civil War to homestead in Sterling, Johnson County, Nebraska.',
        path: dedupePolyline([
          pinckneyMo,
          { lat: 38.97, lng: -92.74 },
          { lat: 39.77, lng: -94.85 },
          finalCoord,
        ]),
      },
    ]
  }

  if (
    person.id === 'johann-heinrich-wilhelm-schroer' ||
    person.id === 'maria-elsabein-kuck' ||
    person.id === 'william-heinrich-schroer'
  ) {
    const cincinnati = { lat: 39.1031, lng: -84.512 }
    const warrenMo = { lat: 38.6592, lng: -91.1574 }
    const legs: PersonMotionLeg[] = [
      {
        id: `${person.id}-ladbergen-cincinnati-1835`,
        kind: 'ocean',
        anchorYear: 1835,
        departYear: Math.max(birthYear, 1832.2),
        arriveYear: 1836.6,
        fromLabel: 'Ladbergen, Westphalia, Prussia',
        toLabel: 'Cincinnati, Ohio',
        narrative: 'Emigrated from Ladbergen, Westphalia via Bremerhaven across the Atlantic and west to Cincinnati, Ohio (1835).',
        path: dedupePolyline([
          born,
          WP.bremerhaven,
          WP.englishChannel,
          WP.mayflowerAtl1,
          WP.mayflowerAtl2,
          WP.nantucketShoals,
          { lat: 39.28, lng: -76.61 },
          WP.cumberlandMd,
          { lat: 40.06, lng: -80.72 },
          cincinnati,
        ]),
      },
      {
        id: `${person.id}-cincinnati-warren-mo-1837`,
        kind: 'river',
        anchorYear: 1838,
        departYear: 1836.8,
        arriveYear: 1841.5,
        fromLabel: 'Cincinnati, Ohio',
        toLabel: 'Warren County, Missouri',
        narrative: 'Steamed down the Ohio River past Louisville to Cairo and ascended the Mississippi and Missouri Rivers to Warren County, Missouri (1837).',
        path: dedupePolyline([
          cincinnati,
          { lat: 38.25, lng: -85.76 },
          { lat: 37.97, lng: -87.57 },
          WP.cairo,
          WP.stLouis,
          WP.lowerMissouriRiver,
          warrenMo,
        ]),
      },
    ]
    if (person.id === 'william-heinrich-schroer' && coordsDistanceDeg(warrenMo, finalCoord) > 0.25) {
      legs.push({
        id: 'william-heinrich-schroer-big-spring',
        kind: 'overland',
        anchorYear: 1870,
        departYear: 1867.5,
        arriveYear: 1872.5,
        fromLabel: 'Warren County, Missouri',
        toLabel: finalTitle,
        narrative: 'Established his family farmstead in Big Spring, Montgomery County, Missouri.',
        path: dedupePolyline([warrenMo, finalCoord]),
      })
    }
    return legs
  }

  if (person.id === 'henry-gerding-warren') {
    const boeufMo = { lat: 38.6095, lng: -91.2218 }
    if (coordsDistanceDeg(boeufMo, finalCoord) > 0.2) {
      return [
        {
          id: 'henry-gerding-warren-mkt-corridor',
          kind: 'river',
          anchorYear: 1878,
          departYear: 1875.5,
          arriveYear: 1880.5,
          fromLabel: 'Boeuf Twp., Franklin Co., Mo.',
          toLabel: finalTitle,
          narrative: 'Moved along the Missouri River MKT corridor in central Missouri.',
          path: dedupePolyline([boeufMo, finalCoord]),
        },
      ]
    }
    return []
  }

  if (
    person.id === 'christian-gerding' ||
    person.id === 'louise-keisker' ||
    person.id === 'friedrich-biesemeyer' ||
    person.id === 'christian-friedrich-biesemeier' ||
    person.id === 'dorothea-luise-winter' ||
    person.id === 'christian-ernst-biesemeier' ||
    person.id === 'simon-biesemeyer-warren' ||
    person.id === 'elizabeth-vieth-biesemeyer' ||
    person.id === 'sophia-krone-biesemeyer' ||
    person.id === 'anna-feldmann' ||
    person.id === 'catherine-lisette-wessel' ||
    person.id === 'heinrich-wilhelm-dieckmann' ||
    person.id === 'johanna-maria-wahlbrink'
  ) {
    const anchorByPerson: Record<string, number> = {
      'friedrich-biesemeyer': 1833,
      'simon-biesemeyer-warren': 1845,
      'elizabeth-vieth-biesemeyer': 1845,
      'sophia-krone-biesemeyer': 1846,
      'christian-gerding': 1848,
      'louise-keisker': 1848,
      'christian-friedrich-biesemeier': 1849,
      'dorothea-luise-winter': 1849,
      'christian-ernst-biesemeier': 1849,
      'anna-feldmann': 1850,
      'catherine-lisette-wessel': 1852,
      'heinrich-wilhelm-dieckmann': 1853,
      'johanna-maria-wahlbrink': 1854,
    }
    const anchor = anchorByPerson[person.id] ?? 1848
    const firstMoDest =
      person.id === 'christian-ernst-biesemeier' || person.id === 'catherine-lisette-wessel'
        ? { lat: 38.6592, lng: -91.1574 }
        : finalCoord
    const firstMoLabel =
      person.id === 'christian-ernst-biesemeier' || person.id === 'catherine-lisette-wessel'
        ? 'Pinckney & Charrette, Warren Co., Mo.'
        : finalTitle

    const legs: PersonMotionLeg[] = [
      {
        id: `${person.id}-bremen-new-orleans-missouri`,
        kind: 'ocean',
        anchorYear: anchor,
        departYear: Math.max(birthYear, anchor - 3.25),
        arriveYear: anchor + 3.0,
        fromLabel: bornTitle,
        toLabel: firstMoLabel,
        narrative:
          person.id === 'christian-gerding'
            ? 'Sailed from Bremen through the English Channel, Azores, and Florida Straits, landing at New Orleans on Feb. 11, 1848 before steaming up the Mississippi and Missouri Rivers to Franklin County.'
            : `Emigrated from Westphalia / Lippe via Bremerhaven to the Port of New Orleans and ascended the Mississippi & Missouri Rivers to ${firstMoLabel} (${anchor}).`,
        path: dedupePolyline([
          born,
          WP.bremerhaven,
          WP.englishChannel,
          WP.azores,
          WP.antillesApproach,
          WP.floridaStraits,
          WP.newOrleans,
          WP.vicksburgRiver,
          WP.memphis,
          WP.cairo,
          WP.stLouis,
          WP.lowerMissouriRiver,
          firstMoDest,
        ]),
      },
    ]

    if (
      (person.id === 'christian-ernst-biesemeier' || person.id === 'catherine-lisette-wessel') &&
      coordsDistanceDeg(firstMoDest, finalCoord) > 0.3
    ) {
      legs.push({
        id: `${person.id}-new-franklin`,
        kind: 'river',
        anchorYear: 1884,
        departYear: 1881.5,
        arriveYear: 1886.5,
        fromLabel: 'Pinckney & Charrette, Warren Co., Mo.',
        toLabel: finalTitle,
        narrative: 'Moved upstream along the Missouri River Boonslick corridor from Warren County to New Franklin in Howard County, Missouri.',
        path: dedupePolyline([firstMoDest, { lat: 38.7, lng: -91.95 }, finalCoord]),
      })
    }

    return legs
  }

  // 6. CIVIL WAR CAMPAIGN EXCURSIONS: Ferrell, Kimbrell, Pittser
  if (person.id === 'pvt-adam-ferrell') {
    const indianaHome = { lat: 40.48, lng: -86.13 }
    const legs: PersonMotionLeg[] = []
    if (coordsDistanceDeg(born, indianaHome) > 0.5) {
      legs.push({
        id: 'pvt-adam-ferrell-pioneer-indiana',
        kind: 'overland',
        anchorYear: 1850,
        departYear: 1847.5,
        arriveYear: 1852.5,
        fromLabel: bornTitle,
        toLabel: 'Decatur & Howard Counties, Indiana',
        narrative: 'Settled on the central Indiana frontier in Decatur and Howard Counties prior to the Civil War.',
        path: dedupePolyline([born, indianaHome]),
      })
    }
    legs.push({
      id: 'pvt-adam-ferrell-vicksburg-campaign',
      kind: 'military',
      anchorYear: 1863,
      departYear: 1861.5,
      arriveYear: 1863.6,
      fromLabel: 'Howard & Decatur Cos., Indiana',
      toLabel: 'Vicksburg, Mississippi',
      narrative: 'Marched south with the Indiana Volunteer Infantry down the Mississippi through Memphis to the Siege of Vicksburg, giving his life for the Union in July 1863.',
      path: dedupePolyline([
         coordsDistanceDeg(born, indianaHome) > 0.5 ? indianaHome : born,
        { lat: 39.77, lng: -86.16 }, // Indianapolis muster
        { lat: 38.25, lng: -85.76 }, // Louisville
        WP.cairo,
        WP.memphis,
        WP.vicksburgBattle,
      ]),
    })
    return legs
  }

  if (person.id === 'john-b-kimbrell') {
    const estillKy = { lat: 37.7, lng: -83.97 }
    return [
      {
        id: 'john-b-kimbrell-andersonville-outbound',
        kind: 'military',
        anchorYear: 1863,
        departYear: 1862.6,
        arriveYear: 1864.4,
        fromLabel: 'Estill County, Kentucky',
        toLabel: 'Andersonville Prison, Georgia',
        narrative: 'Served in the Union Kentucky Volunteer Infantry across Cumberland Gap; captured in campaign and endured imprisonment at Camp Sumter (Andersonville, Ga.).',
        path: dedupePolyline([
          estillKy,
          WP.cumberlandGap,
          WP.chattanooga,
          { lat: 33.75, lng: -84.39 },
          WP.andersonvilleGa,
        ]),
      },
      {
        id: 'john-b-kimbrell-andersonville-return',
        kind: 'military',
        anchorYear: 1865,
        departYear: 1864.5,
        arriveYear: 1866.0,
        fromLabel: 'Andersonville, Georgia',
        toLabel: 'Estill & Powell Counties, Kentucky',
        narrative: 'Survived Andersonville Prison and returned north through Cumberland Gap in 1865 to his family in Estill and Powell Counties, Kentucky.',
        path: dedupePolyline([
          WP.andersonvilleGa,
          { lat: 33.75, lng: -84.39 },
          WP.chattanooga,
          WP.cumberlandGap,
          finalCoord,
        ]),
      },
    ]
  }

  if (person.id === 'john-andrew-pittser') {
    return [
      {
        id: 'john-andrew-pittser-petersburg-outbound',
        kind: 'military',
        anchorYear: 1864,
        departYear: 1863.4,
        arriveYear: 1864.9,
        fromLabel: 'Highland County, Southern Ohio',
        toLabel: 'Wilderness & Petersburg, Virginia',
        narrative: 'Enlisted in the 60th Ohio Volunteer Infantry (1864), fighting through Grant’s Overland Campaign from the Wilderness and Spotsylvania to the Siege of Petersburg.',
        path: dedupePolyline([
          born,
          { lat: 39.96, lng: -82.99 },
          { lat: 40.06, lng: -80.72 },
          { lat: 39.32, lng: -77.73 },
          WP.wildernessVa,
          WP.petersburgWildernessVa,
        ]),
      },
      {
        id: 'john-andrew-pittser-petersburg-return',
        kind: 'military',
        anchorYear: 1865,
        departYear: 1864.9,
        arriveYear: 1866.2,
        fromLabel: 'Petersburg, Virginia',
        toLabel: 'Highland County, Ohio',
        narrative: 'Marched in the 1865 victory review after Appomattox and returned home from Virginia to Southern Ohio.',
        path: dedupePolyline([
          WP.petersburgWildernessVa,
          { lat: 38.89, lng: -77.03 },
          { lat: 40.06, lng: -80.72 },
          born,
        ]),
      },
      {
        id: 'john-andrew-pittser-ohio-kirklin-indiana',
        kind: 'overland',
        anchorYear: 1875,
        departYear: 1872.5,
        arriveYear: 1877.5,
        fromLabel: 'Highland County, Ohio',
        toLabel: 'Kirklin, Clinton County, Indiana',
        narrative: 'Moved west from Southern Ohio to farm in Howard and Clinton Counties (Kirklin), Indiana.',
        path: dedupePolyline([
          born,
          { lat: 39.83, lng: -84.89 },
          finalCoord,
        ]),
      },
    ]
  }

  // 7. WORLD WAR II PACIFIC CAMPAIGN EXCURSIONS: Les Kimbrell & Leroy Gerding
  if (person.id === 'les-kimbrell') {
    return [
      {
        id: 'les-kimbrell-wwii-japan-outbound',
        kind: 'military',
        anchorYear: 1945,
        departYear: 1944.4,
        arriveYear: 1945.7,
        fromLabel: 'Darlington & Lafayette, Indiana',
        toLabel: 'San Francisco & Tokyo Bay, Japan',
        narrative: 'Deployed across the American West to San Francisco and sailed across the Pacific for U.S. Army service in Occupied Japan (1945–1946).',
        path: dedupePolyline([
          WP.lafayetteIn,
          { lat: 41.26, lng: -95.93 }, // Omaha rail hub
          { lat: 40.76, lng: -111.89 }, // Salt Lake rail hub
          WP.sanFrancisco,
          WP.midPacificWest,
          WP.tokyoBay,
        ]),
      },
      {
        id: 'les-kimbrell-wwii-japan-return',
        kind: 'military',
        anchorYear: 1946,
        departYear: 1945.7,
        arriveYear: 1947.0,
        fromLabel: 'Tokyo Bay, Occupied Japan',
        toLabel: 'Purdue University & Lafayette, Indiana',
        narrative: 'Returned home from Tokyo Bay via San Francisco to Indiana, enrolling in engineering at Purdue University (Class of ’53) on the GI Bill.',
        path: dedupePolyline([
          WP.tokyoBay,
          WP.midPacificWest,
          WP.sanFrancisco,
          { lat: 40.76, lng: -111.89 },
          { lat: 41.26, lng: -95.93 },
          WP.lafayetteIn,
        ]),
      },
    ]
  }

  if (person.id === 'leroy-gerding') {
    const boonvilleMo = { lat: 38.9736, lng: -92.7432 }
    return [
      {
        id: 'leroy-gerding-wwii-pacific-outbound',
        kind: 'military',
        anchorYear: 1943,
        departYear: 1942.6,
        arriveYear: 1944.7,
        fromLabel: 'New Franklin & Boonville, Mo.',
        toLabel: 'Pearl Harbor & Western Pacific',
        narrative: 'Reported for World War II U.S. Navy fleet duty, crossing west to California and sailing to Pearl Harbor and the Western Pacific theater (1943–1946).',
        path: dedupePolyline([
          born,
          { lat: 39.09, lng: -94.58 }, // Kansas City
          { lat: 40.76, lng: -111.89 },
          WP.sanFrancisco,
          WP.pearlHarbor,
        ]),
      },
      {
        id: 'leroy-gerding-wwii-pacific-return',
        kind: 'military',
        anchorYear: 1946,
        departYear: 1944.8,
        arriveYear: 1946.6,
        fromLabel: 'Pearl Harbor & Western Pacific',
        toLabel: 'Boonville, Cooper County, Mo.',
        narrative: 'Honorably discharged from the U.S. Navy in 1946 and returned home to Boonville on the Missouri River to wed Carrie Anna Biesemeyer.',
        path: dedupePolyline([
          WP.pearlHarbor,
          WP.sanFrancisco,
          { lat: 40.76, lng: -111.89 },
          { lat: 39.09, lng: -94.58 },
          boonvilleMo,
        ]),
      },
    ]
  }

  // 8. 1953 SYRACUSE -> PURDUE / LAFAYETTE FAMILY MOVE (Charles, Ruth, Bill, Bob, John C. Hicks)
  if (HICKS_1953_PURDUE_FORMATION.includes(person.id)) {
    const legs: PersonMotionLeg[] = []

    if (person.id === 'ruth-muller') {
      // Born Richmond VA 1920 -> Cortland & Syracuse NY before 1953
      legs.push({
        id: 'ruth-muller-richmond-syracuse',
        kind: 'overland',
        anchorYear: 1938,
        departYear: 1935.5,
        arriveYear: 1940.5,
        fromLabel: 'Richmond, Virginia',
        toLabel: 'Cortland & Syracuse, New York',
        narrative: 'Moved north from Richmond, Virginia to Central New York (Cortland & Syracuse), where she met and married WWII veteran Charles R. Hicks.',
        path: dedupePolyline([
          born,
          { lat: 38.9, lng: -77.04 }, // Washington DC
          { lat: 40.27, lng: -76.88 }, // Harrisburg / Susquehanna
          { lat: 42.6, lng: -76.18 }, // Cortland NY
          WP.syracuse,
        ]),
      })
    }

    legs.push({
      id: `${person.id}-syracuse-purdue-1953`,
      kind: 'overland',
      anchorYear: 1953,
      departYear: person.id === 'john-c-hicks' ? 1952.0 : 1950.8,
      arriveYear: 1955.8,
      fromLabel: 'Syracuse, Onondaga Co., N.Y.',
      toLabel: 'Purdue University & Lafayette, Ind.',
      narrative: 'Traveled west along the Lake Erie & Maumee corridor through Buffalo, Cleveland, Toledo, and Fort Wayne as Prof. Charles R. Hicks joined the Purdue University faculty in 1953.',
      path: dedupePolyline([
        WP.syracuse,
        WP.buffalo,
        WP.cleveland,
        WP.toledo,
        WP.fortWayne,
        WP.lafayetteIn,
      ]),
    })

    if (person.id === 'bill-hicks' && coordsDistanceDeg(WP.lafayetteIn, finalCoord) > 0.35) {
      legs.push({
        id: 'bill-hicks-purdue-indianapolis',
        kind: 'overland',
        anchorYear: 1969,
        departYear: 1966.5,
        arriveYear: 1971.5,
        fromLabel: 'West Lafayette (Purdue ’66), Ind.',
        toLabel: finalTitle,
        narrative: 'After graduating from Purdue University (Class of 1966), established his career and family home in Indianapolis.',
        path: dedupePolyline([WP.lafayetteIn, finalCoord]),
      })
    }

    if (person.id === 'john-c-hicks' && coordsDistanceDeg(WP.lafayetteIn, finalCoord) > 0.35) {
      legs.push({
        id: 'john-c-hicks-lafayette-swayzee',
        kind: 'overland',
        anchorYear: 1977,
        departYear: 1974.5,
        arriveYear: 1979.5,
        fromLabel: 'Lafayette, Tippecanoe Co., Ind.',
        toLabel: finalTitle,
        narrative: 'Moved east across central Indiana from Lafayette to settle in Swayzee, Grant County, Indiana.',
        path: dedupePolyline([WP.lafayetteIn, finalCoord]),
      })
    }

    return legs
  }

  return null
}

/**
 * Automatic chronological motion-leg builder for any ancestor without a custom showcase override,
 * turning standardized journey stops into non-overlapping sea, river, and pioneer overland legs.
 */
function extractTransatlanticYearFromBio(
  bio: string,
  birthYear: number,
  deathYear: number
): number | null {
  const re =
    /\b(?:sailed|emigrat\w*|immigrat\w*|arrived|landed|crossed|aboard|came to|passenger|migrated)\b[^.;]{0,65}?\b(1[6-9]\d{2})\b/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(bio)) !== null) {
    const yr = Number(m[1])
    if (yr >= Math.max(1607, birthYear) && yr <= deathYear) {
      return yr
    }
  }
  return null
}

function buildStandardMotionLegs(
  person: PersonNode,
  stops: PersonJourneyStop[],
  birthYear: number,
  deathYear: number
): PersonMotionLeg[] {
  const curated = buildCuratedHistoricalLegs(person, stops, birthYear, deathYear)
  if (curated) return curated

  // Filter consecutive stops that represent genuine geographic movement (> 0.05 deg, ignoring same-town offset)
  const distinctStops: PersonJourneyStop[] = [stops[0]]
  for (let i = 1; i < stops.length; i++) {
    const prev = distinctStops[distinctStops.length - 1]
    const curr = stops[i]
    if (coordsDistanceDeg(prev, curr) > 0.055) {
      distinctStops.push(curr)
    }
  }

  if (distinctStops.length < 2) return []

  const legCount = distinctStops.length - 1
  const usableStart = birthYear + Math.min(4, Math.max(1, (deathYear - birthYear) * 0.16))
  const usableEnd = Math.max(usableStart + 2, deathYear - Math.min(4, (deathYear - birthYear) * 0.12))
  const legs: PersonMotionLeg[] = []

  for (let i = 0; i < legCount; i++) {
    const sFrom = distinctStops[i]
    const sTo = distinctStops[i + 1]
    const frac = (i + 0.5) / legCount
    const defaultAnchor = Math.round(usableStart + (usableEnd - usableStart) * frac)
    let parsedYear =
      sTo.stage === 'travel'
        ? parseYearHint(sTo.yearLabel, sTo.placeTitle, person.places, defaultAnchor)
        : parseYearHint('', sTo.placeTitle, person.places, defaultAnchor)

    // For Europe -> North America ocean crossings, mine `person.bio` for documented voyage years
    // and prevent post-arrival U.S. census dates (e.g. 1860 census in `places`) from turning into Civil-War ocean voyages!
    const isEuroToAmerica = sFrom.lng > -25 && sTo.lng < -50 && person.gen >= 3
    if (isEuroToAmerica) {
      const bioYr = extractTransatlanticYearFromBio(person.bio, birthYear, deathYear)
      if (bioYr !== null) {
        parsedYear = bioYr
      } else if (birthYear < 1630 && sTo.lat > 39.8 && parsedYear < 1629) {
        // Pre-Mayflower-born Great Migration colonists (e.g. Henry Wolcott 1630) crossed in 1630–1638, never in 1600!
        parsedYear = Math.min(deathYear - 1, Math.max(birthYear + 2, 1633))
      } else if (birthYear >= 1790 && birthYear <= 1848 && parsedYear > 1853) {
        // Antebellum German/Irish/English pioneers (e.g. Charlotte Dothage Schroer b. 1839 in Warren Co., Mo.) crossed by 1848–1852
        parsedYear = Math.min(deathYear - 1, Math.max(birthYear + 5, 1848))
      }
    }

    const anchorYear = Math.max(birthYear + 1, Math.min(deathYear - 1, parsedYear))

    const { kind, path } = expandHistoricalCorridor(
      { lat: sFrom.lat, lng: sFrom.lng },
      { lat: sTo.lat, lng: sTo.lng },
      person
    )

    const windowSpan =
      kind === 'ocean' || kind === 'military' ? OCEAN_CAMPAIGN_WINDOW : OVERLAND_GLIDE_WINDOW
    const half = windowSpan * 0.5

    let departYear = Math.max(birthYear + 0.4, anchorYear - half)
    let arriveYear = Math.min(deathYear, departYear + windowSpan)
    if (arriveYear - departYear < 2.2) {
      departYear = Math.max(birthYear, arriveYear - 2.2)
    }

    const prevLeg = legs[legs.length - 1]
    if (prevLeg && departYear < prevLeg.arriveYear + 0.2) {
      departYear = prevLeg.arriveYear + 0.2
      arriveYear = Math.min(deathYear + 0.4, Math.max(departYear + 2.0, arriveYear))
    }

    if (arriveYear <= departYear + 0.25) continue

    legs.push({
      id: `${person.id}-leg-${i + 1}`,
      kind,
      anchorYear,
      departYear: Number(departYear.toFixed(2)),
      arriveYear: Number(arriveYear.toFixed(2)),
      fromLabel: sFrom.placeTitle,
      toLabel: sTo.placeTitle,
      narrative: sTo.detail || `Moved from ${sFrom.placeTitle} to ${sTo.placeTitle}.`,
      path,
    })
  }

  return legs
}

function computeTrackPriority(
  person: PersonNode,
  isAiArt: boolean,
  hasLiveAvatar: boolean,
  legs: PersonMotionLeg[]
): number {
  let score = Math.max(0, (16 - person.gen) * 14)

  if (CORE_SPOTLIGHT_IDS.has(person.id)) score += 340
  else if (person.gen <= 3) score += 230
  else if (person.gen <= 5) score += 120

  const badges = person.badges ?? []
  if (badges.includes('MAYFLOWER 1620')) score += 260
  if (badges.includes('COMPACT SIGNER')) score += 95
  if (badges.includes('PILGRIM PASTOR')) score += 85
  if (badges.includes('WAR VETERAN') || badges.includes('REV. WAR PATRIOT')) score += 180
  if (badges.includes('IRISH FAMINE 1849')) score += 155
  if (badges.includes('MISSOURI PIONEER') || badges.includes('MOHAWK PIONEER')) score += 130
  if (badges.includes('PURDUE / LAFAYETTE') || badges.includes('MIZZOU / KC')) score += 90

  if (legs.some((l) => l.kind === 'ocean')) score += 125
  if (legs.some((l) => l.kind === 'military')) score += 140
  else if (legs.length > 0) score += 45

  if (hasLiveAvatar) score += 170
  else if (!isAiArt) score += 155
  else if (BESPOKE_PORTRAITS[person.id]) score += 80

  return score
}

/**
 * Build chronological portrait tracks for all 469 people in the 17-generation family tree.
 */
export function buildAllPortraitTracks(
  liveAvatarByPersonId?: Record<string, string>
): PersonPortraitTrack[] {
  const rawTracks: PersonPortraitTrack[] = PEOPLE.map((person) => {
    const firstName = getPersonFirstName(person)
    const surname = getPersonSurname(person)
    const color = getSurnameHex(surname)

    const liveUrl = liveAvatarByPersonId?.[person.id]
    const visual = getPersonVisual(person.id, person.branch, person.gen)
    const portraitUrl = liveUrl || visual.imageUrl
    const isAiArt = liveUrl ? false : isAiGeneratedVisual(visual.imageUrl, visual.docId)

    const { birthYear, deathYear, isLiving } = resolveRefinedLifespan(person)
    const stops = buildPersonStandardJourney(person)
    const bornStop =
      person.id === 'henry-gerding-warren'
        ? { ...stops[0], lat: 38.6095, lng: -91.2218, placeTitle: 'Boeuf Twp., Franklin Co., Missouri' }
        : stops[0]
    const finalStop = stops[stops.length - 1]

    const legs = buildStandardMotionLegs(person, stops, birthYear, deathYear)
    const laneOffset = computeDeterministicLaneOffset(person.id)
    const priority = computeTrackPriority(person, isAiArt, Boolean(liveUrl), legs)

    return {
      person,
      firstName,
      surname,
      color,
      portraitUrl,
      isAiArt,
      birthYear,
      deathYear,
      isLiving,
      birthPlaceLabel: bornStop.placeTitle,
      deathPlaceLabel: finalStop.placeTitle,
      birthLat: bornStop.lat,
      birthLng: bornStop.lng,
      deathLat: finalStop.lat,
      deathLng: finalStop.lng,
      orbitAngle: 0,
      orbitRank: 0,
      laneOffset,
      priority,
      legs,
    }
  })

  // Sort by priority descending so iconic & close-family ancestors receive inner orbit ranks first
  const byPriority = [...rawTracks].sort(
    (a, b) => b.priority - a.priority || a.person.gen - b.person.gen
  )

  const clusterCounts = new Map<string, number>()
  for (const tr of byPriority) {
    // Spatial bucket (~18 km grid) around primary home so co-located townsfolk orbit cleanly
    const homeLat = tr.legs.length > 0 ? tr.deathLat : tr.birthLat
    const homeLng = tr.legs.length > 0 ? tr.deathLng : tr.birthLng
    const bucketKey = `${Math.round(homeLat * 5)},${Math.round(homeLng * 5)}`
    const rank = clusterCounts.get(bucketKey) ?? 0
    clusterCounts.set(bucketKey, rank + 1)

    const jitter = ((hashString(tr.person.id) % 360) / 360) * 0.35
    tr.orbitRank = rank
    tr.orbitAngle = Number(((rank * GOLDEN_ANGLE_RAD + jitter) % (Math.PI * 2)).toFixed(4))
  }

  return byPriority
}

/**
 * Evaluate a single ancestor's position, lifecycle state, active route progress, and wake trail at `year`.
 */
export function evaluateTrackAtYear(
  track: PersonPortraitTrack,
  year: number
): EvaluatedTrackSnapshot | null {
  if (year < track.birthYear) return null

  // Allow a terminal voyage/campaign already underway at deathYear (e.g. 1620-21 Mayflower First Winter or 1863 Vicksburg)
  // to finish arriving at port/battlefield before transitioning into the 4.8-year memorial glow.
  let effectiveDeathYear = track.deathYear
  if (!track.isLiving && track.legs.length > 0) {
    const lastLeg = track.legs[track.legs.length - 1]
    if (
      lastLeg.departYear <= track.deathYear + 0.25 &&
      lastLeg.arriveYear > track.deathYear &&
      lastLeg.arriveYear <= track.deathYear + 2.5
    ) {
      effectiveDeathYear = lastLeg.arriveYear
    }
  }

  if (!track.isLiving && year > effectiveDeathYear + DEATH_MEMORIAL_WINDOW) {
    return null
  }

  // 1. Memorial Passing Window (4.8 years after death / terminal arrival)
  if (!track.isLiving && year >= effectiveDeathYear) {
    const elapsed = year - effectiveDeathYear
    const fadeAlpha = Math.max(0, Math.min(1, 1 - elapsed / DEATH_MEMORIAL_WINDOW))
    const finalAge = Math.max(0, Math.round(track.deathYear - track.birthYear))
    return {
      state: 'died',
      lat: track.deathLat,
      lng: track.deathLng,
      age: finalAge,
      placeLabel: track.deathPlaceLabel,
      activityText: `In Memoriam (${track.birthYear}–${track.deathYear}) · ${track.deathPlaceLabel}`,
      fadeAlpha,
    }
  }

  // 2. Active Sea, River, Overland, or Wartime Campaign Leg
  for (const leg of track.legs) {
    if (year >= leg.departYear && year <= leg.arriveYear) {
      const span = Math.max(0.01, leg.arriveYear - leg.departYear)
      const rawProgress = Math.max(0, Math.min(1, (year - leg.departYear) / span))
      // Subtle cosine ease blended with linear arc-length so portraits glide smoothly out of & into harbor
      const smoothStep = rawProgress * rawProgress * (3 - 2 * rawProgress)
      const easedProgress = rawProgress * 0.78 + smoothStep * 0.22
      const sampled = samplePolylineAt(leg.path, easedProgress, track.laneOffset)
      const age = Math.max(0, Math.floor(year - track.birthYear))

      return {
        state: 'traveling',
        lat: sampled.lat,
        lng: sampled.lng,
        age,
        placeLabel: `${leg.fromLabel} → ${leg.toLabel}`,
        activityText: leg.narrative,
        fadeAlpha: 1,
        activeLeg: leg,
        legProgress: rawProgress,
        completedPath: sampled.completedPoints,
      }
    }
  }

  // Determine current settled residence from the most recently completed leg prior to `year`
  let settledLat = track.birthLat
  let settledLng = track.birthLng
  let settledLabel = track.birthPlaceLabel
  for (const leg of track.legs) {
    if (leg.arriveYear < year && leg.path.length > 0) {
      const endPt = leg.path[leg.path.length - 1]
      settledLat = endPt.lat
      settledLng = endPt.lng
      settledLabel = leg.toLabel
    }
  }

  const age = Math.max(0, Math.floor(year - track.birthYear))

  // 3. Birth Celebration Window (4.8 years from birth)
  if (year < track.birthYear + BIRTH_CELEBRATION_WINDOW) {
    const birthFrac = Math.max(0, Math.min(1, (year - track.birthYear) / BIRTH_CELEBRATION_WINDOW))
    const fadeAlpha = Math.min(1, 0.42 + birthFrac * 0.58)
    return {
      state: 'born',
      lat: settledLat,
      lng: settledLng,
      age,
      placeLabel: settledLabel,
      activityText: `Born ${track.birthYear} · ${settledLabel}`,
      fadeAlpha,
    }
  }

  // 4. Settled Resident State
  return {
    state: 'resident',
    lat: settledLat,
    lng: settledLng,
    age,
    placeLabel: settledLabel,
    activityText: track.person.role
      ? `${track.person.role} · ${settledLabel}`
      : `Residing in ${settledLabel}`,
    fadeAlpha: 1,
  }
}

const PEAK_CROSSING_WINDOWS: ReadonlyArray<[number, number]> = [
  [1619, 1623], // Mayflower Atlantic Crossing & Plymouth Landing
  [1775, 1778], // American Revolutionary War Muster
  [1794, 1797], // Donegal-to-Monongah & Post-War Frontier Surge
  [1847, 1853], // Bremen-to-Missouri & County Cavan Irish Famine Exodus
  [1861, 1865], // American Civil War Campaigns
  [1942, 1946], // World War II Pacific & European Service
  [1952, 1955], // Syracuse-to-Purdue / Lafayette Family Move
]

const ACTIVE_MIGRATION_DECADES: ReadonlyArray<[number, number]> = [
  [1607, 1618], // Scrooby-to-Leiden & Jamestown/Bermuda
  [1628, 1646], // Great Puritan Migration & Rehoboth/Connecticut Founding
  [1708, 1716], // Palatine Rhine-to-New York/New Jersey Migration
  [1788, 1810], // Ulster Crossing & 1804 Quaker Free-Soil Ohio Trek
  [1832, 1858], // Erie Canal, Duden Missouri Rhineland & Famine Wave
  [1866, 1886], // Post-Civil War Homesteading (Indiana, Missouri, Nebraska)
  [1918, 1958], // Early-to-Mid 20th Century Heartland Mobility
  [1968, 1982], // Purdue, Mizzou & Kansas City Modern Convergence
]

/**
 * Adaptive playback tempo multiplier:
 * - `0.52` during peak oceanic crossings & wartime campaigns so formations can be savored
 * - `0.85` during active pioneer migration decades
 * - `1.15` during quieter settled decades
 */
export function computeAdaptiveTempoFactor(year: number): number {
  for (const [start, end] of PEAK_CROSSING_WINDOWS) {
    if (year >= start && year <= end) return 0.52
  }
  for (const [start, end] of ACTIVE_MIGRATION_DECADES) {
    if (year >= start && year <= end) return 0.85
  }
  return 1.15
}

export const CAMERA_DIRECTOR_KEYFRAMES: CameraDirectorKeyframe[] = [
  {
    startYear: 1550,
    endYear: 1618,
    center: [52.35, -0.6],
    zoom: 6,
    regionTitle: 'Tudor & Stuart England, Leiden & Old-World Parish Roots',
  },
  {
    startYear: 1618,
    endYear: 1626,
    center: [46.5, -35.5],
    zoom: 4,
    regionTitle: '1620 Mayflower Crossing Across the North Atlantic',
  },
  {
    startYear: 1626,
    endYear: 1695,
    center: [41.78, -71.95],
    zoom: 7,
    regionTitle: 'Plymouth Colony, Rehoboth, Connecticut & New Amsterdam',
  },
  {
    startYear: 1695,
    endYear: 1786,
    center: [41.6, -73.7],
    zoom: 6,
    regionTitle: 'Colonial New England, Raritan Valley & Mohawk Frontier',
  },
  {
    startYear: 1786,
    endYear: 1815,
    center: [43.2, -46.0],
    zoom: 4,
    regionTitle: 'Donegal Crossing, Braddock’s Road & 1804 Free-Soil Ohio Trek',
  },
  {
    startYear: 1815,
    endYear: 1846,
    center: [40.2, -83.2],
    zoom: 5,
    regionTitle: 'Erie Canal, Ohio Valley & Early Missouri Rhineland Pioneers',
  },
  {
    startYear: 1846,
    endYear: 1858,
    center: [44.5, -43.5],
    zoom: 4,
    regionTitle: '1848–1852 Great Atlantic Wave: Cavan to NY & Bremen to Missouri',
  },
  {
    startYear: 1858,
    endYear: 1868,
    center: [37.6, -83.6],
    zoom: 5,
    regionTitle: 'Civil War Campaigns: Vicksburg, Andersonville, Fort Donelson & Petersburg',
  },
  {
    startYear: 1868,
    endYear: 1941,
    center: [40.4, -84.6],
    zoom: 5,
    regionTitle: 'Heartland Homesteads: Upstate New York, Indiana & Missouri River Valley',
  },
  {
    startYear: 1941,
    endYear: 1948,
    center: [40.3, -82.8],
    zoom: 5,
    regionTitle: 'World War II Duty: Naval Ordnance, Heartland & Pacific Fleet Inset',
  },
  {
    startYear: 1948,
    endYear: 1972,
    center: [40.5, -84.4],
    zoom: 6,
    regionTitle: '1953 Road from Syracuse to Purdue, Lafayette & Boonville',
  },
  {
    startYear: 1972,
    endYear: 2021,
    center: [39.6, -89.8],
    zoom: 6,
    regionTitle: 'Lafayette & Purdue Meets Boonville, Mizzou & Greater Kansas City',
  },
  {
    startYear: 2021,
    endYear: 2026,
    center: [44.2, -41.5],
    zoom: 4,
    regionTitle: 'Next Generation: Purdue, Kansas City, U.S. Navy & Opera in Germany',
  },
]

/**
 * Smoothly interpolate the Auto-Director camera keyframe for `year` (1550–2026).
 */
export function getDirectorCameraForYear(year: number): CameraDirectorKeyframe {
  const first = CAMERA_DIRECTOR_KEYFRAMES[0]
  const last = CAMERA_DIRECTOR_KEYFRAMES[CAMERA_DIRECTOR_KEYFRAMES.length - 1]
  if (year <= first.startYear) return first
  if (year >= last.endYear) return last

  let idx = CAMERA_DIRECTOR_KEYFRAMES.findIndex(
    (kf) => year >= kf.startYear && year < kf.endYear
  )
  if (idx === -1) idx = CAMERA_DIRECTOR_KEYFRAMES.length - 1
  const current = CAMERA_DIRECTOR_KEYFRAMES[idx]

  // Blend smoothly over 2.4 years into the next keyframe so camera pans feel cinematic
  const BLEND_YEARS = 2.4
  if (idx < CAMERA_DIRECTOR_KEYFRAMES.length - 1 && year > current.endYear - BLEND_YEARS) {
    const next = CAMERA_DIRECTOR_KEYFRAMES[idx + 1]
    const raw = (year - (current.endYear - BLEND_YEARS)) / BLEND_YEARS
    const u = Math.max(0, Math.min(1, raw * raw * (3 - 2 * raw)))
    return {
      startYear: current.startYear,
      endYear: current.endYear,
      center: [
        Number((current.center[0] + (next.center[0] - current.center[0]) * u).toFixed(4)),
        Number((current.center[1] + (next.center[1] - current.center[1]) * u).toFixed(4)),
      ],
      zoom: Number((current.zoom + (next.zoom - current.zoom) * u).toFixed(2)),
      regionTitle: u > 0.55 ? next.regionTitle : current.regionTitle,
    }
  }

  return current
}

const ENVELOPE_MIN_YEAR = 1550
const ENVELOPE_MAX_YEAR = 2026

let _cachedSmoothedEnvelopes: GeoEnvelopeBox[] | null = null
let _cachedEnvelopeTracksLen = -1

function buildSmoothedLivingEnvelopes(tracks: PersonPortraitTrack[]): GeoEnvelopeBox[] {
  const span = ENVELOPE_MAX_YEAR - ENVELOPE_MIN_YEAR + 1
  const raw: GeoEnvelopeBox[] = new Array<GeoEnvelopeBox>(span)

  // Default fallback envelope (Old-World parishes) for any pre-birth edge year
  let carry: GeoEnvelopeBox = {
    south: 48.5,
    west: -8.2,
    north: 54.8,
    east: 9.0,
  }

  for (let i = 0; i < span; i++) {
    const yr = ENVELOPE_MIN_YEAR + i
    let minLat = Infinity
    let maxLat = -Infinity
    let minLng = Infinity
    let maxLng = -Infinity
    let count = 0

    for (const tr of tracks) {
      if (yr < tr.birthYear) continue
      if (!tr.isLiving && yr >= tr.deathYear) continue
      const snap = evaluateTrackAtYear(tr, yr)
      if (!snap || snap.state === 'died') continue
      // Exclude off-theater WWII Western Pacific points (shown in Pacific PiP inset)
      if (snap.lng < -105.5 || snap.lng > 20.5 || snap.lat < 21.5 || snap.lat > 59.8) {
        continue
      }
      if (snap.lat < minLat) minLat = snap.lat
      if (snap.lat > maxLat) maxLat = snap.lat
      if (snap.lng < minLng) minLng = snap.lng
      if (snap.lng > maxLng) maxLng = snap.lng
      count++
    }

    if (count > 0) {
      const spanLat = Math.max(2.6, maxLat - minLat)
      const spanLng = Math.max(5.2, maxLng - minLng)
      const latPad = Math.max(2.4, spanLat * 0.21)
      const lngPad = Math.max(4.4, spanLng * 0.18)

      carry = {
        south: Math.max(23.0, minLat - latPad),
        north: Math.min(58.4, maxLat + latPad),
        west: Math.max(-104.5, minLng - lngPad),
        east: Math.min(17.8, maxLng + lngPad),
      }
    }
    raw[i] = carry
  }

  // Gaussian temporal filter (sigma = 5.2 years, window +-13 years) so expansions (e.g. 1620
  // Atlantic voyages) and contractions (e.g. 1876 when 100% of living relatives are in North America)
  // glide slowly and organically without sudden jumps.
  const SIGMA = 5.2
  const RADIUS = 13
  const weights: number[] = []
  for (let k = -RADIUS; k <= RADIUS; k++) {
    weights.push(Math.exp(-(k * k) / (2 * SIGMA * SIGMA)))
  }

  const smoothed: GeoEnvelopeBox[] = new Array<GeoEnvelopeBox>(span)
  for (let i = 0; i < span; i++) {
    let wSum = 0
    let sSum = 0
    let wLngSum = 0
    let nSum = 0
    let eLngSum = 0

    for (let k = -RADIUS; k <= RADIUS; k++) {
      const idx = Math.max(0, Math.min(span - 1, i + k))
      const w = weights[k + RADIUS]
      const box = raw[idx]
      wSum += w
      sSum += box.south * w
      wLngSum += box.west * w
      nSum += box.north * w
      eLngSum += box.east * w
    }

    smoothed[i] = {
      south: sSum / wSum,
      west: wLngSum / wSum,
      north: nSum / wSum,
      east: eLngSum / wSum,
    }
  }

  return smoothed
}

/**
 * Compute the continuous, Gaussian-smoothed geographic bounding box framing all living
 * Euro-American relatives at sub-year `year` (1550–2026).
 */
export function getAutoFramingBoundsForYear(
  tracks: PersonPortraitTrack[],
  year: number
): GeoEnvelopeBox {
  if (!_cachedSmoothedEnvelopes || _cachedEnvelopeTracksLen !== tracks.length) {
    _cachedSmoothedEnvelopes = buildSmoothedLivingEnvelopes(tracks)
    _cachedEnvelopeTracksLen = tracks.length
  }

  const envelopes = _cachedSmoothedEnvelopes
  const clamped = Math.max(ENVELOPE_MIN_YEAR, Math.min(ENVELOPE_MAX_YEAR, year))
  const fIdx = clamped - ENVELOPE_MIN_YEAR
  const i0 = Math.max(0, Math.min(envelopes.length - 1, Math.floor(fIdx)))
  const i1 = Math.max(0, Math.min(envelopes.length - 1, i0 + 1))
  const t = fIdx - i0

  const b0 = envelopes[i0]
  const b1 = envelopes[i1]
  return {
    south: b0.south + (b1.south - b0.south) * t,
    west: b0.west + (b1.west - b0.west) * t,
    north: b0.north + (b1.north - b0.north) * t,
    east: b0.east + (b1.east - b0.east) * t,
  }
}

export const ATLANTIC_SPLIT_LNG = -30

export interface SplitAtlasFrame {
  shouldSplit: boolean
  activeSingleHemisphere: 'west' | 'east'
  westBounds: GeoEnvelopeBox
  eastBounds: GeoEnvelopeBox
}

interface CachedSplitSeries {
  westSmoothed: GeoEnvelopeBox[]
  eastSmoothed: GeoEnvelopeBox[]
  shouldSplitByYear: boolean[]
  singleHemiByYear: ('west' | 'east')[]
}

let _cachedSplitSeries: CachedSplitSeries | null = null
let _cachedSplitTracksLen = -1

function buildSplitAtlasSeries(tracks: PersonPortraitTrack[]): CachedSplitSeries {
  const span = ENVELOPE_MAX_YEAR - ENVELOPE_MIN_YEAR + 1
  const rawWest = new Array<GeoEnvelopeBox>(span)
  const rawEast = new Array<GeoEnvelopeBox>(span)
  const hasWest = new Array<boolean>(span).fill(false)
  const hasEast = new Array<boolean>(span).fill(false)

  let carryWest: GeoEnvelopeBox = {
    south: 36.2,
    north: 43.8,
    west: -79.0,
    east: -66.5,
  }
  let carryEast: GeoEnvelopeBox = {
    south: 48.2,
    north: 55.8,
    west: -10.8,
    east: 11.8,
  }

  for (let i = 0; i < span; i++) {
    const yr = ENVELOPE_MIN_YEAR + i
    let wMinLat = Infinity
    let wMaxLat = -Infinity
    let wMinLng = Infinity
    let wMaxLng = -Infinity
    let wCount = 0

    let eMinLat = Infinity
    let eMaxLat = -Infinity
    let eMinLng = Infinity
    let eMaxLng = -Infinity
    let eCount = 0

    const addPt = (lat: number, lng: number) => {
      if (lng < -105.5 || lng > 20.5 || lat < 21.5 || lat > 59.8) return
      if (lng < ATLANTIC_SPLIT_LNG) {
        if (lat < wMinLat) wMinLat = lat
        if (lat > wMaxLat) wMaxLat = lat
        if (lng < wMinLng) wMinLng = lng
        if (lng > wMaxLng) wMaxLng = lng
        wCount++
      } else {
        if (lat < eMinLat) eMinLat = lat
        if (lat > eMaxLat) eMaxLat = lat
        if (lng < eMinLng) eMinLng = lng
        if (lng > eMaxLng) eMaxLng = lng
        eCount++
      }
    }

    for (const tr of tracks) {
      if (yr < tr.birthYear) continue
      if (!tr.isLiving && yr >= tr.deathYear) continue
      const snap = evaluateTrackAtYear(tr, yr)
      if (!snap || snap.state === 'died') continue

      if (snap.state === 'traveling' && snap.activeLeg && snap.activeLeg.path.length >= 2) {
        const p0 = snap.activeLeg.path[0]
        const pN = snap.activeLeg.path[snap.activeLeg.path.length - 1]
        if ((p0.lng < ATLANTIC_SPLIT_LNG) !== (pN.lng < ATLANTIC_SPLIT_LNG)) {
          // Transatlantic crossing activates & frames BOTH departure & arrival harbors!
          addPt(p0.lat, p0.lng)
          addPt(pN.lat, pN.lng)
          continue
        }
      }
      addPt(snap.lat, snap.lng)
    }

    hasWest[i] = wCount > 0
    hasEast[i] = eCount > 0

    if (wCount > 0) {
      const spanLat = Math.max(3.6, wMaxLat - wMinLat)
      const spanLng = Math.max(6.4, wMaxLng - wMinLng)
      const latPad = Math.max(1.8, spanLat * 0.19)
      const lngPad = Math.max(2.6, spanLng * 0.16)
      // Keep coastal Atlantic harbor water (~-65.5W) visible during transatlantic centuries so ships arrive cleanly
      const coastalEast = yr <= 1865 ? Math.max(-65.5, wMaxLng + lngPad) : wMaxLng + lngPad
      carryWest = {
        south: Math.max(24.2, wMinLat - latPad),
        north: Math.min(48.8, wMaxLat + latPad),
        west: Math.max(-101.5, wMinLng - lngPad),
        east: Math.min(-59.5, coastalEast),
      }
    }
    if (eCount > 0) {
      const spanLat = Math.max(3.6, eMaxLat - eMinLat)
      const spanLng = Math.max(6.4, eMaxLng - eMinLng)
      const latPad = Math.max(1.6, spanLat * 0.2)
      const lngPad = Math.max(2.4, spanLng * 0.18)
      // Keep Irish/Channel coastal water (~-11.2W) visible on the left edge next to the Atlantic Fold Seam
      carryEast = {
        south: Math.max(44.5, eMinLat - latPad),
        north: Math.min(57.8, eMaxLat + latPad),
        west: Math.max(-14.5, Math.min(-11.0, eMinLng - lngPad)),
        east: Math.min(16.8, eMaxLng + lngPad),
      }
    }

    rawWest[i] = carryWest
    rawEast[i] = carryEast
  }

  // Morphological gap-closing (bridge gaps <= 16 years) so split mode never toggles back and forth
  const rawSplit = new Array<boolean>(span)
  for (let i = 0; i < span; i++) {
    rawSplit[i] = hasWest[i] && hasEast[i]
  }
  const closedSplit = [...rawSplit]
  let lastTrue = -999
  for (let i = 0; i < span; i++) {
    if (rawSplit[i]) {
      if (lastTrue >= 0 && i - lastTrue <= 18) {
        for (let k = lastTrue + 1; k < i; k++) closedSplit[k] = true
      }
      lastTrue = i
    }
  }

  const singleHemiByYear: ('west' | 'east')[] = new Array(span)
  for (let i = 0; i < span; i++) {
    singleHemiByYear[i] = !hasWest[i] && hasEast[i] ? 'east' : 'west'
  }

  const SIGMA = 4.6
  const RADIUS = 11
  const weights: number[] = []
  for (let k = -RADIUS; k <= RADIUS; k++) {
    weights.push(Math.exp(-(k * k) / (2 * SIGMA * SIGMA)))
  }

  const smoothBoxes = (arr: GeoEnvelopeBox[]): GeoEnvelopeBox[] => {
    const out = new Array<GeoEnvelopeBox>(span)
    for (let i = 0; i < span; i++) {
      let wSum = 0
      let s = 0
      let w = 0
      let n = 0
      let e = 0
      for (let k = -RADIUS; k <= RADIUS; k++) {
        const idx = Math.max(0, Math.min(span - 1, i + k))
        const wt = weights[k + RADIUS]
        const b = arr[idx]
        wSum += wt
        s += b.south * wt
        w += b.west * wt
        n += b.north * wt
        e += b.east * wt
      }
      out[i] = { south: s / wSum, west: w / wSum, north: n / wSum, east: e / wSum }
    }
    return out
  }

  return {
    westSmoothed: smoothBoxes(rawWest),
    eastSmoothed: smoothBoxes(rawEast),
    shouldSplitByYear: closedSplit,
    singleHemiByYear,
  }
}

export function getSplitAtlasFrameForYear(
  tracks: PersonPortraitTrack[],
  year: number
): SplitAtlasFrame {
  if (!_cachedSplitSeries || _cachedSplitTracksLen !== tracks.length) {
    _cachedSplitSeries = buildSplitAtlasSeries(tracks)
    _cachedSplitTracksLen = tracks.length
  }
  const { westSmoothed, eastSmoothed, shouldSplitByYear, singleHemiByYear } = _cachedSplitSeries
  const clamped = Math.max(ENVELOPE_MIN_YEAR, Math.min(ENVELOPE_MAX_YEAR, year))
  const fIdx = clamped - ENVELOPE_MIN_YEAR
  const i0 = Math.max(0, Math.min(westSmoothed.length - 1, Math.floor(fIdx)))
  const i1 = Math.max(0, Math.min(westSmoothed.length - 1, i0 + 1))
  const iRound = Math.max(0, Math.min(westSmoothed.length - 1, Math.round(fIdx)))
  const t = fIdx - i0

  const lerpBox = (a: GeoEnvelopeBox, b: GeoEnvelopeBox): GeoEnvelopeBox => ({
    south: a.south + (b.south - a.south) * t,
    west: a.west + (b.west - a.west) * t,
    north: a.north + (b.north - a.north) * t,
    east: a.east + (b.east - a.east) * t,
  })

  return {
    shouldSplit: shouldSplitByYear[iRound],
    activeSingleHemisphere: singleHemiByYear[iRound],
    westBounds: lerpBox(westSmoothed[i0], westSmoothed[i1]),
    eastBounds: lerpBox(eastSmoothed[i0], eastSmoothed[i1]),
  }
}

/**
 * Sample living population & active migration/campaign wave counts every 4 years from 1550 to 2026
 * for the interactive timeline sparkline histogram.
 */
export function buildPopulationAndWaveSeries(
  tracks: PersonPortraitTrack[]
): PopulationWaveSample[] {
  const series: PopulationWaveSample[] = []
  for (let year = 1550; year <= 2026; year += 4) {
    let alive = 0
    let moving = 0
    for (const tr of tracks) {
      const isAlive =
        year >= tr.birthYear && (tr.isLiving ? year <= 2026 : year <= tr.deathYear)
      if (isAlive) alive++

      const isMovingInBucket = tr.legs.some(
        (leg) => leg.departYear <= year + 1.4 && leg.arriveYear >= year - 1.4
      )
      if (isMovingInBucket) moving++
    }
    series.push({ year, alive, moving })
  }
  return series
}

let _cachedWaveHistogram: PopulationWaveSample[] | null = null

/**
 * Lazy-computed & cached wave histogram (zero main-thread cost until Places view opens).
 */
export function getTimelapseWaveHistogram(
  tracks?: PersonPortraitTrack[]
): PopulationWaveSample[] {
  if (!_cachedWaveHistogram) {
    _cachedWaveHistogram = buildPopulationAndWaveSeries(tracks ?? buildAllPortraitTracks())
  }
  return _cachedWaveHistogram
}

/**
 * Build the live scrolling historical chronicle feed for `year`, surfacing active ocean voyages,
 * wartime deployments, pioneer treks, births, and memorials ranked by historical prominence & recency.
 */
export function getLiveChronicleFeed(
  tracks: PersonPortraitTrack[],
  year: number,
  limit = 8
): FeedEventItem[] {
  const candidates: { item: FeedEventItem; score: number }[] = []
  const lookbackYears = 28

  for (const tr of tracks) {
    if (tr.birthYear > year + 0.5) continue

    // 1. Voyages, Pioneer Migrations & Wartime Campaigns
    for (const leg of tr.legs) {
      if (leg.departYear > year) continue
      if (leg.arriveYear < year - lookbackYears) continue

      const isActiveNow = year >= leg.departYear && year <= leg.arriveYear
      const eventKind: 'war' | 'voyage' = leg.kind === 'military' ? 'war' : 'voyage'
      const ageFromAnchor = Math.max(0, year - leg.anchorYear)
      const recencyBoost = isActiveNow ? 520 : Math.max(0, 260 - ageFromAnchor * 10)
      const kindBoost =
        leg.kind === 'military' ? 190 : leg.kind === 'ocean' ? 175 : leg.kind === 'river' ? 110 : 80

      const actionTag =
        leg.kind === 'military'
          ? 'Wartime Service'
          : leg.kind === 'ocean'
            ? 'Atlantic Voyage'
            : leg.kind === 'river'
              ? 'River Steamboat & Canal'
              : 'Pioneer Overland Move'

      candidates.push({
        score: recencyBoost + kindBoost + tr.priority * 0.35,
        item: {
          id: `feed-${leg.id}`,
          year: Math.round(leg.anchorYear),
          kind: eventKind,
          personId: tr.person.id,
          personName: tr.person.name,
          portraitUrl: tr.portraitUrl,
          color: tr.color,
          isAiArt: tr.isAiArt,
          headline: `${tr.person.name} · ${actionTag}`,
          subline: `${leg.fromLabel} → ${leg.toLabel}`,
        },
      })
    }

    // 2. Birth Milestones
    if (tr.birthYear <= year && tr.birthYear >= year - 18) {
      const isActiveBirth = year < tr.birthYear + BIRTH_CELEBRATION_WINDOW
      const recency = isActiveBirth ? 300 : Math.max(0, 160 - (year - tr.birthYear) * 9)
      candidates.push({
        score: recency + tr.priority * 0.32,
        item: {
          id: `feed-born-${tr.person.id}`,
          year: tr.birthYear,
          kind: 'born',
          personId: tr.person.id,
          personName: tr.person.name,
          portraitUrl: tr.portraitUrl,
          color: tr.color,
          isAiArt: tr.isAiArt,
          headline: `${tr.person.name} born`,
          subline: `${tr.birthYear} · ${tr.birthPlaceLabel}`,
        },
      })
    }

    // 3. Passing / Memorial Milestones
    if (!tr.isLiving && tr.deathYear <= year && tr.deathYear >= year - 18) {
      const isActiveMemorial = year <= tr.deathYear + DEATH_MEMORIAL_WINDOW
      const recency = isActiveMemorial ? 290 : Math.max(0, 150 - (year - tr.deathYear) * 9)
      candidates.push({
        score: recency + tr.priority * 0.3,
        item: {
          id: `feed-died-${tr.person.id}`,
          year: tr.deathYear,
          kind: 'died',
          personId: tr.person.id,
          personName: tr.person.name,
          portraitUrl: tr.portraitUrl,
          color: tr.color,
          isAiArt: tr.isAiArt,
          headline: `${tr.person.name} (${tr.birthYear}–${tr.deathYear})`,
          subline: `Resting at ${tr.deathPlaceLabel}`,
        },
      })
    }
  }

  // Fallback for quiet early decades so the chronicle feed always offers rich context
  if (candidates.length < Math.min(3, limit)) {
    for (const tr of tracks) {
      if (tr.birthYear <= year) {
        const id = `feed-born-${tr.person.id}`
        if (!candidates.some((c) => c.item.id === id)) {
          candidates.push({
            score: Math.max(10, 100 - (year - tr.birthYear)) + tr.priority * 0.25,
            item: {
              id,
              year: tr.birthYear,
              kind: 'born',
              personId: tr.person.id,
              personName: tr.person.name,
              portraitUrl: tr.portraitUrl,
              color: tr.color,
              isAiArt: tr.isAiArt,
              headline: `${tr.person.name} born`,
              subline: `${tr.birthYear} · ${tr.birthPlaceLabel}`,
            },
          })
        }
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score || b.item.year - a.item.year)

  const seenPersonKind = new Set<string>()
  const result: FeedEventItem[] = []
  for (const cand of candidates) {
    const dedupeKey = `${cand.item.personId}:${cand.item.kind}`
    if (seenPersonKind.has(dedupeKey)) continue
    seenPersonKind.add(dedupeKey)
    result.push(cand.item)
    if (result.length >= limit) break
  }

  return result
}
