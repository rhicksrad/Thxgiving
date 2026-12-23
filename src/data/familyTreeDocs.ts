import { EXPANDED_ARCHIVAL_DOCS } from './familyTreeExpandedDocs'
import { BESPOKE_PORTRAITS, BESPOKE_PORTRAIT_DOCS } from './familyBespokePortraits'
import {
  REAL_FAMILY_PHOTO_DOC_IDS,
  REAL_PERSON_PORTRAITS,
  REAL_PORTRAIT_ARCHIVAL_DOCS,
} from './familyRealPortraits'

export { REAL_FAMILY_PHOTO_DOC_IDS, REAL_PERSON_PORTRAITS }

export type BranchKey =
  | 'hicks'
  | 'gerding'
  | 'bliss'
  | 'mayflower'
  | 'teeple'
  | 'kimbrell'
  | 'holt'

export interface ArchivalDoc {
  id: string
  title: string
  year: string
  era: 'mayflower' | 'colonial' | 'herkimer' | 'modern'
  mediaKind: 'scan' | 'landmark' | 'artwork'
  repository: string
  citation: string
  imageUrl?: string
  sheetHeader?: string
  summary: string
  abstractNotes: string
  relatedPersonIds: string[]
}

export interface MigrationStop {
  id: string
  step: number
  place: string
  years: string
  branchLabel: string
  lat: number
  lng: number
  zoom: number
  imageUrl: string
  docId: string
  ancestors: string[]
  dispatch: string
}

export interface BrickWallClue {
  id: string
  year: string
  status: 'verified' | 'frontier'
  title: string
  source: string
  finding: string
  docId?: string
}

export const BRANCH_META: Record<BranchKey, { label: string; short: string; color: string }> = {
  hicks: {
    label: 'Hicks & Cassidy · County Cavan & Herkimer Co. to Purdue',
    short: 'Hicks · Cavan',
    color: '#E06D53',
  },
  gerding: {
    label: 'Gerding, Biesemeyer & Dickmann · Westphalia & Missouri to Kansas City',
    short: 'Gerding · Missouri',
    color: '#3FA796',
  },
  bliss: {
    label: 'Bliss & Dockstader · Devonshire & Rehoboth to Salisbury',
    short: 'Bliss · Rehoboth',
    color: '#D89B56',
  },
  mayflower: {
    label: 'Muller, Call, Buell & Bosworth · 10 Mayflower Passengers',
    short: 'Mayflower · Pilgrim',
    color: '#E8B04B',
  },
  teeple: {
    label: 'Teeple & Wood · Clifton Springs & Syracuse',
    short: 'Teeple · Wood',
    color: '#95B8A6',
  },
  kimbrell: {
    label: 'Kimbrell & Pittser · Wingate, Hillsboro & Lafayette',
    short: 'Kimbrell · Pittser',
    color: '#6BA3BE',
  },
  holt: {
    label: 'Holt & Leeper · Selma & Muncie, Delaware Co.',
    short: 'Holt · Leeper',
    color: '#B695C0',
  },
}

export const ARCHIVAL_DOCS: ArchivalDoc[] = [
  ...REAL_PORTRAIT_ARCHIVAL_DOCS,
  // --- RAW MANUSCRIPT & GENEALOGICAL SCANS ---
  {
    id: 'doc-bradford-compact',
    title: 'Of Plimoth Plantation: Gov. William Bradford’s Autograph Manuscript',
    year: '1620 / c. 1630–46',
    era: 'mayflower',
    mediaKind: 'scan',
    repository: 'State Library of Massachusetts · Special Collections, Boston',
    citation: 'William Bradford Autograph MS, Fol. 1 ("Of plimoth plantation") & Book II Compact Leaf',
    imageUrl: './docs/tree/bradford-compact-ms.jpg',
    summary:
      'Opening autograph folio written in 11th-great-grandfather Gov. William Bradford’s own hand chronicling the Scrooby and Leiden exile, the 1620 Mayflower crossing, and the Mayflower Compact.',
    abstractNotes:
      'Six ancestors in this tree affixed their names to the original Compact aboard the Mayflower: William Bradford, John Howland, Francis Cooke, Stephen Hopkins, John Tilley, and Thomas Rogers.',
    relatedPersonIds: [
      'gov-william-bradford',
      'john-howland',
      'francis-cooke',
      'stephen-hopkins',
      'john-tilley',
      'thomas-rogers-mayflower',
    ],
  },
  {
    id: 'doc-bradford-passengers',
    title: 'Signing the Mayflower Compact (Nov. 11, 1620) & Bradford’s Passenger Roll',
    year: '1620 / LOC Plate',
    era: 'mayflower',
    mediaKind: 'artwork',
    repository: 'Library of Congress Prints & Photographs Division (cph.3g07155)',
    citation: 'J. L. G. Ferris Historical Plate & Bradford MS "The Names of Those Which Came Over First"',
    imageUrl: './docs/tree/bradford-passengers-ms.jpg',
    summary:
      'Depicts the Nov. 11, 1620 signing in the Mayflower cabin alongside Bradford’s thirty-year accounting of all ten ancestral passengers aboard the ship.',
    abstractNotes:
      'Enumerates William Bradford; John Howland; John Tilley, wife Joan Hurst Tilley, and daughter Elizabeth; Francis Cooke; Stephen Hopkins and daughter Constanta (Constance); and Thomas Rogers with young son Joseph.',
    relatedPersonIds: [
      'gov-william-bradford',
      'john-howland',
      'elizabeth-tilley',
      'john-tilley',
      'joan-hurst-tilley',
      'francis-cooke',
      'stephen-hopkins',
      'constance-hopkins',
      'thomas-rogers-mayflower',
      'joseph-rogers',
    ],
  },
  {
    id: 'doc-bosworth-howland',
    title: 'Bosworth Genealogy: Proof of the Howland & Tilley Mayflower Marriage',
    year: '1926 (1661 Record)',
    era: 'mayflower',
    mediaKind: 'scan',
    repository: 'Internet Archive · Bosworth Genealogy, Part I (San Francisco, 1926)',
    citation: 'Mary Bosworth Clarke, Bosworth Genealogy, Part I, Preface pp. 13–14',
    imageUrl: './docs/tree/bosworth-1926-howland.jpg',
    summary:
      'Two-page archival scan establishing that Jonathan Bosworth Jr. married Hannah Howland, daughter of Mayflower passengers John Howland and Elizabeth Tilley.',
    abstractNotes:
      'Confirmed by Swansea marriage register (July 6, 1661) and Elizabeth (Tilley) Howland’s Dec. 17, 1686 Swansea will bequeathing shares directly to daughter Hannah Bosworth.',
    relatedPersonIds: ['jonathan-bosworth-jr', 'hannah-howland', 'john-howland', 'elizabeth-tilley'],
  },
  {
    id: 'doc-mass-soldiers-dunham',
    title: 'The Lexington Alarm (April 19, 1775) & Drummer Abial Dunham’s Roll',
    year: '1775 (Doolittle Plate I)',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Concord Museum (Amos Doolittle Dec. 1775 Engraving) & Mass. Rev. War Rolls, Vol. V',
    citation: 'Amos Doolittle, Plate I (1775); Mass. Soldiers & Sailors of the Rev. War, Vol. V',
    imageUrl: './docs/tree/mass-revwar-dunham.jpg',
    summary:
      'Eyewitness 1775 copperplate engraving of the April 19, 1775 Lexington Alarm paired with the muster roll recording 6th-great-grandfather Abial Dunham marching as Drummer.',
    abstractNotes:
      'Served 12 days as Drummer in Capt. Caleb Richardson’s Company, Col. Timothy Walker’s Regiment on the alarm of April 19, 1775, with subsequent Rhode Island alarm service in 1776 and 1780.',
    relatedPersonIds: ['abial-dunham-sr', 'abial-dunham-jr', 'polly-dunham'],
  },
  {
    id: 'doc-bliss-1881-levi',
    title: '1881 Bliss Genealogy: Pvt. Levi Bliss of Rehoboth & Salisbury',
    year: '1881 (1747–1819)',
    era: 'colonial',
    mediaKind: 'scan',
    repository: 'Internet Archive · Genealogy of the Bliss Family in America (Boston, 1881)',
    citation: 'John Homer Bliss, Bliss Family Genealogy, Eighth Generation, Entry #514, p. 109',
    imageUrl: './docs/tree/bliss-1881-p109-levi.jpg',
    summary:
      'Archival scan recording Revolutionary War soldier Levi Bliss (#514, 1747–1819), who served in Col. Lippitt’s Rhode Island Regiment in 1776 and pioneered Salisbury, N.Y.',
    abstractNotes:
      'Identifies Levi Bliss as son of Abraham Bliss (#182) and Sarah Ormsbee of Rehoboth, Mass., married Feb. 16, 1769 to Elizabeth Bullock, and father of Salisbury pioneer Jacob Bliss (#1409).',
    relatedPersonIds: ['levi-bliss', 'abraham-bliss', 'jacob-bliss'],
  },
  {
    id: 'doc-bliss-1881-jacob',
    title: '1881 Bliss Genealogy: Jacob Bliss & His Four-Acre "Freedom Job"',
    year: '1881 (1783–1877)',
    era: 'herkimer',
    mediaKind: 'scan',
    repository: 'Internet Archive · Genealogy of the Bliss Family in America (Boston, 1881)',
    citation: 'John Homer Bliss, Bliss Family Genealogy, Ninth Generation, Entry #1409, p. 202',
    imageUrl: './docs/tree/bliss-1881-p202-jacob.jpg',
    summary:
      'Scanned 1881 page recording how 4th-great-grandfather Jacob Bliss bought his early release from indenture by clearing four acres of heavy forest in four months.',
    abstractNotes:
      'Born Jan. 11, 1783 in Lanesboro, Mass.; cleared 100 acres in Stratford, N.Y. starting Sept. 1803; married Eunice Bennett (1781–1851); died in Salisbury Feb. 26, 1877 at age 94.',
    relatedPersonIds: ['jacob-bliss', 'eunice-bennett', 'samuel-l-bliss'],
  },
  {
    id: 'doc-bliss-1881-ina',
    title: '1881 Bliss Genealogy: Lt. Samuel L. Bliss & Ina A. Bliss (#5686)',
    year: '1881 (1821–1867)',
    era: 'herkimer',
    mediaKind: 'scan',
    repository: 'Internet Archive · Genealogy of the Bliss Family in America (Boston, 1881)',
    citation: 'John Homer Bliss, Bliss Family Genealogy, Tenth Generation, Entry #3039, p. 367',
    imageUrl: './docs/tree/bliss-1881-p367-ina.jpg',
    summary:
      'Scanned 1881 page printed when great-great-grandmother Ina A. Bliss (#5686) was fourteen years old in Salisbury, Herkimer County, N.Y.',
    abstractNotes:
      'Records father Samuel L. Bliss (b. Feb. 26, 1821, Stratford, N.Y.), Lieutenant in the N.Y. State Militia and 13-year Salisbury Commissioner of Highways; mother Sarah Dockstader (b. Feb. 20, 1821, Oppenheim, N.Y.); and Ina A. Bliss (b. March 1, 1867).',
    relatedPersonIds: ['samuel-l-bliss', 'sarah-dockstader', 'ina-bliss', 'seward-hicks'],
  },
  {
    id: 'doc-herkimer-1893-bio',
    title: '1893 History of Herkimer County: Robert H. Hicks & Robert Hicks Sr.',
    year: '1893',
    era: 'herkimer',
    mediaKind: 'scan',
    repository: 'Internet Archive · George A. Hardin, History of Herkimer County, N.Y. (Syracuse, 1893)',
    citation: 'Hardin, History of Herkimer County, Part II: Family Sketches, p. 243',
    imageUrl: './docs/tree/herkimer-1893-part2-p243-hicks.jpg',
    summary:
      'Contemporary 1893 biographical sketch pinpointing Robert H. Hicks’s 1858 birthplace in Norway, N.Y., and his partnership with father Robert Hicks Sr. at Salisbury Corners.',
    abstractNotes:
      'Establishes: (1) Robert H. Hicks born in Norway, N.Y., July 14, 1858; (2) graduated Fairfield Academy in 1882; (3) taught school seven years; (4) worked with father Robert Hicks in a general store at Salisbury Corners; (5) bought Salisbury Center store in 1889, served as Postmaster, and married Ina Bliss.',
    relatedPersonIds: ['robert-h-hicks', 'robert-hicks-sr', 'ina-bliss'],
  },
  {
    id: 'doc-herkimer-1893-salisbury',
    title: '1893 History of Herkimer County: Town of Salisbury Stores & Post Office',
    year: '1893',
    era: 'herkimer',
    mediaKind: 'scan',
    repository: 'Internet Archive · George A. Hardin, History of Herkimer County, N.Y. (Syracuse, 1893)',
    citation: 'Hardin, History of Herkimer County, Part I, Chapter XXIV: Town of Salisbury, p. 325',
    imageUrl: './docs/tree/herkimer-1893-p325-salisbury.jpg',
    summary:
      'Town chronicle of Salisbury Center documenting Robert Hicks as one of the village’s two general merchants and Postmaster.',
    abstractNotes:
      'Describes Salisbury Center’s tanneries, sawmills, and post office (founded c. 1825 under Dr. Hiram Hadley), naming Robert H. Hicks as incumbent Postmaster and village merchant.',
    relatedPersonIds: ['robert-h-hicks', 'robert-hicks-sr'],
  },
  {
    id: 'doc-buell-1956-bradford',
    title: '1956 Buell Genealogy: The Robinson & Gov. William Bradford Descent',
    year: '1956',
    era: 'mayflower',
    mediaKind: 'scan',
    repository: 'Internet Archive · Harlow Dunham Curtis, Descendants of Thomas (5) Buell (1956)',
    citation: 'Curtis, The Descendants of Thomas (5) Buell, p. 26',
    imageUrl: './docs/tree/buell-1956-p26-bradford.jpg',
    summary:
      'Scanned lineage proof connecting Madison County pioneer Thomas (5) Buell and wife Irene Blodgett back to Pilgrim Pastor John Robinson of Leiden and Mayflower Governor William Bradford.',
    abstractNotes:
      'Traces William Buell (Chesterton, England to Windsor, Conn., 1640) alongside Irene Blodgett -> Irena Robinson -> Benjamin Robinson & Jerusha Bingham -> Faith Ripley -> Hannah Bradford -> Maj. William Bradford -> Gov. William Bradford (Mayflower, 1620).',
    relatedPersonIds: [
      'thomas-buell',
      'irene-blodgett',
      'irena-robinson',
      'john-robinson-leiden',
      'hannah-bradford',
      'gov-william-bradford',
    ],
  },
  {
    id: 'doc-buell-1956-hicks',
    title: '1956 Buell Genealogy: Prof. Charles R. Hicks & Sons in Lafayette, Ind.',
    year: '1956',
    era: 'modern',
    mediaKind: 'scan',
    repository: 'Internet Archive · Harlow Dunham Curtis, Descendants of Thomas (5) Buell (1956)',
    citation: 'Curtis, The Descendants of Thomas (5) Buell, Branch II.5.ii.3.b, p. 145',
    imageUrl: './docs/tree/buell-1956-p145-hicks.jpg',
    summary:
      'Archival scan printed in 1956 tying the Purdue University Hicks household at 1016 S. 22nd Street in Lafayette directly into the New England Buell and Mayflower pedigree.',
    abstractNotes:
      'Records Ruth Frances Muller marrying Charles Robert Hicks (son of Seward Bliss and Abbie Wood Teeple Hicks) on June 13, 1942 in Syracuse, N.Y., noting his Purdue Statistical Laboratory faculty post and sons William Seward, Robert Peter, and John Charles Hicks.',
    relatedPersonIds: ['charles-hicks', 'ruth-muller', 'seward-hicks', 'abbie-teeple', 'bob-hicks'],
  },

  // --- ANCESTRAL LANDMARKS, HOMETOWNS & PORTRAITS ---
  {
    id: 'doc-photo-salisbury-bridge',
    title: 'Salisbury Center Covered Bridge (Built 1875 over Spruce Creek)',
    year: '1875 · Salisbury, N.Y.',
    era: 'herkimer',
    mediaKind: 'landmark',
    repository: 'National Register of Historic Places · Town of Salisbury, Herkimer Co., N.Y.',
    citation: 'Burr-truss covered bridge built 1875 by Alvah Hopson in Salisbury Center',
    imageUrl: './docs/tree/salisbury-bridge-1875.jpg',
    summary:
      'Built in 1875 right in Salisbury Center while 3rd-great-grandfather Lt. Samuel L. Bliss served as Salisbury’s Commissioner of Highways (1865–1878) — steps from Robert H. Hicks’s village store and Post Office.',
    abstractNotes:
      'Remarkably, builder Alvah Hopson was Samuel L. Bliss’s own brother-in-law (married to Samuel’s sister Mary Ann Bliss, #3036 in the 1881 Bliss Genealogy, p. 202)! Still spans Spruce Creek in Salisbury Center today.',
    relatedPersonIds: ['samuel-l-bliss', 'ina-bliss', 'robert-h-hicks', 'robert-hicks-sr', 'jacob-bliss'],
  },
  {
    id: 'doc-photo-howland-house',
    title: 'The 1667 Jabez Howland House in Plymouth, Massachusetts',
    year: 'Built 1667 · Plymouth',
    era: 'mayflower',
    mediaKind: 'landmark',
    repository: 'Pilgrim John Howland Society · 33 Sandwich Street, Plymouth, Mass.',
    citation: 'Last surviving house in Plymouth where Mayflower passengers actually lived',
    imageUrl: './docs/tree/howland-house-1667.jpg',
    summary:
      'The only house still standing in Plymouth whose floorboards were walked on by Mayflower passengers: 10th-great-grandparents John Howland and Elizabeth (Tilley) Howland wintered here with their son Jabez after their Rocky Nook farmhouse burned.',
    abstractNotes:
      'Constructed in 1667 by Jacob Mitchell and purchased shortly thereafter by John and Elizabeth Howland’s son Jabez Howland before the family’s move toward Bristol and Swansea.',
    relatedPersonIds: ['john-howland', 'elizabeth-tilley', 'hannah-howland'],
  },
  {
    id: 'doc-photo-bradford-grave',
    title: 'Gov. William Bradford’s Monument & Grave on Burial Hill, Plymouth',
    year: '1657 · Burial Hill',
    era: 'mayflower',
    mediaKind: 'landmark',
    repository: 'Burial Hill Historic District · Plymouth, Massachusetts',
    citation: 'Marble obelisk inscribed in Hebrew and Latin over Gov. William Bradford’s 1657 resting place',
    imageUrl: './docs/tree/bradford-burial-hill.jpg',
    summary:
      'Overlooking Plymouth Harbor on the site of the original 1621 timber fort, this obelisk marks the grave of 11th-great-grandfather Gov. William Bradford (1590–1657) alongside son Maj. William Bradford Jr.',
    abstractNotes:
      'Carved with the Latin admonition: "Qua patres difficillime adepti sunt nolite turpiter relinquere" — What our fathers with so much difficulty secured, do not basely relinquish.',
    relatedPersonIds: ['gov-william-bradford', 'william-bradford-jr', 'hannah-bradford'],
  },
  {
    id: 'doc-photo-bradford-portrait',
    title: 'Historical Portrait Engraving of Governor William Bradford',
    year: '1590–1657',
    era: 'mayflower',
    mediaKind: 'artwork',
    repository: 'Wikimedia Commons Historical Portrait Collection',
    citation: '19th-century engraving depicting Plymouth Colony Governor William Bradford',
    imageUrl: './docs/tree/bradford-statue-plymouth.jpg',
    summary:
      'Traditional 17th-century magistrate likeness of Plymouth’s long-serving Governor and chronicler.',
    abstractNotes:
      'Elected Governor of Plymouth Colony thirty times between spring 1621 and 1656.',
    relatedPersonIds: ['gov-william-bradford'],
  },
  {
    id: 'doc-photo-plymouth-rock',
    title: 'Plymouth Rock (1620) on the Plymouth Harbor Shore',
    year: '1620 · Plymouth',
    era: 'mayflower',
    mediaKind: 'landmark',
    repository: 'Pilgrim Memorial State Park · Water Street, Plymouth, Mass.',
    citation: 'Dedham granite boulder traditionally identified in 1741 by 94-year-old Elder Thomas Faunce',
    imageUrl: './docs/tree/plymouth-rock-canopy.jpg',
    summary:
      'Traditional landing stone at the foot of Coles Hill where the Mayflower shallop came ashore in December 1620 — identified in 1741 by Elder Thomas Faunce (uncle of ancestor Isaac Robinson’s wife Mary Faunce!).',
    abstractNotes:
      'Coles Hill directly above this boulder holds the unmarked graves of first-winter ancestors John Tilley, Joan (Hurst) Tilley, and Thomas Rogers.',
    relatedPersonIds: ['john-tilley', 'joan-hurst-tilley', 'thomas-rogers-mayflower', 'joseph-rogers'],
  },
  {
    id: 'doc-photo-leiden-pieterskerk',
    title: 'The Pieterskerk in Leiden, Holland — Burial Place of Pastor John Robinson',
    year: '1609–1625 · Leiden',
    era: 'mayflower',
    mediaKind: 'landmark',
    repository: 'Leiden Municipal Archives / Wikimedia Commons',
    citation: 'Historic postcard photograph of St. Peter’s Church (Pieterskerk), Leiden',
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    summary:
      'Monumental Gothic church in Leiden directly across the narrow Kloksteeg from the "Green Gate" (Groenepoort), where 10th-great-grandfather Rev. John Robinson housed and taught the Pilgrim congregation from 1611 until his death in March 1625.',
    abstractNotes:
      'William Bradford, Francis Cooke, Thomas Rogers, and Deacon John Dunham all worshiped in this neighborhood during the eleven-year Dutch exile.',
    relatedPersonIds: ['john-robinson-leiden', 'isaac-robinson', 'gov-william-bradford', 'francis-cooke'],
  },
  {
    id: 'doc-photo-robinson-prayer',
    title: 'Pastor John Robinson’s Farewell Prayer at Delfshaven (July 1620)',
    year: 'July 22, 1620',
    era: 'mayflower',
    mediaKind: 'artwork',
    repository: 'U.S. Capitol Rotunda (Detail of Robert Walter Weir, Embarkation of the Pilgrims, 1843)',
    citation: 'Detail showing Rev. John Robinson kneeling on deck of the Speedwell at Delfshaven',
    imageUrl: './docs/tree/john-robinson-leiden.jpg',
    summary:
      'Detail from Robert Walter Weir’s monumental U.S. Capitol painting showing 10th-great-grandfather Pastor John Robinson blessing William Bradford and the departing voyage at Delfshaven.',
    abstractNotes:
      'Though Robinson died in Leiden in 1625 before he could cross, his widow Bridget and Leiden-born son Isaac Robinson (9th-great-grandfather) joined the Plymouth flock.',
    relatedPersonIds: ['john-robinson-leiden', 'isaac-robinson', 'gov-william-bradford'],
  },
  {
    id: 'doc-photo-honington',
    title: 'Honington, Warwickshire, England — Birthplace of William Spencer (1832)',
    year: '1832 · Warwickshire',
    era: 'colonial',
    mediaKind: 'landmark',
    repository: 'Geograph Britain & Ireland / Wikimedia Commons (CC BY-SA)',
    citation: '17th-century brick manor and parish grounds at Honington on the River Stour, Warwickshire',
    imageUrl: './docs/tree/honington-warwickshire.jpg',
    summary:
      'Quiet Warwickshire village on the River Stour near Shipston-on-Stour (ten miles south of Stratford-upon-Avon) where 3rd-great-grandfather William Spencer was born on Sept. 3, 1832 before emigrating to Syracuse, N.Y.',
    abstractNotes:
      'William Spencer married fellow English immigrant Sarah Jutton in Syracuse on April 16, 1855; their daughter Sarah A. Spencer married Albert Cornelius Muller.',
    relatedPersonIds: ['william-spencer', 'sarah-jutton', 'sarah-spencer'],
  },
  {
    id: 'doc-photo-little-falls',
    title: 'Historic Limestone Canal Mill at Little Falls, Herkimer County, N.Y.',
    year: '19th Century · Herkimer Co.',
    era: 'herkimer',
    mediaKind: 'landmark',
    repository: 'Wikimedia Commons · Little Falls Historic Canal Gorge, N.Y.',
    citation: '19th-century stone mill along the Mohawk River & Erie Canal at Little Falls',
    imageUrl: './docs/tree/herkimer-little-falls.jpg',
    summary:
      'Market port on the Mohawk River ten miles south of Salisbury and Norway where farmers sold cheese and lumber — and where Robert Hicks Sr.’s daughter Emma Ann Hicks married Patrick Scannell on June 20, 1888, recording her mother’s maiden name Cassidy.',
    abstractNotes:
      'Gateway town connecting the upland Adirondack foothill settlements of Salisbury, Norway, and Stratford to the Erie Canal.',
    relatedPersonIds: ['robert-hicks-sr', 'mary-cassidy', 'robert-h-hicks'],
  },
  {
    id: 'doc-photo-erie-canal',
    title: 'The Erie Canal Corridor in Wayne & Onondaga Counties, N.Y.',
    year: '1825–1900 · Upstate N.Y.',
    era: 'herkimer',
    mediaKind: 'landmark',
    repository: 'Wikimedia Commons · Historic Erie Canal Waterway',
    citation: 'Erie Canal navigation channel linking Herkimer, Syracuse, and Lyons',
    imageUrl: './docs/tree/erie-canal-locks-historic.jpg',
    summary:
      'Completed in 1825, the Erie Canal drew Samuel and John H. Buell from the hill farms of Truxton into the Wayne County canal port of Lyons, where Clara Estelle Buell was born in 1851.',
    abstractNotes:
      'Linked the family’s Herkimer, Cortland, Onondaga, and Wayne County towns along a single water highway.',
    relatedPersonIds: ['samuel-buell', 'john-h-buell', 'clara-buell'],
  },
  {
    id: 'doc-photo-syracuse',
    title: 'Clinton Square & The Erie Canal Basin in Downtown Syracuse, N.Y.',
    year: 'c. 1910–Present · Syracuse',
    era: 'modern',
    mediaKind: 'landmark',
    repository: 'Wikimedia Commons · Clinton Square & Onondaga County Savings Bank, Syracuse',
    citation: 'Historic center of Syracuse along the former Erie Canal towpath',
    imageUrl: './docs/tree/syracuse-erie-canal.jpg',
    summary:
      'Civic heart of Syracuse where Seward Bliss Hicks married Abbie Wood Teeple (1918), William Peter Muller married Frances Isabel Call (1912), Charles R. Hicks married Ruth Muller (1942), and Bob Hicks was born in January 1950.',
    abstractNotes:
      'Four branches of the tree — Hicks, Teeple/Wood, Muller/Spencer, and Call/Buell — converged in Syracuse between 1855 and 1953.',
    relatedPersonIds: ['seward-hicks', 'abbie-teeple', 'william-muller', 'charles-hicks', 'ruth-muller', 'bob-hicks'],
  },
  {
    id: 'doc-photo-purdue',
    title: 'Purdue University Campus & Bell Tower, West Lafayette, Indiana',
    year: '1953–Present · Purdue',
    era: 'modern',
    mediaKind: 'landmark',
    repository: 'Wikimedia Commons · Purdue University, West Lafayette, Ind.',
    citation: 'Purdue Bell Tower at the heart of the West Lafayette campus',
    imageUrl: './docs/tree/purdue-university-hall.jpg',
    summary:
      'Campus home to three branches of the family: Dr. Charles R. Hicks joined the faculty in 1953 (Statistics & Education), Les Kimbrell earned his Mechanical Engineering degree here after WWII, and Bob Hicks graduated in the Class of 1975.',
    abstractNotes:
      'Les Kimbrell was also honored on campus as Grand Marshal of the Purdue Grand Prix.',
    relatedPersonIds: ['charles-hicks', 'les-kimbrell', 'bob-hicks', 'ruth-muller'],
  },
  {
    id: 'doc-photo-lafayette-courthouse',
    title: 'Tippecanoe County Courthouse in Downtown Lafayette, Indiana',
    year: '1884–Present · Lafayette',
    era: 'modern',
    mediaKind: 'landmark',
    repository: 'National Register of Historic Places · Public Square, Lafayette, Ind.',
    citation: 'Historic limestone dome of the Tippecanoe County Courthouse on Main Street',
    imageUrl: './docs/tree/lafayette-courthouse-in.jpg',
    summary:
      'Landmark center of Lafayette civic life — hometown of Ryan, Kelly, and Kevin Hicks, where Bob Hicks ("Campaign Bob") spent 38 years in middle-school classrooms and county leadership and Sarah (Kimbrell) Hicks served on the Lafayette School Board.',
    abstractNotes:
      'Just blocks from First Baptist Church (where Bob and Sarah married in August 1970) and Kimbrell’s Garage.',
    relatedPersonIds: ['bob-hicks', 'sarah-kimbrell', 'ryan-hicks', 'les-kimbrell', 'jane-holt'],
  },
  {
    id: 'doc-photo-indy-speedway',
    title: 'Indianapolis Motor Speedway Oval & Timing Line (USAC Indy 500)',
    year: '1950s–1990s · Speedway, Ind.',
    era: 'modern',
    mediaKind: 'landmark',
    repository: 'Wikimedia Commons · Indianapolis Motor Speedway Circuit Diagram',
    citation: '2.5-mile rectangular oval and Yard of Bricks Timing & Scoring line',
    imageUrl: './docs/tree/indy-500-pagoda-bricks.jpg',
    summary:
      'Every May, maternal grandfather Les Kimbrell (1924–2007) — charter member of USAC and owner of Kimbrell’s Garage in Lafayette — worked Official Timing & Scoring right above the Start/Finish Yard of Bricks at the Indianapolis 500.',
    abstractNotes:
      'Combines Les Kimbrell’s Purdue mechanical engineering training with four decades of Indiana racing history.',
    relatedPersonIds: ['les-kimbrell', 'sarah-kimbrell'],
  },

  // --- HISTORICAL WAR, VOYAGE & FAMINE PLATES ---
  {
    id: 'doc-art-mayflower-harbor',
    title: 'The Mayflower in Plymouth Harbor (Winter 1620–1621)',
    year: '1620 (1882 Oil)',
    era: 'mayflower',
    mediaKind: 'artwork',
    repository: 'Pilgrim Hall Museum, Plymouth, Mass.',
    citation: 'William Formby Halsall, The Mayflower in Plymouth Harbor (1882)',
    imageUrl: './docs/tree/mayflower-harbor-1882.jpg',
    summary:
      'Depicts the frost-rimmed Mayflower anchored in Plymouth Harbor while the shallop ferries exploring parties ashore during the lethal winter of 1620–21.',
    abstractNotes:
      'Ten direct ancestors lived aboard the anchored ship through January and February 1621 while shelters were raised ashore.',
    relatedPersonIds: ['gov-william-bradford', 'john-howland', 'elizabeth-tilley', 'stephen-hopkins', 'francis-cooke'],
  },
  {
    id: 'doc-art-pilgrims-church',
    title: 'Armed Plymouth Colonists in Winter (Pilgrims Going to Church)',
    year: '1620s–1640s (1867 Oil)',
    era: 'mayflower',
    mediaKind: 'artwork',
    repository: 'New-York Historical Society · George Henry Boughton (1867)',
    citation: 'G. H. Boughton, Pilgrims Going to Church (1867)',
    imageUrl: './docs/tree/pilgrims-going-to-church.jpg',
    summary:
      'Captures the guarded winter marches of early Plymouth and Rehoboth settlers during the Great Migration decades.',
    abstractNotes:
      'Reflects daily frontier vigilance across Plymouth, Duxbury, Eastham, and Rehoboth in the generation of Thomas Bliss, Jonathan Bosworth Jr., and Maj. William Bradford Jr.',
    relatedPersonIds: ['thomas-bliss-rehoboth', 'jonathan-bliss', 'william-bradford-jr'],
  },
  {
    id: 'doc-art-starving-time',
    title: 'Jamestown’s 1609–1610 "Starving Time" Famine Palisade',
    year: '1609–1610 · Virginia',
    era: 'mayflower',
    mediaKind: 'artwork',
    repository: 'Internet Archive Historical Engraving (Dan Beard, 19th C.)',
    citation: 'Historical illustration of famine inside James Fort, Winter 1609–1610',
    imageUrl: './docs/tree/jamestown-1609-fort.jpg',
    summary:
      'Depicts the catastrophic 1609–10 Jamestown famine into which 11th-great-grandfather Stephen Hopkins sailed aboard the Bermuda-built pinnace Deliverance in May 1610 after surviving the Sea Venture hurricane wreck.',
    abstractNotes:
      'Only 60 of 500 Jamestown settlers survived that winter; Hopkins remained in Virginia until 1614 before returning to England and sailing on the Mayflower in 1620.',
    relatedPersonIds: ['stephen-hopkins', 'constance-hopkins'],
  },
  {
    id: 'doc-art-king-philips-war',
    title: 'King Philip’s War (1675–1676) — The Burning of Swansea & Rehoboth',
    year: '1675–1676 · New England',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Library of Congress / F. O. C. Darley Historical Engraving',
    citation: 'F. O. C. Darley, "The King Philip War — A Raid on the Settlers"',
    imageUrl: './docs/tree/king-philips-war-1675.jpg',
    summary:
      'Illustrates the 1675–76 frontier war in which Maj. William Bradford Jr. commanded Plymouth Colony’s troops (wounded at the Great Swamp Fight) while Swansea and Rehoboth burned around Jonathan Bliss and Hannah (Howland) Bosworth.',
    abstractNotes:
      'At Middleborough, Lt. John Tomson (husband of Mary Cooke) commanded the fortified Tomson Garrison House during the conflict.',
    relatedPersonIds: ['william-bradford-jr', 'jonathan-bliss', 'jonathan-bosworth-jr', 'hannah-howland', 'john-tomson'],
  },
  {
    id: 'doc-art-washington-delaware',
    title: 'December 1776 Campaign — Col. Lippitt’s R.I. Regiment & Pvt. Levi Bliss',
    year: 'Dec. 1776 · Rev. War',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Metropolitan Museum of Art · Emanuel Leutze (1851)',
    citation: 'Emanuel Leutze, Washington Crossing the Delaware (1851)',
    imageUrl: './docs/tree/washington-delaware-1776.jpg',
    summary:
      '5th-great-grandfather Pvt. Levi Bliss (1747–1819) served in 1776 in Col. Christopher Lippitt’s Rhode Island Regiment — attached directly to Washington’s main Continental army for the winter Trenton and Princeton campaign.',
    abstractNotes:
      'After the war, Pvt. Levi Bliss migrated from Rehoboth and Cheshire into Salisbury, Herkimer County, N.Y.',
    relatedPersonIds: ['levi-bliss', 'stoddard-totman', 'john-blodgett', 'abial-dunham-sr'],
  },
  {
    id: 'doc-art-tambora-1816',
    title: '1816 "Year Without a Summer" Volcanic Cold Anomaly',
    year: 'Summer 1816',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Wikimedia Commons · Climatological Reconstruction of Summer 1816',
    citation: '1816 temperature anomaly map following the 1815 eruption of Mount Tambora',
    imageUrl: './docs/tree/tambora-1816-winter.jpg',
    summary:
      'Mount Tambora’s stratospheric ash veil triggered June 1816 snowstorms and August killer frosts across New England and Upstate New York, ruining corn harvests on the Bliss, Buell, Call, and Bosworth hill farms.',
    abstractNotes:
      'Accelerated agricultural movement from high elevation townships toward Erie Canal towns like Lyons.',
    relatedPersonIds: ['jacob-bliss', 'levi-bliss', 'samuel-buell', 'joel-call-sr'],
  },
  {
    id: 'doc-art-civil-war-navy',
    title: 'Civil War Union Ironclad Gunboat USS Cairo & Sailors (1862)',
    year: '1861–1865 · Civil War',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'Library of Congress Civil War Glass Negatives / Albumen Print',
    citation: 'Union Navy ironclad gunboat USS Cairo and crew during the Civil War',
    imageUrl: './docs/tree/civil-war-union-1864.jpg',
    summary:
      'Period photograph from the Civil War years in which Clara Estelle Buell’s young brother Jesse M. Buell served in the Union Navy and Ina Bliss’s father Lt. Samuel L. Bliss held his Lieutenant’s commission in the N.Y. State Militia.',
    abstractNotes:
      'Meanwhile in Norway/Salisbury, widower Robert Hicks Sr. remarried Harriet Bennet in Jan. 1863 while raising young Robert H. and Emma Ann Hicks.',
    relatedPersonIds: ['samuel-l-bliss', 'robert-hicks-sr', 'clara-buell'],
  },
  {
    id: 'doc-art-1918-flu',
    title: 'Emergency Army Hospital Ward During the 1918 Influenza Pandemic',
    year: 'Autumn 1918',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'National Museum of Health and Medicine / U.S. Army Archives',
    citation: 'Emergency influenza hospital ward at Camp Funston, 1918',
    imageUrl: './docs/tree/flu-pandemic-1918.jpg',
    summary:
      'Captures the 1918–19 global influenza crisis that swept American rail cities just months after 22-year-old Seward Bliss Hicks and Abbie Wood Teeple married in wartime Syracuse on June 15, 1918.',
    abstractNotes:
      'Both Syracuse branches survived the 1918 waves to welcome Charles R. Hicks and Ruth Muller in 1920.',
    relatedPersonIds: ['seward-hicks', 'abbie-teeple', 'william-muller', 'frances-call'],
  },
  {
    id: 'doc-art-wwii-army',
    title: 'U.S. Army Troops in World War II ("Into the Jaws of Death," 1944)',
    year: '1941–1945 · WWII',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'National Archives and Records Administration (NARA)',
    citation: 'Chief Photographer’s Mate Robert F. Sargent, June 6, 1944',
    imageUrl: './docs/tree/wwii-us-army-1944.jpg',
    summary:
      'Iconic National Archives photograph of the WWII generation in which maternal grandfather Les Kimbrell served in the U.S. Army after graduating Lafayette Jeff High School, and Charles Hicks married Ruth Muller in wartime Syracuse (June 1942).',
    abstractNotes:
      'Postwar GI Bill momentum carried Les Kimbrell into Purdue’s School of Mechanical Engineering.',
    relatedPersonIds: ['les-kimbrell', 'charles-hicks', 'ruth-muller'],
  },

  // --- STRUCTURED VITAL RECORD LEDGERS ---
  {
    id: 'doc-salisbury-plot-d28',
    title: 'Salisbury Rural Cemetery Register: Section D, Lot 28 & 1888 Call Ledger',
    year: '1856–1888',
    era: 'herkimer',
    mediaKind: 'scan',
    repository: 'Town of Salisbury Cemetery Inscriptions & Rev. Samuel Call Marriage Register',
    citation: 'Salisbury Rural Cemetery Sec. D Lot 28; Little Falls Methodist Ledger, June 20, 1888',
    imageUrl: './docs/tree/ia-ny-herkimer-1893-salisbury-chapter.jpg',
    sheetHeader: 'HERKIMER COUNTY PRIMARY TRANSCRIPT · PLOT D-28 & MARRIAGE LEDGER',
    summary:
      'Cemetery plot register and ministerial marriage record identifying Robert Hicks Sr. (1823–1882), first wife Mary Ann Cassidy (1826–1861), and second wife Harriet Bennet.',
    abstractNotes:
      'Plot D-28 stones: Robert Hicks (1823–1882); Mary A. Hicks (1826–1861); daughters Mary E. (1854–1856), Delilah (1856–1856), and Dulfiny (1856–1856). Daughter Emma Ann Hicks’s June 20, 1888 marriage to Patrick Scannell at Little Falls names parents Robert Hicks & Mary Ann Cassidy.',
    relatedPersonIds: ['robert-hicks-sr', 'mary-cassidy', 'robert-h-hicks'],
  },
  {
    id: 'doc-norway-1850-mortality',
    title: '1850 Town of Norway Mortality Schedule: Widow Hannah Hicks (b. c. 1766)',
    year: 'May 1850',
    era: 'herkimer',
    mediaKind: 'scan',
    repository: 'U.S. Federal Census Mortality Schedules, Herkimer County, New York (1850)',
    citation: 'NARA Microfilm, 1850 Mortality Schedule, Town of Norway, Herkimer Co., N.Y.',
    imageUrl: './docs/tree/ia-ny-herkimer-1893-town-of-norway.jpg',
    sheetHeader: 'FEDERAL MORTALITY SCHEDULE · TOWN OF NORWAY, HERKIMER CO., N.Y. (1850)',
    summary:
      'Federal census mortality entry recording the death of an 84-year-old Hicks widow in the exact Herkimer County town where Robert Hicks Sr. resided in the 1850s–1860s.',
    abstractNotes:
      'Entry: Hannah Hicks, age 84 (born c. 1766 in New York), marital status: Widowed, died: May 1850 in Town of Norway, Herkimer County, N.Y., cause: Old age.',
    relatedPersonIds: ['robert-hicks-sr'],
  },
  {
    id: 'doc-fountain-1920-kimbrell',
    title: 'Fountain County Marriage Consent & Notices: Mart Kimbrell & Florence Pittser',
    year: 'Dec. 18, 1920',
    era: 'modern',
    mediaKind: 'scan',
    repository: 'Fountain County Clerk Marriage Records & Covington / Attica Newspaper Archives',
    citation: 'Attica Daily Tribune & Covington Republican, Dec. 1920 (Wingate / Hillsboro)',
    imageUrl: './docs/tree/ia-in-fountain-1881-cain-twp-hillsboro.jpg',
    sheetHeader: 'FOUNTAIN & MONTGOMERY COUNTY VITAL RECORD ABSTRACT · DEC. 1920',
    summary:
      'County marriage license and Indiana press notices documenting the 1920 marriage of maternal great-grandparents Mart Howard Kimbrell and Florence Marie Pittser.',
    abstractNotes:
      'Records groom Mart H. Kimbrell (18, farmer of Wingate, Montgomery Co., son of Mr. & Mrs. Grant Kimbrell) and bride Florence M. Pittser (17, daughter of Mr. & Mrs. William Pittser, west of Hillsboro, Fountain Co.), with signed written parental consents filed.',
    relatedPersonIds: ['mart-kimbrell', 'florence-pittser', 'william-pittser', 'grant-kimbrell', 'les-kimbrell'],
  },

  // --- ACTUAL FAMILY PORTRAITS, YEARBOOK SPREADS & SOLVED CAVAN / WAR RECORDS ---
  {
    id: 'doc-portrait-bob-hicks',
    title: 'Portrait of Robert Peter "Bob" Hicks (1950–2019)',
    year: '1950–2019 · Lafayette, Ind.',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'Hicks Family Memorial Portrait · Lafayette, Indiana',
    citation: 'Photograph of Robert P. "Bob" Hicks ("Campaign Bob" / "C.B.")',
    imageUrl: './docs/tree/portrait-bob-hicks.jpg',
    summary:
      'Beloved 38-year middle-school teacher and athletic director at Southwestern and Wea Ridge Middle Schools, Purdue Class of 1975 alumnus, Sagamore of the Wabash honoree (1976), and Tippecanoe County Republican Party Chairman (2007–2019).',
    abstractNotes:
      'Husband of Sarah Jane (Kimbrell) Hicks (m. Aug. 1970); father of Kelly (Hicks) Gerding, Kevin Hicks, and Ryan Hicks; grandfather of Jack, Kyle, Nick, Avery, Carson, Xavier, and Maddie.',
    relatedPersonIds: ['bob-hicks', 'sarah-kimbrell', 'ryan-hicks', 'kelly-gerding', 'kevin-hicks'],
  },
  {
    id: 'doc-portrait-charles-hicks',
    title: 'Faculty Emeritus Portrait of Dr. Charles Robert Hicks (1920–2015)',
    year: '1920–2015 · Purdue University',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'Hicks Family & Purdue University Memorial Archive · West Lafayette, Ind.',
    citation: 'Portrait of Prof. Charles R. Hicks, Professor Emeritus of Statistics & Education',
    imageUrl: './docs/tree/portrait-charles-hicks.jpg',
    summary:
      'Joined Purdue University in 1953 after earning his A.B., M.A., and Ph.D. at Syracuse University and engineering quality-control systems on the WWII U.S. Naval Ordnance VT Proximity Fuze at Eastman Kodak.',
    abstractNotes:
      'Author of Fundamental Concepts in the Design of Experiments, Head of Purdue’s Department of Education, co-founder of the American Society for Quality Control (1946), and Lafayette School Board trustee.',
    relatedPersonIds: ['charles-hicks', 'ruth-muller', 'bob-hicks', 'bill-hicks', 'john-c-hicks'],
  },
  {
    id: 'doc-syracuse-1942-charles',
    title: '1942 Syracuse University Onondagan Yearbook: Charles R. Hicks at 221 McLennan Ave.',
    year: 'Spring 1942 · Syracuse, N.Y.',
    era: 'modern',
    mediaKind: 'scan',
    repository: 'Internet Archive · Allen County Public Library Genealogy Center (onondagan1942syr, Leaves 276–277)',
    citation: 'The 1942 Onondagan, Senior Section: "CHARLES R. HICKS, 221 McLennan Ave., Syracuse"',
    imageUrl: './docs/tree/syracuse-1942-charles-hicks-spread.jpg',
    summary:
      'Two-page scanned 1942 Syracuse University senior yearbook spread showing 22-year-old Charles R. Hicks (left page, second row, fifth from left) alongside his printed senior entry and home street address at 221 McLennan Avenue, Syracuse.',
    abstractNotes:
      'Lists Liberal Arts–Education dual program and three national honor societies: Sigma Pi Sigma (physics), Pi Mu Epsilon (mathematics, where he served as director), and Kappa Phi Kappa (education) — printed weeks before his June 13, 1942 wedding to Ruth Frances Muller.',
    relatedPersonIds: ['charles-hicks', 'ruth-muller', 'seward-hicks', 'abbie-teeple'],
  },
  {
    id: 'doc-debris-1973-charles',
    title: '1973 Purdue Debris Yearbook: Prof. Charles R. Hicks, President of Phi Beta Kappa',
    year: '1973 · Purdue University',
    era: 'modern',
    mediaKind: 'scan',
    repository: 'Purdue University Libraries e-Archives · 1973 Debris, Vol. 86, p. 368 (PUD00087)',
    citation: '1973 Purdue Debris, Phi Beta Kappa Honor Key Spread, p. 368',
    imageUrl: './docs/tree/debris-1973-charles-hicks-pbk.jpg',
    summary:
      'Digitized 1973 Purdue University yearbook page recording Dr. Charles R. Hicks serving as President of Purdue’s Phi Beta Kappa chapter during his leadership of teacher education and experimental statistics.',
    abstractNotes:
      'Credits Archives and Special Collections, Purdue University Libraries.',
    relatedPersonIds: ['charles-hicks', 'bob-hicks'],
  },
  {
    id: 'doc-debris-1966-bill',
    title: '1966 Purdue Debris Yearbook: William S. "Bill" Hicks (Back Row, Right)',
    year: '1966 · Purdue University',
    era: 'modern',
    mediaKind: 'scan',
    repository: 'Purdue University Libraries e-Archives · 1966 Debris, p. 374 (ptr 42424)',
    citation: '1966 Purdue Debris, Off-Campus Men’s Association (Ward), p. 374',
    imageUrl: './docs/tree/debris-1966-bill-hicks-oma.jpg',
    summary:
      'Digitized 1966 Purdue University yearbook group portrait picturing Bob Hicks’s eldest brother William Seward "Bill" Hicks ("W. Hicks", back row, far right in glasses) during his undergraduate years in West Lafayette.',
    abstractNotes:
      'Bill Hicks (b. July 19, 1944 in Syracuse) moved to 1016 S. 22nd Street in Lafayette as a nine-year-old in 1953.',
    relatedPersonIds: ['bill-hicks', 'charles-hicks', 'ruth-muller', 'bob-hicks'],
  },
  {
    id: 'doc-portrait-ryan-hicks',
    title: 'Ryan Hicks (b. 1981) — Granville Island Dispatch Photograph',
    year: 'Dec. 2026 · Vancouver / Lafayette',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'Hicks Family Dispatches Archive (granville.hicksfamily.app)',
    citation: 'Ryan Hicks wearing a Purdue Boilermakers cap on Granville Island, Dec. 2026',
    imageUrl: './docs/tree/portrait-ryan-hicks-granville.jpg',
    summary:
      'Author of the Granville Island dispatch and the Hicks–Gerding Family Archive, photographed with Ana under holiday garlands in Vancouver in December 2026.',
    abstractNotes:
      'Born 1981 in Lafayette, Indiana, to Robert Peter "Bob" Hicks and Sarah Jane (Kimbrell) Hicks.',
    relatedPersonIds: ['ryan-hicks', 'bob-hicks', 'sarah-kimbrell'],
  },
  {
    id: 'doc-portrait-ryan-gerding',
    title: 'Portrait of Ryan Gerding — Lee’s Summit & Kansas City, Missouri',
    year: 'Kansas City, Mo.',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'EAG Advertising & Marketing Executive Portrait · Kansas City, Mo.',
    citation: 'Studio portrait of Ryan Gerding, Chief Public Relations Officer & former TV journalist',
    imageUrl: './docs/tree/portrait-ryan-gerding.jpg',
    summary:
      'Former television journalist, 1994–95 Vice President of the Missouri Students Association at Mizzou (where he and Kelly Hicks both served in student government), and Chief PR Officer in Kansas City.',
    abstractNotes:
      'Son of Mike and Linda Gerding of Lee’s Summit, Mo.; grandson of WWII U.S. Navy veteran Leroy George Gerding and Carrie Anna (Biesemeyer) Gerding; husband of Kelly (Hicks) Gerding and father of Jack, Kyle, and Nick Gerding.',
    relatedPersonIds: ['ryan-gerding', 'kelly-gerding', 'jack-gerding', 'kyle-gerding', 'nick-gerding', 'mike-gerding', 'leroy-gerding'],
  },
  {
    id: 'doc-portrait-martha-holt',
    title: 'Holt Family Portrait: Martha June (Holt) Pechin (1933–2022), Sister of Jane Holt',
    year: '1933–2022 · Muncie & Lafayette',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'Hippensteel Funeral Service Family Archive · Lafayette, Ind.',
    citation: 'Portrait of Martha June (Holt) Pechin, youngest sister of Gertrude Jane (Holt) Kimbrell Schwartz',
    imageUrl: './docs/tree/portrait-martha-holt-pechin.jpg',
    summary:
      'Daughter of Paul J. Holt and Dorothea Leeper of Selma and Muncie, Delaware County, Indiana — preserving the likeness of the six Holt siblings alongside maternal grandmother Gertrude Jane Holt (1924–2018).',
    abstractNotes:
      'The six children of Paul J. Holt and Dorothea Leeper were Gertrude Jane, H. Jean, Rebecca "Becky", Martha June, Charles, and Harry Holt.',
    relatedPersonIds: ['jane-holt', 'paul-holt', 'dorothea-leeper', 'sarah-kimbrell'],
  },
  {
    id: 'doc-lsc-wall-of-fame-sarah',
    title: 'Lafayette Jefferson High School Wall of Fame Citation: Sarah Kimbrell Hicks (Class of 1968 · Inducted 2001)',
    year: '1987–2001 · Lafayette School Corp.',
    era: 'modern',
    mediaKind: 'scan',
    repository: 'Lafayette School Corporation · Lafayette Jefferson High School Wall of Fame Archives',
    citation: 'Lafayette Jefferson High School Wall of Fame, Class of 2001 Citation (Sarah Kimbrell Hicks, ’68)',
    imageUrl: './docs/tree/wm-lafayette-tippecanoe-courthouse-1884.jpg',
    sheetHeader: 'LAFAYETTE JEFFERSON HIGH SCHOOL WALL OF FAME · CLASS OF 2001 INDUCTEE',
    summary:
      'Official Lafayette School Corporation honor roll citation inducting Sarah Kimbrell Hicks (Class of 1968) into the Jefferson High School Wall of Fame for her four-term leadership and three presidencies on the LSC Board of School Trustees, regional directorship of the Indiana School Boards Association, and statewide textbook-adoption service.',
    abstractNotes:
      'Documented Honors & Service — Appointed to the Lafayette School Corporation (LSC) Board of School Trustees (1987); elected 1990 and re-elected 1994 & 1998; three-time President of the LSC Board of School Trustees (1990, 1991, and 1999); Regional Director of the Indiana School Boards Association (ISBA, 1996–1999); twice appointed by State Superintendent of Public Instruction Dr. Suellen Reed to the State of Indiana Advisory Committee for Textbook Adoption (1995 & 1999); Vice President & State Community Reinvestment Act Officer at Bank One, Indiana, NA; Greater Lafayette Chamber of Commerce Board of Directors & 1998 Speaker of the House for the Chamber’s "Third House"; Leadership Lafayette graduate; volunteer leader with United Way, Junior Achievement, Hanna Community Center, and the City of Lafayette Neighborhood Action Committee.',
    relatedPersonIds: ['sarah-kimbrell', 'bob-hicks', 'les-kimbrell', 'jane-holt', 'ryan-hicks', 'kelly-gerding', 'kevin-hicks'],
  },
  {
    id: 'doc-cavan-1849-marriage',
    title: 'SOLVED: March 15, 1849 Killeshandra Civil Marriage — Robert Hicks & Mary Anne Cassidy',
    year: 'March 15, 1849 · Co. Cavan, Ireland',
    era: 'herkimer',
    mediaKind: 'scan',
    repository: 'Ireland Civil Registration Marriages, 1845–1958 · Killeshandra District, County Cavan',
    citation: 'FamilySearch ARK 1:1:QGVD-4CKM & 1:1:FGNJ-L32 · Killeshandra, Co. Cavan, March 15, 1849',
    imageUrl: './docs/tree/wm-killeshandra-parish-church-cavan.jpg',
    sheetHeader: 'IRELAND CIVIL MARRIAGE REGISTER · KILLESHANDRA, COUNTY CAVAN · 15 MARCH 1849',
    summary:
      'The primary civil marriage registration that cracks the 200-year paternal Hicks brick wall: proves Robert Hicks Sr. (1823–1882) was born in Ulster, married Mary Anne Cassidy in Killeshandra, County Cavan, Ireland on March 15, 1849 during the Great Famine, and names his father RICHARD HICKS and her father WILLIAM CASSIDY.',
    abstractNotes:
      'Verbatim indexed fields — Date: 15 March 1849; Parish/District: Killeshandra, County Cavan, Ireland; Groom: Robert Hicks (bachelor, full age); Groom’s Father: Richard Hicks; Bride: Mary Anne Cassidy (spinster); Bride’s Father: William Cassidy. Corroborated by Griffith’s Valuation (Sheet 19, Killeshandra: William Cassidy in Drumconlester & John Hicks in adjacent Drumbullion) and 1860–1880 N.Y. census enumerations recording Robert, Mary A., eldest son Christopher (b. 1849–50 Ireland), and brothers James B., William, and Samuel Hicks all born in Ireland.',
    relatedPersonIds: ['robert-hicks-sr', 'mary-cassidy', 'richard-hicks', 'william-cassidy', 'christopher-hicks', 'robert-h-hicks'],
  },
  {
    id: 'doc-cavan-killeshandra',
    title: 'Killeshandra, County Cavan, Ulster, Ireland — Ancestral Parish of Richard & Robert Hicks',
    year: '1823–1853 · County Cavan',
    era: 'herkimer',
    mediaKind: 'landmark',
    repository: 'Wikimedia Commons · Main Street & Lake District, Killeshandra, County Cavan',
    citation: 'Market town of Killeshandra in the drumlin lake country of western County Cavan, Ireland',
    imageUrl: './docs/tree/cavan-killeshandra.jpg',
    summary:
      'Market town in the drumlin and lough country of County Cavan where Robert Hicks Sr. (son of Richard Hicks) and Mary Anne Cassidy (daughter of William Cassidy of Drumconlester) married on March 15, 1849 before emigrating across the Atlantic to New York.',
    abstractNotes:
      'Adjacent townlands Drumbullion and Drumconlester (Ordnance Survey Sheet 19) appear side-by-side on the 1857 Griffith’s Valuation under Lord Farnham’s Killeshandra estate.',
    relatedPersonIds: ['richard-hicks', 'robert-hicks-sr', 'mary-cassidy', 'william-cassidy', 'james-b-hicks', 'samuel-hicks'],
  },
  {
    id: 'doc-irish-famine-1849',
    title: 'An Gorta Mór: The Great Irish Potato Famine (1845–1852) & The Cavan Exodus',
    year: '1845–1852 · Ulster & Atlantic',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'Illustrated London News Historical Engraving (Dec. 1849)',
    citation: 'Contemporary December 1849 engraving from the peak famine winter in Ireland',
    imageUrl: './docs/tree/irish-famine-emigrants.jpg',
    summary:
      'Printed in the exact year (1849) that Robert Hicks and Mary Anne Cassidy married in Killeshandra and welcomed infant son Christopher before joining the famine exodus to New York.',
    abstractNotes:
      'County Cavan lost nearly 30 percent of its entire population between 1841 (243,158) and 1851 (174,064) to Phytophthora infestans blight, fever, eviction, and steerage emigration. Older brother James B. Hicks reached Manhattan by 1850; Robert, Mary Anne, and young Christopher settled on the Stratford/Norway line by 1854–55, followed by brothers William and Samuel Hicks.',
    relatedPersonIds: ['robert-hicks-sr', 'mary-cassidy', 'christopher-hicks', 'james-b-hicks', 'samuel-hicks', 'richard-hicks'],
  },
  {
    id: 'doc-civil-war-16th-ny',
    title: '16th New York Heavy Artillery Soldier — Regiment of Pvt. James B. Hicks (1813–1891)',
    year: '1863–1865 · Union Army',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'New York State Military Museum & Veterans Research Center, Saratoga Springs, N.Y.',
    citation: '16th N.Y. Volunteer Heavy Artillery tintype & N.Y. Adjutant General Roster',
    imageUrl: './docs/tree/civil-war-16th-ny-artillery.jpg',
    summary:
      'Archival soldier portrait from the 16th New York Heavy Artillery — the Union regiment in which Robert Hicks Sr.’s older Irish-born brother Pvt. James B. Hicks (1813–1891) served during the Civil War.',
    abstractNotes:
      'Recruited heavily in Herkimer County and Little Falls, the 16th N.Y. Heavy Artillery fought along the James River before Petersburg and stormed Fort Fisher, N.C. in Jan. 1865. James B. Hicks is recorded on the 1890 Union Veterans Census in Salisbury and buried in Stratford Cemetery.',
    relatedPersonIds: ['james-b-hicks', 'robert-hicks-sr', 'samuel-hicks'],
  },
  {
    id: 'doc-war-1812-plate',
    title: 'The War of 1812 (1812–1815) — New York Frontier & New England Coastal Militia',
    year: '1812–1815 · War of 1812',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Library of Congress / Wikimedia Commons War of 1812 Montage',
    citation: 'Naval and frontier campaigns of the Second War of Independence (1812–1815)',
    imageUrl: './docs/tree/war-of-1812-battle.jpg',
    summary:
      'Marks the War of 1812 service of Cortland County pioneer Capt. Joel Call Sr. in the New York militia and Cpl. Jesse Bosworth in Lt. Col. Thomas Longley’s Massachusetts coastal defense regiment.',
    abstractNotes:
      'Meanwhile on the Herkimer/Fulton frontier, young pioneer Jacob Bliss cleared timber homesteads along the military supply corridor linking the Mohawk Valley toward Sackets Harbor.',
    relatedPersonIds: ['joel-call-sr', 'jesse-bosworth', 'jacob-bliss', 'samuel-buell'],
  },
  {
    id: 'doc-wwi-meuse-argonne',
    title: 'World War I (1917–1918) — U.S. Selective Service & The 1918 Wartime Home Front',
    year: '1917–1918 · World War I',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'U.S. Signal Corps / National Archives (NARA)',
    citation: 'American machine-gun crew in the Meuse-Argonne Offensive, Autumn 1918',
    imageUrl: './docs/tree/wwi-meuse-argonne-1918.jpg',
    summary:
      'On June 5, 1917 — America’s very first WWI draft registration day — 21-year-old Seward Bliss Hicks registered in Syracuse before marrying Abbie Wood Teeple in wartime Syracuse on June 15, 1918.',
    abstractNotes:
      'Across Indiana and Missouri, William Peter Muller, Paul J. Holt, John Rudolph Gerding Sr., and Simon F. Biesemeyer also registered under the 1917–18 Selective Service mobilizations.',
    relatedPersonIds: ['seward-hicks', 'abbie-teeple', 'john-r-gerding', 'simon-biesemeyer'],
  },
  {
    id: 'doc-wwii-proximity-fuze',
    title: 'WWII Top-Secret Mark 53 VT Proximity Fuze — Engineered for Quality by Charles R. Hicks',
    year: '1942–1945 · U.S. Naval Ordnance',
    era: 'modern',
    mediaKind: 'scan',
    repository: 'U.S. Navy Department Office of Public Information / Naval Ordnance Archive',
    citation: 'Declassified cutaway of the Mark 53 radio-radar VT Proximity Fuze ("No Objection to Publication")',
    imageUrl: './docs/tree/wwii-vt-proximity-fuze.jpg',
    summary:
      'During World War II, grandfather Dr. Charles Robert Hicks worked as a Quality Control Engineer in Eastman Kodak’s Naval Ordnance Division on this top-secret miniature radio-radar artillery shell fuze.',
    abstractNotes:
      'Because a vacuum-tube radio transmitter inside the nose cone had to survive 20,000 Gs of cannon acceleration without premature detonation, statistical experimental design was life-or-death — inspiring Charles R. Hicks to co-found the American Society for Quality Control in 1946 and write Fundamental Concepts in the Design of Experiments at Purdue.',
    relatedPersonIds: ['charles-hicks', 'ruth-muller', 'bob-hicks'],
  },
  {
    id: 'doc-wwii-tokyo-bay',
    title: 'Sept. 2, 1945 in Tokyo Bay — WWII U.S. Navy & Occupied Japan U.S. Army',
    year: '1945 · Pacific Theater',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'U.S. Navy National Archives Color Photograph · USS Missouri (BB-63), Tokyo Bay',
    citation: 'Allied officers aboard USS Missouri in Tokyo Bay, Sept. 2, 1945',
    imageUrl: './docs/tree/wwii-tokyo-bay-1945.jpg',
    summary:
      'Unites two WWII grandfathers across the Hicks and Gerding branches: maternal grandfather Leslie M. "Les" Kimbrell was stationed in Japan with the U.S. Army when the war ended, while Ryan Gerding’s grandfather Leroy George Gerding served aboard ship in the WWII U.S. Navy.',
    abstractNotes:
      'Both veterans returned home in 1946 — Leroy Gerding to marry Carrie Anna Biesemeyer in Boonville, Missouri, and Les Kimbrell to marry Jane Holt and earn his Mechanical Engineering degree at Purdue on the GI Bill.',
    relatedPersonIds: ['les-kimbrell', 'leroy-gerding', 'charles-hicks'],
  },
  {
    id: 'doc-korea-war-plate',
    title: 'The Korean War & Early Cold War Mobilization (1950–1953)',
    year: '1950–1953 · Korea & GI Bill Campus',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'U.S. Marine Corps / Department of Defense Archives (NARA)',
    citation: 'U.S. infantry and M26 Pershing tank column during the winter campaign in Korea',
    imageUrl: './docs/tree/korean-war-us-troops.jpg',
    summary:
      'Spanning the Korean War years (1950–1953) when Bob Hicks (1950) and John Hicks (1952) were born in Syracuse, Les Kimbrell completed his Purdue engineering degree (1953), and Dr. Charles R. Hicks moved his young family to West Lafayette (1953).',
    abstractNotes:
      'Purdue’s Statistical Laboratory and engineering schools worked closely with defense quality-control research throughout the Korean War and Cold War decades.',
    relatedPersonIds: ['charles-hicks', 'les-kimbrell', 'bob-hicks', 'leroy-gerding'],
  },
  {
    id: 'doc-vietnam-war-plate',
    title: 'The Vietnam War & Cold War Generation (1964–1975)',
    year: '1964–1975 · Vietnam Era',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'U.S. Army Center of Military History / National Archives',
    citation: 'UH-1D "Huey" helicopters supporting U.S. infantry operations, 1966',
    imageUrl: './docs/tree/vietnam-war-us-helicopters.jpg',
    summary:
      'Defines the decade in which Bill, Bob, and John Hicks and Sarah Kimbrell came of age in Lafayette and at Purdue — while extended Indiana and Missouri cousins across the Holt and Gerding lines served in uniform.',
    abstractNotes:
      'In August 1970, at the height of the era, Bob Hicks and Sarah Kimbrell married at First Baptist Church in Lafayette.',
    relatedPersonIds: ['bob-hicks', 'sarah-kimbrell', 'bill-hicks', 'john-c-hicks', 'mike-gerding'],
  },
  {
    id: 'doc-missouri-rhineland',
    title: 'Missouri’s German "Rhineland" Valley — Franklin & Warren Counties, Mo.',
    year: '1835–1895 · Missouri River Valley',
    era: 'herkimer',
    mediaKind: 'landmark',
    repository: 'Wikimedia Commons · Historic Brick Architecture of the Missouri Rhineland',
    citation: '19th-century German-American river-hill townscape along the Missouri River corridor',
    imageUrl: './docs/tree/missouri-rhineland-hermann.jpg',
    summary:
      'In 1848, 21-year-old Westphalian immigrant Christian Heinrich Gerding (1827–1888) settled in Boeuf Township along this German-speaking stretch of the Missouri River, where he served in Co. I, 54th Enrolled Missouri Militia during the Civil War alongside neighboring Warren County Biesemeyer pioneers.',
    abstractNotes:
      'Friedrich and Henry Simon William Biesemeyer (1851–1893) farmed just across the river in Warren County before their descendants moved upriver to New Franklin and Boonville.',
    relatedPersonIds: ['christian-gerding', 'henry-biesemeyer', 'friedrich-biesemeyer', 'john-r-gerding'],
  },
  {
    id: 'doc-boonville-missouri',
    title: 'Downtown Boonville & New Franklin, Missouri — Heartland of Leroy & Carrie Anna Gerding',
    year: '1913–2015 · Cooper & Howard Co., Mo.',
    era: 'modern',
    mediaKind: 'landmark',
    repository: 'Wikimedia Commons · Historic Main Street District, Boonville, Cooper County, Mo.',
    citation: 'Historic brick commercial district of Boonville on the Missouri River opposite New Franklin',
    imageUrl: './docs/tree/boonville-missouri-river.jpg',
    summary:
      'Twin river communities of New Franklin (Howard Co.) and Boonville (Cooper Co.), where John Rudolph & Emma (Dickmann) Gerding and Simon F. & Ottilie (Schroer) Biesemeyer farmed, and WWII Navy veteran Leroy George Gerding (1923–2015) led the Cooper County Abstract Co. and Boonville School Board.',
    abstractNotes:
      'Home parish of the Evangelical United Church of Christ (7th & Spring St., Boonville) and Mt. Pleasant Cemetery in New Franklin.',
    relatedPersonIds: ['leroy-gerding', 'carrie-biesemeyer', 'john-r-gerding', 'simon-biesemeyer', 'mike-gerding'],
  },
  {
    id: 'doc-mizzou-columns',
    title: 'The Columns on Francis Quadrangle, University of Missouri (Columbia, Mo.)',
    year: '1991–1995 · Mizzou',
    era: 'modern',
    mediaKind: 'landmark',
    repository: 'Wikimedia Commons · Francis Quadrangle & Jesse Hall, University of Missouri',
    citation: 'Iconic 1840 limestone Columns and Jesse Hall dome at Mizzou in Columbia, Missouri',
    imageUrl: './docs/tree/mizzou-francis-quadrangle.jpg',
    summary:
      'Where the Lafayette Hicks and Missouri Gerding trees met: both Kelly Hicks and Ryan Gerding served as elected executive leaders of the Missouri Students Association (MSA) at Mizzou in the early 1990s before marrying and settling in Lee’s Summit, Missouri.',
    abstractNotes:
      'Kelly (Hicks) Gerding continues to chair Kansas City’s annual Mizzou Alumni Association Tiger Ball scholarship gala.',
    relatedPersonIds: ['kelly-gerding', 'ryan-gerding', 'jack-gerding', 'kyle-gerding', 'nick-gerding'],
  },
  // --- CUSTOM EDITORIAL HISTORICAL AREA ILLUSTRATIONS ---
  {
    id: 'doc-ai-drumbullion-1841',
    title: 'House 23 in Drumbullion, Killashandra, Co. Cavan (1841) — Richard Hicks’s Cartmaker Workshop',
    year: 'June 6, 1841 · County Cavan',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'Hicks Family Archive Historical Reconstruction · Based on NAI 1841 Census 007246500_00542',
    citation: 'Editorial illustration of House 23, Drumbullion, Killashandra Parish, Barony of Tullyhunco, Co. Cavan',
    imageUrl: './docs/tree/ai-drumbullion-cavan-1841.jpg',
    summary:
      'Reconstructs 50-year-old master cartmaker Richard Hicks and wife Ann Hicks’s House 23 homestead in Drumbullion overlooking Killashandra’s drumlins and loughs on June 6, 1841, where 18-year-old Robert Hicks Sr. and brothers William and Samuel grew up.',
    abstractNotes:
      'Grounded directly in the surviving 1841 Killashandra Census (25 houses in Drumbullion; Richard Hix, 50, Cartmaker, Read & Write) and Lord Farnham’s Castlecraig estate records.',
    relatedPersonIds: ['richard-hicks', 'ann-hicks-cavan', 'robert-hicks-sr', 'john-hicks-sr-drumbullion', 'william-hicks-salisbury', 'samuel-hicks'],
  },
  {
    id: 'doc-ai-castle-garden-1851',
    title: 'Approaching Castle Garden, New York Harbor — The Transatlantic Crossing From County Cavan',
    year: 'c. 1850–1853 · Port of New York',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'Hicks Family Archive Historical Reconstruction · Liverpool–New York Packet Route',
    citation: 'Editorial illustration of an Ulster family aboard a Liverpool packet passing Castle Garden, Manhattan',
    imageUrl: './docs/tree/ai-castle-garden-packet-1851.jpg',
    summary:
      'Depicts young newlyweds Robert Hicks Sr. and Mary Anne (Cassidy) Hicks holding Irish-born toddler Christopher Hicks as their transatlantic sailing packet glides past Castle Garden into Lower Manhattan during the Great Famine exodus.',
    abstractNotes:
      'Older brother James B. Hicks was already enumerated in Manhattan on the 1850 U.S. Census before all four brothers converged on the Stratford/Norway/Salisbury border.',
    relatedPersonIds: ['robert-hicks-sr', 'mary-cassidy', 'christopher-hicks', 'james-b-hicks', 'william-hicks-salisbury', 'samuel-hicks'],
  },
  {
    id: 'doc-ai-salisbury-1889',
    title: 'Postmaster Robert H. Hicks’s Salisbury Center General Store & 1875 Spruce Creek Covered Bridge',
    year: '1889–1905 · Herkimer Co., N.Y.',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'Hicks Family Archive Historical Reconstruction · Hardin’s 1893 History of Herkimer County, Pt. II p. 243',
    citation: 'Editorial illustration of the Salisbury Center general store & U.S. Post Office beside the 1875 Burr-arch bridge',
    imageUrl: './docs/tree/ai-salisbury-center-1889.jpg',
    summary:
      'Visualizes the autumn crossroads at Salisbury Center where Robert H. Hicks bought the village general store in 1889, served as U.S. Postmaster, married schoolteacher Ina A. Bliss, and welcomed Seward Bliss Hicks on Nov. 18, 1895 — steps from the covered bridge built by Ina’s uncle Alvah Hopson.',
    abstractNotes:
      'The 1875 Salisbury Center Covered Bridge still stands over Spruce Creek today.',
    relatedPersonIds: ['robert-h-hicks', 'ina-bliss', 'seward-hicks', 'robert-hicks-sr', 'samuel-l-bliss'],
  },
  {
    id: 'doc-ai-wanakena-camp',
    title: 'Summer Afternoon at the Wanakena Family Camp in the Northern Adirondacks',
    year: 'Summers · Wanakena, N.Y.',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'Hicks Family Archive Editorial Illustration · Cranberry Lake & Oswegatchie River, N.Y.',
    citation: 'Northern Adirondack pine-and-lake camp retreat of Robert P. "Bob" & Sarah (Kimbrell) Hicks',
    imageUrl: './docs/tree/ai-wanakena-adirondack-camp.jpg',
    summary:
      'Captures the serene cedar camp, wooden dock, and northern Adirondack pines at Wanakena, New York, where Bob and Sarah Hicks spent cherished weeks every summer surrounded by friends who were like family.',
    abstractNotes:
      'Highlighted in Robert P. "Bob" Hicks’s June 27, 2019 memorial tribute.',
    relatedPersonIds: ['bob-hicks', 'sarah-kimbrell', 'ryan-hicks', 'kelly-gerding', 'kevin-hicks'],
  },
  {
    id: 'doc-ship-kate-hunter-1849',
    title: 'NARA Ship Manifest #3409: Packet Ship KATE HUNTER (Liverpool → New York, Jan. 10, 1849)',
    year: 'Jan. 10, 1849 · Port of New York',
    era: 'herkimer',
    mediaKind: 'scan',
    repository: 'U.S. National Archives (NARA) Access to Archival Databases · Collection CGIC (dt=3300 / dt=3279)',
    citation: 'NARA M237 / Collection CGIC Manifest ID #3409 — Ship Kate Hunter, Liverpool to New York, 01/10/1849',
    imageUrl: './docs/tree/plates/doc-ship-kate-hunter-1849.svg',
    summary:
      'Exact four-person steerage manifest recording eldest Cavan brother James Hicks (32, Farmer), wife Isabella Hicks (40), daughter Jane Hicks (12), and son Wm. Hicks (6) landing at New York from Liverpool two months before Robert Hicks Sr.’s March 15, 1849 wedding in Killeshandra.',
    abstractNotes:
      'Matches Corradarren House 38 on the June 6, 1841 Killashandra Census (James Hix 25, m. 1836 Isabella 34, Jane 3½) and the family’s 1850 Manhattan U.S. Census household prior to settling on the Stratford–Salisbury mountain road.',
    relatedPersonIds: ['james-b-hicks', 'robert-hicks-sr', 'richard-hicks', 'ann-hicks-cavan'],
  },
  {
    id: 'doc-ship-president-1851',
    title: 'NARA Ship Manifest #5120: Packet Ship PRESIDENT (Liverpool → New York, March 7, 1851)',
    year: 'March 7, 1851 · Port of New York',
    era: 'herkimer',
    mediaKind: 'scan',
    repository: 'U.S. National Archives (NARA) Access to Archival Databases · Collection CGIC (dt=3300 / dt=3279)',
    citation: 'NARA M237 / Collection CGIC Manifest ID #5120 — Packet Ship President, Liverpool to New York, 03/07/1851',
    imageUrl: './docs/tree/plates/doc-ship-president-1851.svg',
    summary:
      'Records three Irish steerage brothers landing together at New York from Liverpool on March 7, 1851: RICH. [cursive "Robt."?] HICKS (age 29), WM. HICKS (age 20), and SAML. HICKS (age 18) — matching the Drumbullion House 23 brothers William, Samuel, and 29-year-old Robert Hicks Sr. (born March 1822)!',
    abstractNotes:
      'Exhaustive screening of all 807 HICKS records in NARA Collection CGIC (1820–1912) and CastleGarden.org (1849–1855) proves no combined Robert+Mary+Christopher family unit entered New York under Hicks: either Robert sailed ahead with brothers William and Samuel on the President (03/07/1851, with cursive "Robt." indexed as "Rich.", age 29, while brother Richard Jr. b. 1827 was only 24) and Mary Anne Cassidy + infant Christopher followed separately, or the young family entered northern New York via the unindexed St. Lawrence / Quebec timber packet route.',
    relatedPersonIds: ['robert-hicks-sr', 'william-hicks-salisbury', 'samuel-hicks', 'mary-cassidy', 'christopher-hicks'],
  },
  // --- BESPOKE EDITORIAL ETCHING & WATERCOLOR PLATES FOR THE SUMMARY CHRONICLE ---
  {
    id: 'doc-summary-art-frontispiece',
    title: 'Frontispiece: Four Centuries Converging on the Wabash (1562–2026)',
    year: '1562–2026 · Folio Frontispiece',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Summary Chronicle Folio',
    citation: 'Summary Chronicle Frontispiece Plate — Copperplate Ink & Watercolor Study on Rag Paper',
    imageUrl: './docs/tree/summary-art/frontispiece-convergence.jpg',
    summary:
      'Panoramic editorial frontispiece uniting the 1620 North Atlantic crossing, the Rehoboth riverside blacksmith forge of Thomas and Jonathan Bliss, Salisbury Center’s 1875 covered bridge over Spruce Creek, and autumn sycamores along the Wabash River in Lafayette, Indiana.',
    abstractNotes:
      'Created as the opening frontispiece vignette for the six-chapter Summary chronicle ("The Hicks Family"), tracing sixteen generations from Elizabethan England, County Cavan, and Westphalia to Indiana and Missouri.',
    relatedPersonIds: ['ryan-hicks', 'bob-hicks', 'sarah-kimbrell', 'gov-william-bradford', 'thomas-bliss-rehoboth', 'robert-h-hicks'],
  },
  {
    id: 'doc-summary-art-ch1',
    title: 'Plate I: John Howland and the Mayflower in Mid-Atlantic Gale (1620)',
    year: 'Autumn 1620 · Chapter 1 Plate',
    era: 'mayflower',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Summary Chronicle Folio',
    citation: 'Summary Chronicle Chapter 1 Plate — After Gov. William Bradford, Of Plimoth Plantation, Book II',
    imageUrl: './docs/tree/summary-art/ch1-mayflower-1620.jpg',
    summary:
      'Editorial etching and watercolor study depicting twenty-eight-year-old John Howland catching the trailing topsail halyards after being pitched overboard from the storm-tossed Mayflower in autumn 1620.',
    abstractNotes:
      'Accompanies Chapter 1 ("Ten passengers on the Mayflower"), honoring all ten direct Mayflower passengers in the tree: Gov. William Bradford, John Howland, Elizabeth Tilley, John & Joan (Hurst) Tilley, Francis Cooke, Stephen & Constance Hopkins, and Thomas & Joseph Rogers.',
    relatedPersonIds: ['john-howland', 'elizabeth-tilley', 'gov-william-bradford', 'stephen-hopkins', 'francis-cooke', 'thomas-rogers-mayflower'],
  },
  {
    id: 'doc-summary-art-ch2',
    title: 'Plate II: The Bliss Forge at Rehoboth & Drummer Abial Dunham at the Lexington Alarm',
    year: '1643–1775 · Chapter 2 Plate',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Summary Chronicle Folio',
    citation: 'Summary Chronicle Chapter 2 Plate — Seekonk River Smithy & April 19, 1775 Attleborough March',
    imageUrl: './docs/tree/summary-art/ch2-rehoboth-lexington.jpg',
    summary:
      'Editorial diptych linking five generations of Bliss blacksmiths working iron beside the Seekonk River in Rehoboth (1643) with Attleborough militia drummer Abial Dunham marching on the Lexington alarm of April 19, 1775.',
    abstractNotes:
      'Accompanies Chapter 2 ("Forges in Rehoboth and the drum at Lexington"), bridging King Philip’s War in Swansea and Rehoboth to the New England Revolutionary War musters of Abial Dunham, Levi Bliss, Stoddard Totman, and Capt. John Blodgett.',
    relatedPersonIds: ['jonathan-bliss', 'thomas-bliss-rehoboth', 'levi-bliss', 'abial-dunham-sr', 'john-blodgett', 'stoddard-totman'],
  },
  {
    id: 'doc-summary-art-ch3',
    title: 'Plate III: Richard Hix’s Drumbullion Cartshop & Salisbury Center’s 1875 Covered Bridge',
    year: '1841–1889 · Chapter 3 Plate',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Summary Chronicle Folio',
    citation: 'Summary Chronicle Chapter 3 Plate — Killashandra Parish, County Cavan to Spruce Creek, Herkimer Co., N.Y.',
    imageUrl: './docs/tree/summary-art/ch3-drumbullion-salisbury.jpg',
    summary:
      'Editorial panorama joining master cartmaker Richard Hix’s stone cottage and cartwright shed on Drumbullion hill in County Cavan (1841 census House 23) and the Liverpool packets Kate Hunter (1849) and President (1851) with Salisbury Center’s 1875 covered bridge and Robert H. Hicks’s general store.',
    abstractNotes:
      'Accompanies Chapter 3 ("The cartmaker of Drumbullion and two packets from Liverpool"), celebrating the 1889 marriage of Postmaster Robert H. Hicks and schoolteacher Ina A. Bliss beside Spruce Creek.',
    relatedPersonIds: ['richard-hicks', 'robert-hicks-sr', 'mary-cassidy', 'james-b-hicks', 'robert-h-hicks', 'ina-bliss'],
  },
  {
    id: 'doc-summary-art-ch4',
    title: 'Plate IV: Steamboats on the Missouri Rhineland, Ten Union Banners & the Indiana Prairies',
    year: '1848–1920 · Chapter 4 Plate',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Summary Chronicle Folio',
    citation: 'Summary Chronicle Chapter 4 Plate — Missouri River Bluffs, 100% Union Roll of Honor & Hoosier Farmsteads',
    imageUrl: './docs/tree/summary-art/ch4-missouri-union.jpg',
    summary:
      'Editorial heartland panorama portraying an 1848 Missouri River sidewheel steamer off the limestone bluffs of Franklin and Warren Counties, eleven family soldiers marching under Union Stars-and-Stripes banners (1861–1865), and the Wingate and Hillsboro farmsteads of west-central Indiana.',
    abstractNotes:
      'Accompanies Chapter 4 ("Up the Missouri River, ten Union banners, and the Indiana prairies"), connecting the German-Missouri Gerding, Biesemeyer, Schroer, and Dieckmann pioneers with the Indiana Kimbrell, Pittser, Holt, and Leeper lines.',
    relatedPersonIds: ['christian-gerding', 'conrad-biesemeier-5th-iowa', 'john-b-kimbrell', 'capt-samuel-holt', 'pvt-adam-ferrell', 'mart-kimbrell', 'florence-pittser'],
  },
  {
    id: 'doc-summary-art-ch5',
    title: 'Plate V: Charles R. Hicks’s Mark 53 VT Proximity Fuze Notebooks & the WWII Fleet',
    year: '1940–1948 · Chapter 5 Plate',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Summary Chronicle Folio',
    citation: 'Summary Chronicle Chapter 5 Plate — 221 McLennan Ave., Naval Ordnance Division & Pacific Searchlights',
    imageUrl: './docs/tree/summary-art/ch5-radar-pacific.jpg',
    summary:
      'Editorial wartime study contrasting Charles R. Hicks’s lamp-lit statistical acceptance-sampling notebooks and cutaway miniature vacuum-tube Mark 53 VT radio-proximity fuze nose cone against U.S. Navy destroyers and Pacific anti-aircraft searchlights.',
    abstractNotes:
      'Accompanies Chapter 5 ("221 McLennan Avenue, a secret radar shell, and Tokyo Bay"), uniting Charles & Ruth (Muller) Hicks in Syracuse/Rochester with Seaman Leroy Gerding in the U.S. Navy, Ronald H. Woody in the U.S. Army, and Les Kimbrell in Tokyo Bay.',
    relatedPersonIds: ['charles-hicks', 'ruth-muller', 'leroy-gerding', 'carrie-biesemeyer', 'les-kimbrell', 'jane-holt', 'ronald-h-woody'],
  },
  {
    id: 'doc-summary-art-ch6',
    title: 'Plate VI: Two Workshops on the Wabash, the Mizzou Columns & Wanakena Pines',
    year: '1953–2026 · Chapter 6 Plate',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Summary Chronicle Folio',
    citation: 'Summary Chronicle Chapter 6 Plate — Lafayette, Boonville, Raytown, Columbia & the Adirondacks',
    imageUrl: './docs/tree/summary-art/ch6-wabash-road-ahead.jpg',
    summary:
      'Autumn panorama across the Wabash River valley bringing together Les Kimbrell’s USAC Indy 500 timing stopwatch and garage workbench, Purdue University’s brick clocktower, the six Columns on Mizzou’s Francis Quadrangle where Kelly Hicks and Ryan Gerding met, and the northern Adirondack pines at Wanakena.',
    abstractNotes:
      'Accompanies Chapter 6 ("Two workshops on the Wabash, and the road forward"), celebrating Bob & Sarah (Kimbrell) Hicks, Mike & Linda (Woody) Gerding, Kevin & Cindy Hicks, Ryan & Kelly (Hicks) Gerding, Ryan Hicks, and the seventeenth generation.',
    relatedPersonIds: ['bob-hicks', 'sarah-kimbrell', 'ryan-hicks', 'kelly-gerding', 'ryan-gerding', 'kevin-hicks', 'mike-gerding', 'linda-gerding'],
  },
  // --- BESPOKE EDITORIAL PLATES FOR TIMELINE MASTHEADS, CROSSED PATHS & ARCHIVAL COLOPHON ---
  {
    id: 'doc-art-timeline-wars',
    title: 'Roll of Honor Frieze: Seven Wars From King Philip’s War to World War II (1675–1945)',
    year: '1675–1945 · Military Frieze',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Timeline Folio',
    citation: 'Timeline Roll of Honor Masthead Plate — Copperplate Ink & Watercolor Study',
    imageUrl: './docs/tree/summary-art/timeline-banner-wars.jpg',
    summary:
      'Panoramic military frieze tracing four centuries of family service from New England frontier garrisons (1675) and the Lexington alarm drum (1775) to ten Union Civil War banners (1861–1865) and World War II Navy destroyers (1941–1945).',
    abstractNotes:
      'Created for the Timeline Roll of Honor view highlighting every conflict in which verified Hicks, Bliss, Buell, Kimbrell, Pittser, Holt, Gerding, Biesemeyer, and Woody ancestors served.',
    relatedPersonIds: ['william-bradford-jr', 'abial-dunham-sr', 'levi-bliss', 'james-b-hicks', 'john-b-kimbrell', 'christian-gerding', 'leroy-gerding', 'les-kimbrell'],
  },
  {
    id: 'doc-art-timeline-crossed',
    title: 'Paths That Crossed Early: Converging Roads & Country Parishes Across Centuries (1597–1953)',
    year: '1597–1953 · Crossed Paths Frieze',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Timeline Folio',
    citation: 'Crossed Paths Masthead Plate — Copperplate Ink & Watercolor Study',
    imageUrl: './docs/tree/summary-art/timeline-banner-crossed-paths.jpg',
    summary:
      'Editorial panorama evoking twelve verified historical moments when ancestors from separate branches shared the same market ridge, country parish, town clerk’s ledger, or Union siege line generations before their descendants married.',
    abstractNotes:
      'Accompanies the Crossed Paths historical review spanning Daventry (1597), Leiden (1615), Hingham (1648), Killingworth (1667), Windham (1698), Raritan (1729), Pluckemin (1777), Missouri (1848), Petersburg (1864), and Purdue (1953).',
    relatedPersonIds: ['thomas-rogers-mayflower', 'thomas-bliss-rehoboth', 'rev-peter-hobart', 'joshua-ripley', 'capt-garrett-miller', 'james-b-hicks', 'john-andrew-pittser'],
  },
  {
    id: 'doc-art-timeline-crises',
    title: 'Great Crossings, Volcanic Winters & Heartland Rivers (1588–2026)',
    year: '1588–2026 · World History Frieze',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Timeline Folio',
    citation: 'World Events & Crossings Masthead Plate — Copperplate Ink & Watercolor Study',
    imageUrl: './docs/tree/summary-art/timeline-banner-world-crises.jpg',
    summary:
      'Panoramic historical frieze depicting European emigrant packet ships departing rainy stone quays, New England hill farms during the 1816 Tambora "Year Without a Summer," and pioneer steamboats and wagons entering the American heartland.',
    abstractNotes:
      'Accompanies the Chronological World Events, Famines & Crossings timeline.',
    relatedPersonIds: ['robert-hicks-sr', 'mary-cassidy', 'christian-gerding', 'jacob-bliss', 'gov-william-bradford'],
  },
  {
    id: 'doc-art-summary-colophon',
    title: 'Master Genealogical Desk: Parish Registers, Ship Manifests & Evidentiary Compass',
    year: '1530–2026 · Archival Colophon',
    era: 'modern',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Commissioned Summary Chronicle Folio',
    citation: 'Summary Colophon Vignette — Copperplate Ink & Watercolor Study',
    imageUrl: './docs/tree/summary-art/summary-colophon-archive-desk.jpg',
    summary:
      'Sunlit oak archival table holding a leather-bound 17th-century parish register, ribbon-tied ship passenger manifest, brass magnifying glass, pocket compass over a coastal chart, and quill inkwell.',
    abstractNotes:
      'Illustrates the Methodology & Master Archive colophon summarizing the five evidentiary rules and primary-source repositories backing the 466-person master GEDCOM.',
    relatedPersonIds: ['ryan-hicks', 'charles-hicks'],
  },
  {
    id: 'doc-art-cp-1777-pluckemin',
    title: 'Pluckemin Winter Encampment & Forge, Somerset County, New Jersey (January 4–5, 1777)',
    year: 'January 1777 · Somerset Co., N.J.',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Crossed Paths Historical Plate',
    citation: 'Crossed Paths Plate #1 — Washington’s Column Passing Teeple, Montanye & Miller Farmsteads',
    imageUrl: './docs/tree/summary-art/cp-1777-pluckemin-artillery.jpg',
    summary:
      'Continental Army winter artillery park and glowing stone village smithy at Pluckemin, New Jersey, where Pvt. Levi Bliss marched directly past the Somerset County farmsteads of the Dippel/Teeple, Montanye, and Capt. Garrett Miller families in January 1777.',
    abstractNotes:
      'Three distinct quadrants of the tree converged along five miles of frozen Watchung ridge road between Pluckemin and Basking Ridge 193 years before Bob Hicks married Sarah Kimbrell.',
    relatedPersonIds: ['levi-bliss', 'johann-georg-dippel', 'george-teeple-sloansville', 'edward-montanye', 'capt-garrett-miller', 'pvt-peter-miller'],
  },
  {
    id: 'doc-art-cp-1729-raritan',
    title: 'First Reformed Dutch Church of the Raritan Valley, Somerset County, New Jersey (1729)',
    year: 'May 25, 1729 · Raritan Valley, N.J.',
    era: 'colonial',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Crossed Paths Historical Plate',
    citation: 'Crossed Paths Plate #2 — Shared Colonial Dutch Reformed Parish Across Paternal & Maternal Lines',
    imageUrl: './docs/tree/summary-art/cp-1729-raritan-dutch-church.jpg',
    summary:
      'Octagonal hipped-roof colonial Dutch Reformed timber church amid blossoming Raritan Valley orchards in Somerset County, New Jersey, where both Dad’s Montanye/Teeple ancestors and Mom’s Miller ancestors baptized their children.',
    abstractNotes:
      'Illustrates the shared 1729–1776 Somerset County Dutch Reformed parish community 241 years before the branches united in Lafayette, Indiana.',
    relatedPersonIds: ['william-miller-basking-ridge', 'capt-garrett-miller', 'ide-montanye', 'edward-montanye', 'johann-georg-dippel'],
  },
  {
    id: 'doc-art-cp-1648-hingham',
    title: 'Old Ship Parish Meetinghouse & Rev. Peter Hobart’s Diary at Hingham (May 18, 1648)',
    year: 'May 18, 1648 · Hingham, Mass.',
    era: 'mayflower',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Crossed Paths Historical Plate',
    citation: 'Crossed Paths Plate #6 — Diary of Rev. Peter Hobart (NEHGR 121:19)',
    imageUrl: './docs/tree/summary-art/cp-1648-hingham-ship-church.jpg',
    summary:
      'Hingham’s 17th-century timber meetinghouse with ship-carpenter oak rafters overlooking Massachusetts Bay and Rev. Peter Hobart’s open parish diary recording the May 18, 1648 death of widow Mary Bosworth.',
    abstractNotes:
      'Connects founding Hingham pastor Rev. Peter Hobart (ancestor via Ripley–Bingham–Robinson–Blodgett–Buell) with parishioner Mary Bosworth 196 years before their descendants married in Truxton, New York.',
    relatedPersonIds: ['rev-peter-hobart', 'william-ripley', 'mary-bosworth', 'jonathan-bosworth-sr'],
  },
  {
    id: 'doc-art-cp-1864-petersburg',
    title: 'Union Siege Mortars & Parallel Trenches Before Petersburg, Virginia (1864)',
    year: 'June–Dec. 1864 · Petersburg, Va.',
    era: 'herkimer',
    mediaKind: 'artwork',
    repository: 'Hicks & Gerding Family Archive · Crossed Paths Historical Plate',
    citation: 'Crossed Paths Plate #10 — 16th N.Y. Heavy Artillery & 60th Ohio Volunteer Infantry',
    imageUrl: './docs/tree/summary-art/cp-1864-petersburg-trenches.jpg',
    summary:
      'Dusk along the Union siege earthworks and mortar batteries at Petersburg, Virginia, manned simultaneously in 1864 by Cavan immigrant Pvt. James B. Hicks (16th N.Y. Heavy Artillery) and Hoosier pioneer Pvt. John Andrew Pittser (Co. E, 60th Ohio Infantry).',
    abstractNotes:
      'Illustrates paternal and maternal Union ancestors fighting along the same Virginia siege front 106 years before Bob Hicks and Sarah Kimbrell married.',
    relatedPersonIds: ['james-b-hicks', 'john-andrew-pittser'],
  },
  {
    id: 'doc-kyle-gerding-mid-america-emmy',
    title: '50th Annual Mid-America Emmy Award — Evening Newscast Larger Markets ("House Explosion 5PM," KSDK St. Louis: Kyle Gerding)',
    year: '50th Mid-America Emmys · St. Louis, Mo.',
    era: 'modern',
    mediaKind: 'scan',
    repository: 'NATAS Mid-America Chapter (50th Annual Mid-America Emmy Awards) · Hicks–Gerding Family Archive',
    citation:
      '50th Annual Mid-America Emmy Awards (#EMMYMIDAM) · Category 203 Evening Newscast — Larger Markets (1–49): "House Explosion 5PM," KSDK, St. Louis, MO — Andrea Firestone, Kyle Gerding',
    imageUrl: './docs/tree/kyle-gerding-mid-america-emmy.jpg',
    summary:
      'Official 50th Annual Mid-America Emmy Awards presentation card honoring Kyle Gerding and Andrea Firestone at KSDK (5 On Your Side, St. Louis, Missouri) in Category 203: Evening Newscast — Larger Markets (1–49) for "House Explosion 5PM."',
    abstractNotes:
      'Documents college graduate Kyle Gerding’s Mid-America Emmy Award win in television broadcast journalism prior to teaming up at a news organization alongside his mother Kelly (Hicks) Gerding.',
    relatedPersonIds: ['kyle-gerding', 'kelly-gerding', 'ryan-gerding'],
  },
  ...BESPOKE_PORTRAIT_DOCS,
  ...EXPANDED_ARCHIVAL_DOCS,
]

export const MIGRATION_STOPS: MigrationStop[] = [
  {
    id: 'stop-england',
    step: 1,
    place: 'Austerfield, Daventry & Honington, England',
    years: '1560–1608 (and 1832)',
    branchLabel: 'Pilgrim, Puritan & Warwickshire Origins',
    lat: 52.0817,
    lng: -1.6285,
    zoom: 9,
    imageUrl: './docs/tree/honington-warwickshire.jpg',
    docId: 'doc-photo-honington',
    ancestors: ['Gov. William Bradford', 'John Howland', 'Elizabeth Tilley', 'John & Thomas Bliss', 'William Spencer (1832)'],
    dispatch:
      'From Yorkshire and Huntingdonshire to Northamptonshire smithies and Honington in Warwickshire, ten Mayflower passengers, the Rehoboth Bliss blacksmiths, and 19th-century Syracuse immigrant William Spencer began in provincial England.',
  },
  {
    id: 'stop-leiden',
    step: 2,
    place: 'Leiden, Holland (Pieterskerk & Kloksteeg)',
    years: '1609–1620',
    branchLabel: 'Separatist Exile at the Pieterskerk',
    lat: 52.1575,
    lng: 4.4876,
    zoom: 13,
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    docId: 'doc-photo-leiden-pieterskerk',
    ancestors: ['Rev. John Robinson', 'William Bradford', 'Francis Cooke', 'Thomas & Joseph Rogers', 'Deacon John Dunham'],
    dispatch:
      'Gathered around Pastor John Robinson beside the Gothic Pieterskerk in Leiden, the exiled congregation spent eleven years in the Dutch Republic before fitting out the Speedwell and the Mayflower.',
  },
  {
    id: 'stop-plymouth',
    step: 3,
    place: 'Plymouth & Eastham, Massachusetts',
    years: '1620–1760',
    branchLabel: '10 Mayflower Passengers Land Ashore',
    lat: 41.9584,
    lng: -70.662,
    zoom: 11,
    imageUrl: './docs/tree/plymouth-rock-canopy.jpg',
    docId: 'doc-photo-plymouth-rock',
    ancestors: ['William Bradford', 'John Howland & Elizabeth Tilley', 'Francis Cooke', 'Stephen & Constance Hopkins', 'Thomas & Joseph Rogers'],
    dispatch:
      'Ten direct ancestors stepped ashore from the Mayflower in late 1620. Over the next four generations their children founded Duxbury, Eastham, Middleborough, Halifax, and Plympton across the Old Colony.',
  },
  {
    id: 'stop-rehoboth',
    step: 4,
    place: 'Rehoboth, Attleborough & Swansea, Mass.',
    years: '1643–1790',
    branchLabel: 'Bliss, Bosworth & Dunham Homesteads',
    lat: 41.8404,
    lng: -71.2495,
    zoom: 11,
    imageUrl: './docs/tree/howland-house-1667.jpg',
    docId: 'doc-photo-howland-house',
    ancestors: ['Thomas & Jonathan Bliss', 'Pvt. Levi Bliss', 'Jonathan Bosworth Jr. & Hannah Howland', 'Drummer Abial Dunham'],
    dispatch:
      'Along the Narragansett frontier of Plymouth Colony, blacksmith Thomas Bliss helped plant Rehoboth in 1643, John & Elizabeth Howland’s daughter Hannah raised the Bosworths in Swansea, and Drummer Abial Dunham marched on April 19, 1775.',
  },
  {
    id: 'stop-connecticut',
    step: 5,
    place: 'Windsor, Windham & Stafford, Conn.',
    years: '1640–1784',
    branchLabel: 'Buell, Blodgett & Bradford Descendants',
    lat: 41.7112,
    lng: -72.157,
    zoom: 10,
    imageUrl: './docs/tree/bradford-burial-hill.jpg',
    docId: 'doc-photo-bradford-grave',
    ancestors: ['William Buell', 'Hannah (Bradford) Ripley', 'Capt. John Blodgett & Irena Robinson', 'Thomas (5) Buell'],
    dispatch:
      'Gov. Bradford’s granddaughter Hannah Bradford carried the Pilgrim line west into Windham, Connecticut, while carpenter William Buell’s descendants farmed Windsor, Killingworth, Somers, and Stafford.',
  },
  {
    id: 'stop-colrain',
    step: 6,
    place: 'Colrain & Cheshire, Berkshire Hills, Mass.',
    years: '1770–1807',
    branchLabel: 'Post-Revolution Hill-Town Staging Ground',
    lat: 42.6731,
    lng: -72.6845,
    zoom: 10,
    imageUrl: './docs/tree/mass-revwar-dunham.jpg',
    docId: 'doc-mass-soldiers-dunham',
    ancestors: ['Pvt. Stoddard Totman', 'Joel Call Sr. & Eliza Totman', 'Jacob Bliss', 'Abial Dunham Jr.'],
    dispatch:
      'After the Revolution, New England veterans pushed into the northwest hill towns of Massachusetts — Cheshire, Lanesboro, and Colrain — for a single generation before the Mohawk Turnpike opened New York.',
  },
  {
    id: 'stop-salisbury',
    step: 7,
    place: 'Salisbury Center & Norway, Herkimer Co., N.Y.',
    years: '1800–1909',
    branchLabel: 'Paternal Hicks, Cassidy & Bliss Heartland',
    lat: 43.1376,
    lng: -74.7918,
    zoom: 11,
    imageUrl: './docs/tree/salisbury-bridge-1875.jpg',
    docId: 'doc-photo-salisbury-bridge',
    ancestors: ['Robert Hicks Sr. & Mary Ann Cassidy', 'Robert H. Hicks & Ina A. Bliss', 'Pvt. Levi, Jacob & Lt. Samuel L. Bliss', 'Sarah Dockstader'],
    dispatch:
      'Where the 1875 Salisbury Center Covered Bridge still spans Spruce Creek: Lt. Samuel L. Bliss oversaw town highways, Robert Hicks Sr. and Robert H. Hicks kept general stores, and Seward Bliss Hicks was born in Nov. 1895.',
  },
  {
    id: 'stop-truxton',
    step: 8,
    place: 'Truxton, Cortland & Lyons, N.Y.',
    years: '1795–1932',
    branchLabel: 'Erie Canal & Cortland Convergence',
    lat: 42.7131,
    lng: -76.0285,
    zoom: 10,
    imageUrl: './docs/tree/erie-canal-locks-historic.jpg',
    docId: 'doc-photo-erie-canal',
    ancestors: ['Thomas (5) & Samuel Buell', 'Jesse Bosworth', 'Joel Call Sr. & Henry DeWitt Call', 'Clara Estelle Buell'],
    dispatch:
      'Four distinct Mayflower lines met in Cortland and Wayne Counties when John H. Buell married Susan Sarepta Bosworth in 1844 and their daughter Clara Estelle Buell married Henry DeWitt Call of Truxton.',
  },
  {
    id: 'stop-syracuse',
    step: 9,
    place: 'Syracuse, Onondaga Co., N.Y.',
    years: '1855–1953',
    branchLabel: 'Hicks–Teeple & Muller–Call Unions',
    lat: 43.0507,
    lng: -76.1523,
    zoom: 12,
    imageUrl: './docs/tree/syracuse-erie-canal.jpg',
    docId: 'doc-photo-syracuse',
    ancestors: ['Seward Bliss Hicks & Abbie Wood Teeple', 'William Peter Muller & Frances Isabel Call', 'Dr. Charles R. Hicks & Ruth Frances Muller'],
    dispatch:
      'In Syracuse, Seward Bliss Hicks married Abbie Wood Teeple in 1918 and their son Charles Robert Hicks married Ruth Frances Muller on June 13, 1942. Bob Hicks was born here on Jan. 12, 1950.',
  },
  {
    id: 'stop-muncie',
    step: 10,
    place: 'Selma & Muncie, Delaware Co., Ind.',
    years: '1890s–1940s',
    branchLabel: 'Maternal Holt & Leeper Branch',
    lat: 40.1934,
    lng: -85.2705,
    zoom: 11,
    imageUrl: './docs/tree/lafayette-courthouse-in.jpg',
    docId: 'doc-photo-lafayette-courthouse',
    ancestors: ['Paul J. Holt', 'Dorothea Leeper', 'Gertrude Jane Holt'],
    dispatch:
      'In east-central Indiana, Paul J. Holt and Dorothea Leeper raised six children between Selma and Muncie, including maternal grandmother Gertrude Jane Holt, born in Selma on July 18, 1924.',
  },
  {
    id: 'stop-wingate',
    step: 11,
    place: 'Hillsboro, Wingate & Darlington, Ind.',
    years: '1880s–1940s',
    branchLabel: 'Maternal Kimbrell, Pittser & USAC Roots',
    lat: 40.1723,
    lng: -87.0714,
    zoom: 11,
    imageUrl: './docs/tree/indy-500-pagoda-bricks.jpg',
    docId: 'doc-photo-indy-speedway',
    ancestors: ['Mart Howard Kimbrell', 'Florence Marie Pittser', 'William Pittser', 'Leslie M. "Les" Kimbrell'],
    dispatch:
      'Across the Montgomery–Fountain county line, young Wingate farmer Mart Kimbrell married Florence Pittser in Dec. 1920; eldest son Les Kimbrell was born in Darlington in 1924 and went on to Purdue, Kimbrell’s Garage, and the Indy 500 timing stand.',
  },
  {
    id: 'stop-lafayette',
    step: 12,
    place: 'Lafayette & West Lafayette, Tippecanoe Co., Ind.',
    years: '1940s–2026',
    branchLabel: 'Purdue University, Kimbrell’s Garage & Home',
    lat: 40.4167,
    lng: -86.8753,
    zoom: 12,
    imageUrl: './docs/tree/purdue-university-hall.jpg',
    docId: 'doc-photo-purdue',
    ancestors: ['Prof. Charles R. & Ruth Hicks', 'Les Kimbrell & Jane Holt', 'Bob & Sarah (Kimbrell) Hicks', 'Ryan, Kelly & Kevin Hicks'],
    dispatch:
      'Where every road meets: Kimbrell’s Garage and Purdue University brought the Upstate New York Hickses and Indiana Kimbrells into the same Wabash Valley community, uniting at First Baptist Church in August 1970.',
  },
  {
    id: 'stop-killeshandra',
    step: 13,
    place: 'Drumbullion & Drumconlester, Killashandra, Co. Cavan, Ireland',
    years: 'c. 1707 / 1760–1853',
    branchLabel: 'Paternal Hicks & Cassidy Homeland · Drumbullion House 23 (1760–1849)',
    lat: 54.0242,
    lng: -7.5145,
    zoom: 13,
    imageUrl: './docs/tree/ai-drumbullion-cavan-1841.jpg',
    docId: 'doc-cavan-1841-census-drumbullion',
    ancestors: [
      'John Hickes of Kilkannan (d. 1707)',
      'John Hicks Sr. ("John Hix Snr.", c. 1760–1840)',
      'Richard Hicks (b. 1791, Cartmaker & £10 Freeholder) & Ann Hicks (b. 1796)',
      'William Cassidy of Drumconlester',
      'Robert Hicks Sr. & Mary Anne Cassidy (m. March 15, 1849)',
    ],
    dispatch:
      'Pinpointed down to House 23 of Drumbullion townland on the miraculously surviving June 6, 1841 Killashandra Census and Dublin’s Dec. 1, 1838 Farnham Estate two-lives lease (NLI MS 41,131/11): traces John Hicks Sr. (c. 1760–1840) and literate cartmaker Richard & Ann Hicks right to Robert Hicks Sr.’s March 15, 1849 marriage to neighbor Mary Anne Cassidy.',
  },
  {
    id: 'stop-boonville',
    step: 14,
    place: 'New Haven, New Franklin & Boonville, Missouri',
    years: '1835–2015',
    branchLabel: 'Gerding, Dickmann & Biesemeyer Missouri Heartland',
    lat: 38.9736,
    lng: -92.7432,
    zoom: 10,
    imageUrl: './docs/tree/boonville-missouri-river.jpg',
    docId: 'doc-boonville-missouri',
    ancestors: ['Pvt. Christian Heinrich Gerding (1848)', 'Henry S. W. Biesemeyer', 'John Rudolph & Emma (Dickmann) Gerding', 'Simon F. & Ottilie Biesemeyer', 'WWII Seaman Leroy & Carrie Anna Gerding'],
    dispatch:
      'From 1830s–1848 Westphalian settlements along the Missouri River in Franklin and Warren Counties upriver to Howard County farms in New Franklin and Boonville, five generations of Gerdings and Biesemeyers built churches, banks, and schools.',
  },
  {
    id: 'stop-kansas-city',
    step: 15,
    place: 'Columbia (Mizzou) & Lee’s Summit / Kansas City, Mo.',
    years: '1991–2026',
    branchLabel: 'Hicks–Gerding Convergence in Missouri',
    lat: 38.9108,
    lng: -94.3822,
    zoom: 10,
    imageUrl: './docs/tree/mizzou-francis-quadrangle.jpg',
    docId: 'doc-mizzou-columns',
    ancestors: ['Mike & Linda Gerding', 'Ryan Gerding & Kelly (Hicks) Gerding', 'Jack, Kyle & Nick Gerding'],
    dispatch:
      'After meeting as student-government leaders beneath the Columns at Mizzou in Columbia, Ryan Gerding and Kelly (Hicks) Gerding made their home alongside Mike and Linda Gerding in Lee’s Summit, raising sons Jack, Kyle, and Nick.',
  },
]

export const BRICK_WALL_CLUES: BrickWallClue[] = [
  {
    id: 'clue-1849-killeshandra',
    year: 'March 15, 1849 · Civil Register',
    status: 'verified',
    title: 'Killeshandra, Co. Cavan Marriage Register Names Father Richard Hicks',
    source: 'Ireland Civil Registration Marriages (1849), Killeshandra, Co. Cavan (ARK QGVD-4CKM & FGNJ-L32)',
    finding:
      'Cracks the 200-year paternal mystery: before arriving in Herkimer County, N.Y., Robert Hicks Sr. married Mary Anne Cassidy on March 15, 1849 in Killeshandra, County Cavan, Ulster, Ireland. The civil register explicitly records groom’s father RICHARD HICKS and bride’s father WILLIAM CASSIDY (occupier of Drumconlester townland, Killeshandra Sheet 19 on Griffith’s Valuation).',
    docId: 'doc-cavan-1849-marriage',
  },
  {
    id: 'clue-1860-1880-ireland-census',
    year: '1855–1880 Censuses',
    status: 'verified',
    title: 'Four Censuses & 1863 Draft Prove Irish Birth & Eldest Son Christopher (b. 1849)',
    source: '1855 & 1865 Stratford NY Census; 1860 Norway Census; 1870, 1875 & 1880 Salisbury Census; 1863 Draft',
    finding:
      'The 1860 Norway census (MC76-RBX), 1863 Stratford Civil War Draft (age 42), and 1870/1880 Salisbury censuses all record Robert Hicks Sr. and Mary Ann Cassidy born in IRELAND (with both parents born in Ireland), and reveal an older Irish-born first son, Christopher Hicks (b. c. 1849–50 in Cavan before their early-1850s famine crossing), older half-brother/brother to Robert H. Hicks (1858–1954) and Emma Ann Scannell (1860–1898).',
    docId: 'doc-irish-famine-1849',
  },
  {
    id: 'clue-four-irish-brothers',
    year: '1813–1908 Sibling Cluster',
    status: 'verified',
    title: 'Four Irish-Born Brothers Farming Side-by-Side & Dec. 1882 Ilion Citizen Obituary',
    source: 'Ilion Citizen (Dec. 29, 1882); 16th N.Y. Heavy Artillery Roster; Stratford & Salisbury Cemeteries',
    finding:
      'Robert Hicks Sr.’s Dec. 29, 1882 Ilion Citizen obituary notes he died of cancer aged 60y 9m (b. March 1822/23), survived by widow Harriet, 3 children (Christopher, Robert H., Emma Ann), and "brothers and sisters" — matching Irish-born brothers Pvt. James B. Hicks (1813–1891, 16th N.Y. Heavy Artillery), William Hicks (1825/28–1908, Salisbury Center), and Samuel Hicks (1828–1905, Stratford, who named his only son John Richard Hicks!).',
    docId: 'doc-civil-war-16th-ny',
  },
  {
    id: 'clue-1893-hardin',
    year: '1893 Primary Bio',
    status: 'verified',
    title: 'Norway Birthplace & Salisbury Corners Father–Son General Store',
    source: 'Hardin, History of Herkimer County (1893), Part II, p. 243',
    finding:
      'Proves Robert H. Hicks (July 14, 1858 – Jan. 17, 1954, buried Oakwood Cemetery, Syracuse) was born in Norway, Herkimer Co., graduated Fairfield Academy in 1882, partnered with his father Robert Hicks Sr. at Salisbury Corners, and became Postmaster at Salisbury Center.',
    docId: 'doc-herkimer-1893-bio',
  },
  {
    id: 'clue-1881-ina-bliss',
    year: '1881 Genealogy',
    status: 'verified',
    title: 'Ina A. Bliss (#5686) Adds 11 Colonial Rehoboth & Revolutionary Generations',
    source: 'Genealogy of the Bliss Family in America (1881), p. 367',
    finding:
      'Robert H. Hicks’s wife Ina A. Bliss (b. March 1, 1867) is recorded as #5686 in the 1881 Bliss Genealogy — daughter of Salisbury Highway Commissioner Lt. Samuel L. Bliss & Sarah Dockstader, tracing straight back to Revolutionary soldier Pvt. Levi Bliss (1747–1819) and 1643 Rehoboth founder Thomas Bliss.',
    docId: 'doc-bliss-1881-ina',
  },
  {
    id: 'clue-1841-drumbullion-census',
    year: 'June 6, 1841 · Census of Ireland',
    status: 'verified',
    title: 'Surviving 1841 Killashandra Census: 18-Year-Old Robert Hicks With Cartmaker Richard (50) & Mother Ann (45)',
    source: 'National Archives of Ireland, 1841 Killashandra Census, Drumbullion Reels 007246500_00540, _00542 & _00546',
    finding:
      'Killashandra is the ONLY parish in County Cavan whose 1841 Census survived! In Drumbullion House 23 sits "Richard Hix, 50 (b. c. 1791), Cartmaker, Read & Write, m. 1817" & newly recovered mother "Ann Hix, 45 (b. c. 1796), Read & Write" with children John (22), Elizabeth (20), ROBERT (18, b. 1823!), Richard (14), WILLIAM (13), and SAMUEL (10) — while eldest brother JAMES HIX (25, m. 1836 Isabella 34, dau. Jane 3½) sits in Corradarren House 38!',
    docId: 'doc-cavan-1841-census-drumbullion',
  },
  {
    id: 'clue-1838-farnham-john-hix-sr',
    year: 'c. 1760–1840 · Farnham Estate Lease',
    status: 'verified',
    title: '1838 Farnham Lease & Drumbullion House 25 Record Patriarch John Hix Snr. (c. 1760–1840)',
    source: 'National Library of Ireland Farnham Papers MS 41,131/11 (Dec. 1, 1838) & 1841 Drumbullion House 25',
    finding:
      'Two doors from Richard Hix (House 23) and John Hicks Jr. (House 22, age 36), House 25’s 1841 mortality table records "John Hix, age 80 (BORN c. 1760!), Father In Law, died 1840, Oldage" in daughter Elizabeth McCormick’s cottage — matching NLI MS 41,131/11 ("Drumbullion: from John Hix Snr. to John Hix Jnr. 2 lives. 1 Dec. 1838", endorsed in Baron Farnham’s own hand on Feb. 11, 1839) and the March 1847 Anglo-Celt £10 Freeholder Roll (#15 Richard Hix, Drumbullion)!',
    docId: 'doc-farnham-1838-drumbullion-lease',
  },
  {
    id: 'clue-1849-1851-ship-manifests',
    year: '1849 & 1851 · Port of New York',
    status: 'verified',
    title: 'Liverpool → New York Packet Manifests: Ship Kate Hunter (Jan. 1849) & Ship President (March 1851)',
    source: 'U.S. National Archives (NARA) Collection CGIC (dt=3300 & dt=3279), Manifest IDs #3409 & #5120',
    finding:
      'Screening all 807 HICKS records in NARA’s Castle Garden Passenger Database uncovered two dramatic Liverpool → New York voyages: (1) Manifest #3409, Ship KATE HUNTER (arr. Jan. 10, 1849), carrying eldest brother JAMES HICKS (32), wife ISABELLA (40), daughter JANE (12), and son WM. (6) straight into 1850 Manhattan; and (2) Manifest #5120, Packet Ship PRESIDENT (arr. March 7, 1851), carrying Irish brothers WM. HICKS (20), SAML. HICKS (18), and 29-year-old RICH. [cursive "Robt."?] HICKS — matching Robert Sr.’s exact March 1822 birth age (29 in March 1851, whereas Richard Jr. was 24), while Mary Anne & infant Christopher followed separately or via Quebec!',
    docId: 'doc-ship-president-1851',
  },
  {
    id: 'clue-cavan-parish-frontier',
    year: '1707–1761 Early Ulster Frontier',
    status: 'frontier',
    title: '1707 Kilkannan Prerogative Will & 1761 Poll Book — Bridging the Early 18th-Century Erne Valley',
    source: 'Sir William Betham Will Abstracts (1707 Will of John Hickes of Kilkannan, Co. Cavan) & May 1761 Cavan Poll Book',
    finding:
      'Eight miles north of Drumbullion along the River Erne, Sir William Betham’s pre-1922 abstracts preserve the 1707 Prerogative Will of "John Hickes of Kilkannan, Co. Cavan, gentleman" (c. 1645–1707, naming Cavan kindred John, Richard, Thomas & Peter Hickes), followed by Protestant freeholder William Hicks on the May 1761 Cavan Poll Book. Inspecting unindexed 1735–1795 Killashandra Church of Ireland vestry/baptism folios at the RCB Library in Dublin is the final step to link 1707 Kilkannan directly to c. 1760 John Hix Snr.',
    docId: 'doc-cavan-1707-kilkannan-will',
  },
]

export interface PersonVisual {
  imageUrl: string
  caption: string
  docId: string
  kindLabel: string
}

export const VISUAL_HIGHLIGHT_FILMSTRIP: {
  id: string
  label: string
  sub: string
  imageUrl: string
  docId: string
  focusPersonId: string
}[] = [
  {
    id: 'film-bob',
    label: 'Bob Hicks (1950–2019)',
    sub: 'Lafayette Educator & C.B.',
    imageUrl: './docs/tree/portrait-bob-hicks.jpg',
    docId: 'doc-portrait-bob-hicks',
    focusPersonId: 'bob-hicks',
  },
  {
    id: 'film-charles',
    label: 'Dr. Charles R. Hicks',
    sub: '1942 Syracuse & Purdue',
    imageUrl: './docs/tree/portrait-charles-hicks-1942.jpg',
    docId: 'doc-syracuse-1942-charles',
    focusPersonId: 'charles-hicks',
  },
  {
    id: 'film-gerding',
    label: 'Ryan & Kelly Gerding',
    sub: 'Mizzou & Kansas City',
    imageUrl: './docs/tree/portrait-ryan-gerding.jpg',
    docId: 'doc-portrait-ryan-gerding',
    focusPersonId: 'ryan-gerding',
  },
  {
    id: 'film-cavan',
    label: 'Killeshandra, Cavan',
    sub: 'SOLVED: 1849 Hicks Root',
    imageUrl: './docs/tree/cavan-killeshandra.jpg',
    docId: 'doc-cavan-killeshandra',
    focusPersonId: 'richard-hicks',
  },
  {
    id: 'film-salisbury',
    label: '1875 Salisbury Bridge',
    sub: 'Hicks & Bliss Village',
    imageUrl: './docs/tree/salisbury-bridge-1875.jpg',
    docId: 'doc-photo-salisbury-bridge',
    focusPersonId: 'robert-h-hicks',
  },
  {
    id: 'film-mayflower',
    label: '1667 Howland House',
    sub: '10 Mayflower Pilgrims',
    imageUrl: './docs/tree/howland-house-1667.jpg',
    docId: 'doc-photo-howland-house',
    focusPersonId: 'john-howland',
  },
]

export const PERSON_VISUALS: Record<string, PersonVisual> = {
  'ryan-hicks': {
    imageUrl: './docs/tree/portrait-ryan-hicks.jpg',
    caption: 'Ryan Hicks wearing his Purdue Boilermakers cap during the December 2026 Granville Island dispatch.',
    docId: 'doc-portrait-ryan-hicks',
    kindLabel: 'Family Portrait',
  },
  'bob-hicks': {
    imageUrl: './docs/tree/portrait-bob-hicks.jpg',
    caption: 'Robert Peter "Bob" Hicks (1950–2019) — 38-year middle-school teacher, athletic director, Sagamore of the Wabash, and "Campaign Bob."',
    docId: 'doc-portrait-bob-hicks',
    kindLabel: 'Actual Portrait',
  },
  'sarah-kimbrell': {
    imageUrl: './docs/tree/lafayette-courthouse-in.jpg',
    caption: 'Lafayette, Indiana — hometown of Sarah Jane (Kimbrell) Hicks, Lafayette Jeff Wall of Fame inductee (’68) and three-time President of the Lafayette School Corporation Board of School Trustees.',
    docId: 'doc-photo-lafayette-courthouse',
    kindLabel: 'Lafayette Landmark',
  },
  'kelly-gerding': {
    imageUrl: './docs/tree/mizzou-francis-quadrangle.jpg',
    caption: 'The Columns on Francis Quadrangle at Mizzou — where Kelly (Hicks) Gerding served in MSA leadership and met Ryan Gerding.',
    docId: 'doc-mizzou-columns',
    kindLabel: 'Mizzou Landmark',
  },
  'ryan-gerding': {
    imageUrl: './docs/tree/portrait-ryan-gerding.jpg',
    caption: 'Ryan Gerding — former TV journalist, 1994–95 Mizzou MSA Vice President, and Chief Public Relations Officer in Kansas City.',
    docId: 'doc-portrait-ryan-gerding',
    kindLabel: 'Actual Portrait',
  },
  'kevin-hicks': {
    imageUrl: './docs/tree/purdue-university-hall.jpg',
    caption: 'Purdue & Indiana heritage of Kevin Hicks and Cindy Hicks of Valparaiso, Indiana.',
    docId: 'doc-photo-purdue',
    kindLabel: 'Indiana Landmark',
  },
  'bill-hicks': {
    imageUrl: './docs/tree/portrait-bill-hicks-1966.jpg',
    caption: 'William Seward "Bill" Hicks photographed in the 1966 Purdue University Debris yearbook (p. 374).',
    docId: 'doc-debris-1966-bill',
    kindLabel: '1966 Yearbook Photo',
  },
  'john-c-hicks': {
    imageUrl: './docs/tree/buell-1956-p145-hicks.jpg',
    caption: '1956 Buell Genealogy (p. 145) recording young John Charles Hicks (b. 1952) with brothers Bill and Bob at 1016 S. 22nd St., Lafayette.',
    docId: 'doc-buell-1956-hicks',
    kindLabel: '1956 Archival Page',
  },
  'charles-hicks': {
    imageUrl: './docs/tree/portrait-charles-hicks.jpg',
    caption: 'Dr. Charles Robert Hicks (1920–2015) — WWII Naval Ordnance proximity-fuze engineer and Purdue Professor Emeritus of Statistics & Education.',
    docId: 'doc-portrait-charles-hicks',
    kindLabel: 'Actual Portrait',
  },
  'ruth-muller': {
    imageUrl: './docs/tree/syracuse-1942-charles-hicks-spread.jpg',
    caption: 'Spring 1942 Syracuse University Onondagan senior spread printed weeks before Charles R. Hicks and Ruth Frances Muller married on June 13, 1942.',
    docId: 'doc-syracuse-1942-charles',
    kindLabel: '1942 Yearbook Spread',
  },
  'les-kimbrell': {
    imageUrl: './docs/tree/indy-500-pagoda-bricks.jpg',
    caption: 'Indianapolis Motor Speedway Timing Line — WWII Army veteran & Purdue ’53 mechanical engineer Les Kimbrell served as USAC’s first official scorer.',
    docId: 'doc-photo-indy-speedway',
    kindLabel: 'USAC / Indy 500',
  },
  'jane-holt': {
    imageUrl: './docs/tree/portrait-martha-holt-pechin.jpg',
    caption: 'Holt sisters memorial portrait (Martha June Holt Pechin, younger sister of maternal grandmother Gertrude Jane Holt, 1924–2018).',
    docId: 'doc-portrait-martha-holt',
    kindLabel: 'Holt Family Portrait',
  },
  'leroy-gerding': {
    imageUrl: './docs/tree/wwii-tokyo-bay-1945.jpg',
    caption: 'WWII U.S. Navy era of Seaman Leroy George Gerding (1923–2015) of New Franklin & Boonville, Missouri.',
    docId: 'doc-wwii-tokyo-bay',
    kindLabel: 'WWII U.S. Navy',
  },
  'carrie-biesemeyer': {
    imageUrl: './docs/tree/boonville-missouri-river.jpg',
    caption: 'Boonville & New Franklin, Missouri — lifelong community of Carrie Anna (Biesemeyer) Gerding (1926–2011) and Leroy George Gerding.',
    docId: 'doc-boonville-missouri',
    kindLabel: 'Boonville Landmark',
  },
  'mike-gerding': {
    imageUrl: './docs/tree/boonville-missouri-river.jpg',
    caption: 'Boonville & Lee’s Summit, Missouri — roots of Mike and Linda Gerding, parents of Ryan, Tim, Matt, and Chris Gerding.',
    docId: 'doc-boonville-missouri',
    kindLabel: 'Missouri Heritage',
  },
  'john-r-gerding': {
    imageUrl: './docs/tree/boonville-missouri-river.jpg',
    caption: 'Howard & Cooper County Missouri River farm country of John Rudolph Gerding Sr. and Emma (Dickmann) Gerding.',
    docId: 'doc-boonville-missouri',
    kindLabel: 'Howard Co. Landmark',
  },
  'christian-gerding': {
    imageUrl: './docs/tree/missouri-rhineland-hermann.jpg',
    caption: 'Missouri’s German Rhineland valley — where 1848 Westphalian immigrant & Union Civil War militiaman Pvt. Christian Heinrich Gerding (1827–1888) settled.',
    docId: 'doc-missouri-rhineland',
    kindLabel: 'Missouri Rhineland',
  },
  'henry-biesemeyer': {
    imageUrl: './docs/tree/missouri-rhineland-hermann.jpg',
    caption: '19th-century German-American Missouri River valley of Henry Simon William Biesemeyer (1851–1893) and Anna Elizabeth Feldmann in Warren County, Mo.',
    docId: 'doc-missouri-rhineland',
    kindLabel: 'Missouri Rhineland',
  },
  'richard-hicks': {
    imageUrl: './docs/tree/ai-drumbullion-cavan-1841.jpg',
    caption: 'House 23 in Drumbullion, Killashandra, County Cavan (June 6, 1841) — home & workshop of literate master cartmaker and £10 freeholder Richard Hicks (b. c. 1791).',
    docId: 'doc-ai-drumbullion-1841',
    kindLabel: '1841 Drumbullion Homestead',
  },
  'ann-hicks-cavan': {
    imageUrl: './docs/tree/ulster-thatched-cottage.jpg',
    caption: 'Drumbullion House 23 in Killashandra, County Cavan — where literate Ulster matriarch Ann Hicks (b. c. 1796, m. 1817) raised the four emigrant Hicks brothers.',
    docId: 'doc-cavan-1841-census-drumbullion',
    kindLabel: '1841 Census Matriarch',
  },
  'john-hicks-sr-drumbullion': {
    imageUrl: './docs/tree/cavan-farnham-estate.jpg',
    caption: 'Farnham Estate in County Cavan — landlord seat of Drumbullion where 5th-great-grandfather John Hix Snr. (c. 1760–1840) executed his Dec. 1, 1838 two-lives lease (NLI MS 41,131/11).',
    docId: 'doc-farnham-1838-drumbullion-lease',
    kindLabel: '1838 Farnham Estate',
  },
  'john-hicks-drumbullion-jr': {
    imageUrl: './docs/tree/cavan-lough-oughter.jpg',
    caption: 'Killashandra’s Lough Oughter & Drumbullion farm country — House 22 farmstead of John Hicks Jr. (b. c. 1805), grantee of the 1838 Drumbullion two-lives lease.',
    docId: 'doc-farnham-1838-drumbullion-lease',
    kindLabel: 'Drumbullion House 22',
  },
  'elizabeth-hicks-mccormick': {
    imageUrl: './docs/tree/ulster-spinning-wheel.jpg',
    caption: 'Drumbullion House 25, Killashandra — cottage of Elizabeth (Hicks) McCormick (b. c. 1807) and shoemaker John McCormick where 80-year-old father John Hix Sr. died in 1840.',
    docId: 'doc-cavan-1841-census-drumbullion',
    kindLabel: 'Drumbullion House 25',
  },
  'william-hicks-salisbury': {
    imageUrl: './docs/tree/ai-castle-garden-packet-1851.jpg',
    caption: 'Enumerated at age 13 in Drumbullion House 23 on June 6, 1841, William Hicks (1828–1908) crossed the Atlantic alongside brothers James B., Robert Sr., and Samuel to Salisbury, N.Y.',
    docId: 'doc-ai-castle-garden-1851',
    kindLabel: 'Cavan → Salisbury',
  },
  'john-hickes-kilkannan': {
    imageUrl: './docs/tree/cavan-belturbet-erne.jpg',
    caption: 'Upper River Erne corridor near Kilkannan & Belturbet, County Cavan — seat of John Hickes of Kilkannan, gentleman (1707 Prerogative Court Will).',
    docId: 'doc-cavan-1707-kilkannan-will',
    kindLabel: '1707 Cavan Estate',
  },
  'william-cassidy': {
    imageUrl: './docs/tree/cavan-killeshandra.jpg',
    caption: 'Killeshandra, County Cavan — where William Cassidy held land in Drumconlester (Sheet 19) and his daughter Mary Anne married Robert Hicks in 1849.',
    docId: 'doc-cavan-killeshandra',
    kindLabel: 'County Cavan Parish',
  },
  'james-b-hicks': {
    imageUrl: './docs/tree/civil-war-16th-ny-artillery.jpg',
    caption: '16th New York Heavy Artillery soldier — Union Civil War regiment of Robert Hicks Sr.’s older Irish-born brother Pvt. James B. Hicks (1813–1891).',
    docId: 'doc-civil-war-16th-ny',
    kindLabel: '16th N.Y. Artillery',
  },
  'christopher-hicks': {
    imageUrl: './docs/tree/irish-famine-emigrants.jpg',
    caption: 'Born in County Cavan c. 1849–50 during the Great Irish Famine, eldest son Christopher Hicks crossed the Atlantic as a toddler to Herkimer County.',
    docId: 'doc-irish-famine-1849',
    kindLabel: '1849 Famine Exodus',
  },
  'samuel-hicks': {
    imageUrl: './docs/tree/cavan-killeshandra.jpg',
    caption: 'County Cavan, Ireland → Stratford, N.Y. — Irish-born brother Samuel Hicks (1828–1905), who named his son John Richard Hicks after father Richard Hicks.',
    docId: 'doc-cavan-killeshandra',
    kindLabel: 'Cavan → Stratford',
  },
  'seward-hicks': {
    imageUrl: './docs/tree/syracuse-erie-canal.jpg',
    caption: 'Clinton Square & Erie Canal hub in Syracuse, N.Y. — where Seward Bliss Hicks married Abbie Wood Teeple on June 15, 1918.',
    docId: 'doc-photo-syracuse',
    kindLabel: 'Syracuse Landmark',
  },
  'abbie-teeple': {
    imageUrl: './docs/tree/syracuse-erie-canal.jpg',
    caption: 'Historic downtown Syracuse, N.Y. — home of Abbie Wood (Teeple) Hicks (1891–1940) and Seward Bliss Hicks.',
    docId: 'doc-photo-syracuse',
    kindLabel: 'Syracuse Landmark',
  },
  'william-muller': {
    imageUrl: './docs/tree/syracuse-erie-canal.jpg',
    caption: 'Syracuse, Onondaga Co., N.Y. — lifelong hometown of William Peter Muller (1884–1975) and Frances Isabel Call.',
    docId: 'doc-photo-syracuse',
    kindLabel: 'Syracuse Landmark',
  },
  'frances-call': {
    imageUrl: './docs/tree/erie-canal-locks-historic.jpg',
    caption: 'Upstate New York’s Erie Canal corridor linking the Call, Buell, and Muller families into Syracuse.',
    docId: 'doc-photo-erie-canal',
    kindLabel: 'Upstate NY Landmark',
  },
  'robert-h-hicks': {
    imageUrl: './docs/tree/salisbury-bridge-1875.jpg',
    caption: '1875 Salisbury Center Covered Bridge over Spruce Creek — steps from Postmaster Robert H. Hicks’s general store.',
    docId: 'doc-photo-salisbury-bridge',
    kindLabel: '1875 Village Landmark',
  },
  'ina-bliss': {
    imageUrl: './docs/tree/salisbury-bridge-1875.jpg',
    caption: '1875 Salisbury Center Covered Bridge — built by Ina Bliss’s uncle Alvah Hopson while her father Samuel L. Bliss was Highway Commissioner.',
    docId: 'doc-photo-salisbury-bridge',
    kindLabel: '1875 Family Landmark',
  },
  'robert-hicks-sr': {
    imageUrl: './docs/tree/herkimer-1893-part2-p243-hicks.jpg',
    caption: '1893 History of Herkimer County (Part II, p. 243) documenting Robert Hicks Sr. & son Robert H. Hicks in Norway and Salisbury.',
    docId: 'doc-herkimer-1893-bio',
    kindLabel: '1893 Primary Scan',
  },
  'mary-cassidy': {
    imageUrl: './docs/tree/herkimer-little-falls.jpg',
    caption: '19th-century stone canal mill at Little Falls, Herkimer Co. — where daughter Emma Ann’s 1888 marriage recorded Mary Ann Cassidy’s maiden name.',
    docId: 'doc-photo-little-falls',
    kindLabel: 'Herkimer Co. Landmark',
  },
  'samuel-l-bliss': {
    imageUrl: './docs/tree/salisbury-bridge-1875.jpg',
    caption: 'Salisbury Center’s 1875 Covered Bridge — built during Lt. Samuel L. Bliss’s 13-year tenure as Salisbury Commissioner of Highways.',
    docId: 'doc-photo-salisbury-bridge',
    kindLabel: '1875 Family Landmark',
  },
  'sarah-dockstader': {
    imageUrl: './docs/tree/herkimer-little-falls.jpg',
    caption: 'Mohawk Valley stone mill at Little Falls, just west of Sarah (Dockstader) Bliss’s 1821 birthplace in Oppenheim.',
    docId: 'doc-photo-little-falls',
    kindLabel: 'Mohawk Valley Landmark',
  },
  'jacob-bliss': {
    imageUrl: './docs/tree/bliss-1881-p202-jacob.jpg',
    caption: '1881 Bliss Genealogy (p. 202) recounting how Jacob Bliss cleared four acres of forest in four months to earn his "freedom job."',
    docId: 'doc-bliss-1881-jacob',
    kindLabel: '1881 Primary Scan',
  },
  'levi-bliss': {
    imageUrl: './docs/tree/washington-delaware-1776.jpg',
    caption: '1776 Winter Campaign — Pvt. Levi Bliss served in Col. Christopher Lippitt’s Rhode Island Regiment attached to Washington’s Continental Army.',
    docId: 'doc-art-washington-delaware',
    kindLabel: 'Rev. War Plate',
  },
  'william-spencer': {
    imageUrl: './docs/tree/honington-warwickshire.jpg',
    caption: 'Honington on the River Stour, Warwickshire, England — 1832 birthplace of Syracuse immigrant William Spencer.',
    docId: 'doc-photo-honington',
    kindLabel: 'English Parish Photo',
  },
  'sarah-jutton': {
    imageUrl: './docs/tree/honington-warwickshire.jpg',
    caption: 'Warwickshire countryside in provincial England — homeland of William Spencer and fellow English immigrant Sarah Jutton.',
    docId: 'doc-photo-honington',
    kindLabel: 'English Homeland',
  },
  'sarah-spencer': {
    imageUrl: './docs/tree/honington-warwickshire.jpg',
    caption: 'Honington, Warwickshire — English parish roots of Sarah A. (Spencer) Muller’s parents William Spencer and Sarah Jutton.',
    docId: 'doc-photo-honington',
    kindLabel: 'Ancestral Parish',
  },
  'clara-buell': {
    imageUrl: './docs/tree/erie-canal-locks-historic.jpg',
    caption: 'Historic Erie Canal waterway in Upstate New York — Clara Estelle Buell was born along the canal at Lyons, Wayne County, in 1851.',
    docId: 'doc-photo-erie-canal',
    kindLabel: 'Erie Canal Photo',
  },
  'john-h-buell': {
    imageUrl: './docs/tree/erie-canal-locks-historic.jpg',
    caption: 'Erie Canal navigation channel that drew John H. Buell from Truxton to the thriving canal port of Lyons, N.Y.',
    docId: 'doc-photo-erie-canal',
    kindLabel: 'Erie Canal Photo',
  },
  'samuel-buell': {
    imageUrl: './docs/tree/tambora-1816-winter.jpg',
    caption: '1816 "Year Without a Summer" volcanic cold anomaly endured on the Buell, Call, and Bliss hill farms in Upstate New York.',
    docId: 'doc-art-tambora-1816',
    kindLabel: 'Historical Climate Map',
  },
  'abial-dunham-sr': {
    imageUrl: './docs/tree/mass-revwar-dunham.jpg',
    caption: 'Amos Doolittle’s Dec. 1775 copperplate engraving of the April 19, 1775 Lexington Alarm — when Drummer Abial Dunham marched from Attleborough.',
    docId: 'doc-mass-soldiers-dunham',
    kindLabel: '1775 Engraving',
  },
  'abial-dunham-jr': {
    imageUrl: './docs/tree/mass-revwar-dunham.jpg',
    caption: '1775 Lexington Alarm plate commemorating the Attleborough militia company in which his father Abial Dunham Sr. served as Drummer.',
    docId: 'doc-mass-soldiers-dunham',
    kindLabel: '1775 Engraving',
  },
  'polly-dunham': {
    imageUrl: './docs/tree/mass-revwar-dunham.jpg',
    caption: 'Granddaughter of Lexington Alarm Drummer Abial Dunham Sr., carrying the Dunham line to Truxton, Cortland Co., N.Y.',
    docId: 'doc-mass-soldiers-dunham',
    kindLabel: '1775 Heritage Plate',
  },
  'stoddard-totman': {
    imageUrl: './docs/tree/washington-delaware-1776.jpg',
    caption: 'Revolutionary War campaign era of Plymouth-born patriot Pvt. Stoddard Totman (1756–1845).',
    docId: 'doc-art-washington-delaware',
    kindLabel: 'Rev. War Plate',
  },
  'john-blodgett': {
    imageUrl: './docs/tree/washington-delaware-1776.jpg',
    caption: 'Revolutionary War era of Capt. John Blodgett (1733–1813), husband of Pilgrim Pastor John Robinson’s descendant Irena Robinson.',
    docId: 'doc-art-washington-delaware',
    kindLabel: 'Rev. War Plate',
  },
  'gov-william-bradford': {
    imageUrl: './docs/tree/bradford-statue-plymouth.jpg',
    caption: 'Governor William Bradford (1590–1657) — 1620 Mayflower Compact signer, 30-term Governor of Plymouth Colony, and author of Of Plimoth Plantation.',
    docId: 'doc-photo-bradford-portrait',
    kindLabel: 'Governor Portrait',
  },
  'william-bradford-jr': {
    imageUrl: './docs/tree/bradford-burial-hill.jpg',
    caption: 'Burial Hill, Plymouth — resting place of Gov. William Bradford and Plymouth military commander Maj. William Bradford Jr. (1624–1704).',
    docId: 'doc-photo-bradford-grave',
    kindLabel: 'Burial Hill Monument',
  },
  'hannah-bradford': {
    imageUrl: './docs/tree/bradford-burial-hill.jpg',
    caption: 'Bradford Monument on Burial Hill, Plymouth — memorializing Hannah (Bradford) Ripley’s grandfather Gov. William Bradford.',
    docId: 'doc-photo-bradford-grave',
    kindLabel: 'Plymouth Monument',
  },
  'john-robinson-leiden': {
    imageUrl: './docs/tree/john-robinson-leiden.jpg',
    caption: 'Pastor John Robinson (1576–1625) kneeling in prayer on the Speedwell deck at Delfshaven, July 1620 (U.S. Capitol Rotunda).',
    docId: 'doc-photo-robinson-prayer',
    kindLabel: 'Historical Painting',
  },
  'isaac-robinson': {
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    caption: 'The Gothic Pieterskerk in Leiden, Holland — childhood parish of Leiden-born Plymouth settler Isaac Robinson (1610–1704).',
    docId: 'doc-photo-leiden-pieterskerk',
    kindLabel: 'Leiden Landmark',
  },
  'john-howland': {
    imageUrl: './docs/tree/howland-house-1667.jpg',
    caption: 'The 1667 Jabez Howland House in Plymouth — the last standing house in Plymouth walked in by Mayflower passengers John & Elizabeth Howland.',
    docId: 'doc-photo-howland-house',
    kindLabel: '1667 Standing House',
  },
  'elizabeth-tilley': {
    imageUrl: './docs/tree/howland-house-1667.jpg',
    caption: '1667 Jabez Howland House, Plymouth — winter residence of Mayflower survivor Elizabeth (Tilley) Howland (1607–1687) and John Howland.',
    docId: 'doc-photo-howland-house',
    kindLabel: '1667 Standing House',
  },
  'hannah-howland': {
    imageUrl: './docs/tree/howland-house-1667.jpg',
    caption: '1667 Howland House in Plymouth — family home of Hannah (Howland) Bosworth’s brother Jabez and parents John & Elizabeth Howland.',
    docId: 'doc-photo-howland-house',
    kindLabel: '1667 Family House',
  },
  'jonathan-bosworth-jr': {
    imageUrl: './docs/tree/king-philips-war-1675.jpg',
    caption: 'King Philip’s War (1675–76), which broke out directly in Jonathan Bosworth Jr. and Hannah Howland’s frontier town of Swansea.',
    docId: 'doc-art-king-philips-war',
    kindLabel: '1675 Frontier Plate',
  },
  'john-tilley': {
    imageUrl: './docs/tree/plymouth-rock-canopy.jpg',
    caption: 'Plymouth Rock (1620) below Coles Hill, where Mayflower Compact signer John Tilley and wife Joan Hurst Tilley were buried in the first winter.',
    docId: 'doc-photo-plymouth-rock',
    kindLabel: '1620 Landing Site',
  },
  'joan-hurst-tilley': {
    imageUrl: './docs/tree/plymouth-rock-canopy.jpg',
    caption: 'Plymouth Harbor shore below Coles Hill, resting place of 1620 Mayflower passengers Joan (Hurst) Tilley and John Tilley.',
    docId: 'doc-photo-plymouth-rock',
    kindLabel: '1620 Landing Site',
  },
  'francis-cooke': {
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    caption: 'Pieterskerk in Leiden, Holland — where Walloon-affiliated woolcomber & Mayflower Compact signer Francis Cooke lived before sailing in 1620.',
    docId: 'doc-photo-leiden-pieterskerk',
    kindLabel: 'Leiden Landmark',
  },
  'mary-cooke': {
    imageUrl: './docs/tree/king-philips-war-1675.jpg',
    caption: 'King Philip’s War era — Mary (Cooke) Tomson and husband Lt. John Tomson held the fortified Tomson Garrison at Middleborough.',
    docId: 'doc-art-king-philips-war',
    kindLabel: 'Colonial Plate',
  },
  'stephen-hopkins': {
    imageUrl: './docs/tree/jamestown-1609-fort.jpg',
    caption: 'Jamestown’s 1609–10 "Starving Time" — survived by Sea Venture castaway Stephen Hopkins ten years before he signed the Mayflower Compact.',
    docId: 'doc-art-starving-time',
    kindLabel: '1610 Jamestown Plate',
  },
  'constance-hopkins': {
    imageUrl: './docs/tree/mayflower-harbor-1882.jpg',
    caption: 'The Mayflower in Plymouth Harbor (1620) — crossed by fourteen-year-old Constance Hopkins alongside her father Stephen Hopkins.',
    docId: 'doc-art-mayflower-harbor',
    kindLabel: '1620 Voyage Painting',
  },
  'thomas-rogers-mayflower': {
    imageUrl: './docs/tree/bradford-passengers-ms.jpg',
    caption: 'Signing of the Mayflower Compact (Nov. 11, 1620) — signed by Leiden camlet merchant Thomas Rogers alongside his 17-year-old son Joseph.',
    docId: 'doc-bradford-passengers',
    kindLabel: '1620 Compact Plate',
  },
  'joseph-rogers': {
    imageUrl: './docs/tree/mayflower-harbor-1882.jpg',
    caption: 'The Mayflower anchored in Plymouth Harbor (1620–21), aboard which 17-year-old Lt. Joseph Rogers survived the first winter.',
    docId: 'doc-art-mayflower-harbor',
    kindLabel: '1620 Voyage Painting',
  },
  'thomas-bliss-rehoboth': {
    imageUrl: './docs/tree/pilgrims-going-to-church.jpg',
    caption: 'Early Plymouth Colony & Rehoboth settlement era of 1638 immigrant blacksmith and 1643 Rehoboth founder Thomas Bliss.',
    docId: 'doc-art-pilgrims-church',
    kindLabel: 'Colonial Painting',
  },
  'jonathan-bliss': {
    imageUrl: './docs/tree/king-philips-war-1675.jpg',
    caption: 'King Philip’s War (1675–76) in Rehoboth, Plymouth Colony, where town way-warden Jonathan Bliss maintained his smithy and homestead.',
    docId: 'doc-art-king-philips-war',
    kindLabel: '1675 Frontier Plate',
  },
}

/** Returns true when an image/document is an AI-generated historical or editorial illustration (never true for archival photos, scans, or SVG transcriptions). */
export function isAiGeneratedVisual(
  imageUrl?: string | null,
  docId?: string | null,
  repository?: string | null
): boolean {
  const u = (imageUrl ?? '').toLowerCase()
  const id = (docId ?? '').toLowerCase()
  const rep = (repository ?? '').toLowerCase()
  if (u.endsWith('.svg')) return false
  return (
    u.includes('/portraits/') ||
    u.includes('/summary-art/') ||
    u.includes('/ai-') ||
    id.startsWith('doc-ai-') ||
    id.startsWith('doc-bespoke-portrait-') ||
    id.startsWith('doc-summary-art-') ||
    id.startsWith('doc-art-timeline-') ||
    id.startsWith('doc-art-summary-') ||
    id.startsWith('doc-art-cp-') ||
    rep.includes('commissioned') ||
    rep.includes('historical reconstruction')
  )
}

let _docByIdMap: Map<string, ArchivalDoc> | null = null
let _docsByPersonMap: Map<string, ArchivalDoc[]> | null = null
const _personVisualCache = new Map<string, PersonVisual>()

function ensureDocIndexes(): {
  byId: Map<string, ArchivalDoc>
  byPerson: Map<string, ArchivalDoc[]>
} {
  if (!_docByIdMap || !_docsByPersonMap) {
    const byId = new Map<string, ArchivalDoc>()
    const byPerson = new Map<string, ArchivalDoc[]>()
    for (let i = 0; i < ARCHIVAL_DOCS.length; i++) {
      const d = ARCHIVAL_DOCS[i]
      if (!byId.has(d.id)) byId.set(d.id, d)
      const pids = d.relatedPersonIds
      if (pids) {
        for (let j = 0; j < pids.length; j++) {
          const pid = pids[j]
          let arr = byPerson.get(pid)
          if (!arr) {
            arr = []
            byPerson.set(pid, arr)
          }
          arr.push(d)
        }
      }
    }
    _docByIdMap = byId
    _docsByPersonMap = byPerson
  }
  return { byId: _docByIdMap, byPerson: _docsByPersonMap }
}

/** O(1) lookup of an ArchivalDoc by ID (avoids linear scans across ~2,000 archival items). */
export function getArchivalDocById(docId: string): ArchivalDoc | undefined {
  return ensureDocIndexes().byId.get(docId)
}

/** O(1)-indexed retrieval of all ArchivalDocs linked to a person (honoring `docIds` priority order first). */
export function getArchivalDocsForPerson(personId: string, preferredDocIds?: string[]): ArchivalDoc[] {
  const { byId, byPerson } = ensureDocIndexes()
  const list: ArchivalDoc[] = []
  const seen = new Set<string>()
  if (preferredDocIds) {
    for (let i = 0; i < preferredDocIds.length; i++) {
      const d = byId.get(preferredDocIds[i])
      if (d && !seen.has(d.id)) {
        list.push(d)
        seen.add(d.id)
      }
    }
  }
  const linked = byPerson.get(personId)
  if (linked) {
    for (let i = 0; i < linked.length; i++) {
      const d = linked[i]
      if (!seen.has(d.id)) {
        list.push(d)
        seen.add(d.id)
      }
    }
  }
  return list
}

/** Resolve a rich historical photograph, portrait, landmark, or scan for every ancestor in the 17-generation tree (O(1) cached). */
export function getPersonVisual(personId: string, branch: BranchKey, gen: number): PersonVisual {
  const cached = _personVisualCache.get(personId)
  if (cached) return cached

  const resolved = computePersonVisualUncached(personId, branch, gen)
  _personVisualCache.set(personId, resolved)
  return resolved
}

function computePersonVisualUncached(personId: string, branch: BranchKey, gen: number): PersonVisual {
  // #1 Priority: Verified real human photographs & authentic historical portrait likenesses
  const realPortrait = REAL_PERSON_PORTRAITS[personId]
  if (realPortrait) return realPortrait

  // #2 Priority: Bespoke period copperplate/watercolor portraits (with AI fine-print label)
  const bespoke = BESPOKE_PORTRAITS[personId]
  if (bespoke) return bespoke

  const direct = PERSON_VISUALS[personId]
  if (direct) return direct

  const linkedDocs = ensureDocIndexes().byPerson.get(personId) ?? []
  const realPhotoDoc = linkedDocs.find(
    (d) =>
      Boolean(d.imageUrl) &&
      !d.imageUrl!.endsWith('.svg') &&
      !d.id.startsWith('doc-ia-')
  )
  if (realPhotoDoc && realPhotoDoc.imageUrl) {
    return {
      imageUrl: realPhotoDoc.imageUrl,
      caption: realPhotoDoc.summary,
      docId: realPhotoDoc.id,
      kindLabel:
        realPhotoDoc.mediaKind === 'artwork'
          ? 'Historical Plate'
          : realPhotoDoc.mediaKind === 'landmark'
            ? 'Ancestral Landmark'
            : 'Archival Photograph',
    }
  }

  const anyRealImgDoc = linkedDocs.find(
    (d) =>
      Boolean(d.imageUrl) &&
      !d.imageUrl!.endsWith('.svg')
  )
  if (anyRealImgDoc && anyRealImgDoc.imageUrl) {
    return {
      imageUrl: anyRealImgDoc.imageUrl,
      caption: anyRealImgDoc.summary,
      docId: anyRealImgDoc.id,
      kindLabel: 'Digitized Volume Plate',
    }
  }

  if (branch === 'gerding') {
    if (gen <= 1) {
      return {
        imageUrl: './docs/tree/mizzou-francis-quadrangle.jpg',
        caption: 'Columbia & Lee’s Summit, Missouri — modern home of the Gerding–Hicks branch.',
        docId: 'doc-mizzou-columns',
        kindLabel: 'Missouri Heritage',
      }
    }
    if (gen >= 5) {
      return {
        imageUrl: './docs/tree/missouri-rhineland-hermann.jpg',
        caption: 'Missouri’s 19th-century German Rhineland valley in Franklin and Warren Counties.',
        docId: 'doc-missouri-rhineland',
        kindLabel: 'Missouri Rhineland',
      }
    }
    return {
      imageUrl: './docs/tree/boonville-missouri-river.jpg',
      caption: 'New Franklin and Boonville on the Missouri River — Howard & Cooper County heartland of the Gerding and Biesemeyer families.',
      docId: 'doc-boonville-missouri',
      kindLabel: 'Boonville Heritage',
    }
  }
  if (branch === 'kimbrell' || branch === 'holt') {
    return {
      imageUrl: './docs/tree/lafayette-courthouse-in.jpg',
      caption: 'West-Central Indiana & Wabash Valley civic landmark representing the Kimbrell, Pittser, Holt, and Leeper Hoosier branches.',
      docId: 'doc-photo-lafayette-courthouse',
      kindLabel: 'Indiana Heritage',
    }
  }
  if (branch === 'teeple') {
    return {
      imageUrl: './docs/tree/syracuse-erie-canal.jpg',
      caption: 'Upstate New York & Syracuse Erie Canal corridor of the Teeple and Wood families.',
      docId: 'doc-photo-syracuse',
      kindLabel: 'Upstate NY Heritage',
    }
  }
  if (branch === 'bliss') {
    if (gen >= 10) {
      return {
        imageUrl: './docs/tree/pilgrims-going-to-church.jpg',
        caption: 'Colonial New England frontier era of the Rehoboth Bliss blacksmith lineage.',
        docId: 'doc-art-pilgrims-church',
        kindLabel: 'Colonial Era',
      }
    }
    return {
      imageUrl: './docs/tree/salisbury-bridge-1875.jpg',
      caption: '1875 Salisbury Center Covered Bridge in the Herkimer County homeland of the Bliss and Hicks families.',
      docId: 'doc-photo-salisbury-bridge',
      kindLabel: 'Salisbury Landmark',
    }
  }
  if (branch === 'mayflower') {
    if (gen <= 7) {
      return {
        imageUrl: './docs/tree/erie-canal-locks-historic.jpg',
        caption: 'Upstate New York canal and Cortland/Onondaga County era of the Call, Buell, Bosworth, and Muller families.',
        docId: 'doc-photo-erie-canal',
        kindLabel: 'Upstate NY Era',
      }
    }
    return {
      imageUrl: './docs/tree/howland-house-1667.jpg',
      caption: '1667 Jabez Howland House in Plymouth Colony — ancestral New England landscape of the Pilgrim branches.',
      docId: 'doc-photo-howland-house',
      kindLabel: 'Plymouth Landmark',
    }
  }

  return {
    imageUrl: './docs/tree/salisbury-bridge-1875.jpg',
    caption: 'Salisbury Center in Herkimer County, New York — ancestral village of the paternal Hicks merchant line.',
    docId: 'doc-photo-salisbury-bridge',
    kindLabel: 'Herkimer Co. Heritage',
  }
}
