import { priv } from './treePrivate'
import type { PersonNode } from './familyTreePeople'

/** Extract a person's canonical birth / maiden surname for consistent color-coding across the entire site. */
export function getPersonSurname(person: PersonNode): string {
  // 1. Check for parenthesized maiden surname, e.g. "Sarah Jane (Kimbrell) Hicks" -> "Kimbrell"
  // Ignore parenthesized alternate given names when followed by "de la ..." (e.g. "Abram (Abraham) de la Montagne")
  if (!/\)\s+de\s+la\s+/i.test(person.name)) {
    const parenMatches = Array.from(person.name.matchAll(/\(([^)]+)\)/g)).map((m) => m[1].trim())
    for (const candidate of parenMatches) {
      if (
        !candidate.startsWith('"') &&
        !candidate.includes('"') &&
        candidate !== '—' &&
        candidate !== '-' &&
        !/^\d+$/.test(candidate)
      ) {
        if (/van\s+pelt/i.test(candidate)) return 'VanPelt'
        if (/van\s+huyse/i.test(candidate)) return 'VanHuyse'
        if (/de\s+forest/i.test(candidate)) return 'DeForest'
        if (/du\s+cloux/i.test(candidate)) return 'DuCloux'
        return normalizeSurname(candidate.split(/\s+/).slice(-1)[0])
      }
    }
  }

  // 2. Otherwise strip quotes, post-comma titles (", M.A.", ", Town Clerk..."), "of ...", prefixes, and Jr./Sr./I/II/III/IV suffixes
  const cleaned = person.name
    .replace(/,\s*(M\.A\.|Gentleman.*|Town Clerk.*)$/i, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/"[^"]*"/g, ' ')
    .replace(/\s+of\s+.*$/i, '')
    .replace(
      /^(Dr\.|Prof\.|Gov\.|Maj\.\s*&\s*Deputy\s*Gov\.|Maj\.|Lt\.|Capt\.|Pvt\.|Cpl\.|Drummer|Seaman|Rev\.|Way-Warden|Deacon|Elder|Sir|Squire|Sgt\.|Ens\.)\s+/i,
      ''
    )
    .replace(/\b(Jr\.?|Sr\.?|Snr\.?|Jnr\.?|IV|III|II|I)\b/g, ' ')
    .replace(/[,—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (/de\s+la\s+montagne$/i.test(cleaned)) return 'Montanye'
  if (/de\s+forest$/i.test(cleaned)) return 'DeForest'
  if (/du\s+cloux$/i.test(cleaned)) return 'DuCloux'
  if (/van\s+huyse$/i.test(cleaned)) return 'VanHuyse'
  if (/van\s+pelt$/i.test(cleaned)) return 'VanPelt'

  const parts = cleaned.split(' ').filter(Boolean)
  if (parts.length <= 1) return 'Hicks'

  // Handle double unparenthesized last token (e.g., "Frances Isabel Call" -> "Call")
  return normalizeSurname(parts[parts.length - 1])
}

function normalizeSurname(raw: string): string {
  const clean = raw.replace(/[^A-Za-zÄÖÜäöüß'-]/g, '')
  const low = clean.toLowerCase()
  if (!low) return 'Hicks'
  if (low === 'hickes' || low === 'hix') return 'Hicks'
  if (low === 'pitzer') return 'Pittser'
  if (low === 'dachstätter' || low === 'dachstatter' || low === 'doxtader' || low === 'dachstader') return 'Dockstader'
  if (low === 'mueller' || low === 'müller') return 'Muller'
  if (low === 'thomson' || low === 'thompson') return 'Tomson'
  if (low === 'hiatt') return 'Hyatt'
  if (low === 'lumbert') return 'Lombard'
  if (low === 'wheatlie') return 'Wheatley'
  if (low === 'rundle') return 'Randall'
  if (low === 'bonham') return 'Bonum'
  if (low === 'eggleden' || low === 'eggleton') return 'Eggleston'
  if (low === 'holcombe') return 'Holcomb'
  if (low === 'wakeley') return 'Wakelee'
  if (low === 'muxham' || low === 'maxim') return 'Maxham'
  if (low === 'montagne') return 'Montanye'
  if (low === 'biesemeier') return 'Biesemeier'
  if (low === 'dieckmann') return 'Dieckmann'
  if (low === 'dusenberry') return 'Duzenberry'
  if (low === 'dippel') return 'Dippel'
  if (low === 'mcgee') return 'McGee'
  if (low === 'mcfarland') return 'McFarland'
  if (low === 'lemahieu') return 'Mahieu'
  if (low === 'deforest') return 'DeForest'
  if (low === 'ducloux') return 'DuCloux'
  if (low === 'vanhuyse') return 'VanHuyse'
  if (low === 'vanpelt') return 'VanPelt'
  return clean.charAt(0).toUpperCase() + clean.slice(1)
}

/** Extract strictly the person's familiar FIRST NAME ONLY for clean, uniform fan-chart & card boxes. */
export function getPersonFirstName(person: PersonNode): string {
  const overrides: Record<string, string> = {
    'bob-hicks': 'Bob',
    [priv(2)]: priv(513),
    'les-kimbrell': 'Les',
    [priv(6)]: priv(7),
    [priv(514)]: priv(11),
    'jane-holt': 'Jane',
    [priv(12)]: priv(13),
    [priv(43)]: priv(44),
    [priv(33)]: priv(34),
  }
  if (overrides[person.id]) return overrides[person.id]

  // Check if a short familiar nickname is in quotes, excluding "Robert Jr." / "Robert Sr." / "John Hix Snr." / "Campaign Bob"
  const nick = person.name.match(/"([^"]+)"/)?.[1]?.trim()
  if (nick && !/\s/.test(nick) && !/jr|sr|snr/i.test(nick)) {
    return nick
  }

  const stripped = person.name
    .replace(
      /^(Dr\.|Prof\.|Gov\.|Maj\.\s*&\s*Deputy\s*Gov\.|Maj\.|Lt\.|Capt\.|Pvt\.|Cpl\.|Drummer|Seaman|Rev\.|Way-Warden|Deacon|Elder|Sir)\s+/i,
      ''
    )
    .replace(/\([^)]*\)/g, ' ')
    .replace(/"[^"]*"/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return stripped.split(' ')[0] || person.name
}

// Curated editorial RGB tuples [R, G, B] per surname — harmonious on both warm paper & dark canvas
const CURATED_SURNAME_RGB: Record<string, [number, number, number]> = {
  Hicks: [214, 120, 86],       // Terracotta Vermilion
  Cassidy: [198, 106, 98],     // Ulster Coral Rose
  Bliss: [214, 154, 78],       // Golden Ochre
  Dockstader: [194, 132, 68],  // Mohawk Amber
  Bennett: [182, 118, 92],     // Warm Clay
  Bullock: [198, 146, 96],     // Honey Bronze
  Ormsbee: [184, 138, 82],     // Burnished Tan
  Kendrick: [172, 132, 92],    // Raw Sienna
  Harmon: [192, 158, 98],      // Wheat Gold
  Teeple: [128, 168, 106],     // Olive Meadow
  Wood: [98, 150, 112],        // Cedar Pine
  Muller: [82, 166, 142],      // Seafoam Jade
  Spencer: [72, 152, 162],     // Warwickshire Teal
  Jutton: [96, 164, 174],      // Mist Aqua
  Call: [108, 172, 126],       // Truxton Sage
  Willard: [82, 148, 120],     // Moss Viridian
  Totman: [126, 178, 108],     // Colrain Fern
  Cobb: [112, 162, 134],       // Barnstable Mint
  Buell: [92, 170, 144],       // Windsor Sea Green
  Griswold: [78, 156, 134],    // Killingworth Spruce
  Post: [106, 158, 142],       // River Sage
  Bosworth: [76, 160, 152],    // Swansea Teal
  Stacy: [96, 154, 162],       // Bay Slate
  Dunham: [198, 164, 74],      // Lexington Brass
  Blodgett: [144, 168, 92],    // Stafford Linden
  Robinson: [210, 172, 76],    // Leiden Gold
  Bingham: [186, 160, 88],     // Windham Flax
  Rudd: [174, 150, 96],        // Bride Brook Ochre
  Ripley: [196, 158, 86],      // Hingham Gold
  Richards: [178, 146, 98],    // Weymouth Buff
  Bradford: [224, 178, 72],    // Mayflower Governor Gold
  Carpenter: [208, 164, 88],   // Wrington Amber
  Howland: [86, 142, 190],     // Atlantic Cerulean
  Tilley: [106, 158, 200],     // Plymouth Sky
  Hurst: [122, 148, 196],      // Henlow Cornflower
  Cooke: [108, 128, 188],      // Walloon Periwinkle
  Mahieu: [126, 134, 192],     // Canterbury Iris
  Tomson: [96, 138, 178],      // Middleborough Steel
  Wadsworth: [88, 130, 168],   // Duxbury Slate
  Hopkins: [76, 144, 172],     // Bermuda Ocean
  Snow: [98, 158, 184],        // Eastham Bay
  Rogers: [126, 132, 194],     // Watford Indigo
  Willis: [138, 140, 186],     // Bridgewater Lavender
  Kimbrell: [88, 136, 198],    // Hoosier Cobalt
  Pittser: [78, 156, 186],     // Hillsboro Azure
  Holt: [198, 118, 136],       // Selma Dusty Rose
  Hopping: [184, 112, 148],    // Rose Berry
  Leeper: [168, 118, 174],     // Delaware Plum
  Gerding: [64, 162, 144],     // Missouri Emerald
  Biesemeyer: [72, 154, 168],  // Rhineland Turquoise
  Dickmann: [92, 166, 144],    // Boonville Jade
  Schroer: [136, 128, 184],    // Cooper Wisteria
  Keisker: [152, 118, 180],    // Westphalia Violet
  Feldmann: [204, 158, 92],    // Warren Marigold

  // --- NEWLY VERIFIED COLONIAL NEW ENGLAND, MAYFLOWER & REHOBOTH SURNAMES ---
  Wheatley: [204, 148, 86],    // Daventry Sandstone
  Puffer: [212, 162, 84],      // Earl Shilton Ochre
  Hoare: [192, 148, 94],       // Croft Tawny Gold
  Hanson: [218, 172, 82],      // Austerfield Amber
  Gresham: [202, 160, 94],     // Yorkshire Saffron
  Loring: [186, 152, 104],     // Axminster Honey
  Cosford: [118, 136, 198],    // Watford Periwinkle
  Williams: [92, 148, 178],    // Upper Clatford Blue
  Sturtevant: [84, 156, 166],  // Plympton Teal
  Goodspeed: [96, 164, 154],   // Barnstable Sea Mist
  Maxham: [88, 152, 146],      // Wareham Pine
  Morton: [216, 168, 78],      // Mourt's Relation Gold
  Bonum: [198, 156, 92],       // Burial Hill Flax
  Ward: [118, 168, 118],       // Plymouth Meadow
  Lombard: [194, 162, 86],     // Martha's Vineyard Brass
  Wing: [176, 154, 98],        // Sandwich Reed
  Hobart: [188, 152, 82],      // Old Ship Hingham Gold
  Ibrook: [172, 144, 96],      // Southwold Buff
  Colton: [104, 166, 136],     // Longmeadow Spruce
  Warriner: [116, 162, 128],   // Springfield Sage
  Stevens: [88, 158, 142],     // Killingworth Lichen
  Meigs: [98, 152, 138],       // Guilford Bayberry
  Ellsworth: [134, 166, 98],   // Windsor Linden
  Mills: [122, 160, 106],      // Tunxis Moss
  Holcomb: [114, 156, 116],    // Dorchester Laurel
  Mallett: [148, 164, 102],    // Charlestown Olive
  Simonds: [138, 162, 94],     // Woburn Meadow
  Eggleston: [152, 166, 96],   // Stowmarket Fern
  White: [214, 176, 84],       // Sturton-le-Steeple Gold
  Eddy: [196, 144, 88],        // Cranbrook Bronze
  Salisbury: [188, 138, 92],   // Swansea Ochre
  Rouse: [178, 134, 96],       // Marshfield Sienna
  Ingraham: [192, 142, 84],    // Rehoboth Copper
  Abbe: [182, 136, 88],        // Salem Village Tan
  Knowlton: [174, 132, 94],    // Ipswich Russet
  Martin: [186, 140, 86],      // Ottery Amber
  Upham: [198, 148, 82],       // Bicton Honey
  Bowen: [206, 146, 78],       // Glamorgan Welsh Gold

  // --- NEWLY VERIFIED UPSTATE NEW YORK, PALATINE & ENGLISH MIDLANDS SURNAMES ---
  Holmes: [118, 164, 112],     // Schoharie Pine
  Montanye: [136, 168, 102],   // Somerset NJ Moss
  Wintersteen: [124, 160, 108],// Pluckemin Sage
  Shipman: [114, 158, 114],    // Raritan Willow
  Dippel: [138, 172, 98],      // Palatine Meadow
  Zipperle: [128, 166, 104],   // Rhineland Linden
  Wilson: [92, 148, 116],      // St. Johnsville Cedar
  Carroll: [88, 162, 148],     // Truxton Brook Jade
  Hyatt: [78, 150, 168],       // Snitterfield Cerulean
  Padbury: [84, 146, 164],     // Brailes Slate Teal
  Arnold: [90, 154, 170],      // Stoneleigh Mist
  Ansell: [102, 162, 176],     // Pulborough Sky
  Hamilton: [94, 158, 172],    // West Sussex Aqua
  Casselman: [198, 136, 74],   // German Flatts Amber
  Wakelee: [178, 122, 94],     // Stratfield Clay
  Beardsley: [172, 118, 98],   // Fairfield Terracotta
  Hull: [168, 126, 102],       // Killingworth Umber
  Parmelee: [86, 152, 124],    // Onondaga Viridian
  Chaffee: [112, 170, 122],    // Woodstock Fern
  Sprague: [104, 166, 130],    // Malden Laurel
  Lowden: [98, 162, 128],      // Charlestown Bay
  Kettle: [108, 168, 134],     // Mystic River Mint
  Harrison: [116, 172, 124],   // Faversham Sage

  // --- NEWLY VERIFIED MATERNAL INDIANA, KENTUCKY, OHIO & WEST VIRGINIA SURNAMES ---
  Howard: [94, 142, 202],      // Estill Ridge Cobalt
  Fritts: [104, 148, 198],     // Red River Sky
  Curtis: [86, 134, 192],      // Bluegrass Indigo
  Swisher: [76, 154, 184],     // Clinton Prairie Azure
  Duzenberry: [84, 158, 188],  // Delaware Creek Blue
  Ferrell: [72, 146, 182],     // Vicksburg Union Steel
  Coy: [82, 150, 190],         // Decatur Pioneer Blue
  Warren: [92, 156, 192],      // Madison KY Slate
  Dennis: [88, 148, 186],      // Switzerland IN Cobalt
  Ratcliff: [74, 160, 182],    // Highland Quaker Teal
  Smith: [96, 152, 178],       // Colonial Iron Blue
  Cashatt: [86, 158, 178],     // Chatham NC Aqua
  McGee: [194, 114, 138],      // Preston Laurel Rose
  Fortney: [188, 118, 146],    // Cheat River Mauve
  Turner: [196, 122, 134],     // Monmouth Briar
  Moore: [184, 116, 142],      // Monongalia Berry
  Jones: [202, 124, 140],      // Vermilion Rose
  Randall: [192, 120, 148],    // Wabash Mulberry
  Stutler: [182, 114, 154],    // Circuit Rider Plum
  Upton: [188, 120, 158],      // Maryland Orchid
  Shrack: [164, 118, 176],     // Greene Co. Amethyst
  Bowman: [172, 122, 172],     // Marion Co. Lilac
  Cochran: [158, 112, 178],    // Frontier Ranger Violet
  Ford: [168, 120, 180],       // Monongahela Iris
  Sheley: [160, 124, 174],     // Jamestown OH Lavender
  Lambert: [166, 122, 170],    // Butler OH Heather
  McFarland: [156, 116, 172],  // Washington PA Thistle
  Meyers: [170, 116, 168],     // Monongah Wisteria
  Miller: [154, 114, 182],     // Raritan Patriot Plum
  Strassweg: [162, 118, 184],  // Basking Ridge Violet

  // --- EXPANDED GERDING, WOODY, LIPPE-DETMOLD, WESTPHALIAN & COLONIAL MATERNAL SURNAMES ---
  Woody: [58, 148, 134],       // Raytown Ozark Pine
  Tiedt: [82, 158, 152],       // St. Joseph River Jade
  Harris: [96, 162, 142],      // Buchanan Meadow Sage
  Biesemeier: [68, 148, 166],  // Hummerbruch Lippe Teal
  Dieckmann: [88, 162, 138],   // Marthasville Bluff Viridian
  Wahlbrink: [104, 168, 146],  // Charrette Creek Mint
  Wessel: [78, 150, 160],      // Extertal Slate Aqua
  Winter: [92, 144, 174],      // Pinckney Winter Sky
  Krone: [84, 156, 162],       // Osage Westphalia Turquoise
  Kuck: [128, 132, 182],       // Ladbergen Periwinkle
  Stelze: [72, 166, 148],      // Hille Windmill Emerald
  Timmermeister: [144, 122, 178], // Kleekamp Teutoburg Violet
  Vieth: [112, 152, 168],      // Warrenton Blue-Grey
  Niemann: [86, 160, 146],     // MKT Corridor Sage
  Hartley: [192, 116, 142],    // Masontown Laurel Rose
  Wasson: [184, 122, 148],     // Monongalia Heather
  Hughes: [178, 116, 152],     // Harrison Creek Mauve
  Lanham: [188, 124, 154],     // Allegheny Briar
  Piper: [82, 152, 184],       // Highland Ohio Cerulean
  Shoop: [88, 156, 188],       // Scioto Prairie Blue
  Bailliou: [196, 162, 82],    // Leiden Huguenot Gold
  Best: [132, 168, 102],       // Westerwald Linden
  Bishop: [184, 158, 88],      // Attleborough Flax
  Cooper: [204, 166, 84],      // Henlow Saffron
  Dewey: [186, 150, 86],       // Wymondham Ochre
  Estabrook: [192, 142, 88],   // Swansea Bronze
  Fosten: [198, 146, 92],      // Cranbrook Tawny
  Jacobs: [126, 164, 108],     // Harlem Dutch Olive
  Rush: [118, 146, 192],       // Bedfordshire Cornflower
  Savory: [188, 140, 86],      // Highworth Copper
  Simon: [136, 170, 100],      // Altenkirchen Moss
  Tilson: [194, 160, 80],      // Plymouth Bay Amber
  Vermilye: [122, 162, 110],   // New Harlem Laurel
  Whitcomb: [188, 162, 86],    // Scituate Meadow Gold
  DeForest: [116, 166, 118],   // Avesnes Walloon Pine
  DuCloux: [128, 162, 114],    // Sedan Huguenot Sage
  VanHuyse: [134, 166, 106],   // Bloomingdale Dutch Fern
  VanPelt: [124, 158, 112],    // New Utrecht Willow
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let r = 0
  let g = 0
  let b = 0
  if (h < 60) [r, g, b] = [c, x, 0]
  else if (h < 120) [r, g, b] = [x, c, 0]
  else if (h < 180) [r, g, b] = [0, c, x]
  else if (h < 240) [r, g, b] = [0, x, c]
  else if (h < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ]
}

export function getSurnameRgb(surname: string): [number, number, number] {
  const norm = normalizeSurname(surname)
  if (CURATED_SURNAME_RGB[norm]) return CURATED_SURNAME_RGB[norm]

  // Deterministic golden-angle hue so any newly added surname automatically gets a distinct editorial color
  let hash = 0
  for (let i = 0; i < norm.length; i++) {
    hash = (hash * 31 + norm.charCodeAt(i)) >>> 0
  }
  const hue = (hash * 137.508) % 360
  return hslToRgb(hue, 0.44, 0.56)
}

export function getSurnameHex(surname: string): string {
  const [r, g, b] = getSurnameRgb(surname)
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

export function getPersonSurnameColor(
  person: PersonNode,
  surface: 'paper' | 'dark' = 'paper',
  highlighted = false
): string {
  const surname = getPersonSurname(person)
  const [r, g, b] = getSurnameRgb(surname)

  if (surface === 'paper') {
    // Softly blended gallery tone on warm ivory so dark serif first-names read effortlessly
    const mix = highlighted ? 0.08 : 0.24
    const pr = Math.round(r + (246 - r) * mix)
    const pg = Math.round(g + (242 - g) * mix)
    const pb = Math.round(b + (234 - b) * mix)
    return `rgb(${pr}, ${pg}, ${pb})`
  }

  // Rich luminous tone on dark canvas
  const mix = highlighted ? 0.04 : 0.18
  const dr = Math.round(r + (28 - r) * mix)
  const dg = Math.round(g + (26 - g) * mix)
  const db = Math.round(b + (24 - dbMix(b)) * mix)
  return `rgb(${dr}, ${dg}, ${db})`
}

function dbMix(b: number): number {
  return b
}
