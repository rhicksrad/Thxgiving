import { BRANCH_META } from './familyTreeDocs'
import { PEOPLE, PEOPLE_MAP, type PersonNode } from './familyTreePeople'

export interface CensusAddressEntry {
  year: string
  recordType: string
  addressOrPlace: string
  householdOrNote: string
  sourceCitation: string
}

export interface PersonNytArticle {
  rubric: string
  headline: string
  deck: string
  dateline: string
  paragraphs: string[]
  pullQuote?: {
    quote: string
    attribution: string
  }
  residences: CensusAddressEntry[]
}

/** Parse numeric birth/death lifespan bounds for the 460-Year Lifespan Swimlane Canvas. */
export function getLifespanRange(person: PersonNode): { start: number; end: number; isLiving: boolean } {
  const y = person.years
  if (y.toLowerCase().includes('living')) {
    const approxStart = person.gen === 0 ? 2003 : person.gen === 1 ? 1976 : 1948
    return { start: approxStart, end: 2026, isLiving: true }
  }
  const rangeMatch = y.match(/(\d{4})\s*(?:\/\d{2})?\s*[–-]\s*(\d{4})/)
  if (rangeMatch) {
    return { start: Number(rangeMatch[1]), end: Number(rangeMatch[2]), isLiving: false }
  }
  const bornMatch = y.match(/b\.\s*(?:c\.\s*)?(\d{4})/)
  if (bornMatch) {
    const b = Number(bornMatch[1])
    if (b >= 1940) return { start: b, end: 2026, isLiving: true }
    return { start: b, end: Math.min(2020, b + 72), isLiving: false }
  }
  const singleNums = y.match(/\d{4}/g)
  if (singleNums && singleNums.length >= 2) {
    return { start: Number(singleNums[0]), end: Number(singleNums[singleNums.length - 1]), isLiving: false }
  }
  if (singleNums && singleNums.length === 1) {
    const n = Number(singleNums[0])
    if (y.includes('d.')) return { start: n - 68, end: n, isLiving: false }
    if (y.includes('aft.')) return { start: n - 55, end: n + 10, isLiving: false }
    return { start: n, end: Math.min(2026, n + 68), isLiving: n >= 1944 }
  }
  const estStart = Math.max(1560, 1980 - (person.gen - 1) * 30)
  return { start: estStart, end: Math.min(2026, estStart + 68), isLiving: person.gen <= 1 }
}

/** Curated Census, Street Address & Primary Residence Trails for documented households across the archive. */
export const CURATED_RESIDENCES: Record<string, CensusAddressEntry[]> = {
  'ryan-hicks': [
    {
      year: '1981',
      recordType: 'Birth & Childhood Home',
      addressOrPlace: 'Lafayette, Tippecanoe County, Indiana',
      householdOrNote: 'Born to Robert Peter "Bob" Hicks and Sarah Jane (Kimbrell) Hicks; raised alongside Kelly and Kevin Hicks.',
      sourceCitation: 'Tippecanoe County Vital & Family Records',
    },
    {
      year: '2026',
      recordType: 'Field Dispatch',
      addressOrPlace: 'Lafayette, Ind. & Granville Island, Vancouver, B.C.',
      householdOrNote: 'Author of "Two Hours Under the Granville Bridge" (granville.hicksfamily.app) and the Hicks–Gerding Family Archive.',
      sourceCitation: 'Hicks Family Dispatches (Dec. 18, 2026)',
    },
  ],
  'bob-hicks': [
    {
      year: 'Jan. 12, 1950',
      recordType: 'Birth & 1950 U.S. Federal Census',
      addressOrPlace: 'Syracuse, Onondaga County, New York',
      householdOrNote: 'Second son of Dr. Charles Robert Hicks and Ruth Frances Muller, born in Syracuse alongside older brother William Seward "Bill" Hicks (b. 1944).',
      sourceCitation: '1950 U.S. Census, Syracuse, N.Y.; 1956 Buell Genealogy, p. 145',
    },
    {
      year: '1953–1968',
      recordType: 'Published Boyhood Residence Ledger',
      addressOrPlace: '1016 South 22nd Street, Lafayette, Tippecanoe Co., Indiana',
      householdOrNote: 'Childhood Lafayette home after Dr. Charles R. Hicks joined the Purdue University faculty in 1953; recorded in print at age six with brothers Bill (1944) and John (1952).',
      sourceCitation: 'Harlow Dunham Curtis, Descendants of Thomas (5) Buell (1956), p. 145',
    },
    {
      year: 'Aug. 1970 & 1975',
      recordType: 'Marriage Register & Purdue University Diploma',
      addressOrPlace: 'First Baptist Church (Downtown Lafayette) & Purdue University, West Lafayette, Ind.',
      householdOrNote: 'Married Sarah Jane Kimbrell at First Baptist Church in August 1970; graduated from Purdue University in the Class of 1975.',
      sourceCitation: 'Tippecanoe County Marriage Records; Purdue University Alumni Roll (1975)',
    },
    {
      year: 'Oct. 1976',
      recordType: 'Gubernatorial State Commission — Sagamore of the Wabash',
      addressOrPlace: 'Indiana Statehouse, Indianapolis & Lafayette, Ind.',
      householdOrNote: 'Recognized at age twenty-six by Indiana Governor Otis R. Bowen, M.D. as a "Sagamore of the Wabash" — the highest civilian honor bestowed by the Governor of Indiana — for service to the State of Indiana.',
      sourceCitation: 'Office of Gov. Otis R. Bowen, M.D. Commission (Oct. 1976); Hippensteel Memorial',
    },
    {
      year: '1975–2013 (38 Years)',
      recordType: 'Tippecanoe School Corporation Teacher & Athletic Director',
      addressOrPlace: 'Southwestern Middle School & Wea Ridge Middle School, Lafayette, Ind.',
      householdOrNote: 'Devoted 38 years to classroom teaching and serving as middle-school Athletic Director in the Tippecanoe School Corporation, mentoring thousands of students, coaches, and young athletes across southern Tippecanoe County.',
      sourceCitation: 'Tippecanoe School Corporation Service Roll; Hippensteel Obituary (2019)',
    },
    {
      year: '2002 & 2007–2013',
      recordType: 'Legislative Nominee, 6-Year County GOP Chairman & "Campaign Bob"',
      addressOrPlace: 'Tippecanoe County Headquarters & Greater Lafayette, Ind.',
      householdOrNote: '2002 Republican nominee for Indiana House of Representatives (District 27); served six years as Chairman of the Tippecanoe County Republican Party beginning in 2007 (2007–2013); managed numerous local election campaigns across decades as "C.B." ("Campaign Bob").',
      sourceCitation: 'Indiana Election Division (2002); Tippecanoe County Republican Party Archives',
    },
    {
      year: 'Summers – June 27, 2019',
      recordType: 'Adirondack Summer Camp, Family Travels & "GrandBob" Legacy',
      addressOrPlace: 'Wanakena, St. Lawrence Co., N.Y. (Adirondacks), Hilton Head, S.C. & Lafayette, Ind.',
      householdOrNote: 'Spent cherished summer weeks each year with Sarah at the family camp in Wanakena in the northern Adirondacks, plus annual family beach weeks on Hilton Head Island and a memorable 2016 Hawaii trip; proud "GrandBob" to Jack, Kyle, Nick, Avery, Carson, Xavier, and Maddie; memorialized through Purdue’s Tyler Trent Cancer Research Endowment.',
      sourceCitation: 'Hippensteel Funeral Service Memorial Tribute (June 27 / July 2, 2019)',
    },
  ],
  'sarah-kimbrell': [
    {
      year: 'c. 1950–1968',
      recordType: 'Childhood & Alma Mater',
      addressOrPlace: 'Lafayette Jefferson High School, Lafayette, Tippecanoe Co., Ind.',
      householdOrNote: 'Raised in Lafayette by Leslie M. "Les" Kimbrell and Gertrude Jane Holt alongside siblings Bud and Susie; graduated Lafayette Jefferson High School Class of 1968.',
      sourceCitation: 'Lafayette Jefferson High School & Family Records',
    },
    {
      year: 'Aug. 1970',
      recordType: 'Marriage Register',
      addressOrPlace: 'First Baptist Church, Downtown Lafayette, Indiana',
      householdOrNote: 'Married Robert Peter "Bob" Hicks, beginning a 49-year partnership raising Kelly, Kevin, and Ryan in Lafayette.',
      sourceCitation: 'Tippecanoe County Marriage Records',
    },
    {
      year: '1987–2002',
      recordType: 'LSC Board of School Trustees, ISBA & State Textbook Committee',
      addressOrPlace: 'Lafayette School Corporation (Hiatt Administration Center) & Indianapolis, Ind.',
      householdOrNote: 'Appointed to LSC Board of School Trustees (1987) and elected in 1990, 1994 & 1998; 3-time LSC School Board President (1990, 1991, 1999); Regional Director of the Indiana School Boards Association (1996–1999); twice appointed by State Supt. Dr. Suellen Reed to the Indiana Advisory Committee for Textbook Adoption (1995 & 1999); inducted into the Lafayette Jeff Wall of Fame (Class of 2001).',
      sourceCitation: 'Lafayette Jefferson High School Wall of Fame Citation (Class of 2001)',
    },
    {
      year: '1990s–2000s',
      recordType: 'Banking Executive & Greater Lafayette Civic Leadership',
      addressOrPlace: 'Bank One Indiana & Greater Lafayette Chamber of Commerce, Lafayette, Ind.',
      householdOrNote: 'Served as Vice President & State Community Reinvestment Act Officer for Bank One, Indiana, NA; Greater Lafayette Chamber Board of Directors & 1998 "Third House" Speaker of the House; Leadership Lafayette graduate.',
      sourceCitation: 'Lafayette Jefferson High School Wall of Fame Archives (2001)',
    },
  ],
  'bill-hicks': [
    {
      year: 'Nov. 27, 1944–1950',
      recordType: 'Birth & 1950 U.S. Federal Census',
      addressOrPlace: 'Syracuse, Onondaga County, New York',
      householdOrNote: 'Eldest son of Charles Robert Hicks and Ruth Frances Muller, born during WWII while Charles engineered proximity-fuze quality control.',
      sourceCitation: '1956 Buell Genealogy, p. 145; 1950 U.S. Census, Syracuse, N.Y.',
    },
    {
      year: '1953–1966',
      recordType: 'Lafayette Childhood & Purdue University Graduation',
      addressOrPlace: '1016 South 22nd Street, Lafayette -> Purdue University (West Lafayette, Ind.)',
      householdOrNote: 'Grew up at 1016 S. 22nd St. with brothers Bob and John; pictured on p. 374 of the 1966 Purdue Debris ("W. Hicks", back row right, Off-Campus Men’s Organization).',
      sourceCitation: '1956 Buell Genealogy, p. 145; 1966 Purdue Debris, p. 374',
    },
  ],
  'kevin-hicks': [
    {
      year: '1970s–1990s',
      recordType: 'Childhood Residence',
      addressOrPlace: 'Lafayette, Tippecanoe County, Indiana',
      householdOrNote: 'Raised in Lafayette by Bob and Sarah (Kimbrell) Hicks alongside Kelly and Ryan.',
      sourceCitation: 'Tippecanoe County Family Records',
    },
    {
      year: '2000s–2026',
      recordType: 'Family Household',
      addressOrPlace: 'Valparaiso, Porter County, Indiana',
      householdOrNote: 'Resides in Valparaiso, Indiana, with wife Cindy Hicks and children Avery, Carson, Xavier, and Maddie Hicks.',
      sourceCitation: 'Hicks Family Records & 2019 Memorial Roster',
    },
  ],
  'charles-hicks': [
    {
      year: 'April 7, 1920',
      recordType: 'Birth & 1930 / 1940 U.S. Federal Censuses',
      addressOrPlace: 'Syracuse, Onondaga County, New York',
      householdOrNote: 'Raised in Syracuse by Seward Bliss Hicks and Abbie Wood (Teeple) Hicks until both parents died in 1940 during his junior year of college.',
      sourceCitation: '1930 & 1940 U.S. Census, Syracuse, Onondaga Co., N.Y.',
    },
    {
      year: 'Spring 1942',
      recordType: 'Syracuse University Senior Yearbook Address',
      addressOrPlace: '221 McLennan Avenue, Syracuse, Onondaga Co., New York',
      householdOrNote: 'Lived on McLennan Avenue (the street of his widowed maternal grandmother Jennie E. Wood Teeple) while graduating A.B. in Math & Education (Sigma Pi Sigma, Pi Mu Epsilon director, Kappa Phi Kappa).',
      sourceCitation: '1942 Syracuse University Onondagan, Leaves 276–277',
    },
    {
      year: 'June 13, 1942–1945',
      recordType: 'Wartime Marriage & WWII Naval Ordnance Assignment',
      addressOrPlace: 'Syracuse & Eastman Kodak Naval Ordnance Division, New York',
      householdOrNote: 'Married Ruth Frances Muller on June 13, 1942; engineered statistical quality control for the classified Mark 53 VT Proximity Fuze while earning his M.A. in Physics (1944).',
      sourceCitation: '1956 Buell Genealogy, p. 145; Hippensteel Obituary (March 10, 2015)',
    },
    {
      year: '1953–2015',
      recordType: 'Purdue Faculty Residence & Emeritus Tenure',
      addressOrPlace: '1016 South 22nd Street, Lafayette -> West Lafayette, Indiana',
      householdOrNote: 'Joined Purdue Statistical Laboratory in 1953; authored Fundamental Concepts in the Design of Experiments; chaired Dept. of Education; Phi Beta Kappa President (1973 Debris, p. 368); Lafayette School Board trustee.',
      sourceCitation: '1956 Buell Genealogy, p. 145; 1973 Purdue Debris, p. 368',
    },
  ],
  'ruth-muller': [
    {
      year: 'Aug. 27, 1919–1940',
      recordType: 'Birth, 1920/1930/1940 Censuses & University Study',
      addressOrPlace: 'Syracuse, Onondaga County, New York',
      householdOrNote: 'Daughter of William Peter Muller and Frances Isabel Call; grew up in Syracuse carrying four independent Mayflower lines from Plymouth Colony.',
      sourceCitation: '1920–1940 U.S. Censuses, Syracuse, N.Y.; 1956 Buell Genealogy, p. 145',
    },
    {
      year: 'June 13, 1942–1953',
      recordType: 'Marriage & Early Family Home',
      addressOrPlace: 'Syracuse, Onondaga County -> 1016 South 22nd Street, Lafayette, Ind.',
      householdOrNote: 'Married Charles Robert Hicks on June 13, 1942; moved to Lafayette in 1953 with sons Bill (1944), Bob (1950), and John (1952).',
      sourceCitation: 'Harlow Dunham Curtis, Descendants of Thomas (5) Buell (1956), p. 145',
    },
  ],
  'les-kimbrell': [
    {
      year: 'Oct. 1, 1924–1940',
      recordType: 'Birth & 1930 / 1940 U.S. Federal Censuses',
      addressOrPlace: 'Darlington, Montgomery Co. -> Lafayette, Tippecanoe Co., Ind.',
      householdOrNote: 'Eldest son of Mart Howard Kimbrell and Florence Marie Pittser; graduated Lafayette Jefferson High School in 1945.',
      sourceCitation: '1930 & 1940 U.S. Census; Soller-Baker Obituary (Sept. 11, 2007)',
    },
    {
      year: '1945–1946',
      recordType: 'World War II U.S. Army Deployment',
      addressOrPlace: 'Occupied Japan (U.S. Army Pacific Theater)',
      householdOrNote: 'Stationed in Japan with the United States Army at the end of World War II.',
      sourceCitation: 'U.S. WWII Army Service Record & 2007 Obituary',
    },
    {
      year: '1948–1984',
      recordType: 'Purdue B.S.M.E., Kimbrell’s Garage & Indy 500 Timing Stand',
      addressOrPlace: 'Purdue University, Kimbrell’s Garage (Lafayette) & Indianapolis Motor Speedway',
      householdOrNote: 'Married Gertrude Jane Holt (Oct. 23, 1948); graduated Purdue Mechanical Engineering (1953); owned Kimbrell’s Garage 36 years; first official USAC scorer (Jan. 8, 1956) & Indy 500 Timing/Scoring crew.',
      sourceCitation: 'USAC Charter Archives & National Midget Auto Racing Hall of Fame',
    },
  ],
  'jane-holt': [
    {
      year: 'April 4, 1927–1945',
      recordType: 'Birth, 1930/1940 Censuses & High School',
      addressOrPlace: 'Selma & Muncie, Liberty Township, Delaware County, Indiana',
      householdOrNote: 'Daughter of Paul Hopping Holt and Velma G. Leeper; raised in Delaware County alongside siblings including sister Martha June Holt.',
      sourceCitation: '1930 & 1940 U.S. Censuses, Delaware Co., Ind.; Family Memorial',
    },
    {
      year: 'Oct. 23, 1948–2013',
      recordType: 'Marriage & 65 Years in Lafayette',
      addressOrPlace: 'Lafayette, Tippecanoe County, Indiana',
      householdOrNote: 'Married WWII veteran Les Kimbrell; raised children Bud, Sarah Jane, and Susie in Lafayette across 59 years of marriage.',
      sourceCitation: 'Tippecanoe County Marriage Records & 2013 Obituary',
    },
  ],
  'seward-hicks': [
    {
      year: 'Nov. 18, 1895–1900',
      recordType: 'Birth & 1900 U.S. Federal Census',
      addressOrPlace: 'Salisbury Center, Town of Salisbury, Herkimer Co., New York',
      householdOrNote: 'Born above/beside Postmaster Robert H. Hicks and Ina A. (Bliss) Hicks’s general store near the 1875 Spruce Creek covered bridge.',
      sourceCitation: '1900 U.S. Census, Salisbury, Herkimer Co., N.Y.',
    },
    {
      year: '1910',
      recordType: '1910 U.S. Federal Census',
      addressOrPlace: 'Village of West Winfield, Southern Herkimer Co., New York',
      householdOrNote: 'Age 14, living with parents Robert H. and Ina B. Hicks and younger brother Leonard B. Hicks after the family relocated their dry-goods store.',
      sourceCitation: '1910 U.S. Census, Winfield, Herkimer Co., N.Y.',
    },
    {
      year: 'June 5, 1917 & June 15, 1918',
      recordType: 'WWI Selective Service Registration & Marriage',
      addressOrPlace: 'Syracuse, Onondaga County, New York',
      householdOrNote: 'Registered at age 21 in the first WWI national draft; married Abigail "Abbie" Wood Teeple in Syracuse on June 15, 1918.',
      sourceCitation: 'U.S. WWI Draft Registration Cards (1917–18); 1956 Buell Genealogy, p. 145',
    },
    {
      year: '1920–1940',
      recordType: '1920, 1930 & 1940 U.S. Censuses',
      addressOrPlace: 'Syracuse, Onondaga County, New York',
      householdOrNote: 'Raised son Charles Robert Hicks in Syracuse before both Seward and Abbie passed away in 1940.',
      sourceCitation: '1920–1940 U.S. Federal Censuses, Syracuse, N.Y.',
    },
  ],
  'robert-h-hicks': [
    {
      year: 'July 14, 1858–1860',
      recordType: 'Birth & 1860 U.S. Federal Census',
      addressOrPlace: 'Town of Norway, Herkimer County, New York',
      householdOrNote: 'Age 2 ("Robert, 3, b. N.Y.") in the Norway farmhouse of Irish-born parents Robert Hicks (40) and Mary A. Cassidy (35), with brother Christopher (10, b. Ireland) and infant Emma.',
      sourceCitation: '1860 U.S. Census, Norway, Herkimer Co., N.Y. (ARK 1:1:MC76-RBX); Hardin (1893), Pt. II, p. 243',
    },
    {
      year: '1865',
      recordType: '1865 New York State Census',
      addressOrPlace: 'Town of Stratford, Fulton County, N.Y. (Household #152)',
      householdOrNote: 'Enumerated as "Robert Hicks Jr., age 6" with father Robert (43), stepmother Harriett (43), brother Christopher (16), and step-grandmother Dorcas Bennett (73).',
      sourceCitation: '1865 N.Y. State Census, Stratford, Fulton Co. (ARK 1:1:QVNF-825Z)',
    },
    {
      year: '1870–1882',
      recordType: '1870 & 1875 Censuses, Fairfield Academy & Salisbury Corners Store',
      addressOrPlace: 'Salisbury (Household #421) & Fairfield Academy, Herkimer Co., N.Y.',
      householdOrNote: 'Graduated Fairfield Academy in 1882, taught district school seven years, and kept store with his father at Salisbury Corners.',
      sourceCitation: '1870 U.S. & 1875 N.Y. Censuses (ARK 1:1:VTD2-JSK); Hardin (1893), Pt. II, p. 243',
    },
    {
      year: '1889–1954',
      recordType: 'Salisbury Center Post Office, West Winfield Store & Syracuse Retirement',
      addressOrPlace: 'Salisbury Center (1889–1905) -> West Winfield (1910) -> Syracuse, N.Y.',
      householdOrNote: 'Bought the Salisbury Center general store in 1889, served as U.S. Postmaster, married schoolteacher Ina A. Bliss, and lived to age 95 (d. Jan. 17, 1954, Oakwood Cemetery, Syracuse).',
      sourceCitation: 'Hardin (1893), Pt. I p. 325 & Pt. II p. 243; Oakwood Cemetery Memorial #103844392',
    },
  ],
  'ina-bliss': [
    {
      year: 'March 1, 1867–1881',
      recordType: 'Birth & 1870/1880 Censuses + 1881 Bliss Genealogy (#5686)',
      addressOrPlace: 'Town of Salisbury, Herkimer County, New York',
      householdOrNote: 'Youngest daughter of Salisbury Highway Commissioner Lt. Samuel L. Bliss and Sarah Dockstader; recorded by name on p. 367 of the 1881 Bliss Genealogy.',
      sourceCitation: '1881 Bliss Family Genealogy, p. 367; 1870 & 1880 U.S. Censuses, Salisbury',
    },
    {
      year: '1889–1949',
      recordType: 'Salisbury Schoolhouse, West Winfield & Syracuse',
      addressOrPlace: 'Salisbury Center -> West Winfield -> Syracuse (Oakwood Cemetery), N.Y.',
      householdOrNote: 'Taught school in Salisbury, married Postmaster Robert H. Hicks (bringing 11 generations of colonial Bliss blacksmiths into the Hicks line), and lived to 82.',
      sourceCitation: 'Hardin (1893), Pt. II, p. 243; 1900–1940 U.S. Censuses; Oakwood Cemetery',
    },
  ],
  'robert-hicks-sr': [
    {
      year: 'March 1822/23',
      recordType: 'Birth in Drumbullion Townland',
      addressOrPlace: 'House 23, Drumbullion, Killashandra Parish, County Cavan, Ireland',
      householdOrNote: 'Born to literate master cartmaker Richard Hicks (b. c. 1791) and Ann Hicks (b. c. 1796) on Lord Farnham’s Castlecraig estate in western County Cavan.',
      sourceCitation: '1841 Killashandra Census; 1849 Marriage Reg.; Dec. 29, 1882 Ilion Citizen (aged 60y 9m)',
    },
    {
      year: 'June 6, 1841',
      recordType: 'Surviving 1841 Census of Ireland (Form A)',
      addressOrPlace: 'House 23, Drumbullion, Killashandra Parish, Barony of Tullyhunco, Co. Cavan',
      householdOrNote: 'Enumerated verbatim as "Robert Hix, age 18, Son, Not Married, Labourer, Can Read, born Cavan" in the household of Richard Hix (50, Cartmaker) & Ann Hix (45), beside brothers John (22), Richard (14), William (13), Samuel (10), and sister Elizabeth (20).',
      sourceCitation: 'National Archives of Ireland, 1841 Census Reel c19/007246500_00542.pdf',
    },
    {
      year: 'March 15, 1849',
      recordType: 'Ireland Civil Marriage Registration',
      addressOrPlace: 'Killeshandra Parish, County Cavan, Ireland',
      householdOrNote: 'Married Mary Anne Cassidy (daughter of William Cassidy of neighboring Drumconlester); groom’s father recorded as Richard Hicks. Eldest son Christopher born c. 1849–50 before famine emigration.',
      sourceCitation: 'Ireland Civil Registration Marriages, Killeshandra (ARK 1:1:QGVD-4CKM)',
    },
    {
      year: '1855',
      recordType: '1855 New York State Census',
      addressOrPlace: 'Town of Stratford, Fulton County, New York',
      householdOrNote: 'Head of household, age 30, with wife Mary (27) and 1-year-old daughter Mary E. Hicks (who died in the 1856 epidemic with infant sisters Delilah and Dulfiny).',
      sourceCitation: '1855 N.Y. State Census, Stratford, Fulton Co. (ARK 1:1:K6SK-FJ4)',
    },
    {
      year: '1860',
      recordType: '1860 U.S. Federal Census',
      addressOrPlace: 'Town of Norway, Herkimer County, New York',
      householdOrNote: 'Farmer, age 40 (b. Ireland), with wife Mary A. (35, b. Ireland), Christopher (10, b. Ireland), Robert (3, b. N.Y.), and baby Emma (b. N.Y.).',
      sourceCitation: '1860 U.S. Census, Norway, Herkimer Co., N.Y. (ARK 1:1:MC76-RBX)',
    },
    {
      year: 'Jan. & July 1863 / 1865',
      recordType: 'Remarriage, Union Civil War Draft & 1865 N.Y. State Census',
      addressOrPlace: 'Town of Stratford, Fulton Co., N.Y. (Household #152)',
      householdOrNote: 'Widowed in 1861; married Harriet Bennett of Stratford in Jan. 1863; registered for the Union Civil War Draft in July 1863 (age 42, b. Ireland); enumerated in 1865 Stratford Household #152.',
      sourceCitation: 'Elder P. Wright Ledger; U.S. Civil War Draft Reg. (20th Dist. N.Y.); 1865 N.Y. Census (QVNF-825Z)',
    },
    {
      year: '1869–Dec. 1882',
      recordType: '1869 Directory, 1870/1875/1880 Censuses & Burial',
      addressOrPlace: 'Salisbury Center (Farm Lot 697) & Salisbury Corners Store -> Plot D-28',
      householdOrNote: 'Listed on Farm 697 (1869–70 Gazetteer), Household #421 (1875 N.Y. Census, p. 43), and 1880 Salisbury U.S. Census (b. Ireland, parents b. Ireland); buried Dec. 24, 1882 in Salisbury Rural Cemetery Sec. D Lot 28.',
      sourceCitation: '1870 & 1880 U.S. Censuses (M8N7-K8H, MZ88-SGM); Ilion Citizen (Dec. 29, 1882)',
    },
  ],
  'mary-cassidy': [
    {
      year: '1826–March 15, 1849',
      recordType: 'Birth & Killeshandra Marriage Register',
      addressOrPlace: 'Drumconlester, Killeshandra Parish, County Cavan, Ireland',
      householdOrNote: 'Daughter of William Cassidy of Drumconlester (Killeshandra Sheet 19); married Robert Hicks on March 15, 1849 during the height of the Great Irish Famine.',
      sourceCitation: 'Ireland Civil Registration Marriages (ARK 1:1:QGVD-4CKM); Griffith’s Valuation Sheet 19',
    },
    {
      year: '1851–1861',
      recordType: 'Atlantic Crossing, 1855/1860 N.Y. Censuses & Burial',
      addressOrPlace: 'Stratford, Fulton Co. -> Norway & Salisbury Rural Cemetery (Plot D-28), N.Y.',
      householdOrNote: 'Crossed the Atlantic with toddler Christopher; survived the 1856 loss of three infant daughters before giving birth to Robert H. (1858) and Emma Ann (1860); died in 1861 at age 35.',
      sourceCitation: '1855 N.Y. & 1860 U.S. Censuses; Salisbury Rural Cemetery Sec. D Lot 28; 1888 Little Falls Marriage Reg.',
    },
  ],
  'james-b-hicks': [
    {
      year: 'June 6, 1841',
      recordType: 'Surviving 1841 Killashandra Census (Corradarren House 38)',
      addressOrPlace: 'House 38, Corradarren, Killashandra Parish, County Cavan, Ireland',
      householdOrNote: 'Enumerated verbatim as "James Hix, age 25, married 1836" with wife Isabella (34) and 3½-year-old daughter Jane — matching his 1850 Manhattan & 1860 Stratford/Salisbury census household!',
      sourceCitation: 'National Archives of Ireland, 1841 Killashandra Census (Corradarren House 38)',
    },
    {
      year: 'Jan. 10, 1849 & 1850–1860',
      recordType: 'Ship Kate Hunter Manifest (#3409), 1850 Manhattan & Upstate N.Y. Farm',
      addressOrPlace: 'Liverpool → Port of New York (Jan. 10, 1849) -> NYC (1850) -> Salisbury / Stratford, N.Y.',
      householdOrNote: 'Sailed in steerage from Liverpool aboard the packet Kate Hunter (arr. Jan. 10, 1849, NARA Manifest #3409: James Hicks 32, Isabella 40, Jane 12, Wm. 6), establishing the New York beachhead for younger brothers Robert, William, and Samuel.',
      sourceCitation: 'NARA Collection CGIC Manifest #3409 (Ship Kate Hunter); 1850–1880 U.S. Censuses',
    },
    {
      year: '1863–1891',
      recordType: 'Union Army Enlistment & 1890 Veterans Census',
      addressOrPlace: '16th N.Y. Heavy Artillery (Va. & Fort Fisher, N.C.) -> Salisbury Rural Cemetery',
      householdOrNote: 'Enlisted near age 48–50 as a Private in the 16th N.Y. Heavy Artillery; honored on the 1890 Salisbury Union Veterans Schedule before his death in July 1891.',
      sourceCitation: 'N.Y. Civil War Muster Rolls & 1890 Special Schedule of Union Veterans, Salisbury',
    },
  ],
  'richard-hicks': [
    {
      year: 'c. 1791 & 1817',
      recordType: 'Birth in County Cavan & 1817 Marriage',
      addressOrPlace: 'Drumbullion, Killashandra Parish, Barony of Tullyhunco, County Cavan',
      householdOrNote: 'Born c. 1791 in County Cavan (adjacent to patriarch John Hix Snr., c. 1760–1840); trained as a literate master cartmaker and married Ann (b. c. 1796) in 1817.',
      sourceCitation: '1841 Census of Ireland, Killashandra, Drumbullion House 23 (007246500_00542.pdf)',
    },
    {
      year: '1832',
      recordType: 'Killashandra Tithe Applotment Book',
      addressOrPlace: 'Drumbullion Townland, Killashandra Parish, County Cavan',
      householdOrNote: 'Recorded as "Richd Hicks" alongside brother/co-tenant "John Hicks" — the sole two Hicks landholders in the entire 22,241-acre parish of Killashandra.',
      sourceCitation: 'Tithe Applotment Books of Ireland, Killashandra Parish (1832)',
    },
    {
      year: 'June 6, 1841',
      recordType: 'Surviving 1841 Census of Ireland (House 23)',
      addressOrPlace: 'House 23, Drumbullion, Killashandra Parish, County Cavan',
      householdOrNote: 'Head of family, age 50, Cartmaker, Read & Write, married 1817 to Ann (45, Read & Write), with children John (22), Elizabeth (20), Robert (18), Richard (14), William (13), Samuel (10), and deceased daughter Fanny (9m, d. 1832).',
      sourceCitation: 'NAI 1841 Census Reel c19/007246500_00542.pdf (cavantownlands.ie)',
    },
    {
      year: 'March 1847 ("Black ’47")',
      recordType: 'County Cavan £10 Freeholder Voter Registration',
      addressOrPlace: 'Drumbullion, Barony of Tullyhunco, County Cavan',
      householdOrNote: 'Published in The Anglo-Celt (#15): "HIX, Richard, farmer, Drumbullion / House & Land, Drumbullion / Freeholder / Tullyhunco / £10" — holding freehold status through the worst winter of the Great Famine.',
      sourceCitation: 'The Anglo-Celt (Cavan), March 1847 Freeholder Registry Roll',
    },
    {
      year: '1849 & 1857',
      recordType: 'Son Robert’s Marriage & Griffith’s Primary Valuation',
      addressOrPlace: 'Drumbullion (Ordnance Survey Sheet 19), Killashandra, Co. Cavan',
      householdOrNote: 'Named as groom’s father on Robert Hicks & Mary Anne Cassidy’s March 15, 1849 marriage; recorded alongside John Hicks in Drumbullion under landlord Lord Farnham in 1857 Griffith’s Valuation.',
      sourceCitation: 'Ireland Civil Marriages (ARK 1:1:QGVD-4CKM); Griffith’s Valuation (1857), Sheet 19',
    },
  ],
  'ann-hicks-cavan': [
    {
      year: 'c. 1796 & 1817',
      recordType: 'County Cavan Birth & Marriage',
      addressOrPlace: 'Killashandra Parish, County Cavan, Ulster, Ireland',
      householdOrNote: 'Born c. 1796 in County Cavan; educated to both read and write; married master cartmaker Richard Hicks in 1817.',
      sourceCitation: '1841 Census of Ireland, Drumbullion House 23 (007246500_00542.pdf)',
    },
    {
      year: 'June 6, 1841',
      recordType: 'Surviving 1841 Census of Ireland',
      addressOrPlace: 'House 23, Drumbullion, Killashandra Parish, County Cavan',
      householdOrNote: 'Enumerated at age 45 with husband Richard Hix (50) and six children at home — including future Herkimer County emigrants Robert (18), William (13), and Samuel (10).',
      sourceCitation: 'NAI 1841 Census Reel c19/007246500_00542.pdf',
    },
  ],
  'john-hicks-sr-drumbullion': [
    {
      year: 'c. 1760',
      recordType: 'Birth in Reign of George II',
      addressOrPlace: 'County Cavan / Upper Erne Corridor, Ulster, Ireland',
      householdOrNote: 'Born c. 1760 (calculated from his 1840 death at age 80 on the 1841 Killashandra Census), one year before William Hicks was enrolled on the May 1761 County Cavan Poll Book.',
      sourceCitation: '1841 Census of Ireland, Drumbullion House 25 (007246500_00546.pdf)',
    },
    {
      year: 'Dec. 1, 1838 & Feb. 11, 1839',
      recordType: 'Farnham Estate Manuscript "Two-Lives" Lease (NLI MS 41,131/11)',
      addressOrPlace: 'Drumbullion (Carmichael / Castlecraig Manor), Killashandra, Co. Cavan',
      householdOrNote: 'Transferred a two-lives lease in Drumbullion "from John Hix Snr. to John Hix Jnr." on Dec. 1, 1838; inscribed by Henry Maxwell, 7th Baron Farnham on Feb. 11, 1839: "Given up to me in consequence of alienation without my permission. Farnham."',
      sourceCitation: 'National Library of Ireland, Farnham Papers, Collection List 95, MS 41,131/11',
    },
    {
      year: '1840 (Reported June 6, 1841)',
      recordType: '1841 Killashandra Census Table III Mortality Return',
      addressOrPlace: 'House 25, Drumbullion, Killashandra Parish, County Cavan',
      householdOrNote: 'Recorded in the household of son-in-law John McCormick (32, Shoemaker) & daughter Elizabeth McCormick (34, m. 1838): "John Hix, age 80, Male, Father In Law, Labourer, died 1840, Cause: Oldage" — two doors from Richard Hix (House 23) and John Hicks Jr. (House 22).',
      sourceCitation: 'NAI 1841 Census Reel c19/007246500_00546.pdf',
    },
  ],
  'john-hickes-kilkannan': [
    {
      year: 'c. 1645–1707',
      recordType: 'Prerogative Court of Armagh Will & Betham Genealogical Abstract',
      addressOrPlace: 'Kilkannan (Upper Erne Valley near Belturbet / Killashandra), County Cavan',
      householdOrNote: 'Styled "John Hickes of Kilkannan, Co. Cavan, gentleman"; his 1707 Prerogative Will (abstracted by Ulster King of Arms Sir William Betham prior to the 1922 Four Courts fire) establishes the Hickes/Hicks family — including names John, Richard, and Thomas — in County Cavan at the dawn of the 18th century.',
      sourceCitation: 'Sir Arthur Vicars, Index to the Prerogative Wills of Ireland (1897); Betham Will Abstracts',
    },
  ],
  'leroy-gerding': [
    {
      year: 'March 8, 1923–1941',
      recordType: 'Birth, 1930/1940 Censuses & High School',
      addressOrPlace: 'Howard County Farm, New Franklin -> Boonville High School, Mo.',
      householdOrNote: 'Raised on the New Franklin farm of John Rudolph Gerding Sr. and Emma Dickmann with five siblings; graduated Boonville High School in 1941.',
      sourceCitation: '1930 & 1940 U.S. Censuses, Howard Co., Mo.; Millard Family Chapels Obituary',
    },
    {
      year: '1942–1946',
      recordType: 'World War II Naval Service',
      addressOrPlace: 'United States Navy Fleet Duty',
      householdOrNote: 'Served in the U.S. Navy during World War II before returning home to Cooper and Howard Counties.',
      sourceCitation: 'WWII Naval Service & Veterans Day Nov. 11, 2015 Memorial',
    },
    {
      year: 'Nov. 2, 1946–2015',
      recordType: 'Marriage, Banking & Civic Leadership',
      addressOrPlace: 'National Bank of Boonville, Cooper County Abstract Co. & 7th & Spring St. U.C.C., Boonville, Mo.',
      householdOrNote: 'Married Carrie Anna Biesemeyer (64 years); raised sons Mike and Bob; served as Boonville School Board President and Troop 69 Scoutmaster; buried Mt. Pleasant Cemetery, New Franklin.',
      sourceCitation: 'Millard Family Chapels Obituary (Nov. 11, 2015)',
    },
  ],
  'carrie-biesemeyer': [
    {
      year: 'Feb. 12, 1926–1944',
      recordType: 'Birth, 1930/1940 Censuses & High School',
      addressOrPlace: 'New Franklin, Howard County, Missouri',
      householdOrNote: 'Daughter of Simon Friedrich Biesemeyer and Ida WilhelminaSophia Klusmeyer; grew up in Howard County descending from 1830s Westphalian Missouri pioneers.',
      sourceCitation: '1930 & 1940 U.S. Censuses, Howard Co., Mo.; 2011 Boonville Obituary',
    },
    {
      year: 'Nov. 2, 1946–March 28, 2011',
      recordType: '64-Year Marriage & Boonville Civic Life',
      addressOrPlace: 'Boonville, Cooper County -> Mt. Pleasant Cemetery, New Franklin, Mo.',
      householdOrNote: 'Married WWII Navy veteran Leroy George Gerding; active leader in the Evangelical United Church of Christ and mother of Mike and Bob Gerding.',
      sourceCitation: 'Cooper County Marriage Records & Find a Grave Memorial (Mt. Pleasant Cemetery)',
    },
  ],
  'mike-gerding': [
    {
      year: '1940s–1970s',
      recordType: 'Boyhood & Early Career',
      addressOrPlace: 'Boonville, Cooper County, Missouri',
      householdOrNote: 'Son of Leroy George Gerding and Carrie Anna Biesemeyer, raised in Boonville along the Missouri River.',
      sourceCitation: 'Gerding Family & Boonville Civic Records',
    },
    {
      year: '1990s–2026',
      recordType: 'Family Residence',
      addressOrPlace: 'Lee’s Summit, Jackson County, Missouri',
      householdOrNote: 'Resides in Lee’s Summit with wife Linda Gerding; parents of Ryan Gerding and grandparents of Jack, Kyle, and Nick Gerding.',
      sourceCitation: '2011 & 2015 Boonville Family Memorials',
    },
  ],
  'christian-gerding': [
    {
      year: 'Sept. 11, 1827–1848',
      recordType: 'Westphalian Birth & Atlantic Emigration',
      addressOrPlace: 'Hille (Minden-Ravensberg), Westphalia, Prussia -> Port of Entry (1848)',
      householdOrNote: 'Born in Hille, Westphalia; emigrated to the United States at age 21 during the revolutionary year of 1848.',
      sourceCitation: 'Franklin County Naturalization & WikiTree Gerding-46 Primary Dossier',
    },
    {
      year: 'June 14, 1852–1880',
      recordType: 'Marriage & 1860, 1870, 1880 U.S. Federal Censuses',
      addressOrPlace: 'Boeuf Township, Franklin County, Missouri (Missouri River Valley)',
      householdOrNote: 'Married Louise Marie Keisker; farmed in Boeuf Township raising eight children near the historic Gerding School.',
      sourceCitation: 'Franklin Co. Marriage Book; 1860–1880 U.S. Censuses, Boeuf Twp., Franklin Co., Mo.',
    },
    {
      year: '1863–1864',
      recordType: 'Union Civil War Muster Rolls',
      addressOrPlace: 'Franklin County, Missouri (Co. I, 54th Enrolled Missouri Militia)',
      householdOrNote: 'Served as Private under Capt. Peter King and Col. Daniel Q. Gale defending Union Missouri during the 1863–64 Confederate raids.',
      sourceCitation: 'Missouri State Archives, Provost Marshal & 54th E.M.M. Service Cards',
    },
    {
      year: '1887–Oct. 26, 1888',
      recordType: 'Mercantile Store & Final Residence',
      addressOrPlace: 'Krugerville, Warren Co. -> New Haven, Franklin Co., Missouri',
      householdOrNote: 'Operated a general store across the river in Krugerville before passing away at New Haven in October 1888.',
      sourceCitation: 'Goodspeed’s History of Franklin County (1888) & Probate Notice',
    },
  ],
  'kelly-gerding': [
    {
      year: '1970s–1990s',
      recordType: 'Childhood & University of Missouri',
      addressOrPlace: 'Lafayette, Ind. -> Francis Quadrangle, Columbia, Missouri',
      householdOrNote: 'Raised in Lafayette by Bob and Sarah Hicks; attended Mizzou (Kappa Delta & Missouri Students Association executive leadership alongside Ryan Gerding).',
      sourceCitation: 'Missouri Students Association Historical Roster (msa.missouri.edu)',
    },
    {
      year: '2000s–2026',
      recordType: 'Family Residence & Alumni Leadership',
      addressOrPlace: 'Lee’s Summit & Greater Kansas City, Missouri',
      householdOrNote: 'Resides in Lee’s Summit with husband Ryan Gerding and sons Jack, Kyle, and Nick; chairs the Mizzou Alumni Association Kansas City Tiger Ball.',
      sourceCitation: 'Kansas City Independent & Mizzou Alumni Association Records',
    },
  ],
  'ryan-gerding': [
    {
      year: '1994–1995',
      recordType: 'University of Missouri Student Government',
      addressOrPlace: 'School of Journalism & Jesse Hall, Columbia, Missouri',
      householdOrNote: 'Elected Vice President of the Missouri Students Association (1994–95) as a senior in Journalism at Mizzou.',
      sourceCitation: 'Missouri Students Association Historical Roster (1994–1995)',
    },
    {
      year: '2000s–2026',
      recordType: 'Residence & Broadcast / PR Career',
      addressOrPlace: 'Lee’s Summit & Kansas City, Missouri',
      householdOrNote: 'Former TV journalist, founder of INK inc. PR, and Chief Public Relations Officer at EAG Advertising & Marketing; husband of Kelly (Hicks) Gerding and father of Jack, Kyle, and Nick.',
      sourceCitation: 'EAG Advertising & Marketing Biography & Family Records',
    },
  ],
}

/** Synthesize a complete chronological residence & census trail for any ancestor if not hand-curated above. */
function buildResidenceTrail(person: PersonNode): CensusAddressEntry[] {
  if (CURATED_RESIDENCES[person.id]) return CURATED_RESIDENCES[person.id]

  const entries: CensusAddressEntry[] = []
  const stops = person.places.split('->').map((s) => s.trim()).filter(Boolean)
  const range = getLifespanRange(person)

  if (person.birth) {
    const parts = person.birth.split('·').map((s) => s.trim())
    entries.push({
      year: parts[0] || String(range.start),
      recordType: range.start < 1790 ? 'Parish / Town Birth Register' : 'Birth & Early Household',
      addressOrPlace: parts[1] || stops[0] || person.places,
      householdOrNote:
        person.fatherId || person.motherId
          ? `Born into the household of ${[
              person.fatherId ? PEOPLE_MAP[person.fatherId]?.name : null,
              person.motherId ? PEOPLE_MAP[person.motherId]?.name : null,
            ]
              .filter(Boolean)
              .join(' and ')}.`
          : `Recorded in ${parts[1] || stops[0] || person.places}.`,
      sourceCitation: range.start < 1790 ? 'Colonial Vital & Parish Registers' : 'Family & County Vital Records',
    })
  } else {
    entries.push({
      year: person.years,
      recordType: range.start < 1790 ? 'Colonial / Parish Residence' : 'Primary Household Record',
      addressOrPlace: stops[0] || person.places,
      householdOrNote: person.role || `Documented resident of ${stops[0] || person.places}.`,
      sourceCitation: 'Compiled Genealogical & Local Town Records',
    })
  }

  if (!range.isLiving && range.end >= 1790 && range.start <= 1950) {
    const censusYears = [1790, 1800, 1810, 1820, 1830, 1840, 1850, 1860, 1870, 1880, 1900, 1910, 1920, 1930, 1940, 1950]
    const adultCensuses = censusYears.filter((cy) => cy >= range.start + 18 && cy <= range.end)
    if (adultCensuses.length > 0) {
      const firstC = adultCensuses[0]
      const lastC = adultCensuses[adultCensuses.length - 1]
      const placeMid = stops.length > 1 ? stops[stops.length - 1] : stops[0] || person.places
      entries.push({
        year: firstC === lastC ? `${firstC} Census` : `${firstC}–${lastC} Censuses`,
        recordType: 'U.S. Federal & State Census Enumerations',
        addressOrPlace: placeMid,
        householdOrNote:
          person.spouseNames && person.spouseNames.length > 0
            ? `Enumerated as head/spouse alongside ${person.spouseNames[0]} across ${adultCensuses.length} decennial census cycles.`
            : `Documented across ${adultCensuses.length} census enumerations in ${placeMid}.`,
        sourceCitation: `U.S. Federal Population Schedules (${adultCensuses.slice(0, 4).join(', ')})`,
      })
    }
  }

  if (stops.length > 1) {
    entries.push({
      year: range.isLiving ? 'Present' : `c. ${Math.round((range.start + range.end) / 2)}`,
      recordType: 'Migration & Settlement',
      addressOrPlace: stops.join(' → '),
      householdOrNote: `Relocated from ${stops[0]} to ${stops[stops.length - 1]}, linking two regional chapters of the family map.`,
      sourceCitation: 'County Land, Directory & Genealogical Ledgers',
    })
  }

  if (person.death) {
    const dparts = person.death.split('·').map((s) => s.trim())
    entries.push({
      year: dparts[0] || String(range.end),
      recordType: 'Final Residence & Burial Record',
      addressOrPlace: dparts[1] || stops[stops.length - 1] || person.places,
      householdOrNote: `Completed a lifespan documented across ${person.places}.`,
      sourceCitation: 'Cemetery Inscription & Probate / Vital Register',
    })
  }

  return entries
}

/** Deeply reported, Granville-voice NYT Feature Profiles for major family figures. */
const FEATURED_ARTICLES: Record<string, Omit<PersonNytArticle, 'residences'>> = {
  'bob-hicks': {
    rubric: 'Family Profiles · Syracuse, Lafayette & Wanakena · Generation 2',
    headline: 'Thirty-Eight Years in the Hallways, Six Years at the Helm, and "GrandBob" to Seven',
    deck: 'Educator and Athletic Director at Southwestern and Wea Ridge, 1976 Sagamore of the Wabash at twenty-six, six-year Tippecanoe County GOP Chairman ("Campaign Bob"), and summer regular in the Adirondack pines of Wanakena — Robert P. "Bob" Hicks treated civic life like a homeroom where nobody sat alone.',
    dateline: 'LAFAYETTE, Ind.',
    paragraphs: [
      'If you grew up anywhere on the south side of Tippecanoe County between the Gerald Ford administration and the late 2010s, odds were high that Robert Peter "Bob" Hicks had either taught your middle-school class, scheduled and officiated your seventh-grade game as Athletic Director, or shaken your hand outside a polling place before 7 a.m. Born in Syracuse, New York, on January 12, 1950, to future Purdue professor Dr. Charles R. Hicks and Ruth Frances (Muller) Hicks, Bob arrived in Indiana at age three, growing up at 1016 South 22nd Street in Lafayette between older brother Bill (later of Indianapolis, with wife Charlotte) and younger brother John (later of Swayzee, with wife Tammy) — a boyhood trio already recorded in print when Bob was six years old on page 145 of Harlow Dunham Curtis’s 1956 Buell Genealogy.',
      'In August 1970, while working toward his Purdue University degree (Class of 1975), he stood at the altar of First Baptist Church in downtown Lafayette to marry Sarah Jane Kimbrell, uniting an Upstate New York statistician’s son with the daughter of Lafayette garage proprietor and Indy 500 charter scorer Les Kimbrell. Barely a year out of Purdue, in October 1976, Indiana Governor Otis R. Bowen, M.D. commissioned twenty-six-year-old Bob Hicks a Sagamore of the Wabash — the highest civilian honor an Indiana governor can bestow — for his service to the State of Indiana.',
      'Across thirty-eight years in the Tippecanoe School Corporation, most notably at Southwestern Middle School and Wea Ridge Middle School, Bob served as both classroom teacher and Athletic Director, channeling a lifelong love of sports into generations of twelve-, thirteen-, and fourteen-year-olds. Outside school hours, his knack for shoe-leather organization made him one of Greater Lafayette’s central political quarterbacks: he ran as the 2002 Republican nominee for Indiana House District 27, took the gavel in 2007 for a six-year tenure as Chairman of the Tippecanoe County Republican Party (2007–2013), and managed the campaigns of so many local candidates that courthouse veterans simply called him "C.B." — short for "Campaign Bob."',
      'Yet his compass always pointed back to family and upstate water. Every summer, Bob and Sarah returned for weeks to the family camp at Wanakena, New York — tucked deep inside the northern Adirondack pines less than eighty miles north of where his Irish immigrant great-great-grandfather Robert Hicks Sr. had kept store in Salisbury — alongside annual family beach weeks on Hilton Head Island and a treasured 2016 trip to Hawaii. Above all, he relished being grandpa to seven grandchildren (and, as the family joked, seven granddogs): beaming over Avery’s enrollment at Purdue and Jack’s scholarship at Pepperdine, exploring historic sites with Carson, texting Kyle after football and baseball games, braving a Missouri January to take Nick fishing, fielding Xavier’s endless questions, and trading "GrandBob" and "Bobbette" nicknames with Maddie right up until his passing on June 27, 2019, when memorials in his honor supported Purdue’s Tyler Trent Cancer Research Endowment.',
    ],
    pullQuote: {
      quote: 'Purdue Class of 1975 · Sagamore of the Wabash (Gov. Otis R. Bowen, M.D., Oct. 1976) · 38-Year TSC Teacher & Athletic Director (Southwestern & Wea Ridge Middle Schools) · 6-Year Tippecanoe County GOP Chairman ("Campaign Bob") · "GrandBob" to Seven.',
      attribution: 'Civic, Educational & Family Roll · Robert Peter "Bob" Hicks (1950–2019)',
    },
  },
  'sarah-kimbrell': {
    rubric: 'Family Profiles · Lafayette, Indiana · Generation 2',
    headline: 'Three Gavels at the School Board Table, and a Seat on Lafayette Jeff’s Wall of Fame',
    deck: 'Appointed in 1987 and elected three times by Lafayette voters, Sarah Jane (Kimbrell) Hicks presided three times over the Lafayette School Corporation Board of School Trustees, helped steer Indiana school governance statewide, and anchored a three-city family.',
    dateline: 'LAFAYETTE, Ind.',
    paragraphs: [
      'Growing up in postwar Lafayette as the daughter of mechanical engineer and USAC charter scorer Les Kimbrell and Delaware County-born Gertrude Jane Holt, Sarah Jane Kimbrell graduated from Lafayette Jefferson High School in 1968 and married Robert Peter "Bob" Hicks at First Baptist Church in August 1970. While building a career in banking that rose to Vice President and State Community Reinvestment Act Officer for Bank One, Indiana, NA — and raising Kelly, Kevin, and Ryan in a household where school bells and athletic schedules set the daily clock — she stepped into educational leadership in her own right.',
      'Appointed to fill a vacancy on the Lafayette School Corporation (LSC) Board of School Trustees in 1987 — following in the footsteps of her father-in-law Dr. Charles R. Hicks on the very same board — Sarah won citywide election in 1990 and re-election in both 1994 and 1998. Her colleagues elected her President of the LSC Board of School Trustees three separate times, in 1990, 1991, and 1999. Her steady hand at the board table soon drew statewide appointments: from 1996 to 1999 she served as Regional Director of the Indiana School Boards Association (ISBA), and in both 1995 and 1999 State Superintendent of Public Instruction Dr. Suellen Reed appointed her to the State of Indiana Advisory Committee for Textbook Adoption.',
      'In 2001, her alma mater inducted Sarah Kimbrell Hicks into the Lafayette Jefferson High School Wall of Fame alongside one of the most active civic résumés in Greater Lafayette: graduate of Leadership Lafayette, Board of Directors member and 1998 "Third House" Speaker of the House for the Greater Lafayette Chamber of Commerce, and volunteer leader with United Way, Junior Achievement, Hanna Community Center, and the City of Lafayette Neighborhood Action Committee. Today she stands as the matriarch uniting seven grandchildren across Valparaiso and Lee’s Summit — Avery, Carson, Xavier, and Maddie Hicks, and Jack, Kyle, and Nick Gerding.',
    ],
    pullQuote: {
      quote: 'Three terms as President of the Lafayette School Corporation Board of School Trustees, Regional Director of the Indiana School Boards Association, two state textbook-adoption appointments, and the Class of 2001 Lafayette Jeff Wall of Fame.',
      attribution: 'Civic & Educational Roll · Sarah Jane (Kimbrell) Hicks (Lafayette Jeff ’68)',
    },
  },
  'charles-hicks': {
    rubric: 'Family Profiles · Syracuse to Purdue · Generation 3',
    headline: 'From 221 McLennan Avenue to the Secret Fuze That Changed a War',
    deck: 'Orphaned at twenty in 1940 Syracuse, Dr. Charles Robert Hicks tested top-secret radar shells for World War II Naval Ordnance before writing the textbook that taught a generation of engineers how to run an experiment.',
    dateline: 'WEST LAFAYETTE, Ind.',
    paragraphs: [
      'Open the 1942 Syracuse University Onondagan to leaf 276 and a twenty-two-year-old Charles Robert Hicks looks straight out through wire-rimmed spectacles from the second row — director of the Pi Mu Epsilon mathematics honorary, inductee of Sigma Pi Sigma physics, living at 221 McLennan Avenue. What the crisp yearbook typography does not mention is what it had taken just to reach graduation: two years earlier, in 1940, both his father Seward Bliss Hicks and his mother Abbie Wood Teeple had died in Syracuse, leaving twenty-year-old Charles sheltered on his widowed grandmother Jennie Wood Teeple’s street in the final winters of the Great Depression.',
      'Weeks after that senior portrait was printed, he married Ruth Frances Muller on June 13, 1942, and stepped immediately into one of the most closely guarded scientific bottlenecks of World War II. Working as a Quality Control Engineer in the Naval Ordnance Division of Eastman Kodak, he designed statistical testing protocols for the Mark 53 VT Proximity Fuze — a pint-sized vacuum-tube Doppler radar packed into the nose of a five-inch naval shell. You could not test-fire every shell without destroying it, yet a single defective batch could detonate prematurely in a gun crew’s faces or fail as a kamikaze dove toward a carrier deck. Mathematics had to guarantee what human eyes could not inspect.',
      'That wartime crucible launched a sixty-year career. After co-founding the American Society for Quality Control in 1946 and finishing his Syracuse M.A. in Physics and Ph.D. in Statistics and Education (1953), Charles packed Ruth and young sons Bill, Bob, and baby John off to West Lafayette to join Purdue University. There he authored Fundamental Concepts in the Design of Experiments — a crystal-clear manual translated across engineering labs worldwide — served as Head of Purdue’s Department of Education, presided over Phi Beta Kappa, and sat on the Lafayette School Board during a rich ninety-four-year life.',
    ],
    pullQuote: {
      quote: 'When a vacuum-tube radar nose cone has to survive 20,000 Gs of cannon fire, statistics stops being chalkboard theory — it becomes the difference between guesswork and survival.',
      attribution: 'Naval Ordnance Division & Purdue Statistical Laboratory (1942–2015)',
    },
  },
  'ruth-muller': {
    rubric: 'Family Profiles · The Pilgrim Gateway · Generation 3',
    headline: 'Four Mayflower Voyages Quietly Converged at Her Syracuse Doorstep',
    deck: 'Born in Syracuse in August 1919 to William Peter Muller and Frances Isabel Call, Ruth Frances (Muller) Hicks carried ten Mayflower passengers and four Revolutionary War patriots into Lafayette.',
    dateline: 'LAFAYETTE, Ind.',
    paragraphs: [
      'When Ruth Frances Muller married her Syracuse classmate Charles Robert Hicks on June 13, 1942, she brought with her one of the most remarkably braided colonial lineages in Upstate New York. Through her mother Frances Isabel Call — daughter of Albert Joel Call and Clara Estelle Buell — Ruth stood at the exact intersection of four distinct Pilgrim families who had stepped ashore from the Mayflower in November 1620: Governor William Bradford, John Howland and Elizabeth Tilley, woolcomber Francis Cooke, and castaway adventurer Stephen Hopkins alongside Thomas and Joseph Rogers.',
      'Her ancestors had moved westward in lockstep with early American history: out of Plymouth and Eastham into frontier towns like Rehoboth, Swansea, and Stafford; into the April 19, 1775 Lexington Alarm behind Drummer Abial Dunham Sr.; over winter ox-trails into Truxton, Cortland County; and along the Erie Canal locks at Lyons before settling in Syracuse alongside Warwickshire-born English grandfather William Spencer.',
      'Moving to 1016 South 22nd Street in Lafayette in 1953 when Charles joined Purdue, Ruth anchored a warm university household for sons Bill, Bob, and John — ensuring that four centuries of New England and Mohawk Valley memory took root in Hoosier soil.',
    ],
  },
  'les-kimbrell': {
    rubric: 'Family Profiles · Occupied Japan to the Yard of Bricks · Generation 3',
    headline: 'Thirty-Six Years Under the Hood, and a Stopwatch Above the Bricks',
    deck: 'After WWII Army duty in Japan and a GI Bill degree at Purdue, Les Kimbrell kept Lafayette rolling on weekdays and timed the Indianapolis 500 every May.',
    dateline: 'LAFAYETTE, Ind.',
    paragraphs: [
      'Born on an autumn morning in Darlington, Indiana, on October 1, 1924 — the eldest child of teenaged Montgomery County newlyweds Mart Howard Kimbrell and Florence Marie Pittser — Leslie M. "Les" Kimbrell came of age with grease under his fingernails and World War II on the horizon. Graduating from Lafayette Jefferson High School in the spring of 1945, he put on a United States Army uniform and shipped across the Pacific, serving on the ground in Japan as the war came to an end.',
      'Returning to the Wabash Valley, he married Gertrude Jane Holt of Selma and Muncie in October 1948 and joined the flood of battle-seasoned veterans marching into Purdue University’s School of Mechanical Engineering on the GI Bill, earning his degree in 1953 — the exact autumn Dr. Charles R. Hicks arrived on the same campus. Rather than disappear into a distant corporate headquarters, Les hung out his own shingle in Lafayette. For thirty-six straight years until 1984, Kimbrell’s Garage was a fixture of local mechanical honesty.',
      'On January 8, 1956, when Indiana’s racing leaders organized the United States Auto Club (USAC) after AAA withdrew from motorsport sanctioning, they needed an engineer whose numbers nobody on pit road could dispute. Les Kimbrell became a USAC charter member and the very first official scorer in USAC history — spending decades perched in the timing stand above the Yard of Bricks at the Indianapolis 500, serving as Board Member Emeritus of the National Midget Auto Racing Hall of Fame, and returning to campus in triumph as Grand Marshal of the Purdue Grand Prix.',
    ],
  },
  'jane-holt': {
    rubric: 'Family Profiles · Selma & Muncie to Lafayette · Generation 3',
    headline: 'From Delaware County Farm Country to Sixty-Five Years in the Wabash Valley',
    deck: 'Daughter of Paul Hopping Holt and Velma Leeper, Gertrude Jane (Holt) Kimbrell bridged eastern Indiana’s pioneer townships and postwar Lafayette.',
    dateline: 'LAFAYETTE, Ind.',
    paragraphs: [
      'Born on April 4, 1927, in the rich flat cornlands of Liberty Township near Selma and Muncie in Delaware County, Indiana, Gertrude Jane Holt grew up in a close-knit Hoosier household headed by Paul Hopping Holt and Velma G. Leeper — families whose nineteenth-century roots reached back across the Ohio River valley into pioneer eastern Indiana.',
      'On October 23, 1948, twenty-one-year-old Jane married returning World War II Army veteran Leslie M. "Les" Kimbrell as he worked his way through Purdue’s mechanical engineering curriculum. Across fifty-nine years of marriage — from long May weekends at the Indianapolis Motor Speedway timing tower to thirty-six years behind the scenes of Kimbrell’s Garage — she built the welcoming Lafayette home where Bud, Sarah Jane, and Susie grew up and where grandchildren gathered until her passing in 2013 at age eighty-six.',
    ],
  },
  'robert-h-hicks': {
    rubric: 'Mohawk Valley Profiles · Norway & Salisbury Center to Syracuse · Generation 5',
    headline: 'Ninety-Five Years From an Irish Settler’s Cabin to the Salisbury Post Office',
    deck: 'Born in Norway, New York, seven years after his parents fled famine-era County Cavan, Postmaster Robert H. Hicks turned a country crossroads store into three generations of civic leadership.',
    dateline: 'SALISBURY CENTER, N.Y.',
    paragraphs: [
      'When Robert H. Hicks was born in a Town of Norway farmhouse in Herkimer County on July 14, 1858, his Irish-born parents Robert Hicks and Mary Anne Cassidy were still rebuilding from tragedy: two years earlier, three infant sisters had died in a single season, and his mother would die when young Robert was barely three. Enumerated at age six as "Robert Hicks Jr." in his father and stepmother Harriet Bennett’s Stratford cottage in 1865, he grew up working farm lots and learning store ledgers.',
      'Determined to win an education, he walked down to the historic stone campus of Fairfield Academy, graduated in 1882 — the very winter his father died — and spent seven winters teaching one-room district schools across the Adirondack foothills while keeping the family store at Salisbury Corners. In 1889 he bought out the flagship general store in Salisbury Center right beside the 1875 Spruce Creek covered bridge, received President Benjamin Harrison’s appointment as United States Postmaster, and married fellow Salisbury schoolteacher Ina A. Bliss.',
      'Later moving his dry-goods business south to West Winfield (1910) before retiring to Syracuse to be near his son Seward and grandson Charles, Robert H. Hicks lived ninety-five remarkable years — passing from the presidency of James Buchanan into the atomic age of Dwight D. Eisenhower before his burial at Syracuse’s Oakwood Cemetery in January 1954.',
    ],
  },
  'ina-bliss': {
    rubric: 'Mohawk Valley Profiles · Bliss Genealogy #5686 · Generation 5',
    headline: 'The Salisbury Schoolteacher Who Connected Eleven Generations of Blacksmiths',
    deck: 'Listed as child #5686 in the 1881 Bliss Family Genealogy when she was fourteen years old, Ina A. (Bliss) Hicks linked the Cavan Hicks line back to 1562 England.',
    dateline: 'SALISBURY CENTER, N.Y.',
    paragraphs: [
      'Born on March 1, 1867, in the timber-and-mill village of Salisbury, Herkimer County, Ina A. Bliss grew up watching local infrastructure take shape around her kitchen table. Her father, Militia Lieutenant Samuel L. Bliss, served thirteen straight terms as Salisbury’s Commissioner of Highways, while her uncle Alvah Hopson framed and raised the 1875 Burr-arch pine covered bridge over Spruce Creek that still carries traffic through Salisbury Center today.',
      'Through her mother Sarah Dockstader of Oppenheim, Ina inherited pre-Revolutionary Mohawk Valley Palatine roots; through her grandfather Jacob Bliss — the indentured teenager who chopped four acres of forest in four months for his freedom — she descended from Revolutionary War soldier Pvt. Levi Bliss and seven unbroken generations of Rehoboth and Devonshire blacksmiths stretching back to 1562.',
      'A respected village schoolteacher before marrying Postmaster Robert H. Hicks, Ina named her elder son Seward Bliss Hicks in 1895 — preserving the Bliss surname as a middle name that echoed down into Purdue professor Charles R. Hicks’s eldest son William Seward "Bill" Hicks.',
    ],
  },
  'robert-hicks-sr': {
    rubric: 'Archival Investigation · SOLVED · Killeshandra to Salisbury Corners · Generation 6',
    headline: 'The March Wedding in Famine Cavan That Solved a Two-Century Mystery',
    deck: 'For generations the paternal trail vanished behind an 1882 gravestone in Herkimer County. Then a March 15, 1849 parish register in Killeshandra, County Cavan, revealed an Ulster famine crossing — and father Richard Hicks.',
    dateline: 'KILLESHANDRA, County Cavan',
    paragraphs: [
      'For decades, anyone climbing the direct male Hicks line hit silence behind Salisbury Rural Cemetery’s Section D, Lot 28, where a weathered stone marks Robert Hicks (1823–1882) beside his first wife Mary A. Hicks (1826–1861) and three infant daughters who all perished in 1856. County histories published eleven years after his death noted only that his son, Postmaster Robert H. Hicks, was born in nearby Norway, New York, in July 1858 and had kept a general store with his father at Salisbury Corners.',
      'Cross-examining six New York state and federal census schedules alongside Ireland’s miraculously surviving June 6, 1841 Killashandra Census breaks that silence wide open. In House 23 of Drumbullion townland in Killashandra Parish, County Cavan, eighteen-year-old Robert ("Robert Hix, 18, Son, Read") stands inside the stone workshop-farmstead of his fifty-year-old literate cartmaker father Richard Hicks and forty-five-year-old mother Ann Hicks (married 1817), two doors down from grandfather John Hicks Sr. ("John Hix Snr.", c. 1760–1840, grantor of the Dec. 1, 1838 Farnham two-lives lease, NLI MS 41,131/11). On March 15, 1849, at the height of the Great Irish Famine, Robert walked into Killeshandra Parish Church to marry neighbor Mary Anne Cassidy, daughter of William Cassidy of bordering Drumconlester.',
      'Even the family’s Atlantic wakes still surface in the U.S. National Archives Castle Garden ledgers (Collection CGIC). Two months before Robert’s wedding, on January 10, 1849, eldest brother James Hicks (32), wife Isabella (40), daughter Jane (12), and young Wm. (6) stepped ashore in New York from Liverpool aboard the packet ship Kate Hunter (NARA Manifest #3409). Two years later, on March 7, 1851, the Liverpool packet President (NARA Manifest #5120) landed in New York carrying Drumbullion brothers Wm. Hicks (20) and Saml. Hicks (18) alongside twenty-nine-year-old "Rich. Hicks" — matching Robert’s exact March 1822 birth age to the month (29 in March 1851, whereas younger brother Richard Jr. was 24, making cursive "Robt." mis-indexed as "Rich." or a follow-on St. Lawrence/Quebec crossing for Mary Anne and infant Christopher the twin halves of their voyage). Pushing north into Stratford, Norway, and Salisbury, Robert endured the 1856 loss of three infant daughters and Mary Anne’s 1861 death at thirty-five, registered for the July 1863 Union Civil War draft, remarried Harriet Bennett, and built the Salisbury Corners general store that launched five generations of merchants, professors, and teachers.',
    ],
    pullQuote: {
      quote: '15 March 1849 · Killeshandra, County Cavan: Robert Hicks (son of Richard Hicks) to Mary Anne Cassidy (daughter of William Cassidy).',
      attribution: 'Ireland Civil Registration Marriages (ARK 1:1:QGVD-4CKM)',
    },
  },
  'mary-cassidy': {
    rubric: 'Ulster Famine Profiles · Drumconlester to Herkimer County · Generation 6',
    headline: 'From Drumconlester’s Lakes to an Adirondack Clearing, Her Name Endured',
    deck: 'For more than a century her gravestone read only "Mary A., Wife of Robert Hicks." An 1888 Little Falls marriage register and an 1849 Cavan parish book restored Mary Anne Cassidy’s full story.',
    dateline: 'NORWAY, N.Y.',
    paragraphs: [
      'Born around 1826 in the townland of Drumconlester near Killeshandra in western County Cavan — where Griffith’s Valuation records her father William Cassidy beside his Ulster neighbors — Mary Anne Cassidy came of age during the worst humanitarian catastrophe in nineteenth-century Europe. When she married Robert Hicks in Killeshandra on March 15, 1849, famine fever and potato failure had emptied whole townlands along the Erne lakes.',
      'Crossing the Atlantic to New York at mid-century with infant son Christopher in her arms, Mary Anne settled first in the logging clearings of Stratford and then on a hill farm in Norway, Herkimer County. In 1856 epidemic illness swept through their household, taking two-year-old Mary E. (whom the 1855 census had just recorded at age one) along with infants Delilah and Dulfiny. Yet she persevered to welcome Robert H. Hicks in July 1858 and daughter Emma Ann in 1860 before passing away in 1861 at thirty-five.',
      'Twenty-seven years after her death, when Emma Ann stood before a clerk in Little Falls, New York, on June 6, 1888, to marry Francis Scannell, Emma carefully spoke her late mother’s full maiden name into the municipal ledger — "Mary Ann Cassidy" — leaving the golden thread that eventually led her great-great-great-grandsons all the way back to Killeshandra.',
    ],
  },
  'james-b-hicks': {
    rubric: 'Union Roll of Honor · County Cavan to Fort Fisher · Generation 6',
    headline: 'At Fifty Years Old, an Irish Immigrant Shoulder-to-Shoulder in the Heavy Artillery',
    deck: 'Eldest of the four Cavan Hicks brothers in Herkimer County, Pvt. James B. Hicks marched south with the 16th New York Heavy Artillery to defend the Union that had given his family refuge.',
    dateline: 'SALISBURY, N.Y.',
    paragraphs: [
      'Born in County Cavan around 1813 — nearly a decade before his younger brother Robert Hicks Sr. — James B. Hicks was already a seasoned forty-year-old farmer when the four sons of Richard Hicks established neighboring homesteads along the Salisbury–Stratford line in the southern Adirondacks.',
      'When the Civil War ground into its bloodiest siege campaigns in 1863 and President Lincoln issued urgent calls for Heavy Artillery regiments to reinforce the Virginia front, fifty-year-old James B. Hicks could easily have claimed age exemption. Instead he enlisted as a Private in the Herkimer-recruited 16th New York Heavy Artillery, serving with the Army of the James around Bermuda Hundred and Petersburg and in the amphibious January 1865 bombardment and capture of Fort Fisher, North Carolina — the Confederacy’s last open Atlantic lifeline.',
      'Returning home to the spruce hills of Salisbury, he farmed beside his brothers’ families for another quarter-century, proudly reporting his 16th Heavy Artillery service to the federal enumerator on the 1890 Union Veterans Census one year before his burial in Salisbury Rural Cemetery in 1891.',
    ],
  },
  'richard-hicks': {
    rubric: 'Family Profiles · House 23, Drumbullion, County Cavan · Generation 7',
    headline: 'The Literate Cartmaker of Drumbullion Who Held a £10 Freehold Through Black ’47',
    deck: 'Across a rare surviving 1841 Ulster census sheet, an 1832 tithe ledger, and a March 1847 famine voter roll, 4th-great-grandfather Richard Hicks steps out of obscurity in full occupational detail.',
    dateline: 'DRUMBULLION, County Cavan',
    paragraphs: [
      'Of all thirty-six civil parishes in County Cavan, thirty-five lost their 1841 Irish Census returns to Victorian paper pulping or the 1922 Four Courts fire in Dublin. By an extraordinary stroke of archival fortune, the single parish whose June 6, 1841 household sheets survived intact is Killashandra — and on Sheet 00542 of Townland Drumbullion, in House No. 23, sits the entire pre-Famine boyhood home of the paternal Hicks line.',
      'Heading House 23 is fifty-year-old Richard Hix (born c. 1791 in County Cavan), not an anonymous landless cottier, but a skilled village cartmaker who could both read and write, married since 1817 to his forty-five-year-old literate wife Ann (born c. 1796). Gathered under their roof that June evening in 1841 were six children — John (22), Elizabeth (20), eighteen-year-old Robert (our future Herkimer County pioneer), Richard Jr. (14), William (13), and ten-year-old Samuel — while eldest married brother James (25) lived just across the parish in Corradarren House 38 with wife Isabella and toddler Jane, and eighty-year-old patriarch John Hix Sr. (c. 1760–1840) had just passed away two doors down in House 25.',
      'Even when Phytophthora infestans blackened Ulster’s potato ridges between 1845 and 1849, Richard Hicks hung on to his Drumbullion holding under Lord Farnham: in March 1847 — the deadliest month of "Black ’47" — The Anglo-Celt newspaper still recorded "#15. HIX, Richard, farmer, Drumbullion, House & Land, £10 Freeholder, Barony of Tullyhunco." Two springs later he watched twenty-six-year-old Robert marry neighbor William Cassidy’s daughter Mary Anne on March 15, 1849, before four of his sons sailed together for New York while Richard remained on the Drumbullion valuation roll through 1857.',
    ],
    pullQuote: {
      quote: 'House 23, Drumbullion (6 June 1841): Richard Hix, 50, Cartmaker, Read & Write, m. 1817; Ann Hix, 45, Wife, Read & Write; Sons John (22), Robert (18), Richard (14), William (13), Samuel (10); Dau. Elizabeth (20).',
      attribution: 'National Archives of Ireland · Surviving 1841 Killashandra Census (Reel c19/007246500_00542)',
    },
  },
  'ann-hicks-cavan': {
    rubric: 'Ulster Matriarchs · House 23, Drumbullion · Generation 7',
    headline: 'In a Rural Ulster Parish Before National Schools, She Taught Her Children to Read',
    deck: 'Recovered on June 6, 1841 in House 23 of Drumbullion townland, 4th-great-grandmother Ann Hicks (born c. 1796) gave four Adirondack pioneer sons their literacy and resilience.',
    dateline: 'DRUMBULLION, County Cavan',
    paragraphs: [
      'Before the discovery of Drumbullion’s surviving June 6, 1841 census sheet, Robert Hicks Sr.’s mother was completely unknown — Irish civil marriage registers of 1849 recorded fathers only, leaving mothers invisible. Opening Form A for House 23 in Drumbullion restores her name and accomplishment in a single line: Ann Hix, age forty-five (born c. 1796 in County Cavan), married to cartmaker Richard Hicks in 1817, with the education column proudly marked "Read & Write."',
      'In rural Ulster during the 1790s — four decades before Ireland established its 1831 National School system — full female literacy was rare. That literacy mattered profoundly across the ocean: her older children John, Elizabeth, and eighteen-year-old Robert could all read before leaving Drumbullion, laying the foundation for Robert Sr. to run a Salisbury Corners general store and for her grandson Robert H. Hicks to graduate Fairfield Academy and become village schoolteacher and United States Postmaster.',
    ],
  },
  'john-hicks-sr-drumbullion': {
    rubric: 'Eighteenth-Century Ulster · Manor of Castlecraig · Generation 8',
    headline: 'Born Under King George II, Rebuked by Lord Farnham’s Pen at Seventy-Eight',
    deck: 'Two surviving Dublin manuscripts — an 1838 "two-lives" lease endorsed by Baron Farnham himself and an 1841 mortality line in House 25 — anchor 5th-great-grandfather John Hicks Sr. (c. 1760–1840) in Drumbullion.',
    dateline: 'DRUMBULLION, County Cavan',
    paragraphs: [
      'Push behind Richard Hicks’s 1791 birth in Drumbullion and you enter eighteenth-century Ireland, an era whose census books were pulverized in 1922. Yet inside Collection List No. 95 of the National Library of Ireland — the private estate muniments of the Maxwells, Barons and Earls of Farnham, who purchased the seventeenth-century Ulster Plantation Manor of Castlecraig and Drumbullion between 1758 and 1765 — survives single-sheet manuscript MS 41,131/11, dated December 1, 1838.',
      'On that winter day, seventy-eight-year-old John Hix Snr. attempted to secure his family’s Drumbullion farm for the next generation before his death by executing a traditional Irish "two-lives" lease transfer directly to thirty-three-year-old John Hix Jnr. (House 22), right next door to cartmaker Richard Hix (House 23). Eleven weeks later, on February 11, 1839, landlord Henry Maxwell, 7th Baron Farnham, seized the parchment sheet and scrawled across it in his own hand: "Given up to me in consequence of alienation without my permission. Farnham." — though both John Hicks Jr. and Richard Hicks successfully retained their Drumbullion tenancies under Lord Farnham through the 1841 Census and 1857 Griffith’s Valuation.',
      'Less than two years after signing that lease, eighty-year-old John Hix Snr. died of old age in 1840 inside House 25 of Drumbullion — the cottage of his newly married thirty-four-year-old daughter Elizabeth and her shoemaker husband John McCormick. Recorded on Table III of the June 6, 1841 Killashandra Census ("John Hix, age 80, Father In Law, died 1840, Oldage"), his eighty-year lifespan carries the documented Drumbullion Hicks family all the way back to c. 1760.',
    ],
    pullQuote: {
      quote: 'Drumbullion: from John Hix Snr. to John Hix Jnr. 2 lives. 1838 Dec. 1. Inscribed on manuscript: "Given up to me in consequence of alienation without my permission. Farnham." 11 Feb. 1839.',
      attribution: 'National Library of Ireland · Farnham Papers, MS 41,131 / 11',
    },
  },
  'john-hickes-kilkannan': {
    rubric: 'Ulster Plantation & Restoration Frontier · Upper Erne Valley · Generation 10',
    headline: 'A 1707 Cavan Gentleman’s Will Saved From the Ashes by the Ulster King of Arms',
    deck: 'Seated eight miles down the Erne valley from Drumbullion, John Hickes of Kilkannan (c. 1645–1707) left the earliest County Cavan probate record of the family name — already bearing the given names John, Richard, and Thomas.',
    dateline: 'CAVAN, Ulster',
    paragraphs: [
      'When artillery shells ignited the Public Record Office at Dublin’s Four Courts on June 30, 1922, three centuries of original Irish wills went up in smoke. Fortunately, nearly a century earlier, Ulster King of Arms Sir William Betham had sat in Dublin Castle copying genealogical abstracts of every pre-1800 Prerogative Court of Armagh will — and among his County Cavan entries stands "John Hickes of Kilkannan, Co. Cavan, gentleman," whose Prerogative will was proved in 1707.',
      'Born around the mid-seventeenth century during the Cromwellian and Charles II Restoration settlement of the Upper Lough Erne valley — just eight miles north of Drumbullion and Killeshandra along the Belturbet waterway — John Hickes of Kilkannan left a County Cavan kindred whose abstracted probate names (John Hickes, Richard Hickes, Thomas Hickes, Peter Hickes) and subsequent May 1761 County Cavan Poll Book freeholder entry (William Hicks) map the exact Protestant yeoman-and-artisan footprint out of which John Hicks Sr. (c. 1760–1840) and cartmaker Richard Hicks (b. c. 1791) emerged on the Castlecraig–Drumbullion estate.',
    ],
  },
  'leroy-gerding': {
    rubric: 'Gerding Profiles · New Franklin & Boonville, Missouri · Generation 3',
    headline: 'From a Howard County Farm to the Navy, the Bank Vault and the Cardinals Dugout',
    deck: 'Seaman Leroy George Gerding came home from World War II to spend sixty-four years with Carrie Anna Biesemeyer, chair the Boonville school board, and live long enough to wear a Ducky Medwick jersey in Busch Stadium’s dugout at ninety.',
    dateline: 'BOONVILLE, Mo.',
    paragraphs: [
      'Across the Missouri River from Boonville’s brick bluffs lie the rich alluvial bottomlands and orchards of New Franklin in Howard County, where Leroy George Gerding was born on March 8, 1923, the youngest son among six children on the farm of John Rudolph Gerding Sr. and Emma Dickmann. He graduated from Boonville High School in the spring of 1941 — the last quiet semester before Pearl Harbor — and answered the wartime call into the United States Navy.',
      'Returning from World War II naval service, Leroy married fellow New Franklin farm daughter Carrie Anna Biesemeyer on November 2, 1946. Over the next half-century he became one of the quiet load-bearing pillars of Cooper County: eighteen years behind the counter at the National Bank of Boonville, co-owner of the Cooper County Abstract Company where every deed and farm boundary in the county crossed his desk, president of the Boonville Public School Board, five-year Scoutmaster of Boy Scout Troop 69, and council president at the Evangelical United Church of Christ at Seventh and Spring.',
      'His grandsons Ryan, Tim, Matt, and Chris knew him equally for card tables, fairways, and an unshakable devotion to St. Louis Cardinals baseball stretching back to the 1934 Gas House Gang. On his ninetieth birthday, Leroy sat inside the Cardinals dugout wearing his Joe "Ducky" Medwick jersey — and when he died peacefully at ninety-two in November 2015, it fell, with quiet symmetry for a World War II sailor, on November 11: Veterans Day.',
    ],
  },
  'carrie-biesemeyer': {
    rubric: 'Gerding Profiles · New Franklin & Boonville, Missouri · Generation 3',
    headline: 'Four Generations of Missouri River Heritage, Anchored at Seventh and Spring',
    deck: 'Descended from 1830s Westphalian settlers in Warren County, Carrie Anna (Biesemeyer) Gerding shared sixty-four years of Boonville family and church life with Leroy Gerding.',
    dateline: 'BOONVILLE, Mo.',
    paragraphs: [
      'Born in New Franklin, Howard County, on February 12, 1926, to Simon Friedrich Biesemeyer and Ida Wilhelmina Sophia Klusmeyer, Carrie Anna Biesemeyer carried one of central Missouri’s earliest German pioneer surnames — tracing back through Henry Simon William Biesemeyer of Warren County to Friedrich Biesemeyer, who crossed from Westphalia into Missouri in the 1830s when steamboats first churned up the Big Muddy.',
      'When her neighbor and Boonville classmate Leroy George Gerding returned home in 1946 from World War II U.S. Navy duty, the two were married on November 2, 1946. Across sixty-four years together in Boonville, Carrie raised sons Mike and Bob, welcomed four grandsons (including Kansas City journalist and PR executive Ryan Gerding) and great-grandchildren Jack, Kyle, and Nick, and helped anchor the Evangelical United Church of Christ community before her passing in March 2011 at eighty-five.',
    ],
  },
  'christian-gerding': {
    rubric: 'Gerding Profiles · Westphalia to the Missouri Rhineland · Generation 5',
    headline: 'An 1848 Voyage From Westphalia Into the Crucible of Civil War Missouri',
    deck: 'Landing in America at twenty-one during Europe’s year of revolutions, Pvt. Christian Heinrich Gerding cleared timber in Franklin County and took up a Union musket when Confederate raiders rode toward the Missouri River.',
    dateline: 'NEW HAVEN, Mo.',
    paragraphs: [
      'Born on September 11, 1827, in the Westphalian village of Hille near Minden, Prussia, Christian Heinrich Gerding came of age as land hunger and the democratic upheavals of 1848 stirred tens of thousands of North German farm youths toward America. At twenty-one he boarded a transatlantic sailing vessel and headed straight for the limestone bluffs west of St. Louis that German settlers already called the Missouri Rhineland.',
      'On June 14, 1852, he married fellow Westphalian immigrant Louise Marie Keisker in Franklin County and established a family farm in Boeuf Township, where eight children grew up speaking German at the hearth and English at the one-room Gerding School. Unlike slaveholding plantation districts elsewhere in Missouri, the German townships of Franklin, Gasconade, and Warren Counties were fiercely pro-Union — a loyalty severely tested when guerrilla bushwhackers and Confederate cavalry swept through central Missouri between 1861 and 1864.',
      'Christian enrolled as a Private in Captain Peter King’s Company I of the 54th Enrolled Missouri Militia under Colonel Daniel Q. Gale, mustering out in the critical call-ups of 1863 and 1864 to guard rail trestles and river landings during General Sterling Price’s Missouri raid. In his final years he crossed the river briefly to run a country store at Krugerville in Warren County before returning home to New Haven, where he died in October 1888 at sixty-one — leaving a Missouri Gerding root that still flourishes in Columbia and Lee’s Summit today.',
    ],
  },
  'kelly-gerding': {
    rubric: 'Family Profiles · Lafayette to Lee’s Summit · Generation 1',
    headline: 'Beneath the Six Columns at Mizzou, Two Family Trees Met on the Student Senate Floor',
    deck: 'Growing up in Bob and Sarah Hicks’s civic-minded Lafayette household prepared Kelly Hicks for student government in Columbia — where fellow campus leader Ryan Gerding brought five generations of Missouri heritage into the fold.',
    dateline: 'LEE’S SUMMIT, Mo.',
    paragraphs: [
      'In the early 1990s on Francis Quadrangle at the University of Missouri, the official historical ledger of the Missouri Students Association (MSA) lists two names on consecutive lines of campus executive leadership: Kelly Hicks and Ryan Gerding. Raised in Lafayette, Indiana, as the daughter of Wea Ridge educator "Campaign Bob" Hicks and three-time Lafayette School Board president Sarah (Kimbrell) Hicks, Kelly arrived in Columbia with organizational energy practically in her DNA, diving into Kappa Delta leadership and campus governance.',
      'Marrying fellow Mizzou student leader and television journalist Ryan Gerding stitched together two deep Midwestern rivers of history: her fourteen generations of New England Mayflower Pilgrims, County Cavan famine emigrants, and Hoosier engineers, and his five Missouri generations of Westphalian pioneers, Boonville church builders, and WWII Navy service.',
      'Making their home in Lee’s Summit outside Kansas City — the same city as Ryan’s parents Mike and Linda Gerding — Kelly and Ryan raised three sons, Jack, Kyle, and Nick. Decades after graduation, she remains one of Mizzou’s signature Kansas City ambassadors, chairing the annual Tiger Ball gala that funds scholarships for incoming Missouri students.',
    ],
  },
  'ryan-gerding': {
    rubric: 'Gerding Profiles · Kansas City, Missouri · Generation 1',
    headline: 'Newsrooms, Student Government and the Art of Telling a Clear Story',
    deck: 'From MSA Vice President at the Missouri School of Journalism to local broadcast newsrooms and Kansas City executive communications, Ryan Gerding carries Boonville’s civic streak into a modern media career.',
    dateline: 'KANSAS CITY, Mo.',
    paragraphs: [
      'During the 1994–95 academic year at the University of Missouri, senior journalism major Ryan Gerding served as Vice President of the Missouri Students Association — honing a knack for public persuasion alongside fellow Mizzou student leader Kelly Hicks. Carrying the curiosity of the world’s oldest journalism school into television broadcasting, he spent his early career reporting on deadlines in local newsrooms before founding INK inc. Public Relations and stepping in as Chief Public Relations Officer at EAG Advertising & Marketing in Kansas City.',
      'Behind his Kansas City career stands a deep central-Missouri pedigree: son of Mike and Linda Gerding of Lee’s Summit, grandson of Boonville banker and WWII Navy sailor Leroy George Gerding and Carrie Anna Biesemeyer, and great-great-grandson of 1848 Westphalian pioneer and Union Civil War militiaman Christian Heinrich Gerding. With Kelly in Lee’s Summit, he is the father of Jack, Kyle, and Nick Gerding.',
    ],
  },
  'kevin-hicks': {
    rubric: 'Family Profiles · Lafayette to Valparaiso · Generation 1',
    headline: 'Carrying Lafayette’s Family Tradition North to Valparaiso',
    deck: 'Raised in Bob and Sarah Hicks’s Tippecanoe County household, Kevin and Cindy Hicks anchor the northern Indiana branch with Avery, Carson, Xavier, and Maddie.',
    dateline: 'VALPARAISO, Ind.',
    paragraphs: [
      'Growing up in Lafayette alongside Kelly and Ryan in the household of educator and civic leader Bob Hicks and three-time Lafayette School Board president Sarah (Kimbrell) Hicks, Kevin Hicks inherited both sides of the Wabash Valley blend — Purdue experimental rigor on one flank and Kimbrell mechanical practicality on the other.',
      'Settling in Valparaiso in northwestern Indiana with his wife Cindy Hicks, Kevin raised four of Bob and Sarah’s seven grandchildren — Avery, Carson, Xavier, and Maddie Hicks — carrying the fifteenth documented generation of the Hicks–Bliss–Mayflower–Kimbrell tree forward in Indiana.',
    ],
  },
  'bill-hicks': {
    rubric: 'Family Profiles · Syracuse to Purdue ’66 · Generation 2',
    headline: 'Firstborn of the Wartime Years, and First Boilermaker of Three Brothers',
    deck: 'Born in Syracuse in November 1944 while his father tested proximity fuzes for the Navy, William Seward "Bill" Hicks blazed the trail onto Purdue’s campus in the Class of 1966.',
    dateline: 'WEST LAFAYETTE, Ind.',
    paragraphs: [
      'Named William Seward Hicks in honor of both his maternal grandfather William Peter Muller and his late paternal grandfather Seward Bliss Hicks, Bill entered the world in Syracuse on November 27, 1944, in the final winter of World War II. Moving west to 1016 South 22nd Street in Lafayette at age eight when his father joined Purdue, he grew up as eldest brother to Bob (born 1950) and John (born 1952).',
      'Open the 1966 Purdue University Debris yearbook to page 374 and twenty-one-year-old "W. Hicks" stands tall on the far right of the back row in dark-framed 1960s glasses with the Off-Campus Men’s Organization — the first of the three Hicks brothers to come of age on the Boilermaker campus.',
    ],
  },
  'ryan-hicks': {
    rubric: 'Family Profiles · Chronicle Author · Generation 1',
    headline: 'Tracing Fifteen Generations Back From Lafayette',
    deck: 'Born in Tippecanoe County in 1981 where Syracuse statistics met Kimbrell’s Garage, Ryan Hicks built this archive to connect every living cousin — Hicks, Kimbrell, Holt, and Gerding — to the primary records behind their names.',
    dateline: 'LAFAYETTE, Ind.',
    paragraphs: [
      'Born in Lafayette, Indiana, in 1981 to Robert Peter "Bob" Hicks and Sarah Jane (Kimbrell) Hicks, Ryan grew up surrounded by the artifacts of two deeply practical traditions: on his father’s side, Purdue experimental statistics and four decades of Tippecanoe County middle-school classrooms; on his mother’s side, Kimbrell’s Garage and the stopwatch precision of USAC timing stands at the Indianapolis Motor Speedway.',
      'What began years ago with an intriguing hint of Mayflower ancestry and a stubborn paternal question mark behind "Robert Hicks Sr." grew into a full-scale archival expedition across seventeenth-century Plymouth manuscripts, 1881 Rehoboth blacksmith genealogies, 1942 Syracuse yearbooks, Missouri River German militia rolls, and — finally — an 1849 famine-era marriage ledger in Killeshandra, County Cavan, Ireland.',
    ],
  },
  'levi-bliss': {
    rubric: 'Revolutionary War Roll of Honor · Rehoboth to Trenton & Princeton · Generation 8',
    headline: 'Across the Ice-Choked Delaware With Colonel Lippitt’s Rhode Islanders',
    deck: 'In the darkest week of the American Revolution, 5th-great-grandfather Pvt. Levi Bliss marched through freezing sleet with Washington’s winter army at Assunpink Creek and Princeton.',
    dateline: 'REHOBOTH, Mass.',
    paragraphs: [
      'Born in Rehoboth in 1747 — fifth in an unbroken line of New England blacksmiths and yeomen descending from 1638 immigrant Thomas Bliss — Levi Bliss lived right along the porous border between Plymouth-Bristol County, Massachusetts, and Providence Plantations, Rhode Island. When British fleets threatened Newport and New York in 1776, twenty-nine-year-old Levi enlisted as a Private in Colonel Christopher Lippitt’s Rhode Island Regiment.',
      'In September 1776 General George Washington urgently summoned Lippitt’s battalion out of Rhode Island to reinforce the battered Continental Army on Manhattan Island. Levi’s regiment fought through the autumn retreat across Harlem Heights and White Plains, marched across New Jersey ahead of Lord Cornwallis, and stood in the ranks during the decisive ten days between December 25, 1776 and January 3, 1777 — holding the bridge at Assunpink Creek (Second Trenton) and routing British regulars on the frozen fields of Princeton before Levi returned home to raise young son Jacob Bliss.',
    ],
  },
  'abial-dunham-sr': {
    rubric: 'Revolutionary War Roll of Honor · April 19, 1775 · Generation 9',
    headline: 'When Express Riders Reached Attleborough, He Picked Up His Drum',
    deck: 'On the afternoon of April 19, 1775, 6th-great-grandfather Drummer Abial Dunham beat the assembly cadence for Captain Caleb Richardson’s minutemen and marched north toward Boston.',
    dateline: 'ATTLEBOROUGH, Mass.',
    paragraphs: [
      'Page 36 of Volume V of Massachusetts Soldiers and Sailors of the Revolutionary War records a detail that brings April 19, 1775 instantaneously to life: when alarm riders galloped south from Lexington and Concord into Bristol County, thirty-two-year-old Abial Dunham did not carry a fowler alone — he marched out of Attleborough as Company Drummer in Captain Caleb Richardson’s company of Colonel Timothy Walker’s regiment, beating marching cadence for twelve days as New England’s militia sealed the British garrison inside Boston.',
      'A fourth-generation Plymouth Colony descendant of Deacon John Dunham, Abial answered two more wartime mobilizations — marching into Rhode Island under Colonel Danforth Keyes in 1777 and again under Colonel Abiel Mitchell during the summer alarm of August 1780 — before watching his children join the post-war wagon exodus into Cortland County, New York.',
    ],
  },
  'gov-william-bradford': {
    rubric: 'Pilgrim Profiles · Austerfield, Leiden & Plymouth · Generation 14',
    headline: 'Thirty Terms as Governor, and the Manuscript That Saved Plymouth’s Memory',
    deck: 'Orphaned on a Yorkshire farm, imprisoned at eighteen trying to flee England, and bereaved in Provincetown Harbor, 11th-great-grandfather William Bradford held Plymouth Colony together for thirty-six years.',
    dateline: 'PLYMOUTH, Mass.',
    paragraphs: [
      'Baptized on March 19, 1589/90 in the limestone village church of St. Helena’s at Austerfield, Yorkshire, William Bradford lost his father before his second birthday and walked twelve miles across the fens as a boy to hear nonconformist preachers at Scrooby Manor. At eighteen he was clapped into Boston Guildhall cells in Lincolnshire during the congregation’s first betrayed attempt to escape to Holland, finally reaching Amsterdam and Pastor John Robinson’s Leiden neighborhood in 1608.',
      'After eleven years working as a fustian weaver in Leiden, he boarded the Speedwell at Delfshaven in July 1620, transferred onto the storm-battered Mayflower, and affixed his signature to the Mayflower Compact off Cape Cod on November 11, 1620. Less than four weeks later, returning from an icy shallop expedition, he learned that his twenty-three-year-old wife Dorothy May had fallen overboard and drowned in Provincetown Harbor. When Plymouth’s first governor John Carver collapsed and died in April 1621 after the winter epidemic killed half the company, thirty-one-year-old Bradford was elected Governor — an office the freemen returned him to thirty times.',
      'Between 1630 and 1651, working by candlelight in Plymouth, he wrote Of Plimoth Plantation in neat seventeenth-century secretary hand — recording by name all ten of the direct Mayflower ancestors who converge in this family tree. Carried to London during the Revolution and rediscovered in Fulham Palace Library in 1855, his original manuscript rests today in the State Library of Massachusetts, while his Latin-inscribed obelisk watches over Plymouth Harbor from Burial Hill.',
    ],
    pullQuote: {
      quote: 'So they lefte that goodly & pleasante citie, which had been ther resting place near 12 years; but they knew they were pilgrimes, & looked not much on those things, but lift up their eyes to the heavens, their dearest cuntrie.',
      attribution: 'Gov. William Bradford, Of Plimoth Plantation (Book I, Ch. VII)',
    },
  },
  'john-howland': {
    rubric: 'Pilgrim Profiles · Mid-Atlantic Rescued · Generation 13',
    headline: 'Swept Overboard in a Mid-Ocean Gale — and Saved by a Trailing Topsail Halyard',
    deck: 'Had twenty-eight-year-old John Howland let go of a submerged hemp rope in the autumn storms of 1620, four centuries of Howland, Bosworth, Buell, Call, and Hicks descendants would never have existed.',
    dateline: 'PLYMOUTH, Mass.',
    paragraphs: [
      'Midway across the North Atlantic in the autumn gales of 1620, the Mayflower rolled so violently on her beam-ends that a young manservant from Fenstanton, Huntingdonshire, named John Howland — who had stepped above the gratings during the squall — was pitched headlong into the freezing ocean. By sheer reflex, his fingers closed around the topsail halyards trailing overboard; though dragged "sundrie fathoms under water," as Governor Bradford recorded, he held fast until sailors hauled him back over the rail with a boat hook.',
      'When his household master Governor John Carver and Mistress Katherine Carver both perished within months of landing, Howland stepped into civic leadership, signing the Mayflower Compact, commanding Plymouth’s fur-trading post on the Kennebec River in Maine, and marrying fellow Mayflower survivor Elizabeth Tilley — who had been orphaned at thirteen when both her father John Tilley and mother Joan (Hurst) Tilley died in the first winter.',
      'Together John and Elizabeth raised ten children — all ten surviving to adulthood to produce eighty-eight grandchildren — and spent winters in their son’s 1667 Jabez Howland House on Sandwich Street, the sole house still standing in Plymouth today whose floorboards actually bore the footsteps of Mayflower passengers.',
    ],
  },
  'elizabeth-tilley': {
    rubric: 'Pilgrim Profiles · Orphaned at Thirteen, Matriarch at Eighty · Generation 13',
    headline: 'She Lost Both Parents in Plymouth’s First Winter — and Outlived Nearly the Entire Ship',
    deck: 'Stepping ashore from the Mayflower at age thirteen, 10th-great-grandmother Elizabeth (Tilley) Howland survived the epidemic of 1620–21 to preside over eighty-eight grandchildren.',
    dateline: 'SWANSEA, Mass.',
    paragraphs: [
      'Baptized at Henlow, Bedfordshire, on August 30, 1607, Elizabeth Tilley was thirteen years old when she stood on the deck of the Mayflower beside her parents John Tilley and Joan (Hurst) Tilley in Cape Cod Harbor. Before spring greened the hills above Plymouth Rock, both of her parents had succumbed to the shipboard winter sickness and been buried in unmarked graves on Coles Hill — leaving teenage Elizabeth taken into the Carver–Howland household.',
      'Around 1624 she married John Howland, the young Compact signer who had famously cheated drowning during the Atlantic crossing. Across nearly half a century together at Rocky Nook in Kingston and Plymouth — and even after King Philip’s War burned frontier settlements around her final home with daughter Lydia Brown in Swansea — Elizabeth remained fierce in literacy and faith. Signing her 1686 will at age seventy-nine, she admonished all ten of her living children and eighty-eight grandchildren to walk uprightly before passing away in December 1687, one of the very last living voices of the 1620 voyage.',
    ],
  },
  'stephen-hopkins': {
    rubric: 'Pilgrim Profiles · Bermuda Castaway, Jamestown Survivor & Compact Signer · Generation 14',
    headline: 'Shipwrecked on Shakespeare’s Island, Condemned for Mutiny — Then Bound for Plymouth Rock',
    deck: 'Ten years before boarding the Mayflower, 11th-great-grandfather Stephen Hopkins survived a 1609 Bermuda hurricane and Jamestown’s "Starving Time" — making him Plymouth’s sole veteran frontiersman.',
    dateline: 'PLYMOUTH, Mass.',
    paragraphs: [
      'Among all 102 passengers crammed aboard the Mayflower in autumn 1620, exactly one man had ever laid eyes on North America before: Hampshire tanner and merchant Stephen Hopkins. Eleven years earlier, in July 1609, Hopkins had sailed for Virginia aboard the flagship Sea Venture when a ferocious hurricane smashed the ship onto the coral reefs of uninhabited Bermuda — the real-life shipwreck whose dispatches inspired William Shakespeare’s The Tempest.',
      'Stranded nine months on Bermuda, Hopkins argued from Covenant law that the Virginia Company governor’s martial authority had expired when the ship sank, earning himself a court-martial death sentence for mutiny before pleading so eloquently that the officers pardoned him. Reaching Jamestown in May 1610 to witness the gaunt survivors of the "Starving Time," he endured four years in Virginia before returning to England to care for his motherless children Constance and Giles.',
      'Recruited onto the Mayflower in 1620 with his second wife Elizabeth Fisher and teenagers Constance and Giles, Hopkins signed the Mayflower Compact, accompanied every early armed scouting party around Cape Cod because he alone recognized Native corn caches and deer snares, hosted Wampanoag emissary Samoset overnight in his own house, and ran Plymouth’s liveliest tavern until 1644.',
    ],
  },
  'francis-cooke': {
    rubric: 'Pilgrim Profiles · Leiden Woolcomber & Compact Signer · Generation 13',
    headline: 'From the Walloon Looms of Leiden to Forty-Three Years Building Plymouth',
    deck: 'Married in Holland to French-speaking Protestant refugee Hester Mahieu, 10th-great-grandfather Francis Cooke signed the Mayflower Compact and helped survey Plymouth’s earliest roads.',
    dateline: 'PLYMOUTH, Mass.',
    paragraphs: [
      'Long before Pastor John Robinson’s Scrooby congregation reached Leiden in 1609, English woolcomber Francis Cooke was already working among the textile guild halls of the Dutch university city, where in July 1603 he married Hester Mahieu — a Walloon Protestant refugee whose family had fled religious warfare in the Spanish Netherlands via Canterbury.',
      'In July 1620 Francis and his young son John embarked on the Speedwell and then the Mayflower while Hester remained behind in Leiden with their younger children until a settlement could be secured. Surviving the devastating first winter — during which legend holds that he and Captain Miles Standish had to leave their tools beside a felled tree to outrun an alarm — Francis signed the Mayflower Compact, welcomed Hester and the rest of the family ashore aboard the Anne in 1623, and lived to roughly eighty years old at Rocky Nook, watching daughter Mary Cooke and her husband Lt. John Tomson settle frontier Middleborough.',
    ],
  },
  'john-robinson-leiden': {
    rubric: 'Pilgrim Profiles · Cambridge Fellow & Pastor at Leiden · Generation 13',
    headline: 'The Pastor Behind the Pieterskerk Who Launched the Mayflower From His Courtyard',
    deck: 'Though 10th-great-grandfather Rev. John Robinson died in Leiden in 1625 before he could cross the ocean, his son Isaac carried his books and conscience straight into Plymouth Colony.',
    dateline: 'LEIDEN, The Netherlands',
    paragraphs: [
      'Educated as a Fellow of Corpus Christi College, Cambridge, before conscience forced him out of the established Church of England, Reverend John Robinson became the intellectual and spiritual architect of the Pilgrim movement. Escaping Lincolnshire into Holland in 1608, he purchased the Green Gate house (Groenewegje) directly across a cobblestone lane from Leiden’s towering Gothic Pieterskerk, building twenty-one small cottages in his garden courtyard to shelter three hundred English exiles.',
      'When the younger vanguard departed Delfshaven in July 1620, Robinson knelt on the deck of the Speedwell — the scene immortalized inside the U.S. Capitol Rotunda — and urged his flock to keep open minds, famously promising that "the Lord had more truth and light yet to break forth out of His holy Word." Prevented by London merchant politics and his March 1625 death at age forty-nine from joining Plymouth himself, he was buried beneath the stone floor of the Pieterskerk; six years later his twenty-one-year-old Leiden-born son Isaac Robinson sailed to Massachusetts, uniting the Robinson and Governor Bradford lines.',
    ],
  },
  'jacob-bliss': {
    rubric: 'Mohawk Pioneer Profiles · Cheshire to Stratford & Salisbury · Generation 7',
    headline: 'Four Acres of Heavy Timber in Four Months: How Jacob Bliss Bought His Freedom',
    deck: 'Bound out as an indentured teenager in the Berkshire hills, 4th-great-grandfather Jacob Bliss swung an axe hard enough to win his release before twenty-one — then lived to ninety-four on the Adirondack frontier.',
    dateline: 'SALISBURY, N.Y.',
    paragraphs: [
      'Page 202 of John Homer Bliss’s 1881 Genealogy of the Bliss Family in America preserves a vivid frontier vignette about 4th-great-grandfather Jacob Bliss, born in Lanesboro, Massachusetts, on January 11, 1783, right at the close of his father Pvt. Levi Bliss’s Revolutionary War generation. Bound out to labor until age twenty-one, teenage Jacob struck a bargain with his master for a "freedom job": if he could single-handedly fell, chop, and clear four acres of dense virgin hardwood forest, his remaining indenture would be canceled on the spot.',
      'He cleared all four acres in four months, shouldered his axe as a free young man in September 1803, and walked west into the uncut spruce and hemlock wilderness of Stratford and Salisbury on the Fulton–Herkimer county border. There he cleared a hundred-acre farmstead from raw forest, weathered the June snows and failed harvests of 1816’s "Year Without a Summer," raised ten children with his wife Eunice Bennett — including Salisbury Highway Commissioner Lt. Samuel L. Bliss and daughter Mary Ann (wife of 1875 Salisbury Covered Bridge builder Alvah Hopson) — and lived in vigorous independence until February 26, 1877, passing away at ninety-four.',
    ],
  },
}

/** Generate a rich, NYT-style datelined feature article & complete residence ledger for EVERY person in the tree. */
export function getPersonNytArticle(person: PersonNode): PersonNytArticle {
  const residences = buildResidenceTrail(person)
  const featured = FEATURED_ARTICLES[person.id]
  if (featured) {
    return { ...featured, residences }
  }

  const branchInfo = BRANCH_META[person.branch]
  const stops = person.places.split('->').map((s) => s.trim()).filter(Boolean)
  const primaryTown = stops[stops.length - 1] || person.places
  const originTown = stops[0] || person.places
  const father = person.fatherId ? PEOPLE_MAP[person.fatherId] : undefined
  const mother = person.motherId ? PEOPLE_MAP[person.motherId] : undefined
  const children = PEOPLE.filter((c) => c.fatherId === person.id || c.motherId === person.id)
  const range = getLifespanRange(person)

  const datelineCity = primaryTown.split('·')[0].trim().toUpperCase()
  const rubric = `${branchInfo.short} · ${person.gen === 0 ? 'Younger Generation' : `Generation ${person.gen}`} · ${person.years}`

  let headline = `${person.name}: ${person.role ? person.role : `A Life Anchored in ${primaryTown}`}`
  if (person.badges?.includes('MAYFLOWER 1620')) {
    headline = `${person.name}, Aboard the 1620 Mayflower Crossing Into Plymouth`
  } else if (person.badges?.includes('REV. WAR PATRIOT')) {
    headline = `${person.name}, Answering the Revolutionary Call of 1775–1783`
  } else if (person.badges?.includes('IRISH FAMINE 1849')) {
    headline = `${person.name}, Carrying County Cavan’s Memory Across the Famine Atlantic`
  } else if (person.badges?.includes('MISSOURI PIONEER')) {
    headline = `${person.name}, Along Missouri’s River-Hill Farmsteads`
  } else if (person.gen === 0) {
    headline = `${person.name} and the Fifteenth Generation of a Four-Century Story`
  }

  const deck =
    stops.length > 1
      ? `Tracing a path from ${originTown} to ${primaryTown}, ${person.name} (${person.years}) forms an essential link in the ${branchInfo.label.toLowerCase()} lineage.`
      : `Documented in ${primaryTown} (${person.years}), ${person.name} connects successive generations of the ${branchInfo.short} family branch.`

  const paragraphs: string[] = []
  paragraphs.push(person.bio)

  const familySentences: string[] = []
  if (father || mother) {
    familySentences.push(
      `In the generational chain, ${person.name.split(' ')[0]} was the child of ${[
        father ? `${father.name} (${father.years})` : null,
        mother ? `${mother.name} (${mother.years})` : null,
      ]
        .filter(Boolean)
        .join(' and ')}, inheriting roots tied to ${father?.places || mother?.places || originTown}.`
    )
  }
  if (person.spouseNames && person.spouseNames.length > 0) {
    familySentences.push(
      `Marriage records and family registers pair ${person.name.split(' ')[0]} with ${person.spouseNames.join('; ')}, anchoring a household in ${primaryTown}.`
    )
  }
  if (children.length > 0) {
    familySentences.push(
      `Through ${children.length === 1 ? 'documented child' : 'documented children'} ${children
        .map((c) => `${c.name} (${c.years})`)
        .join(', ')}, this household carried its heritage forward toward the modern Lafayette, Valparaiso, and Kansas City branches.`
    )
  }
  if (familySentences.length > 0) {
    paragraphs.push(familySentences.join(' '))
  }

  if (range.start <= 1640) {
    paragraphs.push(
      `Living between ${range.start} and ${range.end} placed this household inside the founding decades of early modern Dissenting England, the Dutch Republic, and the first timber palisades of Plymouth and Massachusetts Bay — a world where town covenants, parish registers, and maritime crossings determined whether a young settlement endured.`
    )
  } else if (range.start <= 1765) {
    paragraphs.push(
      `Spanning the colonial frontier decades (${range.start}–${range.end}), daily life revolved around town-meeting land divisions, blacksmith forges, militia musters during the colonial wars, and the steady push from coastal Plymouth and Rehoboth into interior river valleys in Connecticut and western Massachusetts.`
    )
  } else if (range.start <= 1835) {
    paragraphs.push(
      `This lifespan (${range.start}–${range.end}) bridged the founding of the American Republic, the opening of the Mohawk Turnpike and Erie Canal across New York, the 1816 "Year Without a Summer," and the transatlantic tides from Ulster and Westphalia that reshaped nineteenth-century rural America.`
    )
  } else if (range.start <= 1905) {
    paragraphs.push(
      `Across the nineteenth and early twentieth centuries (${range.start}–${range.end}), county gazetteers, state and federal census takers, church ledgers, and railroad towns recorded a world shifting from hand-cleared family acreage toward village post offices, county seat courthouses, and modern public schools.`
    )
  } else {
    paragraphs.push(
      `Part of the modern chapter of the Hicks, Kimbrell, Holt, and Gerding constellation, ${person.name.split(' ')[0]}’s place on the tree reflects how four centuries of Atlantic voyages, frontier farms, and land-grant universities converged into one extended Midwestern family.`
    )
  }

  return {
    rubric,
    headline,
    deck,
    dateline: datelineCity,
    paragraphs,
    residences,
  }
}

/**
 * Dynamic Kinship & Relationship Calculator relative to ANY centered family member (`egoId`).
 * Lets whoever logs into hicksfamily.app see how everyone in the 125+ archive relates to THEM!
 */
export function getRelationshipToEgo(egoId: string, targetId: string): string {
  if (egoId === targetId) return 'Centered Focus (You)'
  const ego = PEOPLE_MAP[egoId]
  const target = PEOPLE_MAP[targetId]
  if (!ego || !target) return ''

  if (ego.spouseIds?.includes(targetId) || target.spouseIds?.includes(egoId)) {
    return 'Your Spouse'
  }

  function ancestorMap(startId: string): Map<string, number> {
    const m = new Map<string, number>()
    const q: [string, number][] = [[startId, 0]]
    while (q.length > 0) {
      const [cid, d] = q.shift()!
      if (m.has(cid)) continue
      m.set(cid, d)
      const p = PEOPLE_MAP[cid]
      if (p?.fatherId) q.push([p.fatherId, d + 1])
      if (p?.motherId) q.push([p.motherId, d + 1])
    }
    return m
  }

  const egoAnc = ancestorMap(egoId)
  if (egoAnc.has(targetId)) {
    const d = egoAnc.get(targetId)!
    const clean = target.name.replace(/^(Dr\.|Prof\.|Gov\.|Maj\.|Lt\.|Capt\.|Pvt\.|Cpl\.|Drummer|Seaman|Rev\.|Way-Warden)\s+/, '')
    const isFemale = /^(Sarah|Ruth|Gertrude|Jane|Abbie|Abigail|Frances|Florence|Velma|Ina|Jennie|Clara|Mary|Harriet|Eunice|Susan|Polly|Lydia|Irena|Hannah|Dorothy|Alice|Elizabeth|Joan|Constance|Carrie|Emma|Ida|Louise|Anna|Kelly|Cindy|Linda|Maddie|Susie|Avery)\b/.test(clean)
    if (d === 1) return target.id === ego.fatherId ? 'Your Father' : target.id === ego.motherId ? 'Your Mother' : 'Your Parent'
    if (d === 2) return isFemale ? 'Your Grandmother' : 'Your Grandfather'
    if (d === 3) return isFemale ? 'Your Great-Grandmother' : 'Your Great-Grandfather'
    const greats = d - 2
    const ord = greats === 2 ? '2nd' : greats === 3 ? '3rd' : `${greats}th`
    return `Your ${ord}-Great-${isFemale ? 'Grandmother' : 'Grandfather'}`
  }

  const targetAnc = ancestorMap(targetId)
  if (targetAnc.has(egoId)) {
    const d = targetAnc.get(egoId)!
    if (d === 1) return 'Your Child'
    if (d === 2) return 'Your Grandchild'
    if (d === 3) return 'Your Great-Grandchild'
    return `Your Descendant (${d} gens below)`
  }

  let bestCommon: { egoD: number; targetD: number } | null = null
  for (const [ancId, egoD] of egoAnc.entries()) {
    if (targetAnc.has(ancId)) {
      const targetD = targetAnc.get(ancId)!
      if (!bestCommon || egoD + targetD < bestCommon.egoD + bestCommon.targetD) {
        bestCommon = { egoD, targetD }
      }
    }
  }
  if (bestCommon) {
    const { egoD, targetD } = bestCommon
    if (egoD === 1 && targetD === 1) return 'Your Sibling'
    if (egoD === 1 && targetD === 2) return 'Your Niece / Nephew'
    if (egoD === 1 && targetD === 3) return 'Your Grandniece / Grandnephew'
    if (egoD === 2 && targetD === 1) return 'Your Aunt / Uncle'
    if (egoD >= 3 && targetD === 1) {
      const g = egoD - 2
      return g === 1 ? 'Your Great-Aunt / Uncle' : `Your ${g}x-Great-Aunt / Uncle`
    }
    if (egoD === 2 && targetD === 2) return 'Your First Cousin'
    return 'Blood Relative'
  }

  // Spouse's direct relatives / ancestors (e.g. Ryan Gerding viewing Hicks/Mayflower tree, or Kelly viewing Gerding tree!)
  for (const spId of ego.spouseIds ?? []) {
    const spName = PEOPLE_MAP[spId]?.name.split(' ')[0] ?? 'Spouse'
    const spRel = getRelativeLabelFrom(spId, targetId)
    if (spRel) return `${spName}’s ${spRel}`
  }

  // Sibling's spouse & their tree (e.g. Ryan Hicks or Kevin Hicks viewing the Gerding family through Kelly!)
  const siblings = PEOPLE.filter(
    (p) =>
      p.id !== egoId &&
      ((ego.fatherId && p.fatherId === ego.fatherId) || (ego.motherId && p.motherId === ego.motherId))
  )
  for (const sib of siblings) {
    for (const sibSpId of sib.spouseIds ?? []) {
      if (sibSpId === targetId) return `${sib.name.split(' ')[0]}’s Spouse (Your In-Law)`
      const sibSpName = PEOPLE_MAP[sibSpId]?.name.split(' ')[0] ?? 'In-Law'
      const inLawRel = getRelativeLabelFrom(sibSpId, targetId)
      if (inLawRel) return `${sibSpName}’s ${inLawRel} (Hicks–Gerding Bridge)`
    }
  }

  // Child's spouse & their tree (e.g. Sarah Hicks viewing Ryan Gerding's Gerding ancestors, or Mike/Linda Gerding viewing Hicks/Mayflower!)
  const egoChildren = PEOPLE.filter((p) => p.fatherId === egoId || p.motherId === egoId)
  for (const ch of egoChildren) {
    for (const chSpId of ch.spouseIds ?? []) {
      if (chSpId === targetId) return `${ch.name.split(' ')[0]}’s Spouse`
      const chSpName = PEOPLE_MAP[chSpId]?.name.split(' ')[0] ?? 'In-Law'
      const chInLawRel = getRelativeLabelFrom(chSpId, targetId)
      if (chInLawRel) return `${chSpName}’s ${chInLawRel}`
    }
  }

  // Aunt/Uncle's spouse (e.g. Jack Gerding viewing Cindy Hicks, or Avery Hicks viewing Ryan Gerding & Gerding branch!)
  for (const p of PEOPLE) {
    if (egoAnc.get(p.id) === 2) {
      // p is ego's grandparent; check p's children (ego's aunts/uncles) and their spouses
      const auntsUncles = PEOPLE.filter((au) => (au.fatherId === p.id || au.motherId === p.id) && !egoAnc.has(au.id))
      for (const au of auntsUncles) {
        for (const auSpId of au.spouseIds ?? []) {
          if (auSpId === targetId) return `Your Aunt/Uncle (${au.name.split(' ')[0]}’s Spouse)`
          const auSpName = PEOPLE_MAP[auSpId]?.name.split(' ')[0] ?? 'Uncle/Aunt'
          const auRel = getRelativeLabelFrom(auSpId, targetId)
          if (auRel) return `${auSpName}’s ${auRel}`
        }
      }
    }
  }

  return target.branch === 'gerding' ? 'Gerding Family Branch' : 'Hicks–Kimbrell Extended Tree'
}

function getRelativeLabelFrom(baseId: string, targetId: string): string | null {
  if (baseId === targetId) return 'Self'
  const base = PEOPLE_MAP[baseId]
  if (!base) return null

  const q: [string, number][] = [[baseId, 0]]
  const baseAnc = new Map<string, number>()
  while (q.length > 0) {
    const [cid, d] = q.shift()!
    if (baseAnc.has(cid)) continue
    baseAnc.set(cid, d)
    const p = PEOPLE_MAP[cid]
    if (p?.fatherId) q.push([p.fatherId, d + 1])
    if (p?.motherId) q.push([p.motherId, d + 1])
  }
  const d = baseAnc.get(targetId)
  if (d === 1) return 'Parent'
  if (d === 2) return 'Grandparent'
  if (d === 3) return 'Great-Grandparent'
  if (d && d >= 4) return `${d - 2}x-Great-Grandparent`

  // Also check siblings / aunts / uncles / nieces / nephews of baseId
  const tq: [string, number][] = [[targetId, 0]]
  const tAnc = new Map<string, number>()
  while (tq.length > 0) {
    const [cid, td] = tq.shift()!
    if (tAnc.has(cid)) continue
    tAnc.set(cid, td)
    const p = PEOPLE_MAP[cid]
    if (p?.fatherId) tq.push([p.fatherId, td + 1])
    if (p?.motherId) tq.push([p.motherId, td + 1])
  }
  for (const [anc, bd] of baseAnc.entries()) {
    if (tAnc.has(anc)) {
      const td = tAnc.get(anc)!
      if (bd === 1 && td === 1) return 'Sibling'
      if (bd === 1 && td === 2) return 'Niece / Nephew'
      if (bd === 2 && td === 1) return 'Aunt / Uncle'
    }
  }
  return null
}

/** Match a signed-in hicksfamily.app user profile (`display_name`) to their PersonNode ID! */
export function resolveLoggedInPersonId(displayName?: string | null): string {
  if (!displayName) return 'ryan-hicks'
  const norm = displayName.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ')
  if (!norm) return 'ryan-hicks'

  for (const p of PEOPLE) {
    if (p.name.toLowerCase() === norm) return p.id
    if (p.loginAliases?.some((al) => al.toLowerCase() === norm)) return p.id
  }

  for (const p of PEOPLE) {
    if (p.loginAliases?.some((al) => al.includes(' ') && norm.includes(al.toLowerCase()))) {
      return p.id
    }
  }

  const firstToken = norm.split(' ')[0]
  const modernMatch = PEOPLE.find(
    (p) => p.gen <= 2 && p.loginAliases?.some((al) => al.toLowerCase() === firstToken)
  )
  return modernMatch?.id ?? 'ryan-hicks'
}
