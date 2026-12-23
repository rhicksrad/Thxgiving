import React, { useEffect, useMemo } from 'react'
import type L from 'leaflet'
import {
  HISTORICAL_CONFLICTS,
  HISTORICAL_TOWN_FOUNDINGS,
  resolveHistoricalTownName,
} from '../data/familyHistoricalMapData'
import { resolveOpenBookSpreadPair } from '../data/familyOpenBookEpochs'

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

export interface HistoricalMapEpochPlate {
  year: number
  title: string
  mediumTag: string
  src: string
  paperOpacity: number
  darkOpacity: number
  sepia: number
  saturate: number
  contrast: number
  brightness: number
  hueDeg: number
}

// ============================================================================
// 42 CHRONOLOGICAL HISTORICAL MAP PLATES (1555 → 2026)
// Smoothly cross-dissolving every ~5–12 years as mapmaking evolves across
// vellum portolans, Ortelius copperplates, colonial woodcuts, folded army
// linen maps, Colton steel engravings, railroad wax plates & radar charts.
// ============================================================================
export const HISTORICAL_MAP_EPOCHS: readonly HistoricalMapEpochPlate[] = [
  {
    year: 1555,
    title: 'Tudor Illuminated Portolan Chart',
    mediumTag: '1555 · Calfskin Vellum & Gold-Leaf Wind Lines',
    src: './docs/tree/plates/epochs/epoch-1555-tudor-portolan.jpg',
    paperOpacity: 0.48,
    darkOpacity: 0.25,
    sepia: 0.62,
    saturate: 1.24,
    contrast: 1.08,
    brightness: 0.96,
    hueDeg: -6,
  },
  {
    year: 1570,
    title: 'Ortelius Theatrum Orbis Terrarum Sea-Monster Chart',
    mediumTag: '1570 · Antwerp Hand-Colored Copperplate & Venti',
    src: './docs/tree/plates/renaissance-parchment-frame.jpg',
    paperOpacity: 0.46,
    darkOpacity: 0.24,
    sepia: 0.58,
    saturate: 1.22,
    contrast: 1.08,
    brightness: 0.96,
    hueDeg: -5,
  },
  {
    year: 1588,
    title: 'Elizabethan Post-Armada Mariner’s Chart',
    mediumTag: '1588 · English Rag Paper, Cross-Staff & Sea Stipple',
    src: './docs/tree/plates/epochs/epoch-1588-armada-chart.jpg',
    paperOpacity: 0.46,
    darkOpacity: 0.24,
    sepia: 0.56,
    saturate: 1.18,
    contrast: 1.08,
    brightness: 0.96,
    hueDeg: -4,
  },
  {
    year: 1605,
    title: 'Jodocus Hondius Leiden & Low Countries Atlas',
    mediumTag: '1605 · Dutch Golden Age Flemish Strapwork Sheet',
    src: './docs/tree/plates/epochs/epoch-1605-hondius-leiden.jpg',
    paperOpacity: 0.45,
    darkOpacity: 0.24,
    sepia: 0.54,
    saturate: 1.18,
    contrast: 1.07,
    brightness: 0.97,
    hueDeg: -4,
  },
  {
    year: 1610,
    title: 'Sea Venture Bermuda Tempest & Virginia Chart',
    mediumTag: '1610 · Storm-Stained Shipwreck Mariner’s Parchment',
    src: './docs/tree/plates/epochs/epoch-1610-bermuda-tempest.jpg',
    paperOpacity: 0.47,
    darkOpacity: 0.25,
    sepia: 0.56,
    saturate: 1.14,
    contrast: 1.09,
    brightness: 0.95,
    hueDeg: -3,
  },
  {
    year: 1615,
    title: 'Willem Blaeu Amsterdam & Leiden Fluyt Chart',
    mediumTag: '1615 · Delft-Blue & Burnt-Sienna Dutch Copperplate',
    src: './docs/tree/plates/epochs/epoch-1615-blaeu-dutch.jpg',
    paperOpacity: 0.45,
    darkOpacity: 0.24,
    sepia: 0.52,
    saturate: 1.16,
    contrast: 1.07,
    brightness: 0.97,
    hueDeg: -3,
  },
  {
    year: 1620,
    title: 'Novus Plymouth & Mayflower Harbor Soundings',
    mediumTag: '1620 · Pilgrim Shallop, Lead-Line Ticks & Compact Quill',
    src: './docs/tree/plates/epochs/epoch-1620-mayflower-plymouth.jpg',
    paperOpacity: 0.47,
    darkOpacity: 0.25,
    sepia: 0.55,
    saturate: 1.16,
    contrast: 1.08,
    brightness: 0.96,
    hueDeg: -4,
  },
  {
    year: 1630,
    title: 'Massachusetts Bay Great Migration Charter Map',
    mediumTag: '1630 · Royal Wax Seal & Timber Meetinghouse Rag Sheet',
    src: './docs/tree/plates/epochs/epoch-1630-puritan-charter.jpg',
    paperOpacity: 0.45,
    darkOpacity: 0.23,
    sepia: 0.5,
    saturate: 1.12,
    contrast: 1.07,
    brightness: 0.97,
    hueDeg: -3,
  },
  {
    year: 1637,
    title: 'Nicolaes Visscher Dutch "Novi Belgii" Chart',
    mediumTag: '1637 · New Netherland Beaver Crest & Windmill Baroque',
    src: './docs/tree/plates/epochs/epoch-1637-dutch-new-netherland.jpg',
    paperOpacity: 0.46,
    darkOpacity: 0.24,
    sepia: 0.5,
    saturate: 1.18,
    contrast: 1.08,
    brightness: 0.97,
    hueDeg: -2,
  },
  {
    year: 1643,
    title: 'Rehoboth Ring-Town Proprietor’s Metes & Bounds Plat',
    mediumTag: '1643 · Gunter’s Surveyor Chain, Anvil & Iron-Gall Ink',
    src: './docs/tree/plates/epochs/epoch-1643-rehoboth-survey.jpg',
    paperOpacity: 0.45,
    darkOpacity: 0.23,
    sepia: 0.48,
    saturate: 1.08,
    contrast: 1.07,
    brightness: 0.97,
    hueDeg: -2,
  },
  {
    year: 1664,
    title: 'Restoration Royal Navy Admiralty Chart (New York)',
    mediumTag: '1664 · London Admiralty Copperplate & Spyglass Trim',
    src: './docs/tree/plates/epochs/epoch-1664-restoration-navy.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.23,
    sepia: 0.45,
    saturate: 1.04,
    contrast: 1.07,
    brightness: 0.98,
    hueDeg: -1,
  },
  {
    year: 1675,
    title: 'King Philip’s War New England Woodcut Map',
    mediumTag: '1675 · John Foster Carved Woodblock & Stockade Frame',
    src: './docs/tree/plates/epochs/epoch-1675-king-philips-woodcut.jpg',
    paperOpacity: 0.46,
    darkOpacity: 0.24,
    sepia: 0.5,
    saturate: 1.02,
    contrast: 1.1,
    brightness: 0.96,
    hueDeg: -2,
  },
  {
    year: 1682,
    title: 'William Penn & Thomas Holme Quaker Pennsylvania Survey',
    mediumTag: '1682 · Hand-Tinted Sage & Ochre Delaware Quaker Plat',
    src: './docs/tree/plates/epochs/epoch-1682-penn-quaker-survey.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.23,
    sepia: 0.42,
    saturate: 1.05,
    contrast: 1.06,
    brightness: 0.98,
    hueDeg: 1,
  },
  {
    year: 1695,
    title: 'Colonial New England Letterpress Parish Almanac',
    mediumTag: '1695 · Typographic Printer’s Fleurons, Quill & Hourglass',
    src: './docs/tree/plates/epochs/epoch-1695-colonial-almanac.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.22,
    sepia: 0.46,
    saturate: 1.0,
    contrast: 1.07,
    brightness: 0.97,
    hueDeg: -1,
  },
  {
    year: 1710,
    title: 'Queen Anne Palatine Rhineland-to-Hudson Chart',
    mediumTag: '1710 · Rhine Grapevine, Tar Barrel & Brigantine Plate',
    src: './docs/tree/plates/epochs/epoch-1710-palatine-exodus.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.23,
    sepia: 0.44,
    saturate: 1.04,
    contrast: 1.07,
    brightness: 0.98,
    hueDeg: -1,
  },
  {
    year: 1735,
    title: 'Georgian Raritan & Colonial Country Parish Survey',
    mediumTag: '1735 · Russet & Verdigris Hand-Tinted Degree Rule',
    src: './docs/tree/plates/epochs/epoch-1735-georgian-parish-survey.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.22,
    sepia: 0.42,
    saturate: 1.04,
    contrast: 1.07,
    brightness: 0.98,
    hueDeg: 0,
  },
  {
    year: 1755,
    title: 'John Mitchell French & Indian War Frontier Map',
    mediumTag: '1755 · Star-Bastion Fort Corners & Linen Fold Creases',
    src: './docs/tree/plates/epochs/epoch-1755-mitchell-frontier.jpg',
    paperOpacity: 0.45,
    darkOpacity: 0.23,
    sepia: 0.42,
    saturate: 1.06,
    contrast: 1.08,
    brightness: 0.97,
    hueDeg: 0,
  },
  {
    year: 1770,
    title: 'Ulster Linen & King’s Highway Colonial Post-Road Atlas',
    mediumTag: '1770 · Flax Wheel, Stone Milepost & Coaching Horn',
    src: './docs/tree/plates/epochs/epoch-1770-ulster-kings-highway.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.22,
    sepia: 0.4,
    saturate: 1.02,
    contrast: 1.07,
    brightness: 0.98,
    hueDeg: 0,
  },
  {
    year: 1775,
    title: 'Lexington Alarm & Siege of Boston Patriot Broadside',
    mediumTag: '1775 · Snare Drum, Liberty Tree & Colonial Newsprint',
    src: './docs/tree/plates/epochs/epoch-1775-lexington-alarm.jpg',
    paperOpacity: 0.45,
    darkOpacity: 0.23,
    sepia: 0.42,
    saturate: 1.06,
    contrast: 1.08,
    brightness: 0.97,
    hueDeg: -1,
  },
  {
    year: 1777,
    title: 'Washington & Erskine Continental Headquarters Field Map',
    mediumTag: '1777 · 8-Panel Folded Tent Linen, Brass Cannon & Cockade',
    src: './docs/tree/plates/epochs/epoch-1777-washington-headquarters.jpg',
    paperOpacity: 0.47,
    darkOpacity: 0.24,
    sepia: 0.44,
    saturate: 1.04,
    contrast: 1.08,
    brightness: 0.97,
    hueDeg: -1,
  },
  {
    year: 1783,
    title: 'Treaty of Paris Independent American Republic Atlas',
    mediumTag: '1783 · Neoclassical Eagle, Olive Branch & 13-Star Shield',
    src: './docs/tree/plates/epochs/epoch-1783-treaty-of-paris.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.22,
    sepia: 0.38,
    saturate: 1.02,
    contrast: 1.07,
    brightness: 0.98,
    hueDeg: 0,
  },
  {
    year: 1795,
    title: 'Northwest Territory & Monongahela Tomahawk Survey Plat',
    mediumTag: '1795 · Section-Township Ticks, Woodsman Axe & Flatboat',
    src: './docs/tree/plates/epochs/epoch-1795-northwest-tomahawk.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.22,
    sepia: 0.37,
    saturate: 1.0,
    contrast: 1.07,
    brightness: 0.98,
    hueDeg: 1,
  },
  {
    year: 1804,
    title: 'Louisiana Purchase & Free-Soil Quaker Migration Chart',
    mediumTag: '1804 · Jeffersonian Laurel Border & Pioneer Wagon',
    src: './docs/tree/plates/epochs/epoch-1804-free-soil-louisiana.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.22,
    sepia: 0.35,
    saturate: 1.02,
    contrast: 1.07,
    brightness: 0.98,
    hueDeg: 1,
  },
  {
    year: 1812,
    title: 'War of 1812 Naval Blockade & Frontier Campaign Chart',
    mediumTag: '1812 · Regency Rope Fillet, Fouled Anchor & Cavalry Sabers',
    src: './docs/tree/plates/epochs/epoch-1812-war-blockade.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.22,
    sepia: 0.34,
    saturate: 0.98,
    contrast: 1.08,
    brightness: 0.98,
    hueDeg: 2,
  },
  {
    year: 1816,
    title: 'Mount Tambora "Year Without a Summer" Frost Almanac',
    mediumTag: '1816 · Silver-Frost Tint, Mercury Barometer & Bare Oaks',
    src: './docs/tree/plates/epochs/epoch-1816-tambora-frost.jpg',
    paperOpacity: 0.46,
    darkOpacity: 0.24,
    sepia: 0.18,
    saturate: 0.78,
    contrast: 1.08,
    brightness: 0.99,
    hueDeg: 12,
  },
  {
    year: 1825,
    title: 'Erie Canal & Wabash Platting Engineering Profile Sheet',
    mediumTag: '1825 · Stone Canal Lock, Packet Boat & Spirit-Level',
    src: './docs/tree/plates/epochs/epoch-1825-erie-canal-wabash.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.22,
    sepia: 0.31,
    saturate: 0.96,
    contrast: 1.07,
    brightness: 0.99,
    hueDeg: 2,
  },
  {
    year: 1837,
    title: 'German-Missouri "Auswanderer" Stone-Lithograph Atlas',
    mediumTag: '1837 · Biedermeier Lithograph, Sidewheeler & Rhine Vines',
    src: './docs/tree/plates/epochs/epoch-1837-missouri-rhineland.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.22,
    sepia: 0.32,
    saturate: 0.98,
    contrast: 1.07,
    brightness: 0.98,
    hueDeg: 1,
  },
  {
    year: 1848,
    title: 'J. H. Colton Emigration & Packet Steel-Engraved Atlas',
    mediumTag: '1848 · Banknote Guilloche Border, Clipper & Irish Harp',
    src: './docs/tree/plates/epochs/epoch-1848-famine-packet-colton.jpg',
    paperOpacity: 0.45,
    darkOpacity: 0.23,
    sepia: 0.3,
    saturate: 0.94,
    contrast: 1.08,
    brightness: 0.99,
    hueDeg: 2,
  },
  {
    year: 1855,
    title: 'Antebellum County Cadastral Land-Ownership Wall Map',
    mediumTag: '1855 · Victorian Scroll-and-Rosette Wove Paper Frame',
    src: './docs/tree/plates/epochs/epoch-1855-antebellum-cadastral.jpg',
    paperOpacity: 0.43,
    darkOpacity: 0.22,
    sepia: 0.28,
    saturate: 0.96,
    contrast: 1.07,
    brightness: 0.99,
    hueDeg: 2,
  },
  {
    year: 1861,
    title: 'U.S. Coast Survey & Union War Department Field Map',
    mediumTag: '1861 · Cross-Folded Field Cloth, Union Shield & Telegraph',
    src: './docs/tree/plates/epochs/epoch-1861-union-war-dept.jpg',
    paperOpacity: 0.46,
    darkOpacity: 0.24,
    sepia: 0.22,
    saturate: 0.88,
    contrast: 1.09,
    brightness: 0.98,
    hueDeg: 6,
  },
  {
    year: 1863,
    title: 'Vicksburg & West Virginia Statehood Campaign Chart',
    mediumTag: '1863 · Military Topographic Grid, Ironclad & 35-Star Flag',
    src: './docs/tree/plates/epochs/epoch-1863-vicksburg-west-virginia.jpg',
    paperOpacity: 0.46,
    darkOpacity: 0.24,
    sepia: 0.22,
    saturate: 0.88,
    contrast: 1.09,
    brightness: 0.98,
    hueDeg: 7,
  },
  {
    year: 1865,
    title: 'Appomattox & Grand Review Union Peace Atlas',
    mediumTag: '1865 · Classical Laurel Wreath & Eagle Steel Engraving',
    src: './docs/tree/plates/epochs/epoch-1865-peace-union-atlas.jpg',
    paperOpacity: 0.43,
    darkOpacity: 0.22,
    sepia: 0.26,
    saturate: 0.94,
    contrast: 1.07,
    brightness: 0.99,
    hueDeg: 3,
  },
  {
    year: 1876,
    title: 'Centennial Midwest Illustrated County Courthouse Atlas',
    mediumTag: '1876 · Courthouse Cupola & Wheat-Harvest Lithograph',
    src: './docs/tree/plates/epochs/epoch-1876-centennial-county-atlas.jpg',
    paperOpacity: 0.43,
    darkOpacity: 0.22,
    sepia: 0.26,
    saturate: 0.96,
    contrast: 1.07,
    brightness: 0.99,
    hueDeg: 2,
  },
  {
    year: 1890,
    title: 'Gilded-Age MKT "Katy" & NYC Railroad Timetable Map',
    mediumTag: '1890 · Wax-Engraved Railway Frame, 4-4-0 Engine & Watch',
    src: './docs/tree/plates/epochs/epoch-1890-katy-railroad-timetable.jpg',
    paperOpacity: 0.43,
    darkOpacity: 0.22,
    sepia: 0.24,
    saturate: 0.96,
    contrast: 1.06,
    brightness: 0.99,
    hueDeg: 2,
  },
  {
    year: 1905,
    title: 'Turn-of-the-Century World’s Fair & Adirondack Gazetteer',
    mediumTag: '1905 · Beaux-Arts Burnished Bronze & Sage Scrollwork',
    src: './docs/tree/plates/epochs/epoch-1905-beaux-arts-fair.jpg',
    paperOpacity: 0.4,
    darkOpacity: 0.2,
    sepia: 0.2,
    saturate: 0.96,
    contrast: 1.05,
    brightness: 0.99,
    hueDeg: 3,
  },
  {
    year: 1918,
    title: 'World War I Selective Service & Operations Grid Sheet',
    mediumTag: '1918 · Olive-Drab Coordinate Ruler & Signal Corps Flags',
    src: './docs/tree/plates/epochs/epoch-1918-wwi-operations.jpg',
    paperOpacity: 0.42,
    darkOpacity: 0.21,
    sepia: 0.2,
    saturate: 0.88,
    contrast: 1.06,
    brightness: 0.98,
    hueDeg: 5,
  },
  {
    year: 1932,
    title: 'WPA & Art Deco Heartland Highway Civic Atlas',
    mediumTag: '1932 · Brushed-Brass, Terracotta & Slate Stepped Deco',
    src: './docs/tree/plates/epochs/epoch-1932-wpa-art-deco.jpg',
    paperOpacity: 0.4,
    darkOpacity: 0.2,
    sepia: 0.16,
    saturate: 0.94,
    contrast: 1.06,
    brightness: 0.99,
    hueDeg: 4,
  },
  {
    year: 1944,
    title: 'WWII Naval Ordnance & Mark 53 VT Radar Plotting Chart',
    mediumTag: '1944 · Radar Range Hairlines, Navy Anchor & VT Fuze Stamp',
    src: './docs/tree/plates/epochs/epoch-1944-wwii-radar-ordnance.jpg',
    paperOpacity: 0.44,
    darkOpacity: 0.23,
    sepia: 0.12,
    saturate: 0.84,
    contrast: 1.07,
    brightness: 0.98,
    hueDeg: 10,
  },
  {
    year: 1955,
    title: 'GI Bill Land-Grant Engineering & Mid-Century Atlas',
    mediumTag: '1955 · Turquoise-Teal Drafting Border, Slide-Rule & Tower',
    src: './docs/tree/plates/epochs/epoch-1955-gi-bill-campus.jpg',
    paperOpacity: 0.36,
    darkOpacity: 0.18,
    sepia: 0.08,
    saturate: 0.96,
    contrast: 1.04,
    brightness: 1.0,
    hueDeg: 6,
  },
  {
    year: 1964,
    title: 'Cold War Experimental Design & Aerospace Drafting Chart',
    mediumTag: '1964 · Slate-Blue & Mustard Vernier Caliper Sheet',
    src: './docs/tree/plates/epochs/epoch-1964-space-age-campus.jpg',
    paperOpacity: 0.32,
    darkOpacity: 0.16,
    sepia: 0.05,
    saturate: 0.98,
    contrast: 1.03,
    brightness: 1.0,
    hueDeg: 3,
  },
  {
    year: 1976,
    title: 'American Bicentennial Wabash & Heartland Gazetteer',
    mediumTag: '1976 · Bicentennial Navy & Crimson Double-Rule Sheet',
    src: './docs/tree/plates/epochs/epoch-1976-bicentennial-heritage.jpg',
    paperOpacity: 0.28,
    darkOpacity: 0.15,
    sepia: 0.02,
    saturate: 1.0,
    contrast: 1.02,
    brightness: 1.0,
    hueDeg: 0,
  },
  {
    year: 2005,
    title: 'Modern Transatlantic Family Archive Gazetteer',
    mediumTag: '2000–2026 · Archival Satin Neatline & Micro-Compass',
    src: './docs/tree/plates/epochs/epoch-2005-modern-editorial.jpg',
    paperOpacity: 0.22,
    darkOpacity: 0.12,
    sepia: 0,
    saturate: 1.0,
    contrast: 1.0,
    brightness: 1.0,
    hueDeg: 0,
  },
] as const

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

interface RenaissanceSeaMonsterSpec {
  id: string
  label: string
  src: string
  lat: number
  lng: number
  baseSizePx: number
  flipX?: boolean
}

const RENAISSANCE_SEA_MONSTERS: readonly RenaissanceSeaMonsterSpec[] = [
  {
    id: 'monster-leviathan-mid-atlantic',
    label: 'Leviathan & Tudor Caravel (Mare Atlanticum)',
    src: './docs/tree/plates/renaissance-sea-serpent-caravel.png',
    lat: 45.8,
    lng: -35.5,
    baseSizePx: 192,
  },
  {
    id: 'monster-physeter-north',
    label: 'Physeter Spouting Sea-Monster (Oceanus Septentrionalis)',
    src: './docs/tree/plates/renaissance-physeter-whale.png',
    lat: 55.2,
    lng: -38.5,
    baseSizePx: 152,
  },
  {
    id: 'monster-kraken-sargasso',
    label: 'Kraken, Hippocampus & Mariner’s Rose (Sargasso & Bermuda Sea)',
    src: './docs/tree/plates/renaissance-kraken-hippocampus.png',
    lat: 33.2,
    lng: -48.5,
    baseSizePx: 180,
  },
  {
    id: 'monster-physeter-biscay',
    label: 'Sea Monster off Western Europe',
    src: './docs/tree/plates/renaissance-physeter-whale.png',
    lat: 44.2,
    lng: -19.5,
    baseSizePx: 120,
    flipX: true,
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

export function computeActiveEpochPair(year: number): {
  idxA: number
  plateA: HistoricalMapEpochPlate
  plateB: HistoricalMapEpochPlate
  weightA: number
  weightB: number
  dominant: HistoricalMapEpochPlate
} {
  const n = HISTORICAL_MAP_EPOCHS.length
  if (year <= HISTORICAL_MAP_EPOCHS[0].year) {
    const p = HISTORICAL_MAP_EPOCHS[0]
    return { idxA: 0, plateA: p, plateB: p, weightA: 1, weightB: 0, dominant: p }
  }
  if (year >= HISTORICAL_MAP_EPOCHS[n - 1].year) {
    const p = HISTORICAL_MAP_EPOCHS[n - 1]
    return { idxA: n - 1, plateA: p, plateB: p, weightA: 1, weightB: 0, dominant: p }
  }
  let idxA = 0
  for (let i = 0; i < n - 1; i++) {
    if (year >= HISTORICAL_MAP_EPOCHS[i].year && year < HISTORICAL_MAP_EPOCHS[i + 1].year) {
      idxA = i
      break
    }
  }
  const plateA = HISTORICAL_MAP_EPOCHS[idxA]
  const plateB = HISTORICAL_MAP_EPOCHS[idxA + 1]
  // Hold plateA 100% crisp across its era and cross-fade quickly over <= 1.35 years at boundary
  const gap = Math.max(1, plateB.year - plateA.year)
  const fadeWindow = Math.min(1.35, gap * 0.28)
  const fadeStart = plateB.year - fadeWindow
  const t = year <= fadeStart ? 0 : smoothstep(fadeStart, plateB.year, year)
  return {
    idxA,
    plateA,
    plateB,
    weightA: 1 - t,
    weightB: t,
    dominant: t >= 0.5 ? plateB : plateA,
  }
}

export function computePeriodEraWeights(year: number): EraBlendWeights {
  const b1 = 1645.5
  const b2 = 1789.5
  const b3 = 1899.5
  const b4 = 1965.5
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
 * Computes continuous per-epoch CSS filter applied to the physical terrain & ocean tiles
 * so every 5-to-10-year map plate shift (1555 Tudor vellum -> 1610 Bermuda storm -> 1777 folded tent
 * -> 1816 Tambora silver frost -> 1861 Union blue-gray cloth -> 1944 radar sea-slate -> 2005 modern)
 * transforms the entire landmass & ocean palette in lockstep with the outer cartographic plate.
 */
export function computePeriodTileFilterCss(
  year: number,
  surface: 'paper' | 'dark',
  isTimeMode: boolean
): string {
  if (!isTimeMode) return 'none'
  const { plateA, plateB, weightA, weightB } = computeActiveEpochPair(year)
  const sepia = plateA.sepia * weightA + plateB.sepia * weightB
  const sat = plateA.saturate * weightA + plateB.saturate * weightB
  const con = plateA.contrast * weightA + plateB.contrast * weightB
  const bri = plateA.brightness * weightA + plateB.brightness * weightB
  const hue = plateA.hueDeg * weightA + plateB.hueDeg * weightB

  if (surface === 'dark') {
    const darkSepia = (sepia * 0.85).toFixed(3)
    const darkSat = Math.max(0.75, sat - 0.08).toFixed(3)
    const darkCon = (con + 0.04).toFixed(3)
    const darkBri = Math.max(0.64, bri - 0.3).toFixed(3)
    return `sepia(${darkSepia}) saturate(${darkSat}) contrast(${darkCon}) brightness(${darkBri}) hue-rotate(${hue.toFixed(1)}deg)`
  }

  return `sepia(${sepia.toFixed(3)}) saturate(${sat.toFixed(3)}) contrast(${con.toFixed(3)}) brightness(${bri.toFixed(3)}) hue-rotate(${hue.toFixed(1)}deg)`
}

export function PlacesPeriodAtmosphere({
  map,
  eastMap = null,
  splitSeamX = null,
  projTick = 0,
  zoomLevel = 4,
  isTimeMode,
  starterRenaissance = false,
  playYear,
  surface,
  onOpenDoc,
  onSelectPerson,
}: {
  map?: L.Map | null
  eastMap?: L.Map | null
  splitSeamX?: number | null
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
  void onOpenDoc
  void onSelectPerson

  const effectiveYear = isTimeMode ? playYear : 1570
  const weights = useMemo(() => computePeriodEraWeights(effectiveYear), [effectiveYear])
  const epochPair = useMemo(() => computeActiveEpochPair(effectiveYear), [effectiveYear])

  // Preload the next 3 upcoming historical map plates ahead of the playhead for zero-flicker 60fps cross-fades
  useEffect(() => {
    if (!isTimeMode) return
    for (let offset = 1; offset <= 3; offset++) {
      const nextIdx = epochPair.idxA + offset
      if (nextIdx < HISTORICAL_MAP_EPOCHS.length) {
        const img = new Image()
        img.src = HISTORICAL_MAP_EPOCHS[nextIdx].src
      }
    }
  }, [isTimeMode, epochPair.idxA])

  // Sea monsters inhabit the starter Renaissance chart and cross-fade out naturally at the end of the Age of Sail (~1630–1658)
  const seaMonsterAlpha = isTimeMode
    ? 1 - smoothstep(1628, 1658, playYear)
    : starterRenaissance
      ? 1
      : 0

  const projectedMonsters = useMemo(() => {
    void projTick
    if (!map || seaMonsterAlpha <= 0.015) return []
    const westSz = map.getSize()
    const eastSz = eastMap ? eastMap.getSize() : null
    const isSplit = Boolean(eastMap && splitSeamX !== null && splitSeamX > 0)
    const vw = isSplit ? splitSeamX! + (eastSz?.x ?? 450) : westSz.x || 1000
    const vh = westSz.y || 700
    const zoomScale = Math.max(0.66, Math.min(1.48, Math.pow(1.2, zoomLevel - 4.5)))
    const zoomFade =
      zoomLevel <= 6.3 ? 1 : zoomLevel >= 7.7 ? 0 : 1 - (zoomLevel - 6.3) / 1.4
    if (zoomFade <= 0.02) return []

    // In split-screen mode, anchor sea monsters in the coastal Atlantic waters flanking the Atlantic Fold Seam
    const specs = isSplit
      ? [
          {
            ...RENAISSANCE_SEA_MONSTERS[0],
            lat: 39.2,
            lng: -67.2,
            baseSizePx: 148,
          },
          {
            ...RENAISSANCE_SEA_MONSTERS[2],
            lat: 32.8,
            lng: -71.5,
            baseSizePx: 142,
          },
          {
            ...RENAISSANCE_SEA_MONSTERS[1],
            lat: 51.4,
            lng: -12.6,
            baseSizePx: 132,
          },
          {
            ...RENAISSANCE_SEA_MONSTERS[3],
            lat: 45.6,
            lng: -9.8,
            baseSizePx: 118,
          },
        ]
      : RENAISSANCE_SEA_MONSTERS

    return specs
      .map((m) => {
        const useEast = isSplit && m.lng >= -30 && eastMap
        const ptRaw = useEast
          ? eastMap!.latLngToContainerPoint([m.lat, m.lng])
          : map.latLngToContainerPoint([m.lat, m.lng])
        const x = useEast ? splitSeamX! + ptRaw.x : ptRaw.x
        const y = ptRaw.y
        const px = Math.round(m.baseSizePx * zoomScale)
        const inPane = isSplit
          ? useEast
            ? x > splitSeamX! + 18 && x < vw + px * 0.5
            : x > -px * 0.5 && x < splitSeamX! - 18
          : x > -px && x < vw + px
        const visible = inPane && y > -px && y < vh + px
        return {
          spec: m,
          x,
          y,
          px,
          visible,
          opacity: Number(
            (seaMonsterAlpha * zoomFade * (surface === 'dark' ? 0.74 : 0.88)).toFixed(3)
          ),
        }
      })
      .filter((item) => item.visible && item.opacity > 0.015)
  }, [map, eastMap, splitSeamX, projTick, zoomLevel, seaMonsterAlpha, surface])

  if (!isTimeMode && !starterRenaissance) return null

  const opBaseA =
    surface === 'dark' ? epochPair.plateA.darkOpacity : epochPair.plateA.paperOpacity
  const opBaseB =
    surface === 'dark' ? epochPair.plateB.darkOpacity : epochPair.plateB.paperOpacity
  const finalOpA = Number((epochPair.weightA * opBaseA).toFixed(3))
  const finalOpB =
    epochPair.plateB.src !== epochPair.plateA.src
      ? Number((epochPair.weightB * opBaseB).toFixed(3))
      : 0

  return (
    <div
      className={`ppa-atmosphere-layer is-${surface}`}
      aria-hidden="true"
    >
      {/* 1. Ambient radial period washes */}
      {PERIOD_MAP_ERAS.map((era) => {
        const op = weights[era.id]
        if (op <= 0.005) return null
        return (
          <div
            key={`wash-${era.id}`}
            className={`ppa-era-wash is-${era.id}`}
            style={{
              opacity: Number((op * (surface === 'dark' ? 0.48 : 0.74)).toFixed(3)),
              background: era.tintCss,
            }}
          />
        )
      })}

      {/* 2. Continuous 42-Plate Historical Cartographic Sheet Cross-Dissolve (only 2 active DOM nodes at once!) */}
      {finalOpA > 0.006 && (
        <img
          key={epochPair.plateA.src}
          src={epochPair.plateA.src}
          alt=""
          className="ppa-renaissance-frame"
          style={{ opacity: finalOpA }}
        />
      )}
      {finalOpB > 0.006 && (
        <img
          key={epochPair.plateB.src}
          src={epochPair.plateB.src}
          alt=""
          className="ppa-renaissance-frame"
          style={{ opacity: finalOpB }}
        />
      )}

      {/* 3. Georeferenced Renaissance North Atlantic Sea Monsters (Starter Chart & 1555–1658 Age of Sail) */}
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

      <span className="ppa-renaissance-fineprint" style={{ opacity: 0.48 }}>
        AI-generated historical cartographic plate · {epochPair.dominant.mediumTag}
      </span>
    </div>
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
  const bookPair = useMemo(() => resolveOpenBookSpreadPair(playYear), [playYear])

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
        <div
          style={{
            fontSize: 9.8,
            fontWeight: 800,
            letterSpacing: '0.04em',
            color: dominantEra.accentHex,
            marginBottom: 2,
          }}
        >
          📖 {bookPair.dominant.mediumTag}
        </div>
        <div className="utv-psb-era-title">{bookPair.dominant.title}</div>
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
