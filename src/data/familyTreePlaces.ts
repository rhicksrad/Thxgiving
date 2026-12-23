import { PEOPLE_MAP, type PersonNode } from './familyTreePeople'
import { getLifespanRange } from './familyTreeStories'

export type JourneyStageKind = 'born' | 'travel' | 'died' | 'living'

export interface PersonJourneyStop {
  id: string
  stepNumber: number
  stage: JourneyStageKind
  stageLabel: string
  yearLabel: string
  placeTitle: string
  lat: number
  lng: number
  zoom: number
  imageUrl: string
  imageCaption: string
  docId?: string
  detail: string
}

interface GazetteerMatch {
  keywords: string[]
  canonical: string
  lat: number
  lng: number
  zoom: number
  imageUrl: string
  caption: string
  docId?: string
}

const GAZETTEER: GazetteerMatch[] = [
  // --- NEXT-GENERATION GLOBAL & NAVAL POSTS (BERLIN, HEIDELBERG, PEPPERDINE, U.S. NAVY) ---
  {
    keywords: ['berlin'],
    canonical: 'Berlin, Germany (Berlin Opera Academy)',
    lat: 52.52,
    lng: 13.405,
    zoom: 11,
    imageUrl: './docs/tree/wm-hille-westphalia-windmill-farm.jpg',
    caption: 'Berlin, Germany — where bass vocalist Nick Gerding performed Mozart’s Die Zauberflöte with the Berlin Opera Academy, returning to Germany nearly two centuries after his Westphalian and Rhineland ancestors emigrated.',
    docId: 'doc-wm-hille-westphalia-windmill-farm',
  },
  {
    keywords: ['heidelberg'],
    canonical: 'Heidelberg, Baden-Württemberg, Germany',
    lat: 49.3988,
    lng: 8.6724,
    zoom: 11,
    imageUrl: './docs/tree/wm-hille-westphalia-windmill-farm.jpg',
    caption: 'Heidelberg, Germany — where Pepperdine baritone vocalist Jack Gerding studied classical music abroad near his maternal and paternal Rhineland ancestral homelands.',
    docId: 'doc-wm-hille-westphalia-windmill-farm',
  },
  {
    keywords: ['malibu', 'pepperdine'],
    canonical: 'Pepperdine University, Malibu, California',
    lat: 34.0355,
    lng: -118.7098,
    zoom: 12,
    imageUrl: './docs/tree/purdue-bell-tower.jpg',
    caption: 'Pepperdine University overlooking the Pacific at Malibu, California — collegiate music and opera alma mater of brothers Jack Gerding and Nick Gerding.',
    docId: 'doc-photo-pepperdine',
  },
  {
    keywords: ['united states navy'],
    canonical: 'United States Navy · Atlantic & Fleet Operations (Norfolk, Va.)',
    lat: 36.9466,
    lng: -76.3253,
    zoom: 9,
    imageUrl: './docs/tree/wwii-proximity-fuze-plate.jpg',
    caption: 'United States Navy fleet waters — active-duty naval service of Xavier Hicks, continuing four centuries of family seafaring from the 1620 Mayflower and 1864 Union Navy to World War II.',
    docId: 'doc-wwii-proximity-fuze',
  },

  // --- COUNTY CAVAN & COUNTY DONEGAL, ULSTER, IRELAND ---
  {
    keywords: ['donegal'],
    canonical: 'County Donegal, Province of Ulster, Ireland',
    lat: 54.6542,
    lng: -8.1096,
    zoom: 10,
    imageUrl: './docs/tree/cavan-belturbet-erne.jpg',
    caption: 'County Donegal in northwestern Ulster, Ireland — c. 1770 birthplace of maternal 5th-great-grandfather Henry P. Leeper before his crossing to New Jersey and Monongah, West Virginia.',
    docId: 'doc-rec-henry-p-leeper',
  },
  {
    keywords: ['drumbullion'],
    canonical: 'Drumbullion Townland, Killashandra, Co. Cavan, Ireland',
    lat: 54.0242,
    lng: -7.5145,
    zoom: 13,
    imageUrl: './docs/tree/ai-drumbullion-cavan-1841.jpg',
    caption: 'Drumbullion townland in Killashandra Parish, County Cavan — ancestral cartmaker’s workshop & farmstead of John Hicks Sr. (c. 1760–1840), Richard & Ann Hicks, and young Robert Hicks Sr.',
    docId: 'doc-cavan-1841-census-drumbullion',
  },
  {
    keywords: ['drumconlester'],
    canonical: 'Drumconlester Townland, Killashandra, Co. Cavan, Ireland',
    lat: 54.0285,
    lng: -7.5082,
    zoom: 13,
    imageUrl: './docs/tree/cavan-lough-oughter.jpg',
    caption: 'Drumconlester townland in Killashandra, County Cavan — home of William Cassidy and 1826 birthplace of Mary Anne (Cassidy) Hicks.',
    docId: 'doc-photo-lough-oughter',
  },
  {
    keywords: ['corradarren'],
    canonical: 'Corradarren Townland, Killashandra, Co. Cavan, Ireland',
    lat: 54.0085,
    lng: -7.5412,
    zoom: 13,
    imageUrl: './docs/tree/ulster-thatched-cottage.jpg',
    caption: 'Corradarren townland in Killashandra Parish (House 38 on the June 6, 1841 Census) — early married home of James B. & Isabella Hicks.',
    docId: 'doc-cavan-1841-corradarren-james',
  },
  {
    keywords: ['kilkannan', 'belturbet'],
    canonical: 'Kilkannan / Upper Erne Corridor, Co. Cavan, Ireland',
    lat: 54.1016,
    lng: -7.4485,
    zoom: 12,
    imageUrl: './docs/tree/cavan-belturbet-erne.jpg',
    caption: 'Upper River Erne corridor near Belturbet & Kilkannan in County Cavan — 1707 estate of John Hickes of Kilkannan, gentleman.',
    docId: 'doc-cavan-1707-kilkannan-will',
  },
  {
    keywords: ['killeshandra', 'killashandra', 'tullyhunco', 'cavan', 'ulster', 'ireland'],
    canonical: 'Killeshandra, County Cavan, Ulster, Ireland',
    lat: 54.0169,
    lng: -7.5298,
    zoom: 12,
    imageUrl: './docs/tree/cavan-killeshandra.jpg',
    caption: 'Market parish of Killeshandra in western County Cavan’s lake-and-drumlin hills, where Robert Hicks and Mary Anne Cassidy married on March 15, 1849.',
    docId: 'doc-cavan-killeshandra',
  },

  // --- ENGLAND, HOLLAND & BERMUDA / JAMESTOWN ---
  {
    keywords: ['austerfield', 'yorkshire'],
    canonical: 'Austerfield, South Yorkshire, England',
    lat: 53.4438,
    lng: -1.0007,
    zoom: 13,
    imageUrl: './docs/tree/austerfield-st-helena-church.jpg',
    caption: 'St. Helena’s Norman Church in Austerfield, Yorkshire — where Gov. William Bradford was baptized on March 19, 1589/90.',
    docId: 'doc-photo-austerfield-church',
  },
  {
    keywords: ['scrooby', 'sturton', 'nottinghamshire', 'cambridge'],
    canonical: 'Scrooby & Sturton-le-Steeple, Nottinghamshire, England',
    lat: 53.3941,
    lng: -1.0218,
    zoom: 11,
    imageUrl: './docs/tree/scrooby-manor-england.jpg',
    caption: 'Nottinghamshire & Lincolnshire fen country where Pastor John Robinson and young William Bradford gathered before escaping to Holland in 1608.',
    docId: 'doc-photo-scrooby',
  },
  {
    keywords: ['henlow', 'bedfordshire'],
    canonical: 'Henlow, Bedfordshire, England',
    lat: 52.0332,
    lng: -0.2825,
    zoom: 13,
    imageUrl: './docs/tree/bedfordshire-henlow-church.jpg',
    caption: 'St. Mary’s Parish Church in Henlow, Bedfordshire — where John Tilley married Joan Hurst (1596) and baptized Elizabeth Tilley (1607).',
    docId: 'doc-photo-henlow-church',
  },
  {
    keywords: ['fenstanton', 'huntingdonshire'],
    canonical: 'Fenstanton, Huntingdonshire, England',
    lat: 52.2991,
    lng: -0.0685,
    zoom: 13,
    imageUrl: './docs/tree/huntingdonshire-fenstanton-church.jpg',
    caption: 'Fenstanton in Huntingdonshire, England — boyhood parish of Mayflower Compact signer John Howland.',
    docId: 'doc-photo-fenstanton',
  },
  {
    keywords: ['hursley', 'clatford', 'hampshire', 'london'],
    canonical: 'Hursley & Upper Clatford, Hampshire, England',
    lat: 51.0268,
    lng: -1.3911,
    zoom: 11,
    imageUrl: './docs/tree/hampshire-hursley-church.jpg',
    caption: 'Hampshire countryside of Stephen Hopkins (bapt. 1581) and Mayflower daughter Constance Hopkins (bapt. 1606).',
    docId: 'doc-photo-hursley',
  },
  {
    keywords: ['preston parva', 'preston capes', 'daventry', 'watford', 'northamptonshire'],
    canonical: 'Daventry, Watford & Preston Capes, Northamptonshire, England',
    lat: 52.2578,
    lng: -1.1628,
    zoom: 11,
    imageUrl: './docs/tree/northamptonshire-daventry-church.jpg',
    caption: 'Northamptonshire market towns of Elizabethan blacksmith John Bliss, Rehoboth founder Thomas Bliss, and Mayflower passengers Thomas & Joseph Rogers.',
    docId: 'doc-photo-daventry',
  },
  {
    keywords: ['earl shilton', 'croft', 'leicestershire'],
    canonical: 'Earl Shilton & Croft, Leicestershire, England',
    lat: 52.5762,
    lng: -1.3174,
    zoom: 12,
    imageUrl: './docs/tree/northamptonshire-daventry-church.jpg',
    caption: 'Earl Shilton & Croft in Leicestershire, England — where Martha Hoare married George Puffer (1623) and baptized Rachel Puffer (Sept. 12, 1630, wife of Jonathan Bliss).',
    docId: 'doc-photo-daventry',
  },
  {
    keywords: ['wrington', 'pitminster', 'axminster', 'thorncombe', 'bicton', 'ottery', 'plainsfield', 'over stowey', 'somerset, england', 'somersetshire', 'bristol, england', 'devon', 'dorset'],
    canonical: 'Wrington & Pitminster, Somerset & West Country, England',
    lat: 51.3638,
    lng: -2.7601,
    zoom: 10,
    imageUrl: './docs/tree/scrooby-manor-england.jpg',
    caption: 'West Country parishes of Wrington & Pitminster, Somerset — baptismal home of First Lady Alice (Carpenter) Bradford, sister Juliana Morton, and Alice (Richards) Bradford.',
    docId: 'doc-photo-scrooby',
  },
  {
    keywords: ['shipley', 'pulborough', 'sussex', 'surrey'],
    canonical: 'Shipley & Pulborough, West Sussex, England',
    lat: 50.9856,
    lng: -0.3704,
    zoom: 11,
    imageUrl: './docs/tree/honington-warwickshire.jpg',
    caption: 'Wealden parishes of Shipley & Pulborough in West Sussex, England — home of Jacob Jutton, Sarah Helen Ansell, and 1833 birthplace of Syracuse immigrant Sarah (Jutton) Spencer.',
    docId: 'doc-photo-honington',
  },
  {
    keywords: ['stowmarket', 'southwold', 'covehithe', 'suffolk', 'wymondham', 'norfolk', 'faversham', 'kent'],
    canonical: 'East Anglia & Kent (Stowmarket, Hingham & Faversham), England',
    lat: 52.1889,
    lng: 0.9977,
    zoom: 9,
    imageUrl: './docs/tree/austerfield-st-helena-church.jpg',
    caption: 'East Anglian & Kentish parishes of Thomas Blodgett (Stowmarket), Rev. Peter Hobart & William Ripley (Hingham/Wymondham), and Thomas Call (Faversham).',
    docId: 'doc-photo-austerfield-church',
  },
  {
    keywords: ['lille', 'armentières', 'avesnes', 'montcornet', 'picardy', 'flanders', 'wallonia', 'walloon', 'canterbury'],
    canonical: 'Lille & Avesnes-sur-Helpe (Walloon Flanders) & Canterbury, Kent',
    lat: 50.6292,
    lng: 3.0573,
    zoom: 8,
    imageUrl: './docs/tree/wm-lille-vieille-bourse-flanders.jpg',
    caption: 'Walloon Flanders (Lille & Avesnes-sur-Helpe) and the Canterbury Stranger Church — homeland of Huguenot Pilgrim matriarch Hester (Mahieu) Cooke and Walloon pioneer Jessé de Forest.',
    docId: 'doc-photo-leiden-pieterskerk',
  },
  {
    keywords: ['sedan', 'saintes', 'france'],
    canonical: 'Saintes (Saintonge) & Sedan, Huguenot France',
    lat: 45.7461,
    lng: -0.6324,
    zoom: 7,
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    caption: 'French Huguenot towns of Saintes (1595 birthplace of Dr. Johannes Mousnier de la Montagne) and Sedan (refuge of Jessé de Forest & Marie du Cloux).',
    docId: 'doc-photo-leiden-pieterskerk',
  },
  {
    keywords: ['guiana', 'oyapock'],
    canonical: 'Oyapock River & Wild Coast of Guiana, South America (1623–1624)',
    lat: 4.185,
    lng: -51.635,
    zoom: 7,
    imageUrl: './docs/tree/bermuda-sea-venture-wreck.jpg',
    caption: 'Wild Coast of Guiana where Walloon leader Jessé de Forest led the 1623–1624 Dutch West India Company reconnaissance expedition and died in October 1624.',
    docId: 'doc-photo-sea-venture',
  },
  {
    keywords: ['glamorgan', 'gower', 'kittle', 'ilston', 'wales'],
    canonical: 'Gower Peninsula, Glamorgan, South Wales',
    lat: 51.5812,
    lng: -4.0754,
    zoom: 11,
    imageUrl: './docs/tree/ulster-thatched-cottage.jpg',
    caption: 'Gower Peninsula in Glamorgan, South Wales — ancestral seat of 1643 Rehoboth co-founder Richard Bowen and daughter Ruth (Bowen) Kendrick.',
    docId: 'doc-photo-ulster-cottage',
  },
  {
    keywords: ['chesterton, huntingdonshire'],
    canonical: 'Chesterton, Huntingdonshire, England',
    lat: 52.5453,
    lng: -0.3264,
    zoom: 12,
    imageUrl: './docs/tree/huntingdonshire-fenstanton-church.jpg',
    caption: 'Chesterton in Huntingdonshire, England — homeland of 1630 Great Migration master joiner William Buell of Windsor, Connecticut.',
    docId: 'doc-photo-fenstanton',
  },
  {
    keywords: ['marsh gibbon', 'wingrave', 'boveney', 'high wycombe', 'upperside', 'coleshill', 'buckinghamshire'],
    canonical: 'Marsh Gibbon, Wingrave & Vale of Aylesbury, Buckinghamshire, England',
    lat: 51.9038,
    lng: -1.0574,
    zoom: 11,
    imageUrl: './docs/tree/honington-warwickshire.jpg',
    caption: 'Buckinghamshire parishes of Marsh Gibbon (1640s home of the Quaker Paxson brothers before their 1682 voyage on the Amity), Wingrave, Boveney, and High Wycombe.',
    docId: 'doc-photo-honington',
  },
  {
    keywords: ['dundee', 'forfarshire', 'angus', 'scotland'],
    canonical: 'Dundee, Forfarshire (Angus), Scotland',
    lat: 56.462,
    lng: -2.9707,
    zoom: 10,
    imageUrl: './docs/tree/ulster-thatched-cottage.jpg',
    caption: 'Port city of Dundee on the Firth of Tay in Forfarshire (Angus), Scotland — 1720 birthplace of frontier pioneer William James Cochran.',
    docId: 'doc-photo-ulster-cottage',
  },
  {
    keywords: ['honington', 'brailes', 'snitterfield', 'stoneleigh', 'barcheston', 'wootton wawen', 'kenilworth, warwickshire', 'sutton coldfield', 'coventry', 'warwickshire', 'england'],
    canonical: 'Honington, Brailes & Snitterfield, Warwickshire, England',
    lat: 52.0817,
    lng: -1.6285,
    zoom: 11,
    imageUrl: './docs/tree/honington-warwickshire.jpg',
    caption: 'Warwickshire parishes of Honington, Brailes, Snitterfield, and Wootton Wawen — home of the Spencer, Hyatt, Padbury, and Edward Griswold lines.',
    docId: 'doc-photo-honington',
  },
  {
    keywords: ['new amsterdam', 'new harlem', 'harlem', 'vredendahl', 'bloomingdale', 'manhattan', 'castle garden', 'new york city', 'new york harbor', 'british pow new york'],
    canonical: 'New Amsterdam, New Harlem & Castle Garden, Manhattan, N.Y.',
    lat: 40.7957,
    lng: -73.9389,
    zoom: 12,
    imageUrl: './docs/tree/ai-castle-garden-packet-1851.jpg',
    caption: 'Manhattan Island — from Dr. Johannes de la Montagne’s 1637 Vredendahl farm in New Harlem and Theunis Idens Van Huyse’s Bloomingdale tract to 1849–1851 Castle Garden immigrant landings.',
    docId: 'doc-photo-castle-garden',
  },
  {
    keywords: ['flatbush', 'new utrecht', 'kings co', 'brooklyn', 'long island'],
    canonical: 'Flatbush & New Utrecht, Kings County (Brooklyn), Long Island, N.Y.',
    lat: 40.6409,
    lng: -73.9624,
    zoom: 12,
    imageUrl: './docs/tree/wm-prison-ship-martyrs-monument-brooklyn.jpg',
    caption: 'Dutch towns of Flatbush and New Utrecht on western Long Island — colonial home of the Van Huyse family and Wallabout Bay Revolutionary War prison ships.',
    docId: 'doc-wm-prison-ship-martyrs-monument-brooklyn',
  },
  {
    keywords: ['fort orange', 'albany', 'beverwijck', 'rensselaerswyck', 'queensbury camp', 'west camp', 'east camp'],
    canonical: 'Fort Orange (Albany) & Hudson Palatine Camps, New York',
    lat: 42.6526,
    lng: -73.7562,
    zoom: 12,
    imageUrl: './docs/tree/mohawk-river-valley-ny.jpg',
    caption: 'Fort Orange / Beverwijck (modern Albany, New York) — where Dr. Johannes de la Montagne served as Vice-Director (1656–1664).',
    docId: 'doc-photo-mohawk-valley',
  },
  {
    keywords: ['leiden', 'amsterdam', 'delfshaven', 'holland', 'netherlands'],
    canonical: 'Leiden & Delfshaven, The Netherlands',
    lat: 52.1575,
    lng: 4.4876,
    zoom: 13,
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    caption: 'The Gothic Pieterskerk and Green Gate neighborhood in Leiden, Holland — sanctuary of Pastor John Robinson, William Bradford, Francis Cooke, Thomas Rogers, and Dr. Johannes de la Montagne.',
    docId: 'doc-photo-leiden-pieterskerk',
  },
  {
    keywords: ['bermuda'],
    canonical: 'St. George’s Reefs, Bermuda (1609 Sea Venture Wreck)',
    lat: 32.3812,
    lng: -64.6754,
    zoom: 10,
    imageUrl: './docs/tree/bermuda-sea-venture-wreck.jpg',
    caption: 'Coral reefs of Bermuda where Stephen Hopkins survived the July 1609 hurricane wreck of the Sea Venture and built the pinnace Deliverance.',
    docId: 'doc-photo-sea-venture',
  },
  {
    keywords: ['jamestown, va', 'jamestown (1610', 'james fort', 'tidewater', 'isle of wight', 'henrico'],
    canonical: 'Jamestown & Tidewater Virginia',
    lat: 37.2085,
    lng: -76.7778,
    zoom: 10,
    imageUrl: './docs/tree/jamestown-1607-church-tower.jpg',
    caption: 'Historic James Fort on the James River, Virginia — where Stephen Hopkins endured four frontier years (1610–1614) after the Starving Time.',
    docId: 'doc-photo-jamestown-tower',
  },

  // --- WESTPHALIA, LIPPE-DETMOLD, WESTERWALD & RHINELAND, GERMANY ---
  {
    keywords: ['hummerbruch', 'extertal', 'bösingfeld', 'boesingfeld', 'alverdissen', 'detmold', 'lippe'],
    canonical: 'Hummerbruch, Bösingfeld & Detmold, Principality of Lippe, Germany',
    lat: 52.0672,
    lng: 9.1086,
    zoom: 11,
    imageUrl: './docs/tree/wm-detmold-residenzschloss-lippe.jpg',
    caption: 'Principality of Lippe-Detmold (Hummerbruch No. 144, Bösingfeld, and Detmold) — ancestral homeland of Christian Friedrich Biesemeier Sr. (1751–1812), 1849 emigrant Christian Friedrich Biesemeier, and New Franklin pioneer Christian Ernst Biesemeier.',
    docId: 'doc-wm-detmold-residenzschloss-lippe',
  },
  {
    keywords: ['kleekamp', 'borgholzhausen', 'dissen', 'ladbergen', 'tecklenburg'],
    canonical: 'Kleekamp (Borgholzhausen) & Ladbergen, Westphalia, Germany',
    lat: 52.1058,
    lng: 8.2974,
    zoom: 11,
    imageUrl: './docs/tree/wm-minden-porta-westfalica-weser.jpg',
    caption: 'Teutoburg Forest & Tecklenburg parishes of Kleekamp/Borgholzhausen and Ladbergen in Westphalia — birthplaces of Louise Marie (Keisker) Gerding (1828–1915) and 1837 Warren County pioneer Johann Heinrich Wilhelm Schroer (1800–1854).',
    docId: 'doc-wm-minden-porta-westfalica-weser',
  },
  {
    keywords: ['altenkirchen', 'westerwald', 'nassau', 'bremen', 'hamburg'],
    canonical: 'Altenkirchen (Westerwald), Hamburg & Bremen Emigration Corridor, Germany',
    lat: 50.6872,
    lng: 7.6456,
    zoom: 10,
    imageUrl: './docs/tree/westphalia-farmhouse-germany.jpg',
    caption: 'Evangelical parishes of Altenkirchen in the Westerwald and the North German port of Bremen — departure corridor of our Palatine Dippel and 1848 Westphalian Gerding emigrants.',
    docId: 'doc-photo-westphalia-farm',
  },
  {
    keywords: ['tailfingen', 'württemberg', 'wurttemberg', 'baden', 'swabia'],
    canonical: 'Tailfingen & Duchy of Württemberg, Southwest Germany',
    lat: 48.2436,
    lng: 9.0167,
    zoom: 10,
    imageUrl: './docs/tree/westphalia-farmhouse-germany.jpg',
    caption: 'Württemberg in southwest Germany — ancestral homeland of Shenandoah & Ohio pioneer family Bitzer / Pitzer (Pittser).',
    docId: 'doc-photo-westphalia-farm',
  },
  {
    keywords: ['palatinate', 'pfalz', 'kurpfalz', 'palatine'],
    canonical: 'The Rhine Palatinate (Kurpfalz), Southwest Germany',
    lat: 49.4521,
    lng: 8.1125,
    zoom: 9,
    imageUrl: './docs/tree/westphalia-farmhouse-germany.jpg',
    caption: 'Electoral Palatinate along the upper Rhine — homeland of 1709–1710 Palatine emigrants Johann Georg Dippel (Teeple), Georg Dachstätter (Dockstader), and Casselman.',
    docId: 'doc-photo-westphalia-farm',
  },
  {
    keywords: ['krefeld', 'crefelt', 'lower rhineland', 'rhineland, germany', 'rhineland, prussia'],
    canonical: 'Krefeld (Crefelt) & the Lower Rhineland, Germany',
    lat: 51.3388,
    lng: 6.5853,
    zoom: 11,
    imageUrl: './docs/tree/wm-krefeld-burg-linn-rhineland.jpg',
    caption: 'Krefeld on the Lower Rhine — 1812 birthplace of Syracuse pioneer Peter D. Muller Sr.',
    docId: 'doc-wm-krefeld-burg-linn-rhineland',
  },
  {
    keywords: ['hille', 'minden', 'westphalia', 'prussia', 'germany'],
    canonical: 'Hille & Minden-Ravensberg, Westphalia, Germany',
    lat: 52.3274,
    lng: 8.7458,
    zoom: 11,
    imageUrl: './docs/tree/wm-hille-westphalia-windmill-farm.jpg',
    caption: 'Evangelical parish of Hille and Minden-Ravensberg in Westphalia — home of Friedrich Wilhelm Gerding (1807–1868), Sophie Caroline Louise Stelze (1807–1853), and Sept. 11, 1827 birthplace of Union militiaman Pvt. Christian Heinrich Gerding.',
    docId: 'doc-wm-hille-westphalia-windmill-farm',
  },

  // --- PLYMOUTH COLONY, MASSACHUSETTS & CONNECTICUT ---
  {
    keywords: ['eastham', 'cape cod', 'provincetown', 'barnstable', 'tisbury', 'sandwich'],
    canonical: 'Eastham & Cape Cod, Plymouth Colony, Mass.',
    lat: 41.8301,
    lng: -69.9739,
    zoom: 11,
    imageUrl: './docs/tree/first-encounter-beach-eastham.jpg',
    caption: 'Outer Cape Cod at Eastham & Cape Cod Bay — pioneered by Mayflower passengers Lt. Joseph Rogers and Constance (Hopkins) Snow.',
    docId: 'doc-photo-first-encounter',
  },
  {
    keywords: ['hingham', 'nantasket', 'hull'],
    canonical: 'Hingham & Nantasket (Hull), Massachusetts Bay',
    lat: 42.2418,
    lng: -70.8898,
    zoom: 12,
    imageUrl: './docs/tree/duxbury-standish-shore.jpg',
    caption: 'Hingham on Massachusetts Bay — founded in 1635 by ancestor Rev. Peter Hobart (Old Ship Church) and home to the Ripley, Bosworth, and Richards families.',
    docId: 'doc-art-pilgrims-church',
  },
  {
    keywords: ['dorchester', 'weymouth', 'boston', 'roxbury', 'mount wollaston', 'dedham', 'cambridge, mass', 'watertown', 'ship planter', 'susan and ellen'],
    canonical: 'Boston, Dorchester & Weymouth, Massachusetts Bay',
    lat: 42.3188,
    lng: -71.0456,
    zoom: 11,
    imageUrl: './docs/tree/wm-hingham-old-ship-church-1681.jpg',
    caption: 'Massachusetts Bay harbor settlements of Boston, Dorchester (1630 Mary and John landing), and Weymouth — colonial home of Thomas & Welthian Richards, Thomas Bliss, Edward Bosworth, and Richard Bowen.',
    docId: 'doc-wm-hingham-old-ship-church-1681',
  },
  {
    keywords: ['salem village', 'salem', 'danvers', 'wenham', 'ipswich', 'newbury', 'chelmsford', 'lynn'],
    canonical: 'Salem Village, Lynn, Wenham, Ipswich & Chelmsford, Essex/Middlesex Cos., Mass.',
    lat: 42.5651,
    lng: -70.9285,
    zoom: 11,
    imageUrl: './docs/tree/pilgrims-going-to-church.jpg',
    caption: 'North Shore & Merrimack parishes of Salem Village, Wenham, Ipswich, and Chelmsford — home of Samuel Abbe (before moving to Windham in 1697) and Edward Spalding.',
    docId: 'doc-art-pilgrims-church',
  },
  {
    keywords: ['charlestown', 'malden', 'woburn', 'medford', 'lexington', 'saco'],
    canonical: 'Charlestown, Malden & Woburn, Massachusetts Bay',
    lat: 42.4251,
    lng: -71.0662,
    zoom: 11,
    imageUrl: './docs/tree/lexington-battle-1775.jpg',
    caption: 'Massachusetts Bay towns of Charlestown, Malden, and Woburn — colonial home of five generations of the Call and Blodgett families.',
    docId: 'doc-mass-soldiers-dunham',
  },
  {
    keywords: ['longmeadow', 'springfield', 'hadley', 'northfield', 'enfield', 'oxford, mass', 'oxford, worcester', 'worcester co'],
    canonical: 'Longmeadow, Springfield, Hadley & Northfield, Mass.',
    lat: 42.0501,
    lng: -72.5801,
    zoom: 12,
    imageUrl: './docs/tree/windsor-connecticut-colonial.jpg',
    caption: 'Connecticut River valley at Longmeadow and Springfield — pioneered by Quartermaster George Colton and home of Anna Submit (Colton) Buell.',
    docId: 'doc-buell-1956-bradford',
  },
  {
    keywords: ['duxbury', 'rocky nook', 'kingston', 'plympton', 'halifax', 'middleborough', 'scituate', 'rochester, mass', 'wareham', 'marshfield'],
    canonical: 'Duxbury, Rocky Nook & Plymouth Bay Towns, Mass.',
    lat: 42.0418,
    lng: -70.6723,
    zoom: 11,
    imageUrl: './docs/tree/duxbury-standish-shore.jpg',
    caption: 'Plymouth Bay towns of Duxbury, Rocky Nook, Middleborough, Plympton, and Rochester settled by the children of Howland, Cooke, Bradford, and Rogers.',
    docId: 'doc-photo-howland-house',
  },
  {
    keywords: ['plymouth', 'coles hill'],
    canonical: 'Plymouth Harbor, Plymouth Colony, Mass.',
    lat: 41.9584,
    lng: -70.662,
    zoom: 13,
    imageUrl: './docs/tree/howland-house-1667.jpg',
    caption: 'Plymouth Harbor and the standing 1667 Jabez Howland House — December 1620 landing place of all ten Mayflower ancestors.',
    docId: 'doc-photo-howland-house',
  },
  {
    keywords: ['rehoboth', 'norton, bristol', 'bristol co., mass', 'braintree'],
    canonical: 'Rehoboth, Bristol County, Massachusetts',
    lat: 41.8404,
    lng: -71.2495,
    zoom: 12,
    imageUrl: './docs/tree/rehoboth-massachusetts-colonial.jpg',
    caption: 'Rehoboth, co-founded in 1643 by Puritan blacksmith Thomas Bliss and home to five generations of Bliss ironworkers and patriots.',
    docId: 'doc-photo-rehoboth',
  },
  {
    keywords: ['swansea'],
    canonical: 'Swansea, Bristol County, Massachusetts',
    lat: 41.7482,
    lng: -71.1898,
    zoom: 12,
    imageUrl: './docs/tree/swansea-massachusetts-colonial.jpg',
    caption: 'Frontier Swansea — home of Jonathan Bosworth Jr. & Hannah Howland and final home of Mayflower matriarch Elizabeth (Tilley) Howland (d. 1687).',
    docId: 'doc-photo-swansea',
  },
  {
    keywords: ['attleborough'],
    canonical: 'Attleborough, Bristol County, Massachusetts',
    lat: 41.9445,
    lng: -71.2856,
    zoom: 12,
    imageUrl: './docs/tree/lexington-battle-1775.jpg',
    caption: 'Attleborough, Massachusetts — from which Drummer Abial Dunham Sr. marched on the Lexington Alarm of April 19, 1775.',
    docId: 'doc-photo-lexington-1775',
  },
  {
    keywords: ['colrain', 'franklin co., mass'],
    canonical: 'Colrain, Franklin County, Massachusetts',
    lat: 42.6731,
    lng: -72.6845,
    zoom: 12,
    imageUrl: './docs/tree/colrain-franklin-county-ma.jpg',
    caption: 'Hill town of Colrain in northwestern Massachusetts — post-Revolution home of Pvt. Stoddard Totman, Joel Call Sr., and Abial Dunham Jr.',
    docId: 'doc-photo-colrain-ma',
  },
  {
    keywords: ['cheshire', 'lanesboro', 'berkshire'],
    canonical: 'Cheshire & Lanesboro, Berkshire Hills, Mass.',
    lat: 42.5618,
    lng: -73.1629,
    zoom: 11,
    imageUrl: './docs/tree/berkshire-hills-cheshire-ma.jpg',
    caption: 'Berkshire hills of Lanesboro and Cheshire where Jacob Bliss was born in 1783 and chopped four acres of heavy forest in four months to earn his freedom.',
    docId: 'doc-photo-berkshires-cheshire',
  },
  {
    keywords: ['windham', 'norwich', 'scotland parish', 'woodstock, conn'],
    canonical: 'Windham & Norwich, Windham County, Connecticut',
    lat: 41.6998,
    lng: -72.1573,
    zoom: 12,
    imageUrl: './docs/tree/windham-connecticut-historic.jpg',
    caption: 'Historic Windham and Norwich, Connecticut — where Gov. William Bradford’s granddaughter Hannah (Bradford) Ripley, Deacon Thomas Bingham, and Pastor John Robinson’s descendants converged.',
    docId: 'doc-buell-1956-bradford',
  },
  {
    keywords: ['killingworth', 'kenilworth', 'clinton, conn', 'guilford', 'saybrook', 'bride brook', 'east lyme'],
    canonical: 'Killingworth & Saybrook Shoreline, Connecticut',
    lat: 41.3595,
    lng: -72.5645,
    zoom: 11,
    imageUrl: './docs/tree/windsor-connecticut-colonial.jpg',
    caption: 'Connecticut Sound towns of Killingworth (founded 1663 by Deputy Edward Griswold and Samuel Buell) and Saybrook (site of Lt. Jonathan Rudd’s 1647 Bride Brook wedding).',
    docId: 'doc-buell-1956-bradford',
  },
  {
    keywords: ['weston', 'easton', 'stratfield', 'stratford, conn', 'fairfield co'],
    canonical: 'Weston, Easton & Stratford, Fairfield County, Conn.',
    lat: 41.2512,
    lng: -73.3182,
    zoom: 11,
    imageUrl: './docs/tree/windham-connecticut-historic.jpg',
    caption: 'Fairfield County ridges of Stratford, Weston, and Easton — Patriot home of Capt. Najah Bennett, Lt. Isaac Bennett, and Eunice (Bennett) Bliss.',
    docId: 'doc-bliss-1881-jacob',
  },
  {
    keywords: ['windsor', 'stafford', 'somers, conn', 'tolland', 'hartford', 'conn.', 'connecticut', 'n.h.'],
    canonical: 'Windsor, Somers & Stafford, Connecticut',
    lat: 41.9584,
    lng: -72.3029,
    zoom: 10,
    imageUrl: './docs/tree/windsor-connecticut-colonial.jpg',
    caption: 'Connecticut River and Tolland County hill towns of pioneer master joiner William Buell, Thomas (5) Buell, and Capt. John Blodgett.',
    docId: 'doc-buell-1956-bradford',
  },

  // --- NEW YORK: MANHATTAN, HERKIMER, FULTON, CORTLAND, WAYNE, ONONDAGA & WANAKENA ---
  {
    keywords: ['woodstock, vt', 'woodstock & bridgewater, vt', 'bridgewater, vt', 'vermont', 'vt.'],
    canonical: 'Woodstock & Bridgewater, Windsor County, Vermont',
    lat: 43.6242,
    lng: -72.5184,
    zoom: 11,
    imageUrl: './docs/tree/colrain-franklin-county-ma.jpg',
    caption: 'Green Mountain valleys of Woodstock and Bridgewater, Vermont — post-Revolution homestead of Pvt. John Bosworth before moving west to New York.',
    docId: 'doc-photo-colrain-ma',
  },
  {
    keywords: ['bristol co., r.i', 'bristol, r.i', 'rhode island', 'r.i.'],
    canonical: 'Bristol & Providence Plantations, Rhode Island',
    lat: 41.6771,
    lng: -71.2662,
    zoom: 11,
    imageUrl: './docs/tree/swansea-massachusetts-colonial.jpg',
    caption: 'Narragansett Bay and Rhode Island service corridor of Col. Christopher Lippitt’s 1776 Regiment (Pvt. Levi Bliss) and neighboring Rehoboth/Swansea families.',
    docId: 'doc-photo-swansea',
  },
  {
    keywords: ['goshen, orange', 'smith’s clove', 'orange co., n.y', 'orange county, n.y', 'ulster co., n.y', 'dutchess'],
    canonical: 'Goshen & Smith’s Clove, Orange County, Hudson Highlands, N.Y.',
    lat: 41.402,
    lng: -74.3243,
    zoom: 11,
    imageUrl: './docs/tree/mohawk-river-valley-ny.jpg',
    caption: 'Orange County in New York’s Hudson Highlands — Revolutionary War muster ground of Capt. Garrett Miller Sr. & Pvt. Peter Miller and 1762 birthplace of Mary (Miller) Miller.',
    docId: 'doc-photo-mohawk-valley',
  },
  {
    keywords: ['rushford', 'allegany co', 'genesee', 'western n.y'],
    canonical: 'Rushford, Allegany County, Western New York',
    lat: 42.3912,
    lng: -78.2531,
    zoom: 11,
    imageUrl: './docs/tree/erie-canal-locks-historic.jpg',
    caption: 'Western New York frontier town of Rushford in Allegany County — final homestead of Revolutionary War soldier Pvt. John Bosworth (1762–1831).',
    docId: 'doc-photo-erie-canal',
  },
  {
    keywords: ['quebec', 'montreal', 'detroit'],
    canonical: 'Quebec & Detroit Frontier Captivity Corridor (1778–1783)',
    lat: 46.8139,
    lng: -71.208,
    zoom: 7,
    imageUrl: './docs/tree/war-of-1812-battle.jpg',
    caption: 'Northern British captivity route from Detroit to Quebec endured by Monongahela frontier ranger Capt. Nathaniel Cochran (1778–1783) before walking home to western Virginia.',
    docId: 'doc-art-war-1812',
  },
  {
    keywords: ['wanakena', 'cranberry lake', 'st. lawrence'],
    canonical: 'Wanakena & Cranberry Lake, Adirondack Park, N.Y.',
    lat: 44.1389,
    lng: -74.9183,
    zoom: 12,
    imageUrl: './docs/tree/ai-wanakena-adirondack-camp.jpg',
    caption: 'Wanakena on the Oswegatchie River & Cranberry Lake in the northern Adirondacks — Bob and Sarah Hicks’s cherished annual summer camp.',
    docId: 'doc-photo-wanakena-bridge',
  },
  {
    keywords: ['salisbury'],
    canonical: 'Salisbury Center & Salisbury Corners, Herkimer Co., N.Y.',
    lat: 43.1376,
    lng: -74.7918,
    zoom: 13,
    imageUrl: './docs/tree/ai-salisbury-center-1889.jpg',
    caption: 'Salisbury Center beside the 1875 Spruce Creek Covered Bridge — general store & Post Office of Robert Hicks Sr., Postmaster Robert H. Hicks, and Ina A. Bliss, and Plot D-28 in Salisbury Rural Cemetery.',
    docId: 'doc-photo-salisbury-bridge',
  },
  {
    keywords: ['stratford', 'emmonsburg', 'fulton co'],
    canonical: 'Stratford & Emmonsburg, Fulton County, New York',
    lat: 43.1784,
    lng: -74.6968,
    zoom: 12,
    imageUrl: './docs/tree/salisbury-bridge-1875.jpg',
    caption: 'Timbered Adirondack foothills of Stratford and Emmonsburg on East Canada Creek — cleared in 1803 by Jacob Bliss and settled in the 1850s by Robert Sr., James B., and Samuel Hicks.',
    docId: 'doc-herkimer-1893-salisbury',
  },
  {
    keywords: ['norway'],
    canonical: 'Town of Norway, Herkimer County, New York',
    lat: 43.2045,
    lng: -74.9532,
    zoom: 12,
    imageUrl: './docs/tree/fairfield-academy-herkimer.jpg',
    caption: 'Upland Town of Norway in Herkimer County — July 14, 1858 birthplace of Postmaster Robert H. Hicks and 1860 farmhouse of Robert Hicks Sr. & Mary Anne Cassidy.',
    docId: 'doc-herkimer-1893-bio',
  },
  {
    keywords: ['fonda', 'caughnawaga', 'charleston, montgomery', 'st. johnsville', 'johnstown', 'sloansville', 'schoharie'],
    canonical: 'Fonda & Sloansville, Montgomery & Schoharie Cos., N.Y.',
    lat: 42.9537,
    lng: -74.3765,
    zoom: 11,
    imageUrl: './docs/tree/mohawk-river-valley-ny.jpg',
    caption: 'Mohawk & Schoharie Valley farms of Fonda and Sloansville — 19th-century home of George, Peter, Edward, and Charles Edward Teeple and William & Abbie (Wilson) Wood.',
    docId: 'doc-photo-mohawk-valley',
  },
  {
    keywords: ['german flatts', 'stone arabia', 'palatine', 'manheim', 'fairfield', 'little falls', 'oppenheim', 'whitesboro', 'winfield', 'herkimer', 'colonial new york'],
    canonical: 'German Flatts, Stone Arabia, Little Falls & Fairfield, Mohawk Valley, N.Y.',
    lat: 43.0434,
    lng: -74.8596,
    zoom: 11,
    imageUrl: './docs/tree/herkimer-little-falls.jpg',
    caption: 'Mohawk Valley towns of German Flatts (1814 Reformed Dutch wedding of Heinrich Doxtader & Maria Casselman), Little Falls, Oppenheim, and Fairfield Academy.',
    docId: 'doc-photo-fairfield-academy',
  },
  {
    keywords: ['truxton', 'cortland', 'earlville', 'lebanon', 'madison co'],
    canonical: 'Truxton & Cortland, Cortland County, New York',
    lat: 42.7131,
    lng: -76.0285,
    zoom: 11,
    imageUrl: './docs/tree/erie-canal-locks-historic.jpg',
    caption: 'Cortland & Madison County valleys of Truxton, Cortland, and Earlville — where the Call, Buell, Bosworth, Totman, and Dunham Mayflower lines converged.',
    docId: 'doc-buell-1956-bradford',
  },
  {
    keywords: ['lyons', 'wayne co', 'clifton springs'],
    canonical: 'Lyons, Wayne County (Erie Canal Corridor), N.Y.',
    lat: 43.0642,
    lng: -76.9933,
    zoom: 12,
    imageUrl: './docs/tree/erie-canal-locks-historic.jpg',
    caption: 'Erie Canal port of Lyons in Wayne County, New York — 1851 birthplace of Clara Estelle (Buell) Call.',
    docId: 'doc-photo-erie-canal',
  },
  {
    keywords: ['syracuse', 'onondaga', 'oakwood', 'geddes', 'dewitt', 'schroon lake'],
    canonical: 'Syracuse, DeWitt & Oakwood Cemetery, Onondaga Co., N.Y.',
    lat: 43.0481,
    lng: -76.1474,
    zoom: 12,
    imageUrl: './docs/tree/syracuse-erie-canal.jpg',
    caption: 'Syracuse & DeWitt, New York — home of the Hicks, Teeple, Muller, Spencer, and Jutton families, and birthplace of Bill, Bob & John Hicks.',
    docId: 'doc-syracuse-1942-charles',
  },

  // --- PENNSYLVANIA, MARYLAND, NORTH CAROLINA, WEST VIRGINIA, KENTUCKY, OHIO & NEW JERSEY ---
  {
    keywords: ['pluckemin', 'basking ridge', 'raritan', 'bridgewater, somerset', 'bridgewater twp', 'bedminster', 'somerset co., n.j', 'morristown', 'morris co', 'monmouth co', 'woodbury, n.j', 'gloucester co., n.j', 'hunterdon', 'mercer co', 'n.j.', 'new jersey'],
    canonical: 'Somerset County (Pluckemin, Raritan, Bridgewater & Basking Ridge), New Jersey',
    lat: 40.6654,
    lng: -74.6391,
    zoom: 10,
    imageUrl: './docs/tree/wm-somerset-county-raritan-pluckemin-nj.jpg',
    caption: 'Colonial Somerset County, New Jersey — shared valley of Ide & Edward Montanye, Palatine pioneer Johann Georg Dippel (Teeple), George Teeple, William Miller, and Rev. War martyr Capt. Garrett Miller Sr.',
    docId: 'doc-art-cp-1777-pluckemin',
  },
  {
    keywords: ['solebury', 'middletown twp', 'neshaminy', 'lahaska', 'buckingham mm', 'bucks co', 'ship amity', 'philadelphia', 'chester co', 'lancaster co', 'cumberland co., pa', 'washington co., pa', 'fayette co., pa', 'greene co., pa', 'pennsylvania', 'pa.'],
    canonical: 'Middletown & Solebury (Buckingham MM), Bucks Co. & Pennsylvania',
    lat: 40.3368,
    lng: -75.0596,
    zoom: 9,
    imageUrl: './docs/tree/shenandoah-ridge-virginia.jpg',
    caption: 'Pennsylvania Quaker and frontier gateway from Buckingham Monthly Meeting in Bucks County (Joseph Hartley Sr. & Elizabeth Wasson) across Cumberland and Washington Counties toward the Ohio Valley.',
    docId: 'doc-photo-shenandoah',
  },
  {
    keywords: ['piscataway', "prince george's", 'prince george’s', 'montgomery co., md', 'frederick co., md', 'baltimore', 'maryland', 'md.'],
    canonical: 'Piscataway, Prince George’s & Montgomery Counties, Maryland',
    lat: 38.7985,
    lng: -76.9682,
    zoom: 10,
    imageUrl: './docs/tree/shenandoah-ridge-virginia.jpg',
    caption: 'Potomac shore parishes of Prince George’s and Montgomery Counties, Maryland — 18th-century birthplace of Samuel Upton, Mary Ann Lanham, and Revolutionary Patriot Pvt. William David Coy.',
    docId: 'doc-photo-shenandoah',
  },
  {
    keywords: ['chatham co', 'dobbs co', 'cane creek', 'wayne co., n.c', 'north carolina', 'n.c.'],
    canonical: 'Chatham & Dobbs Counties, North Carolina',
    lat: 35.7212,
    lng: -79.2754,
    zoom: 9,
    imageUrl: './docs/tree/shenandoah-ridge-virginia.jpg',
    caption: 'North Carolina Quaker Piedmont of Chatham County — home of Edom Ratcliff Sr., Rachel Cashatt, and young Edom Ratcliff Jr. prior to their 1804 free-soil Quaker migration to Highland County, Ohio.',
    docId: 'doc-photo-shenandoah',
  },
  {
    keywords: ['berkeley co', 'martinsburg', 'south branch potomac', 'hampshire co', 'hardy co', 'shenandoah', 'frederick co., va'],
    canonical: 'Berkeley County & South Branch Potomac, Shenandoah Valley, Va./W.Va.',
    lat: 39.4562,
    lng: -77.9639,
    zoom: 10,
    imageUrl: './docs/tree/shenandoah-ridge-virginia.jpg',
    caption: 'Lower Shenandoah Valley and Potomac ridges of Berkeley County (now West Virginia) — birthplace of John C. Pitzer (1777) and frontier posting of early Stutler and Cochran families.',
    docId: 'doc-photo-shenandoah',
  },
  {
    keywords: ['masontown', 'newburg', 'preston co'],
    canonical: 'Masontown, Newburg & Preston County, West Virginia',
    lat: 39.5518,
    lng: -79.7973,
    zoom: 11,
    imageUrl: './docs/tree/wm-preston-county-tray-run-viaduct-bo.jpg',
    caption: 'Allegheny mountain ridges and B&O Railroad Tray Run Viaduct in Preston County, West Virginia — home of Masontown founder Squire Edward Hartley, Union Capt. Samuel Holt (17th W.Va. Inf.), Maria Elizabeth McGee, and Rev. War pensioner Thomas McGee Sr.',
    docId: 'doc-wm-preston-county-tray-run-viaduct-bo',
  },
  {
    keywords: ['monongah', 'fairmont', 'prickett', 'marion co., w.va', 'marion co., va', 'monongalia', 'harrison co., va', 'clarksburg', 'w.va.', 'west virginia'],
    canonical: 'Monongah & Fairmont, Marion & Monongalia Cos., W.Va.',
    lat: 39.4851,
    lng: -80.1426,
    zoom: 11,
    imageUrl: './docs/tree/wm-monongahela-river-fairmont-bridge-wv.jpg',
    caption: 'Upper Monongahela Valley at Monongah and Fairmont, West Virginia — settled in 1795 by County Donegal Ulster pioneer Henry P. Leeper alongside Rev. War Patriots Pvt. Peter Miller and Capt. Nathaniel Cochran.',
    docId: 'doc-wm-monongahela-river-fairmont-bridge-wv',
  },
  {
    keywords: ['estill co', 'powell co', 'clay city', 'clark co., ky', 'madison co., ky', 'garrard co', 'ky.', 'kentucky'],
    canonical: 'Estill, Powell, Clark, Madison & Garrard Counties, Kentucky',
    lat: 37.7626,
    lng: -84.0868,
    zoom: 9,
    imageUrl: './docs/tree/wm-kentucky-river-palisades-clark-estill.jpg',
    caption: 'Kentucky River Palisades and foothills of Estill, Clark, Powell, Madison, and Garrard Counties — home of Union Andersonville survivor Pvt. John B. Kimbrell, the Howard & Fritts families, and early Coy pioneers.',
    docId: 'doc-wm-kentucky-river-palisades-clark-estill',
  },
  {
    keywords: ['highland co', 'clinton co., ohio', 'dodson twp', 'lynchburg, ohio', 'jamestown, greene', 'greene co', 'cincinnati', 'hamilton co., ohio', 'ross co., ohio', 'preble co', 'carroll co., ohio', 'delaware co., ohio', 'butler co., ohio', 'ohio'],
    canonical: 'Highland, Clinton, Greene & Ross Counties, Southern Ohio',
    lat: 39.3012,
    lng: -83.6918,
    zoom: 9,
    imageUrl: './docs/tree/fountain-county-courthouse-in.jpg',
    caption: 'Free-soil southern Ohio farm counties of Highland, Clinton, and Greene — settled after 1804 by North Carolina Quakers Edom Ratcliff Sr. & Jr., Berkeley Co. pioneer John C. Pitzer, Union veteran Pvt. John Andrew Pittser (60th Ohio), and Samuel Thompson Shrack.',
    docId: 'doc-fountain-1920-kimbrell',
  },
  {
    keywords: ['andersonville', 'camp sumter', 'georgia', 'ga.'],
    canonical: 'Andersonville Prison (Camp Sumter), Macon County, Georgia',
    lat: 32.1957,
    lng: -84.1296,
    zoom: 12,
    imageUrl: './docs/tree/wm-andersonville-camp-sumter-1864.jpg',
    caption: 'Camp Sumter military prison at Andersonville, Georgia — endured and survived in 1864–1865 by Union cavalryman Pvt. John B. Kimbrell (14th Ky. Inf.).',
    docId: 'doc-wm-andersonville-camp-sumter-1864',
  },
  {
    keywords: ['hilton head', 'south carolina'],
    canonical: 'Hilton Head Island, Beaufort County, South Carolina',
    lat: 32.1388,
    lng: -80.8098,
    zoom: 11,
    imageUrl: './docs/tree/hilton-head-lighthouse.jpg',
    caption: 'Harbour Town and Hilton Head Island, South Carolina — cherished family coastal gathering spot.',
    docId: 'doc-photo-hilton-head',
  },
  {
    keywords: ['petersburg', 'bermuda hundred', 'wilderness', 'spotsylvania', 'virginia', 'va.'],
    canonical: 'Virginia & Shenandoah / Tidewater Frontier',
    lat: 37.3212,
    lng: -77.4412,
    zoom: 8,
    imageUrl: './docs/tree/summary-art/cp-1864-petersburg-trenches.jpg',
    caption: 'Virginia campaigns and colonial settlements — from early Tidewater & Shenandoah frontiers to the 1864 Union siege lines at Petersburg manned by Pvt. James B. Hicks (16th N.Y.) and Pvt. John Andrew Pittser (60th Ohio).',
    docId: 'doc-art-cp-1864-petersburg',
  },
  {
    keywords: ['vicksburg', 'miss.'],
    canonical: 'Vicksburg National Cemetery, Warren County, Mississippi',
    lat: 32.3735,
    lng: -90.8712,
    zoom: 12,
    imageUrl: './docs/tree/civil-war-union-1864.jpg',
    caption: 'Vicksburg on the Mississippi River — where 4th-great-grandfather Pvt. Adam Ferrell (Co. H, 34th Indiana Infantry) gave his life for the Union on July 26, 1863.',
    docId: 'doc-art-civil-war-navy',
  },
  {
    keywords: ['kirklin', 'frankfort', 'clinton co', 'russiaville', 'howard co., ind', 'terhune', 'boone co', 'delphi', 'carroll co., ind'],
    canonical: 'Clinton, Howard & Carroll Counties, Indiana',
    lat: 40.3125,
    lng: -86.4112,
    zoom: 10,
    imageUrl: './docs/tree/crawfordsville-montgomery-in.jpg',
    caption: 'North-central Indiana prairies of Kirklin, Frankfort, Russiaville, and Delphi — farmed by Union veteran Pvt. John Andrew Pittser (60th Ohio Inf.), Nancy Jane Ferrell, and James Madison Swisher.',
    docId: 'doc-photo-montgomery-in',
  },
  {
    keywords: ['adams twp', 'decatur co', 'ripley co', 'switzerland co', 'bartholomew co'],
    canonical: 'Decatur & Switzerland Counties, Southeastern Indiana',
    lat: 39.3389,
    lng: -85.4836,
    zoom: 9,
    imageUrl: './docs/tree/wabash-river-lafayette.jpg',
    caption: 'Southeastern Indiana clearings of Rev. War Patriot Pvt. William David Coy (d. 1833 Switzerland Co.), War of 1812 soldier Thomas Coy, and Vicksburg volunteer Pvt. Adam Ferrell.',
    docId: 'doc-photo-wabash-river',
  },
  {
    keywords: ['vermillion co', 'vermilion co', 'danville'],
    canonical: 'Vermillion Co., Indiana & Danville, Vermilion Co., Illinois',
    lat: 40.1245,
    lng: -87.6301,
    zoom: 10,
    imageUrl: './docs/tree/wabash-river-lafayette.jpg',
    caption: 'Wabash-Vermilion borderlands where pioneer minister Rev. William Stutler (d. 1830), Jasper Writer Randall, and Dewitt Clinton Jones settled.',
    docId: 'doc-photo-wabash-river',
  },

  // --- INDIANA: LAFAYETTE, PURDUE, WINGATE, HILLSBORO, MUNCIE, VALPARAISO, INDIANAPOLIS ---
  {
    keywords: ['st. louis', 'st louis', 'ksdk'],
    canonical: 'St. Louis (KSDK Newsroom), Missouri',
    lat: 38.627,
    lng: -90.1994,
    zoom: 11,
    imageUrl: './docs/tree/kyle-gerding-mid-america-emmy.jpg',
    caption: 'St. Louis, Missouri — newsroom seat of KSDK (5 On Your Side), where Kyle Gerding won a 50th Annual Mid-America Emmy Award for Evening Newscast ("House Explosion 5PM").',
    docId: 'doc-kyle-gerding-mid-america-emmy',
  },
  {
    keywords: ['valparaiso', 'porter co'],
    canonical: 'Valparaiso, Porter County, Indiana',
    lat: 41.4731,
    lng: -87.0611,
    zoom: 12,
    imageUrl: './docs/tree/purdue-bell-tower.jpg',
    caption: 'Valparaiso in northwestern Indiana — home of Kevin & Cindy Hicks and Avery, Carson, Xavier, and Maddie Hicks.',
    docId: 'doc-photo-purdue-bell-tower',
  },
  {
    keywords: ['indianapolis'],
    canonical: 'Indianapolis, Marion County, Indiana',
    lat: 39.7686,
    lng: -86.1626,
    zoom: 12,
    imageUrl: './docs/tree/indiana-statehouse-indianapolis.jpg',
    caption: 'Indianapolis & the Indiana Statehouse — home of Bill & Charlotte Hicks and seat of Bob Hicks’s 1976 Sagamore of the Wabash and Sarah Hicks’s State Textbook Committee appointments.',
    docId: 'doc-photo-indiana-statehouse',
  },
  {
    keywords: ['swayzee', 'grant co'],
    canonical: 'Swayzee, Grant County, Indiana',
    lat: 40.5081,
    lng: -85.8253,
    zoom: 12,
    imageUrl: './docs/tree/wabash-river-lafayette.jpg',
    caption: 'Swayzee in north-central Indiana — home of John Charles & Tammy Hicks.',
    docId: 'doc-buell-1956-hicks',
  },
  {
    keywords: ['selma', 'muncie', 'delaware co'],
    canonical: 'Selma & Muncie, Delaware County, Indiana',
    lat: 40.1934,
    lng: -85.2705,
    zoom: 11,
    imageUrl: './docs/tree/muncie-delaware-courthouse.jpg',
    caption: 'Selma and Muncie in Delaware County, Indiana — home of Paul J. Holt & Dorothea Leeper and birthplace of maternal grandmother Gertrude Jane Holt.',
    docId: 'doc-photo-muncie-delaware',
  },
  {
    keywords: ['hillsboro', 'fountain co'],
    canonical: 'Hillsboro, Fountain County, Indiana',
    lat: 40.1078,
    lng: -87.1592,
    zoom: 12,
    imageUrl: './docs/tree/fountain-county-courthouse-in.jpg',
    caption: 'Hillsboro in Fountain County, Indiana — farmstead of William Pittser and Dec. 18, 1920 wedding site of Florence Marie Pittser & Mart Howard Kimbrell.',
    docId: 'doc-fountain-1920-kimbrell',
  },
  {
    keywords: ['wingate', 'darlington', 'montgomery co'],
    canonical: 'Wingate & Darlington, Montgomery County, Indiana',
    lat: 40.1723,
    lng: -87.0714,
    zoom: 11,
    imageUrl: './docs/tree/crawfordsville-montgomery-in.jpg',
    caption: 'Wingate and Darlington in Montgomery County, Indiana — farms of Grant Kimbrell and Mart Howard Kimbrell, and Oct. 1, 1924 birthplace of Les Kimbrell.',
    docId: 'doc-photo-montgomery-in',
  },
  {
    keywords: ['purdue', 'west lafayette'],
    canonical: 'Purdue University, West Lafayette, Indiana',
    lat: 40.4259,
    lng: -86.9081,
    zoom: 13,
    imageUrl: './docs/tree/purdue-university-hall.jpg',
    caption: 'Purdue University in West Lafayette, Indiana — campus of Prof. Charles R. Hicks, GI Bill engineer Les Kimbrell (’53), Bill Hicks (’66), Bob Hicks (’75), and Avery Hicks.',
    docId: 'doc-photo-purdue',
  },
  {
    keywords: ['lafayette', 'tippecanoe', '22nd st'],
    canonical: 'Lafayette, Tippecanoe County, Indiana',
    lat: 40.4167,
    lng: -86.8753,
    zoom: 12,
    imageUrl: './docs/tree/lafayette-courthouse-in.jpg',
    caption: 'Lafayette, Indiana — 1016 S. 22nd St., First Baptist Church (1970), Kimbrell’s Garage, Southwestern & Wea Ridge Middle Schools, and LSC Board of School Trustees.',
    docId: 'doc-photo-lafayette-courthouse',
  },

  // --- MISSOURI, NEW ORLEANS GATEWAY & GREAT PLAINS ---
  {
    keywords: ['new orleans', 'louisiana'],
    canonical: 'Port of New Orleans Crescent Levee, Louisiana',
    lat: 29.9511,
    lng: -90.0715,
    zoom: 12,
    imageUrl: './docs/tree/wm-new-orleans-crescent-levee-1850s.jpg',
    caption: 'Mississippi River steamboat levee at the Port of New Orleans — where twenty-year-old Christian Heinrich Gerding landed from Bremen on February 11, 1848 before ascending to Missouri.',
    docId: 'doc-wm-new-orleans-crescent-levee-1850s',
  },
  {
    keywords: ['boeuf', 'new haven', 'washington, franklin', 'washington, mo', 'franklin co., mo', 'franklin county, mo'],
    canonical: 'Boeuf Township, New Haven & Washington, Franklin Co., Missouri',
    lat: 38.6095,
    lng: -91.2218,
    zoom: 11,
    imageUrl: './docs/tree/wm-new-haven-missouri-river.jpg',
    caption: 'Boeuf Township, New Haven, and Washington along Missouri’s German Rhineland — 1848–1915 pioneer farmstead, Gerding School, Cedar Grove Cemetery, and 54th E.M.M. Union post of Pvt. Christian Heinrich & Louise Marie (Keisker) Gerding.',
    docId: 'doc-wm-new-haven-missouri-river',
  },
  {
    keywords: ['holstein', 'pinckney', 'marthasville', 'charrette', 'kruegerville', 'krugerville', 'augusta', 'big spring', 'rhineland district', 'rhineland, mo', 'montgomery co., mo', 'montgomery & warren'],
    canonical: 'Holstein, Pinckney & Marthasville, Southern Warren Co., Missouri',
    lat: 38.6592,
    lng: -91.1574,
    zoom: 11,
    imageUrl: './docs/tree/wm-augusta-duden-country-missouri.jpg',
    caption: 'North-bank Missouri River German settlements of Pinckney, Holstein, and Marthasville in southern Warren County — 1837–1890s Lippe-Detmold and Westphalian cradle of the Biesemeier, Dieckmann, Wahlbrink, Wessel, and Schroer families.',
    docId: 'doc-wm-augusta-duden-country-missouri',
  },
  {
    keywords: ['warrenton', 'elkhorn', 'warren co', 'warren county'],
    canonical: 'Warrenton & Elkhorn Township, Warren County, Missouri',
    lat: 38.8114,
    lng: -91.1415,
    zoom: 11,
    imageUrl: './docs/tree/wm-warrenton-missouri-courthouse.jpg',
    caption: 'Warrenton and Elkhorn Township in Warren County, Missouri — 1833–1895 farmsteads of pioneer shoemaker Friedrich Biesemeyer, Simon & Elizabeth (Vieth) Biesemeyer, and Henry Simon William Biesemeyer.',
    docId: 'doc-wm-warrenton-missouri-courthouse',
  },
  {
    keywords: ['new franklin', 'fayette', 'mount pleasant', 'howard co'],
    canonical: 'New Franklin & Fayette, Howard County, Missouri',
    lat: 39.0175,
    lng: -92.7388,
    zoom: 12,
    imageUrl: './docs/tree/wm-new-franklin-katy-trail.jpg',
    caption: 'New Franklin MKT ("Katy") Railroad hub, Immanuel Evangelical UCC, Wilmsmeyer-Gerding Century Farm, and Mount Pleasant Cemetery in southern Howard County — home of John Rudolph & Emma (Dickmann) Gerding, Simon F. & Ottilie (Schroer) Biesemeyer, and Christian Ernst Biesemeier.',
    docId: 'doc-wm-new-franklin-katy-trail',
  },
  {
    keywords: ['boonville', 'cooper co'],
    canonical: 'Boonville, Cooper County, Missouri',
    lat: 38.9736,
    lng: -92.7432,
    zoom: 12,
    imageUrl: './docs/tree/wm-boonville-mkt-katy-bridge.jpg',
    caption: 'Boonville on the south bluff of the Missouri River — home of WWII Navy veteran Leroy George Gerding & Carrie Anna (Biesemeyer) Gerding, the National Bank of Boonville, Cooper County Courthouse, and Evangelical UCC.',
    docId: 'doc-wm-boonville-mkt-katy-bridge',
  },
  {
    keywords: ['columbia', 'mizzou', 'boone co'],
    canonical: 'University of Missouri (Mizzou), Columbia, Mo.',
    lat: 38.9453,
    lng: -92.3288,
    zoom: 13,
    imageUrl: './docs/tree/wm-mizzou-jesse-hall-quadrangle.jpg',
    caption: 'Francis Quadrangle, Jesse Hall, and the School of Journalism at Mizzou in Columbia, Missouri — where student-government leaders Kelly Hicks and Ryan Gerding met.',
    docId: 'doc-wm-mizzou-jesse-hall-quadrangle',
  },
  {
    keywords: ['raytown', 'brooking', 'floral hills'],
    canonical: 'Raytown & Brooking Township, Jackson County, Missouri',
    lat: 39.0086,
    lng: -94.4636,
    zoom: 12,
    imageUrl: './docs/tree/wm-raytown-jackson-county-santa-fe-trail.jpg',
    caption: 'Raytown in Brooking Township, Jackson County, Missouri — lifelong community of Merle & Myrtle ("Mickey") Woody, WWII U.S. Army veteran & Woody’s Carpets founder Ronald H. Woody (RHS ’45), and early married home of Mike & Linda (Woody) Gerding.',
    docId: 'doc-wm-raytown-jackson-county-santa-fe-trail',
  },
  {
    keywords: ['st. joseph', 'saint joseph', 'buchanan co'],
    canonical: 'St. Joseph, Buchanan County, Missouri',
    lat: 39.7675,
    lng: -94.8467,
    zoom: 12,
    imageUrl: './docs/tree/wm-missouri-historical-map-1850s.jpg',
    caption: 'Missouri River port city of St. Joseph in Buchanan County — home of Charles Henry Tiedt (1905–1950), Adria Leola Harris (1905–1989), and 1932 birthplace of W. Louise (Tiedt) Woody.',
    docId: 'doc-wm-missouri-historical-map-1850s',
  },
  {
    keywords: ['ozarks', 'camden co', 'miller co'],
    canonical: 'Lake of the Ozarks, Central Missouri',
    lat: 38.1986,
    lng: -92.7354,
    zoom: 10,
    imageUrl: './docs/tree/boonville-missouri-river.jpg',
    caption: 'Lake of the Ozarks in central Missouri — cherished 37-year summer family home of Ronald H. & W. Louise Woody and their blended children and grandchildren.',
    docId: 'doc-vault-lake-ozarks-woody-37-years',
  },
  {
    keywords: ['sterling, johnson', 'sterling, neb', 'david city', 'butler co., neb', 'johnson co., neb', 'neb.', 'nebraska', 'higginsville', 'lafayette co., mo'],
    canonical: 'Higginsville, Mo. & Sterling / David City, Nebraska',
    lat: 40.4619,
    lng: -96.3772,
    zoom: 8,
    imageUrl: './docs/tree/wm-missouri-german-union-militia.jpg',
    caption: 'Postwar Western homestead corridor of Union veteran Cpl. Conrad Friedrich Anton Biesemeier (5th Iowa Cavalry, 1842–1923) in Sterling, Nebraska, and sister Wilhelmine in Higginsville, Missouri.',
    docId: 'doc-wm-missouri-german-union-militia',
  },
  {
    keywords: ['lee’s summit', "lee's summit", 'independence', 'jackson co', 'kansas city', 'missouri', 'mo.'],
    canonical: 'Lee’s Summit, Independence & Kansas City, Jackson Co., Missouri',
    lat: 38.9108,
    lng: -94.3822,
    zoom: 11,
    imageUrl: './docs/tree/wm-lees-summit-historic-downtown.jpg',
    caption: 'Lee’s Summit and Eastern Jackson County in Greater Kansas City, Missouri — home of Mike & Linda (Woody) Gerding, Ryan & Kelly (Hicks) Gerding, and sons Jack, Kyle, and Nick.',
    docId: 'doc-wm-lees-summit-historic-downtown',
  },
  {
    keywords: ['marquette co', 'wisconsin', 'wis.'],
    canonical: 'Marquette County, Wisconsin',
    lat: 43.7931,
    lng: -89.3982,
    zoom: 9,
    imageUrl: './docs/tree/wabash-river-lafayette.jpg',
    caption: 'Central Wisconsin pioneer homesteads of Marquette County.',
    docId: 'doc-photo-wabash-river',
  },
  {
    keywords: ['5th iowa', 'iowa'],
    canonical: 'Iowa & Upper Mississippi Union Cavalry Muster',
    lat: 41.5868,
    lng: -93.625,
    zoom: 8,
    imageUrl: './docs/tree/wm-missouri-german-union-militia.jpg',
    caption: 'Iowa muster corridor of Cpl. Conrad Friedrich Anton Biesemeier (Co. D, 5th Iowa Volunteer Cavalry, 1861–1865).',
    docId: 'doc-wm-missouri-german-union-militia',
  },
  {
    keywords: ['lincoln co., okla', 'oklahoma', 'okla.'],
    canonical: 'Lincoln County, Oklahoma',
    lat: 35.7026,
    lng: -96.8806,
    zoom: 9,
    imageUrl: './docs/tree/wabash-river-lafayette.jpg',
    caption: 'Oklahoma homesteads settled by western family branches at the turn of the twentieth century.',
    docId: 'doc-photo-wabash-river',
  },
  {
    keywords: ['phoenix', 'arizona', 'ariz.'],
    canonical: 'Phoenix, Maricopa County, Arizona',
    lat: 33.4484,
    lng: -112.074,
    zoom: 11,
    imageUrl: './docs/tree/indiana-statehouse-indianapolis.jpg',
    caption: 'Phoenix, Arizona — late-life retirement home of Delaware & Tippecanoe County, Indiana natives Paul Jones Holt (1901–1986) and Dorothea Hope (Leeper) Holt (1904–1980) before returning to rest in Lafayette.',
    docId: 'doc-photo-indiana-statehouse',
  },
  {
    keywords: ['japan'],
    canonical: 'Occupied Japan (WWII U.S. Army Pacific Duty)',
    lat: 35.6762,
    lng: 139.6503,
    zoom: 7,
    imageUrl: './docs/tree/occupied-japan-1945-us-army.jpg',
    caption: 'Postwar Japan (1945–1946) — U.S. Army deployment of maternal grandfather Leslie M. "Les" Kimbrell.',
    docId: 'doc-photo-occupied-japan',
  },
  {
    keywords: ['navy', 'pacific'],
    canonical: 'World War II U.S. Navy Fleet Duty',
    lat: 35.45,
    lng: 139.75,
    zoom: 5,
    imageUrl: './docs/tree/wwii-tokyo-bay-1945.jpg',
    caption: 'World War II U.S. Navy shipboard service of Seaman Leroy George Gerding (1942–1946).',
    docId: 'doc-wwii-tokyo-bay',
  },
]

function resolvePlace(rawText: string, branchFallback: string): GazetteerMatch {
  const lower = rawText.toLowerCase()
  for (const entry of GAZETTEER) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry
    }
  }
  if (branchFallback === 'gerding') return GAZETTEER.find((g) => g.keywords.includes('boonville'))!
  if (branchFallback === 'kimbrell' || branchFallback === 'holt') return GAZETTEER.find((g) => g.keywords.includes('lafayette'))!
  if (branchFallback === 'bliss') return GAZETTEER.find((g) => g.keywords.includes('rehoboth'))!
  if (branchFallback === 'mayflower') return GAZETTEER.find((g) => g.keywords.includes('plymouth'))!
  return GAZETTEER.find((g) => g.keywords.includes('salisbury'))!
}

/**
 * Standardized Personal Life Journey & Geolocation Builder for ALL 137 People:
 * Guarantees every person has a clean, uniform chronological sequence:
 *   ① BORN AT (with GPS map pin & area photo)
 *   ②–④ TRAVELS, MIGRATIONS & RESIDENCES (with route polyline & area photos)
 *   ★ DIED & RESTING AT (or ★ CURRENT HOME for living family, with GPS map pin & area photo)
 */
export function buildPersonStandardJourney(person: PersonNode): PersonJourneyStop[] {
  const range = getLifespanRange(person)
  const rawStops = person.places
    .split('->')
    .map((s) => s.trim())
    .filter(Boolean)

  const father = person.fatherId ? PEOPLE_MAP[person.fatherId] : undefined
  const mother = person.motherId ? PEOPLE_MAP[person.motherId] : undefined
  const parentNote =
    father || mother
      ? `Born to ${[father?.name, mother?.name].filter(Boolean).join(' and ')}.`
      : `Earliest documented household in ${rawStops[0] || person.places}.`

  // 1. BORN AT
  const birthParts = person.birth ? person.birth.split('·').map((x) => x.trim()) : []
  const birthYear = birthParts[0] || (range.isLiving ? 'Family Birth Roll' : `c. ${range.start}`)
  const birthPlaceRaw = birthParts[1] || rawStops[0] || person.places
  const bornGaz = resolvePlace(birthPlaceRaw, person.branch)

  const stopsOut: PersonJourneyStop[] = [
    {
      id: `${person.id}-born`,
      stepNumber: 1,
      stage: 'born',
      stageLabel: 'Born At',
      yearLabel: birthYear,
      placeTitle: birthPlaceRaw.length > 4 ? birthPlaceRaw : bornGaz.canonical,
      lat: bornGaz.lat,
      lng: bornGaz.lng,
      zoom: bornGaz.zoom,
      imageUrl: bornGaz.imageUrl,
      imageCaption: bornGaz.caption,
      docId: bornGaz.docId,
      detail: parentNote,
    },
  ]

  const seenCoords = new Set<string>([`${bornGaz.lat.toFixed(2)},${bornGaz.lng.toFixed(2)}`])

  // Special intermediate transatlantic / summer / wartime waypoints where applicable
  const middleCandidates: { raw: string; yearHint: string; note: string }[] = []

  if (person.badges?.includes('MAYFLOWER 1620')) {
    middleCandidates.push({
      raw: 'Provincetown Harbor, Cape Cod (Mayflower Compact Anchorage)',
      yearHint: 'Nov. 11, 1620',
      note: 'Completed the 66-day Atlantic crossing aboard the Mayflower and anchored inside Cape Cod Hook before crossing to Plymouth.',
    })
  }
  if (person.badges?.includes('IRISH FAMINE 1849') && person.places.includes('N.Y.')) {
    middleCandidates.push({
      raw: 'Castle Garden, Port of New York (Transatlantic Crossing)',
      yearHint: person.id === 'james-b-hicks' ? 'c. 1849–1850' : 'c. 1851–1853',
      note: 'Crossed the North Atlantic from Ulster via Liverpool to New York Harbor during the Great Irish Famine exodus.',
    })
  }

  for (let i = 0; i < rawStops.length; i++) {
    const rs = rawStops[i]
    const frac = rawStops.length > 1 ? i / (rawStops.length - 1) : 0.5
    const estYr = range.isLiving
      ? i === 0
        ? 'Early Years'
        : 'Career & Family'
      : `c. ${Math.round(range.start + (range.end - range.start) * Math.max(0.25, Math.min(0.8, frac)))}`
    middleCandidates.push({
      raw: rs,
      yearHint: estYr,
      note:
        person.spouseNames && i === 1
          ? `Settled & established household (${person.spouseNames[0]}).`
          : person.role
            ? `${person.role} in ${rs}.`
            : `Documented residence and community stop in ${rs}.`,
    })
  }

  if (person.id === 'bob-hicks') {
    middleCandidates.push({
      raw: 'Purdue University, West Lafayette, Ind.',
      yearHint: '1970–1975',
      note: 'Graduated Purdue University (Class of 1975) after marrying Sarah Jane Kimbrell at First Baptist Church in Aug. 1970.',
    })
    middleCandidates.push({
      raw: 'Indiana Statehouse, Indianapolis (Sagamore of the Wabash)',
      yearHint: 'Oct. 1976 & 2002',
      note: 'Commissioned a Sagamore of the Wabash by Gov. Otis R. Bowen, M.D. at age 26; 2002 House District 27 nominee.',
    })
    middleCandidates.push({
      raw: 'Wanakena, St. Lawrence Co., N.Y. (Adirondack Family Camp)',
      yearHint: 'Annual Summers',
      note: 'Spent cherished summer weeks each year with Sarah at the family camp in Wanakena in the northern Adirondacks.',
    })
  }

  // Final stop determination (so we don't duplicate final stop in middle travels)
  const deathParts = person.death ? person.death.split('·').map((x) => x.trim()) : []
  const finalPlaceRaw = !range.isLiving
    ? deathParts[1] || rawStops[rawStops.length - 1] || person.places
    : rawStops[rawStops.length - 1] || person.places
  const finalGaz = resolvePlace(
    person.id === 'bob-hicks' ? 'Lafayette, Tippecanoe Co., Ind.' : finalPlaceRaw,
    person.branch
  )
  const finalCoordKey = `${finalGaz.lat.toFixed(2)},${finalGaz.lng.toFixed(2)}`

  for (const cand of middleCandidates) {
    const gz = resolvePlace(cand.raw, person.branch)
    const key = `${gz.lat.toFixed(2)},${gz.lng.toFixed(2)}`
    if (seenCoords.has(key)) continue
    if (key === finalCoordKey && middleCandidates.length > 1 && cand.raw === rawStops[rawStops.length - 1]) continue
    seenCoords.add(key)
    stopsOut.push({
      id: `${person.id}-travel-${stopsOut.length + 1}`,
      stepNumber: stopsOut.length + 1,
      stage: 'travel',
      stageLabel: 'Travels & Life',
      yearLabel: cand.yearHint,
      placeTitle: cand.raw.replace(/\(&.*\)/, '').trim() || gz.canonical,
      lat: gz.lat,
      lng: gz.lng,
      zoom: gz.zoom,
      imageUrl: gz.imageUrl,
      imageCaption: gz.caption,
      docId: gz.docId,
      detail: cand.note,
    })
  }

  // 3. DIED AT (or CURRENT HOME for living kin) — ALWAYS included as the final standardized anchor!
  if (!range.isLiving) {
    const deathYear = deathParts[0] || `c. ${range.end}`
    // Tiny visual offset if born & died in the exact same town so both markers stay clickable on the map!
    const sameAsBorn =
      Math.abs(finalGaz.lat - bornGaz.lat) < 0.002 &&
      Math.abs(finalGaz.lng - bornGaz.lng) < 0.002 &&
      stopsOut.length === 1
    stopsOut.push({
      id: `${person.id}-died`,
      stepNumber: stopsOut.length + 1,
      stage: 'died',
      stageLabel: 'Died & Resting At',
      yearLabel: deathYear,
      placeTitle: (deathParts[1] || finalGaz.canonical).trim(),
      lat: sameAsBorn ? finalGaz.lat + 0.008 : finalGaz.lat,
      lng: sameAsBorn ? finalGaz.lng + 0.011 : finalGaz.lng,
      zoom: finalGaz.zoom,
      imageUrl: finalGaz.imageUrl,
      imageCaption: finalGaz.caption,
      docId: finalGaz.docId,
      detail: person.death
        ? `Recorded final residence & burial: ${person.death}.`
        : `Completed a documented lifespan (${person.years}) in ${finalGaz.canonical}.`,
    })
  } else {
    const sameAsBorn =
      Math.abs(finalGaz.lat - bornGaz.lat) < 0.002 &&
      Math.abs(finalGaz.lng - bornGaz.lng) < 0.002 &&
      stopsOut.length === 1
    stopsOut.push({
      id: `${person.id}-living`,
      stepNumber: stopsOut.length + 1,
      stage: 'living',
      stageLabel: 'Current Home',
      yearLabel: 'Present',
      placeTitle: finalGaz.canonical,
      lat: sameAsBorn ? finalGaz.lat + 0.006 : finalGaz.lat,
      lng: sameAsBorn ? finalGaz.lng + 0.009 : finalGaz.lng,
      zoom: finalGaz.zoom,
      imageUrl: finalGaz.imageUrl,
      imageCaption: finalGaz.caption,
      docId: finalGaz.docId,
      detail: person.role ? `${person.role} · ${finalGaz.canonical}.` : `Living family household in ${finalGaz.canonical}.`,
    })
  }

  return stopsOut
}
