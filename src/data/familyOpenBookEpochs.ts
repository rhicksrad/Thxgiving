// ============================================================================
// GEOREFERENCED FULL-ART TWO-PAGE OPEN-BOOK HISTORICAL ATLAS (1555 → 2026)
// Every 1600×900 (16:9) full-art book spread is generated 1:1 from our exact
// conformal Mercator Natural Earth two-page open-book template:
//   - Left Page (Verso — North America): x = 64..896, y = 46..854
//     lng = [-96.5°W .. -66.5°W], conformal Mercator centered at 38.45°N
//   - Center Bound Book Spine Seam: x = 912
//   - Right Page (Recto — The Old World): x = 928..1536, y = 46..854
//     lng = [-11.6°W .. +14.8°E], conformal Mercator centered at 50.85°N
// ============================================================================

export const OPEN_BOOK_WIDTH = 1600
export const OPEN_BOOK_HEIGHT = 900
export const OPEN_BOOK_SPINE_X = 912
export const OPEN_BOOK_SPLIT_LNG = -30

function mercY(latDeg: number): number {
  const clamped = Math.max(-85, Math.min(85, latDeg))
  const rad = (clamped * Math.PI) / 180
  return (Math.log(Math.tan(Math.PI / 4 + rad / 2)) * 180) / Math.PI
}

interface BookPaneProjectionSpec {
  mapX0: number
  mapX1: number
  mapY0: number
  mapY1: number
  lngMin: number
  lngMax: number
  mercMin: number
  mercMax: number
}

function makeConformalPane(
  mapX0: number,
  mapX1: number,
  mapY0: number,
  mapY1: number,
  lngMin: number,
  lngMax: number,
  midLatDeg: number
): BookPaneProjectionSpec {
  const w = mapX1 - mapX0
  const h = mapY1 - mapY0
  const dLng = lngMax - lngMin
  const dMerc = dLng * (h / w)
  const midM = mercY(midLatDeg)
  return {
    mapX0,
    mapX1,
    mapY0,
    mapY1,
    lngMin,
    lngMax,
    mercMin: midM - dMerc * 0.5,
    mercMax: midM + dMerc * 0.5,
  }
}

export const WEST_BOOK_PANE = makeConformalPane(64, 896, 46, 854, -96.5, -66.5, 38.45)
export const EAST_BOOK_PANE = makeConformalPane(928, 1536, 46, 854, -11.6, 14.8, 50.85)

export interface BookProjectedPoint {
  x: number
  y: number
  pane: 'west' | 'east'
  inBounds: boolean
}

export function projectLatLngToOpenBook(lat: number, lng: number): BookProjectedPoint {
  const isWest = lng < OPEN_BOOK_SPLIT_LNG
  const p = isWest ? WEST_BOOK_PANE : EAST_BOOK_PANE
  const tx = (lng - p.lngMin) / (p.lngMax - p.lngMin)
  const ty = (p.mercMax - mercY(lat)) / (p.mercMax - p.mercMin)
  const rawX = p.mapX0 + tx * (p.mapX1 - p.mapX0)
  const rawY = p.mapY0 + ty * (p.mapY1 - p.mapY0)
  const inBounds =
    rawX >= p.mapX0 - 12 &&
    rawX <= p.mapX1 + 12 &&
    rawY >= p.mapY0 - 12 &&
    rawY <= p.mapY1 + 12
  return {
    x: Math.max(p.mapX0 + 8, Math.min(p.mapX1 - 8, rawX)),
    y: Math.max(p.mapY0 + 8, Math.min(p.mapY1 - 8, rawY)),
    pane: isWest ? 'west' : 'east',
    inBounds,
  }
}

export interface OpenBookEpochSpread {
  year: number
  title: string
  mediumTag: string
  src: string
  isDarkGround?: boolean
}

export const OPEN_BOOK_EPOCH_SPREADS: readonly OpenBookEpochSpread[] = [
  {
    year: 1555,
    title: 'Tudor Illuminated Calfskin Portolan Book',
    mediumTag: '1555 · Illuminated Vellum, Gold-Leaf Rhumb Lines & Sea Monsters',
    src: './docs/tree/book-spreads/spread-1555.jpg',
  },
  {
    year: 1570,
    title: 'Abraham Ortelius Theatrum Orbis Terrarum Folio',
    mediumTag: '1570 · Antwerp Hand-Colored Copperplate & Leviathans',
    src: './docs/tree/book-spreads/spread-1570.jpg',
  },
  {
    year: 1588,
    title: 'Elizabethan Post-Armada Mariner’s Sea-Chart Book',
    mediumTag: '1588 · English Cotton Rag Paper & Stippled Galleon Seas',
    src: './docs/tree/book-spreads/spread-1588.jpg',
  },
  {
    year: 1605,
    title: 'Jodocus Hondius Dutch Golden Age Leiden Atlas',
    mediumTag: '1605 · Flemish Copperplate & Delft-Blue Coastal Washes',
    src: './docs/tree/book-spreads/spread-1605.jpg',
  },
  {
    year: 1610,
    title: 'Virginia Company & Bermuda Hurricane Mariner’s Folio',
    mediumTag: '1610 · Sea-Stained Jacobean Parchment & Tempest Winds',
    src: './docs/tree/book-spreads/spread-1610.jpg',
  },
  {
    year: 1620,
    title: 'Mayflower Pilgrim & Willem Blaeu Atlantic Folio',
    mediumTag: '1620 · Laid Rag Paper, Cape Cod Galleon & Primeval Woods',
    src: './docs/tree/book-spreads/spread-1620.jpg',
  },
  {
    year: 1630,
    title: 'Massachusetts Bay Puritan Charter Atlas',
    mediumTag: '1630 · Early Colonial Copperplate & Woodland Stippling',
    src: './docs/tree/book-spreads/spread-1630.jpg',
  },
  {
    year: 1638,
    title: 'Visscher & Blaeu New Netherland & Connecticut Folio',
    mediumTag: '1638 · Luminous Dutch Watercolor Washes & Hudson Fluyts',
    src: './docs/tree/book-spreads/spread-1638.jpg',
  },
  {
    year: 1645,
    title: 'Rehoboth Ring-Town & English Civil War Surveyor’s Book',
    mediumTag: '1645 · Iron-Gall Surveyor Ink & Hand-Drafted Hachures',
    src: './docs/tree/book-spreads/spread-1645.jpg',
  },
  {
    year: 1664,
    title: 'Restoration Royal Navy & Seizure of New York Folio',
    mediumTag: '1664 · Aristocratic London Crimson, Gold & Teal Copperplate',
    src: './docs/tree/book-spreads/spread-1664.jpg',
  },
  {
    year: 1675,
    title: 'John Foster King Philip’s War New England Woodcut Book',
    mediumTag: '1675 · Carved Boston Woodblock Print on Oatmeal Rag Paper',
    src: './docs/tree/book-spreads/spread-1675.jpg',
  },
  {
    year: 1682,
    title: 'William Penn & Thomas Holme Quaker Survey Folio',
    mediumTag: '1682 · Serene Quaker Sage-Green & Slate Copperplate',
    src: './docs/tree/book-spreads/spread-1682.jpg',
  },
  {
    year: 1695,
    title: 'Late-Baroque Colonial Seaboard Almanac Atlas',
    mediumTag: '1695 · Sepia Engraving with Coral & Saffron Seaboard Outlines',
    src: './docs/tree/book-spreads/spread-1695.jpg',
  },
  {
    year: 1710,
    title: 'Herman Moll Queen Anne & Palatine Exodus Folio',
    mediumTag: '1710 · Georgian London Copperplate & Trade-Wind Tracks',
    src: './docs/tree/book-spreads/spread-1710.jpg',
  },
  {
    year: 1730,
    title: 'Thirteen Seaboard Colonies & Shenandoah Frontier Book',
    mediumTag: '1730 · Pastel Colonial Washes & Blue Ridge Caterpillar Hills',
    src: './docs/tree/book-spreads/spread-1730.jpg',
  },
  {
    year: 1755,
    title: 'John Mitchell French & Indian War Campaign Folio',
    mediumTag: '1755 · British Seaboard Carmine vs. French Ohio Verdigris',
    src: './docs/tree/book-spreads/spread-1755.jpg',
  },
  {
    year: 1765,
    title: 'Royal Proclamation Line of 1763 Board of Trade Atlas',
    mediumTag: '1765 · Appalachian Proclamation Crest & Indian Reserve',
    src: './docs/tree/book-spreads/spread-1765.jpg',
  },
  {
    year: 1775,
    title: 'Lexington Alarm & Revolutionary Broadside Atlas',
    mediumTag: '1775 · Colonial Indigo, Buff & Brick-Red Wartime Rag Sheet',
    src: './docs/tree/book-spreads/spread-1775.jpg',
  },
  {
    year: 1777,
    title: 'Gen. Washington’s Pluckemin & Valley Forge Campaign Book',
    mediumTag: '1777 · Folded Linen Continental Headquarters Field Ledger',
    src: './docs/tree/book-spreads/spread-1777.jpg',
  },
  {
    year: 1783,
    title: 'Treaty of Paris Newly Independent United States Folio',
    mediumTag: '1783 · Abel Buell Early-Republic Hand-Colored Copperplate',
    src: './docs/tree/book-spreads/spread-1783.jpg',
  },
  {
    year: 1795,
    title: 'Mathew Carey 15-State & Northwest Territory Atlas',
    mediumTag: '1795 · Philadelphia Watercolor Folio (Undivided NW Territory)',
    src: './docs/tree/book-spreads/spread-1795.jpg',
  },
  {
    year: 1804,
    title: 'Louisiana Purchase & Free-Soil Ohio Jeffersonian Folio',
    mediumTag: '1804 · Ohio Admitted (1803) & Vast Louisiana Purchase Survey',
    src: './docs/tree/book-spreads/spread-1804.jpg',
  },
  {
    year: 1812,
    title: 'War of 1812 Naval Blockade & Wabash Frontier Atlas',
    mediumTag: '1812 · Federal Naval Chart & Napoleonic Europe Folio',
    src: './docs/tree/book-spreads/spread-1812.jpg',
  },
  {
    year: 1816,
    title: '1816 "Year Without a Summer" & Indiana Statehood Folio',
    mediumTag: '1816 · Tambora Frost Silver-Slate Wash & New State of Indiana',
    src: './docs/tree/book-spreads/spread-1816.jpg',
  },
  {
    year: 1825,
    title: 'Erie Canal Opening, Wabash Plat & 24-State Survey Book',
    mediumTag: '1825 · Canal Engineering Lithograph (Indiana & Missouri Admitted)',
    src: './docs/tree/book-spreads/spread-1825.jpg',
  },
  {
    year: 1837,
    title: 'Missouri "Rhineland" (Duden Era) & Jacksonian Lithograph Book',
    mediumTag: '1837 · Hand-Tinted Stone Lithograph of 26 States & Westphalia',
    src: './docs/tree/book-spreads/spread-1837.jpg',
  },
  {
    year: 1848,
    title: 'J. H. Colton Irish Famine & 1848 German Emigration Atlas',
    mediumTag: '1848 · Fine Victorian Steel Engraving of 30 States, Ulster & Lippe',
    src: './docs/tree/book-spreads/spread-1848.jpg',
  },
  {
    year: 1855,
    title: 'Antebellum Free-Soil vs. Slave-State Compromise Folio',
    mediumTag: '1855 · Pre-War Political Cadastral Atlas (Undivided Virginia)',
    src: './docs/tree/book-spreads/spread-1855.jpg',
  },
  {
    year: 1861,
    title: '1861 Fort Sumter & Union War Dept. Mobilization Atlas',
    mediumTag: '1861 · Union Blue vs. Seceded Confederacy Campaign Lithograph',
    src: './docs/tree/book-spreads/spread-1861.jpg',
  },
  {
    year: 1863,
    title: '1863 Vicksburg, Gettysburg & New West Virginia War Atlas',
    mediumTag: '1863 · Union War Dept. Steel Plate (West Virginia Born June 1863)',
    src: './docs/tree/book-spreads/spread-1863.jpg',
  },
  {
    year: 1865,
    title: '1865 Appomattox Union Victory & Reunited Republic Folio',
    mediumTag: '1865 · Peace & Emancipation Gold-Tinted National Atlas',
    src: './docs/tree/book-spreads/spread-1865.jpg',
  },
  {
    year: 1876,
    title: '1876 U.S. Centennial Illustrated County Atlas & Unified Germany',
    mediumTag: '1876 · Gilded-Age Pastel Lithograph (38 States & 1871 German Empire)',
    src: './docs/tree/book-spreads/spread-1876.jpg',
  },
  {
    year: 1885,
    title: 'Gilded-Age Trunk Railroads & County-Seat Wax Engraving',
    mediumTag: '1885 · Cerographic Wax-Engraved Rail Corridors & Depot Hubs',
    src: './docs/tree/book-spreads/spread-1885.jpg',
  },
  {
    year: 1895,
    title: 'Rand McNally & MKT "Katy" Missouri Railway Atlas',
    mediumTag: '1895 · Warm Buff & Pastel Railway Timetable Book Spread',
    src: './docs/tree/book-spreads/spread-1895.jpg',
  },
  {
    year: 1905,
    title: 'St. Louis World’s Fair Edwardian Beaux-Arts World Atlas',
    mediumTag: '1905 · Burnished Bronze, Sage & Cream Beaux-Arts Lithograph',
    src: './docs/tree/book-spreads/spread-1905.jpg',
  },
  {
    year: 1918,
    title: 'World War I Selective Service & Western Front Operations Book',
    mediumTag: '1918 · A.E.F. Olive-Drab & Crimson Trench Operations Folio',
    src: './docs/tree/book-spreads/spread-1918.jpg',
  },
  {
    year: 1932,
    title: 'Great Depression WPA Federal Art Project Pictorial Atlas',
    mediumTag: '1932 · Bold Art Deco Terracotta, Mustard & Teal Screenprint Book',
    src: './docs/tree/book-spreads/spread-1932.jpg',
  },
  {
    year: 1944,
    title: 'WWII Naval Ordnance Radar & Allied Liberation Plotting Book',
    mediumTag: '1944 · Tactical Sea-Slate, Radar Grid & Phosphor-Amber Chart',
    src: './docs/tree/book-spreads/spread-1944.jpg',
    isDarkGround: true,
  },
  {
    year: 1955,
    title: '1955 GI Bill Campus Boom & Mid-Century Touring Atlas',
    mediumTag: '1955 · Mid-Century Turquoise & Coral Highway Folio (Divided Germany)',
    src: './docs/tree/book-spreads/spread-1955.jpg',
  },
  {
    year: 1965,
    title: 'Space-Age Engineering & Interstate System Reference Atlas',
    mediumTag: '1965 · Crisp International-Style Hypsometric Relief Spread',
    src: './docs/tree/book-spreads/spread-1965.jpg',
  },
  {
    year: 1976,
    title: '1976 American Bicentennial & Wabash Heritage Commemorative Book',
    mediumTag: '1976 · Bicentennial Ivory, Colonial Navy & Crimson Folio',
    src: './docs/tree/book-spreads/spread-1976.jpg',
  },
  {
    year: 1995,
    title: 'Post-1990 Reunified Germany & Mizzou Era Shaded-Relief Atlas',
    mediumTag: '1995 · Late-20th-Century Natural Shaded Relief (Unified Germany)',
    src: './docs/tree/book-spreads/spread-1995.jpg',
  },
  {
    year: 2015,
    title: 'Contemporary NYT Editorial Heirloom Family Atlas (2005–2026)',
    mediumTag: '2015–2026 · Modern Archival Shaded-Relief Editorial Book Spread',
    src: './docs/tree/book-spreads/spread-2015.jpg',
  },
]

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1)))
  return t * t * (3 - 2 * t)
}

export function resolveOpenBookSpreadPair(year: number): {
  idxA: number
  spreadA: OpenBookEpochSpread
  spreadB: OpenBookEpochSpread
  blendT: number
  dominant: OpenBookEpochSpread
} {
  const list = OPEN_BOOK_EPOCH_SPREADS
  const n = list.length
  if (year <= list[0].year) {
    return { idxA: 0, spreadA: list[0], spreadB: list[0], blendT: 0, dominant: list[0] }
  }
  if (year >= list[n - 1].year) {
    return {
      idxA: n - 1,
      spreadA: list[n - 1],
      spreadB: list[n - 1],
      blendT: 0,
      dominant: list[n - 1],
    }
  }
  let idxA = 0
  for (let i = 0; i < n - 1; i++) {
    if (year >= list[i].year && year < list[i + 1].year) {
      idxA = i
      break
    }
  }
  const spreadA = list[idxA]
  const spreadB = list[idxA + 1]
  // Hold each illustrated spread 100% crisp (blendT = 0) through its era, then cross-fade
  // quickly over a tight <= 1.35-year window (~0.75s at 1x) right at the era boundary so
  // two maps never linger fighting each other mid-transition!
  const gap = Math.max(1, spreadB.year - spreadA.year)
  const fadeWindow = Math.min(1.35, gap * 0.28)
  const fadeStart = spreadB.year - fadeWindow
  const blendT = year <= fadeStart ? 0 : smoothstep(fadeStart, spreadB.year, year)
  return {
    idxA,
    spreadA,
    spreadB,
    blendT,
    dominant: blendT >= 0.5 ? spreadB : spreadA,
  }
}
