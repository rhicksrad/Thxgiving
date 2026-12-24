// The Wars side of the tree: every relative with a record or a family tradition of wartime service.
// One entry per person. Say only what the source says, and set `check` honestly:
//   'read'     - we opened the source and it says this
//   'cited'    - a source is named, but nobody has opened it yet
//   'unproven' - the service, or the family link, is not proven
// Anything about a living person goes through priv(n), never in this file.
import { priv } from './treePrivate'

export type WarKin = 'ancestor' | 'brother' | 'inlaw' | 'cousin'
export type WarCheck = 'read' | 'cited' | 'unproven'
export type WarFate = 'died' | 'captured' | 'wounded'

export interface WarPerson {
  id: string
  name: string
  /** Shown on the fan when the full name is too long */
  label?: string
  surname: string
  years?: string
  kin: WarKin
  /** How they connect, for anyone who isn't an ancestor with their own page */
  relation?: string
  service: string
  story: string
  source: string
  check: WarCheck
  fate?: WarFate[]
  /** Fought for the British Crown in the Revolution or the War of 1812 */
  crown?: boolean
  /** Their own page in the tree */
  personId?: string
  /** The relative in the tree they connect to */
  viaId?: string
  docId?: string
}

export interface War {
  id: string
  /** One or two lines on the fan */
  short: string[]
  title: string
  years: string
  intro: string
  /** What the picture behind this war is. The picture is public/docs/tree/wars/<id>.webp */
  art: string
  /** Which side to keep when a narrow slice crops the picture. The middle, unless told otherwise. */
  artSide?: 'right'
  people: WarPerson[]
}

export const WAR_CHECK_LABEL: Record<WarCheck, string> = {
  read: 'Checked against the source',
  cited: 'Source named, not checked yet',
  unproven: 'Not proven',
}

export const WAR_FATE_LABEL: Record<WarFate, string> = {
  died: 'Died in service',
  captured: 'Captured',
  wounded: 'Wounded',
}

const PCR = 'Records of the Colony of New Plymouth'
const BODGE = 'Bodge, Soldiers in King Philip’s War (1906)'
const MSS = 'Massachusetts Soldiers and Sailors of the Revolutionary War'
const STRYKER = 'Stryker, Official Register of the Officers and Men of New Jersey in the Revolutionary War (1872)'
const WITHERS = 'Withers, Chronicles of Border Warfare (1831)'
const KY1812 = 'Report of the Adjutant General of Kentucky: Soldiers of the War of 1812 (1891)'
const IND = 'Report of the Adjutant General of Indiana'
const PRESTON = 'Wiley, History of Preston County (1882)'

export const WARS: War[] = [
  {
    id: 'colonial',
    short: ['Early', 'colonies'],
    title: 'The early colonies',
    years: '1620–1664',
    intro:
      'There was no army. Every town drilled its own men, and a few of ours were in charge. In 1637 Plymouth called for men to fight the Pequots. James Cole and the Hopkins family are on the lists, but Plymouth’s company was never needed.',
    art: 'Pilgrims Going to Church, by George Henry Boughton, 1867.',
    people: [
      {
        id: 'stephen-hopkins', name: 'Stephen Hopkins', surname: 'Hopkins', years: '1581–1644', kin: 'ancestor', personId: 'stephen-hopkins',
        service: 'Cape Cod exploring party, 1620 · Pequot War volunteer, 1637',
        story: 'He was in the party that was shot at on a Cape Cod beach in December 1620, the “First Encounter”. In June 1637 he volunteered for the Pequot War with his sons Caleb and Giles.',
        source: `${PCR}, 1:60–61 (June 7, 1637); First Encounter list in ${BODGE}`, check: 'read',
      },
      {
        id: 'giles-hopkins', name: 'Giles Hopkins', surname: 'Hopkins', kin: 'brother', relation: 'Son of Stephen Hopkins', viaId: 'stephen-hopkins',
        service: 'Pequot War volunteer, 1637', story: 'His name is on the volunteer list with his father and brother.', source: `${PCR}, 1:60–61`, check: 'read',
      },
      {
        id: 'caleb-hopkins', name: 'Caleb Hopkins', surname: 'Hopkins', kin: 'brother', relation: 'Son of Stephen Hopkins', viaId: 'stephen-hopkins',
        service: 'Pequot War volunteer, 1637', story: 'His name is on the volunteer list with his father and brother.', source: `${PCR}, 1:60–61`, check: 'read',
      },
      {
        id: 'john-howland', name: 'John Howland', surname: 'Howland', years: 'c. 1592–1673', kin: 'ancestor', personId: 'john-howland',
        service: 'Cape Cod exploring party, 1620 · Kennebec trading post, 1634',
        story: 'He was at the First Encounter in December 1620. In 1634 he ran Plymouth’s trading post on the Kennebec River in Maine when a quarrel with a rival trader, John Hocking, left Hocking and one of Howland’s men dead.',
        source: `First Encounter list in ${BODGE}; Bradford, Of Plymouth Plantation`, check: 'read',
      },
      {
        id: 'william-bradford', name: 'Gov. William Bradford', label: 'William Bradford', surname: 'Bradford', years: '1590–1657', kin: 'ancestor', personId: 'gov-william-bradford',
        service: 'Cape Cod exploring party, 1620 · Plymouth council of war',
        story: 'He was at the First Encounter in December 1620, and as governor he later led Plymouth’s council of war. John Carver, not Bradford, was governor when the treaty with Massasoit was made in March 1621.',
        source: `First Encounter list in ${BODGE}; ${PCR}`, check: 'read',
      },
      {
        id: 'james-cole', name: 'James Cole', surname: 'Cole', years: 'c. 1600–c. 1692', kin: 'ancestor', personId: 'james-cole-plymouth',
        service: 'Listed for the Pequot War, 1637',
        story: 'He was not a volunteer. The record puts him with the men who “will goe if they be prest”, meaning if they were drafted.',
        source: `${PCR}, 1:60–61`, check: 'read',
      },
      {
        id: 'george-kendrick', name: 'George Kendrick', surname: 'Kendrick', years: 'c. 1624–aft. 1694', kin: 'ancestor', personId: 'george-kendrick',
        service: 'Perhaps a Pequot War volunteer, 1637',
        story: 'A “George Kennerick” is on the 1637 volunteer list. Our George Kendrick would have been only about 13, so this is probably an older man of the same name, or our birth year is wrong.',
        source: `${PCR}, 1:60–61`, check: 'unproven',
      },
      {
        id: 'joseph-rogers', name: 'Lt. Joseph Rogers', label: 'Joseph Rogers', surname: 'Rogers', years: '1603–1678', kin: 'ancestor', personId: 'joseph-rogers',
        service: 'Lieutenant of the Eastham company · council of war, 1658',
        story: 'He came on the Mayflower with his father. He led the Eastham town company, sat on the 1658 council of war, and was later let go from the job at his request.',
        source: PCR, check: 'read',
      },
      {
        id: 'de-la-montagne', name: 'Dr. Johannes de la Montagne', label: 'Dr. de la Montagne', surname: 'Montanye', years: '1595–1670', kin: 'ancestor', personId: 'dr-johannes-delamontagne',
        service: 'Councilor in New Netherland · in charge at Fort Orange, 1656–64',
        story: 'A doctor who sat on Director Kieft’s council and led men in Kieft’s War in the 1640s. He later ran Fort Orange, now Albany, until the English took it in 1664.',
        source: 'Documents Relative to the Colonial History of New York, vols. 1, 12 and 13', check: 'cited',
      },
      {
        id: 'isaac-vermilye', name: 'Isaac Vermilye', surname: 'Vermilye', years: 'c. 1601–1676', kin: 'ancestor', personId: 'isaac-vermilye',
        service: 'Lived at New Harlem during the 1663 alarm',
        story: 'New Harlem armed itself in June 1663 when war broke out up the Hudson at Esopus. Riker’s history shows him arriving that year and later serving as a magistrate. It doesn’t show him commanding the stockade.',
        source: 'Riker, Revised History of Harlem (1904)', check: 'read',
      },
      {
        id: 'ralph-sprague', name: 'Lt. Ralph Sprague', label: 'Ralph Sprague', surname: 'Sprague', years: 'c. 1599–1650', kin: 'ancestor', personId: 'lt-ralph-sprague',
        service: 'Lieutenant of the Charlestown company', story: 'One of the first settlers of Charlestown, an officer of its town company, and an early member of Boston’s artillery company.',
        source: 'Roberts, History of the Ancient and Honorable Artillery Company, 1:94', check: 'cited',
      },
      {
        id: 'thomas-wheeler', name: 'Lt. Thomas Wheeler', label: 'Thomas Wheeler', surname: 'Wheeler', years: 'd. 1654', kin: 'ancestor', personId: 'lt-thomas-wheeler-fairfield',
        service: 'Lieutenant at Fairfield, Connecticut', story: 'He is said to have built and kept a small fort at Black Rock harbor during the scare over the Dutch in the early 1650s.',
        source: 'Jacobus, Families of Old Fairfield, 1:662–664', check: 'cited',
      },
      {
        id: 'jonathan-rudd', name: 'Lt. Jonathan Rudd', label: 'Jonathan Rudd', surname: 'Rudd', years: 'd. 1658', kin: 'ancestor', personId: 'lt-jonathan-rudd',
        service: 'Saybrook company, Connecticut', story: 'He is said to have been picked in 1652 to help get the cannon at Fort Saybrook ready.',
        source: 'Public Records of the Colony of Connecticut, 1:235', check: 'cited',
      },
      {
        id: 'josiah-hull', name: 'Lt. Josiah Hull', label: 'Josiah Hull', surname: 'Hull', years: '1616–1675', kin: 'ancestor', personId: 'lt-josiah-hull',
        service: 'Lieutenant of the Killingworth company, Connecticut', story: 'The colony’s records name him lieutenant of the town company in the 1660s. He died in November 1675, five months into King Philip’s War.',
        source: 'Public Records of the Colony of Connecticut, vol. 2', check: 'read',
      },
    ],
  },
  {
    id: 'king-philip',
    short: ['King Philip’s', 'War'],
    title: 'King Philip’s War',
    years: '1675–1676',
    intro:
      'The war between the New England colonies and Metacomet, called King Philip, began at Swansea, where several of our families lived. For its size it was one of the deadliest wars ever fought in America, for the Native nations most of all.',
    art: 'A raid on settlers, by F. O. C. Darley, 1800s.',
    people: [
      {
        id: 'william-bradford-jr', name: 'Maj. William Bradford Jr.', label: 'Wm. Bradford Jr.', surname: 'Bradford', years: '1624–1704', kin: 'ancestor', personId: 'william-bradford-jr',
        service: 'Major commanding Plymouth’s men · Great Swamp Fight, Dec. 19, 1675',
        story: 'He led the Plymouth companies in the attack on the Narragansett fort in Rhode Island. He is said to have been shot there and to have carried the ball for the rest of his life.',
        source: BODGE, check: 'cited', fate: ['wounded'],
      },
      {
        id: 'john-ormsbee', name: 'John Ormsbee', surname: 'Ormsbee', years: 'c. 1641–1718', kin: 'ancestor', personId: 'john-ormsbee',
        service: 'Rehoboth soldier, winter 1675', story: 'The town’s records show him paying toward the war. Bliss’s history is cited for him marching on the December 1675 campaign as well, but we haven’t found that line yet.',
        source: 'Bliss, History of Rehoboth (1836)', check: 'cited',
      },
      {
        id: 'george-colton', name: 'Quartermaster George Colton', label: 'George Colton', surname: 'Colton', years: 'c. 1615–1699', kin: 'ancestor', personId: 'qm-george-colton',
        service: 'Quartermaster, Hampshire County troop of horse', story: 'He was about sixty when Springfield was burned on October 5, 1675. The rolls list him as quartermaster of the county’s mounted troop.',
        source: BODGE, check: 'read',
      },
      {
        id: 'joseph-warriner', name: 'Joseph Warriner', surname: 'Warriner', years: '1645–1697', kin: 'ancestor', personId: 'joseph-warriner',
        service: 'Falls Fight, May 19, 1676', story: 'He is on the list of men from Hadley in Captain Turner’s dawn attack on the fishing camp at what is now Turners Falls. Many of the people killed there were women, children and old people.',
        source: `${BODGE}, Falls Fight list`, check: 'read',
      },
      {
        id: 'john-call-ensign', name: 'Ensign John Call', label: 'John Call', surname: 'Call', years: '1636–1697', kin: 'ancestor', personId: 'ensign-john-call',
        service: 'Charlestown company', story: 'The Charlestown accounts credit him twice for service in the war.', source: BODGE, check: 'read',
      },
      {
        id: 'john-tomson', name: 'Lt. John Tomson', label: 'John Tomson', surname: 'Tomson', years: 'c. 1616–1696', kin: 'ancestor', personId: 'john-tomson',
        service: 'Garrison at Middleborough', story: 'Neighbors sheltered at his fortified house until they left for Plymouth, and his home was burned behind them.',
        source: 'Weston, History of the Town of Middleboro (1906), pp. 58–71', check: 'cited',
      },
      {
        id: 'hugh-cole', name: 'Sgt. Hugh Cole', label: 'Hugh Cole', surname: 'Cole', kin: 'ancestor', personId: 'sgt-hugh-cole-swansea',
        service: 'Swansea, 1675', story: 'He knew Philip well. The story goes that when the war began his sons were taken, and Philip sent them home unharmed with a warning to leave.',
        source: `${PCR}, vol. 5; local histories of Swansea and Warren`, check: 'cited',
      },
      {
        id: 'jonathan-bliss', name: 'Jonathan Bliss', surname: 'Bliss', kin: 'ancestor', personId: 'jonathan-bliss',
        service: 'Rehoboth garrison, March 1676', story: 'He was the Rehoboth blacksmith. About forty houses there were burned on March 28, 1676.', source: 'Bliss, History of Rehoboth (1836)', check: 'cited',
      },
      {
        id: 'jonathan-bosworth', name: 'Jonathan Bosworth Jr.', surname: 'Bosworth', kin: 'ancestor', personId: 'jonathan-bosworth-jr',
        service: 'Swansea trooper', story: 'Named as a horseman from Swansea.', source: 'Bowen, Early Rehoboth, vol. 1', check: 'cited',
      },
      {
        id: 'thomas-estabrook', name: 'Thomas Estabrook', surname: 'Estabrook', kin: 'ancestor', personId: 'thomas-estabrook-swansea',
        service: 'Swansea trooper', story: 'Named as a horseman from Swansea.', source: 'Bowen, Early Rehoboth, vol. 1', check: 'cited',
      },
      {
        id: 'thomas-abbe', name: 'Lt. Thomas Abbe', label: 'Thomas Abbe', surname: 'Abbe', years: 'c. 1656–1728', kin: 'brother', relation: 'Brother of Samuel Abbe', viaId: 'samuel-abbe',
        service: 'Maj. Samuel Appleton’s company · Great Swamp Fight, Dec. 19, 1675',
        story: '“Tho: Abey of Wenham” is on the list of men wounded at the Swamp Fight. He later moved to Enfield, where he was made sergeant in 1711 and lieutenant in 1713.',
        source: `${BODGE}; Abbe–Abbey Genealogy (1916)`, check: 'read', fate: ['wounded'],
      },
      {
        id: 'jabez-howland', name: 'Lt. Jabez Howland', label: 'Jabez Howland', surname: 'Howland', kin: 'brother', relation: 'Brother of Hannah Howland', viaId: 'hannah-howland',
        service: 'With Capt. Benjamin Church, 1676', story: 'He served under Benjamin Church in the last campaign, which ended with Philip’s death.', source: 'Church, Entertaining Passages Relating to Philip’s War (1716)', check: 'cited',
      },
      {
        id: 'isaac-howland', name: 'Lt. Isaac Howland', label: 'Isaac Howland', surname: 'Howland', kin: 'brother', relation: 'Brother of Hannah Howland', viaId: 'hannah-howland',
        service: 'With Capt. Benjamin Church, 1676', story: 'He served under Benjamin Church with his brother Jabez.', source: 'Church, Entertaining Passages Relating to Philip’s War (1716)', check: 'cited',
      },
      {
        id: 'joseph-howland', name: 'Joseph Howland', surname: 'Howland', kin: 'brother', relation: 'Brother of Hannah Howland', viaId: 'hannah-howland',
        service: 'Plymouth company', story: 'An officer of the Plymouth town company.', source: `${PCR}, vol. 5`, check: 'cited',
      },
      {
        id: 'john-howland-jr', name: 'John Howland Jr.', surname: 'Howland', kin: 'brother', relation: 'Brother of Hannah Howland', viaId: 'hannah-howland',
        service: 'Barnstable company', story: 'An officer of the Barnstable town company.', source: `${PCR}, vol. 5`, check: 'cited',
      },
      {
        id: 'john-kettell', name: 'John Kettell', surname: 'Kettle', years: '1639–1676', kin: 'brother', relation: 'Brother of Hannah (Kettle) Call', viaId: 'hannah-kettle',
        service: 'Killed at the Rowlandson house, Lancaster, Feb. 10, 1676',
        story: 'He and his sons John and Joseph were killed when the Rowlandson garrison was burned. His wife Elizabeth was taken captive and later ransomed. Mary Rowlandson’s famous book is about the same raid.',
        source: `${BODGE}, p. 353`, check: 'read', fate: ['died'],
      },
      {
        id: 'william-salisbury', name: 'William Salisbury Sr.', surname: 'Salisbury', years: 'd. 1675', kin: 'ancestor', relation: 'Father of William Salisbury Jr.', viaId: 'william-salisbury-jr-swansea',
        service: 'Killed at Swansea, June 1675', story: 'The Swansea town records are cited for his death with his son John as the war began. The histories we read tell of a man, his wife and his son killed there about June 24, but don’t name them.',
        source: 'Swansea vital records', check: 'cited', fate: ['died'],
      },
      {
        id: 'john-salisbury', name: 'John Salisbury', surname: 'Salisbury', years: 'd. 1675', kin: 'brother', relation: 'Brother of William Salisbury Jr.', viaId: 'william-salisbury-jr-swansea',
        service: 'Killed at Swansea, June 1675', story: 'Killed with his father, by the same town record.', source: 'Swansea vital records', check: 'cited', fate: ['died'],
      },
      {
        id: 'john-woodcock', name: 'John Woodcock Sr.', surname: 'Woodcock', years: 'c. 1615–1701', kin: 'ancestor', relation: 'Father of Sarah (Woodcock) Estabrook, a link that isn’t proven', viaId: 'sarah-woodcock-estabrook',
        service: 'Kept Woodcock’s Garrison, Attleborough', story: 'His fortified tavern on the road from Boston to Providence was the place where the colonial companies met up before marching on Swansea.',
        source: `Daggett, History of Attleborough; ${BODGE}`, check: 'unproven',
      },
      {
        id: 'nathaniel-woodcock', name: 'Nathaniel Woodcock', surname: 'Woodcock', years: 'd. 1676', kin: 'brother', relation: 'Brother of Sarah (Woodcock) Estabrook, a link that isn’t proven', viaId: 'sarah-woodcock-estabrook',
        service: 'Killed near Woodcock’s Garrison, May 1676', story: 'He was shot while working in the cornfield. The attackers put his head on a pole where his family could see it.',
        source: 'Daggett, History of Attleborough', check: 'unproven', fate: ['died'],
      },
      {
        id: 'sarah-fuller', name: 'Sarah (Bowen) Fuller', label: 'Sarah Fuller', surname: 'Bowen', years: 'd. 1676', kin: 'brother', relation: 'Sister of Ruth (Bowen) Kendrick', viaId: 'ruth-bowen',
        service: 'Died at Rehoboth, October 1676', story: 'She is said to have been killed in a late raid. We haven’t found the entry yet.', source: 'Rehoboth vital records', check: 'cited', fate: ['died'],
      },
      {
        id: 'john-fuller', name: 'John Fuller', surname: 'Fuller', years: 'd. 1676', kin: 'cousin', relation: 'Nephew of Ruth (Bowen) Kendrick', viaId: 'ruth-bowen',
        service: 'Capt. Michael Pierce’s company, March 26, 1676', story: 'He is said to have died with Captain Pierce, whose company was almost wiped out near Pawtucket. We haven’t found the entry yet.', source: 'Bliss, History of Rehoboth (1836)', check: 'cited', fate: ['died'],
      },
    ],
  },
  {
    id: 'french-indian',
    short: ['French &', 'Indian wars'],
    title: 'The French and Indian wars, and Dunmore’s War',
    years: '1689–1774',
    intro:
      'Britain and France fought over North America for seventy years. Most of our men in it were local militia: Palatine refugees on the Hudson, farmers on the Mohawk, and town companies in New England.',
    art: 'General Johnson at the Battle of Lake George, by Benjamin West, 1760s.',
    people: [
      {
        id: 'dachstatter', name: 'Georg Friedrich Dachstätter', label: 'Georg Dachstätter', surname: 'Dockstader', years: 'c. 1679–1731', kin: 'ancestor', personId: 'georg-friedrich-dachstatter',
        service: 'Palatine volunteer for Canada, July 1711', story: 'A year after landing in New York as a refugee, he signed up at Haysbury for the march on French Canada. The army turned back before it got there.',
        source: 'Jones, The Palatine Families of New York (1985), 1:147–149', check: 'cited',
      },
      {
        id: 'thomas-colton', name: 'Capt. Thomas Colton', label: 'Thomas Colton', surname: 'Colton', years: '1651–1728', kin: 'ancestor', personId: 'capt-thomas-colton',
        service: 'Captain, Springfield and Longmeadow militia', story: 'He led local men on scouting trips along the Connecticut River in the years around the 1704 raid on Deerfield.', source: 'Colton, Quartermaster George Colton and His Descendants (1912), pp. 8–11', check: 'cited',
      },
      {
        id: 'rundle-1759', name: 'Abraham Rundle Jr.', surname: 'Rundle', years: '1733–aft. 1790', kin: 'ancestor', personId: 'abraham-rundle-jr-minisink',
        service: 'Drummer, 3rd Connecticut Regiment, 1759', story: 'An Abraham Rundle was a drummer in the 1759 march to Ticonderoga and Crown Point. The parents shown for ours are not proven, so he may not be the drummer.', source: 'Connecticut Historical Society Collections, vol. 10', check: 'unproven',
      },
      {
        id: 'george-adam-dockstader', name: 'George Adam Dockstader', surname: 'Dockstader', kin: 'ancestor', personId: 'george-adam-dockstader',
        service: 'Stone Arabia militia, New York', story: 'He is on the militia lists from the Mohawk Valley in the years when French raiders burned German Flatts, November 1757.', source: 'Second Annual Report of the State Historian of New York', check: 'cited',
      },
      {
        id: 'casselman-sr', name: 'Johann Wilhelm Casselman Sr.', label: 'Wilhelm Casselman', surname: 'Casselman', kin: 'ancestor', personId: 'johann-wilhelm-casselman-sr',
        service: 'Stone Arabia militia, New York', story: 'A neighbor of the Dockstaders on the same militia lists.', source: 'Second Annual Report of the State Historian of New York', check: 'cited',
      },
      ...(['Johann Adam', 'Joseph', 'Frederick', 'Valentine'] as const).map(
        (first): WarPerson => ({
          id: `staring-${first.toLowerCase().replace(' ', '-')}`, name: `${first} Staring`, surname: 'Staring', kin: 'brother', relation: 'Brother of Anna Catharina Stahring', viaId: 'anna-catharina-stahring',
          service: 'Capt. Marx Petry’s company, Burnetsfield, 1757', story: 'His company was at German Flatts, which French soldiers and their Native allies burned on November 12, 1757.', source: 'Second Annual Report of the State Historian of New York', check: 'cited',
        })
      ),
      {
        id: 'james-bennett', name: 'Lt. James Bennett', label: 'James Bennett', surname: 'Bennett', kin: 'ancestor', personId: 'lt-james-bennett-fairfield',
        service: 'Stratfield company, Connecticut, 1704', story: 'A lieutenant of his town’s company.', source: 'Public Records of the Colony of Connecticut', check: 'cited',
      },
      {
        id: 'isaac-bennett', name: 'Lt. Isaac Bennett', label: 'Isaac Bennett', surname: 'Bennett', kin: 'ancestor', personId: 'lt-isaac-bennett',
        service: '4th Connecticut Regiment', story: 'A lieutenant in the colony’s militia.', source: 'Public Records of the Colony of Connecticut', check: 'cited',
      },
      {
        id: 'samuel-bingham', name: 'Capt. Samuel Bingham', label: 'Samuel Bingham', surname: 'Bingham', kin: 'ancestor', personId: 'samuel-bingham',
        service: 'Windham company, Connecticut', story: 'Captain of his town’s company.', source: 'Public Records of the Colony of Connecticut', check: 'cited',
      },
      {
        id: 'joseph-buell-ensign', name: 'Ensign Joseph Buell', label: 'Joseph Buell', surname: 'Buell', kin: 'ancestor', personId: 'ensign-joseph-buell',
        service: 'Somers company, Connecticut', story: 'Ensign of his town’s company.', source: 'Public Records of the Colony of Connecticut', check: 'cited',
      },
      {
        id: 'daniel-blodgett-jr', name: 'Lt. Daniel Blodgett Jr.', label: 'Daniel Blodgett Jr.', surname: 'Blodgett', kin: 'ancestor', personId: 'lt-daniel-blodgett-jr',
        service: 'Stafford company, Connecticut', story: 'Lieutenant of his town’s company. His son Daniel died a prisoner in 1776.', source: 'Public Records of the Colony of Connecticut', check: 'cited',
      },
      {
        id: 'nathaniel-cobb-jr', name: 'Lt. Nathaniel Cobb Jr.', label: 'Nathaniel Cobb Jr.', surname: 'Cobb', kin: 'ancestor', personId: 'nathaniel-cobb-jr',
        service: 'Plympton company, Massachusetts', story: 'Lieutenant of his town’s company.', source: 'Plympton town records', check: 'cited',
      },
      {
        id: 'stephen-lanham', name: 'Stephen Lanham Sr.', surname: 'Lanham', kin: 'ancestor', personId: 'stephen-lanham-sr',
        service: 'Capt. Samuel Magruder’s company, Maryland, 1748', story: 'He was about 22 when he was listed in the Prince George’s County militia.', source: 'Clark, Colonial Soldiers of the South (1983)', check: 'cited',
      },
      {
        id: 'thomas-hughes-1774', name: 'Thomas Hughes Sr.', surname: 'Hughes', years: 'd. 1778', kin: 'brother', relation: 'Uncle of Sarah Abigail (Hughes) Stutler', viaId: 'ellis-hughes-west-fork',
        service: 'Capt. William Lowther’s company, 1774', story: 'He was paid for 132 days on the Virginia frontier in Dunmore’s War. He was killed there four years later.', source: 'Library of Virginia, Dunmore’s War payrolls', check: 'cited',
      },
      {
        id: 'ellis-hughes-1774', name: 'Elias “Ellis” Hughes', label: 'Ellis Hughes', surname: 'Hughes', years: 'd. 1844', kin: 'cousin', relation: 'First cousin of Sarah Abigail (Hughes) Stutler', viaId: 'ellis-hughes-west-fork',
        service: 'Battle of Point Pleasant, Oct. 10, 1774', story: 'He fought the Shawnee and their allies in the day-long battle where the Kanawha meets the Ohio, and is said to have been its last survivor.', source: 'Pension file S9592', check: 'cited',
      },
      {
        id: 'jesse-hughes-1774', name: 'Jesse Hughes', surname: 'Hughes', kin: 'cousin', relation: 'First cousin of Sarah Abigail (Hughes) Stutler', viaId: 'ellis-hughes-west-fork',
        service: 'Frontier scout, 1774', story: 'A well-known scout. He was also remembered, even by neighbors, for killing Native people who had done nothing.', source: 'McWhorter, The Border Settlers of Northwestern Virginia (1915)', check: 'cited',
      },
    ],
  },
  {
    id: 'revolution',
    short: ['The', 'Revolution'],
    title: 'The American Revolution',
    years: '1775–1783',
    intro:
      'All the ancestors we know of who took a side took the American one. Their families didn’t all agree. Peter Teeple rode for the king after American cavalry took his horse, while his brother George stayed in the New Jersey militia.',
    art: 'The Battle of Lexington, by William Barnes Wollen, 1910.',
    people: [
      {
        id: 'nathaniel-cochran', name: 'Capt. Nathaniel Cochran', label: 'Nathaniel Cochran', surname: 'Cochran', years: '1757–1808', kin: 'ancestor', personId: 'capt-nathaniel-cochran',
        service: 'Virginia frontier · captured June 16, 1778',
        story: 'He was working in a field on Booth’s Creek when Captain James Booth was killed beside him. He was wounded, taken to Detroit, escaped as far as the Maumee, was caught again, and came home after an exchange. Withers, writing in 1831, says he was “very slightly wounded”. His widow’s pension claim says he was shot twice near the heart and held at Quebec for years.',
        source: `${WITHERS}; pension file W6733`, check: 'read', fate: ['captured', 'wounded'],
      },
      {
        id: 'garrett-miller', name: 'Capt. Garrett Miller', label: 'Garrett Miller', surname: 'Miller', years: '1729–1777', kin: 'ancestor', personId: 'capt-garrett-miller',
        service: 'Upper Clove company, Orange County militia, New York', story: 'He died of smallpox on October 6, 1777, in the Provost, the British military prison in Manhattan. His link to our Peter Miller is not proven.',
        source: 'WeRelate family page, citing John Fell’s prison journal', check: 'unproven', fate: ['died', 'captured'],
      },
      {
        id: 'peter-miller', name: 'Peter Miller', surname: 'Miller', years: '1759–1838', kin: 'ancestor', personId: 'pvt-peter-miller',
        service: 'New York troops, 1776–77', story: 'In his 1832 pension statement he said he enlisted at Tappan in May 1776 and was on Long Island and at the battle of White Plains, where he was in the rear guard. He later served at Minisink and Closter and helped build Fort Montgomery and West Point. He doesn’t mention being in the battle at Fort Montgomery.',
        source: 'Pension file W7456, as summarized on WeRelate', check: 'cited',
      },
      {
        id: 'abial-dunham', name: 'Abial Dunham Sr.', label: 'Abial Dunham', surname: 'Dunham', years: '1740–1820', kin: 'ancestor', personId: 'abial-dunham-sr', docId: 'doc-mass-soldiers-dunham',
        service: 'Drummer, Attleborough, Massachusetts', story: 'He marched as a drummer on April 19, 1775, the day of Lexington and Concord, and served nine days. He went out again on the Bunker Hill alarm, to Rhode Island in 1778 and 1779, and as a drummer in 1780.',
        source: `${MSS}, vol. 5`, check: 'read',
      },
      {
        id: 'levi-bliss', name: 'Levi Bliss', surname: 'Bliss', years: '1747–1819', kin: 'ancestor', personId: 'levi-bliss',
        service: 'Rehoboth, Massachusetts militia, 1777 and 1778', story: 'The rolls show a Levi Bliss of Rehoboth guarding the Rhode Island coast in July 1777 and on the Rhode Island expedition of 1778. The family also says he was with Lippitt’s regiment, which fought at Trenton and Princeton, but the 1881 genealogy itself only says “it is said”.',
        source: `${MSS}, vol. 2; Bliss Genealogy (1881), p. 109`, check: 'read',
      },
      {
        id: 'najah-bennett', name: 'Capt. Najah Bennett', label: 'Najah Bennett', surname: 'Bennett', years: '1742–1821', kin: 'ancestor', personId: 'capt-najah-bennett',
        service: 'Fairfield County militia, Connecticut', story: 'He is cited as a captain in the militia that guarded the coast, which the British raided in 1777 and 1779. We haven’t found him in the state’s printed rolls.', source: 'Jacobus, Families of Old Fairfield, vol. 2', check: 'cited',
      },
      {
        id: 'joshua-totman', name: 'Joshua Totman', surname: 'Totman', years: '1737–1808', kin: 'ancestor', personId: 'joshua-totman',
        service: 'Capt. Nathaniel Shaw’s company, Plympton, April 1775', story: 'A Joshua Totman of Plympton marched to Marshfield in April 1775 in the same company as Stoddard, so these are probably our father and son. The Sergeant Totman in Bailey’s regiment, who used to be shown here, was 23 in 1777. Ours was 40.',
        source: `${MSS}, vol. 15`, check: 'read',
      },
      {
        id: 'stoddard-totman', name: 'Stoddard Totman', surname: 'Totman', years: '1756–1845', kin: 'ancestor', personId: 'stoddard-totman',
        service: 'Massachusetts militia, 1775–77', story: 'He was 18 when he marched in April 1775. He then served in Cotton’s regiment, in Rhode Island in 1777, and as a corporal in Keyes’s regiment. He drew a pension and lived to 88.',
        source: `${MSS}, vol. 15; pension file S31433`, check: 'read',
      },
      {
        id: 'john-call-deacon', name: 'Deacon John Call', label: 'John Call', surname: 'Call', years: '1739–1808', kin: 'ancestor', personId: 'deacon-john-call',
        service: 'Colrain, Massachusetts militia, 1777', story: 'He was at Ticonderoga from February to April 1777, turned out for the Bennington alarm in August, and was with the northern army from September 22 to October 18, when Burgoyne surrendered at Saratoga.',
        source: `${MSS}, vol. 3`, check: 'read',
      },
      {
        id: 'john-blodgett', name: 'Capt. John Blodgett', label: 'John Blodgett', surname: 'Blodgett', years: '1733–1813', kin: 'ancestor', personId: 'john-blodgett',
        service: 'Militia, Connecticut or New Hampshire', story: 'He is called captain, but no roll with his name on it has been found yet.', source: 'Blodget–Blodgett Genealogy (1955)', check: 'cited',
      },
      {
        id: 'nehemiah-bosworth', name: 'Nehemiah Bosworth Jr.', label: 'Nehemiah Bosworth', surname: 'Bosworth', years: '1731–1802', kin: 'ancestor', personId: 'nehemiah-bosworth-jr',
        service: 'Corporal, Sprout’s regiment, Massachusetts', story: 'He marched from Rochester on the Rhode Island alarm of December 8, 1776, and on the Dartmouth alarm in 1778.', source: `${MSS}, vol. 2`, check: 'read',
      },
      {
        id: 'john-bosworth', name: 'John Bosworth', surname: 'Bosworth', years: '1762–1831', kin: 'ancestor', personId: 'john-bosworth',
        service: 'Putnam’s regiment, West Point, 1780', story: 'He enlisted for six months at 18 and was at West Point from July 1780 to January 1781. That is when Benedict Arnold tried to hand the fort to the British, which fits what he said in his 1818 pension claim.',
        source: `${MSS}, vol. 2; 1818 pension claim`, check: 'read',
      },
      {
        id: 'george-teeple', name: 'George Teeple', surname: 'Teeple', years: '1758–1810', kin: 'ancestor', personId: 'george-teeple-sloansville',
        service: 'Somerset County militia, New Jersey', story: 'He is on the state’s list of soldiers for Somerset County. His brother Peter fought for the British.', source: STRYKER, check: 'read',
      },
      {
        id: 'edward-montanye', name: 'Edward Montanye', surname: 'Montanye', years: '1732–1800', kin: 'ancestor', personId: 'edward-montanye',
        service: 'Capt. Jacob Ten Eyck’s company, Somerset County, New Jersey', story: 'He served in the same company as his brother Abraham and three of the Teeples. His daughter Hannah married George Teeple.', source: STRYKER, check: 'read',
      },
      {
        id: 'nicholas-dockstader', name: 'John Nicholas Dockstader', label: 'Nicholas Dockstader', surname: 'Dockstader', kin: 'ancestor', personId: 'john-nicholas-dockstader',
        service: 'Tryon County militia, New York', story: 'More than one Nicholas Dockstader is on the Tryon County lists, so we can’t say which one is ours. Cousins with the same surname fought on the British side.', source: 'New York in the Revolution as Colony and State', check: 'unproven',
      },
      {
        id: 'thomas-mcgee', name: 'Thomas McGee Sr.', label: 'Thomas McGee', surname: 'McGee', years: '1757–1849', kin: 'ancestor', personId: 'thomas-mcgee-sr',
        service: '2nd Battalion, Cumberland County, New Jersey', story: 'The state list shows a Thomas Magee of Cumberland County in the militia, the state troops and the Continental Army. He claimed a pension in Preston County, now West Virginia.', source: `${STRYKER}; pension file`, check: 'read',
      },
      {
        id: 'william-david-coy', name: 'William David Coy', surname: 'Coy', years: '1756–1833', kin: 'ancestor', personId: 'william-david-coy',
        service: 'Montgomery County militia, Maryland', story: 'Listed as a private in the county’s Lower Battalion.', source: 'Clements and Wright, The Maryland Militia in the Revolutionary War (1987)', check: 'cited',
      },
      {
        id: 'john-adam-stutler', name: 'John Adam Stutler Jr.', label: 'John Adam Stutler', surname: 'Stutler', years: 'c. 1757–1829', kin: 'ancestor', personId: 'john-adam-stutler',
        service: 'Virginia frontier militia', story: 'The Daughters of the American Revolution accept him as a soldier. We haven’t seen the record they used.', source: 'DAR ancestor no. A134129', check: 'cited',
      },
      {
        id: 'rundle-rev', name: 'Abraham Rundle Jr.', surname: 'Rundle', years: '1733–aft. 1790', kin: 'ancestor', personId: 'abraham-rundle-jr-minisink',
        service: 'New York militia, not found', story: 'He was said to be on the New York militia rolls. We looked in the state’s printed rolls and he isn’t there.', source: 'New York in the Revolution as Colony and State', check: 'unproven',
      },
      {
        id: 'jasper-writer', name: 'Jasper Writer', surname: 'Writer', kin: 'ancestor', personId: 'jasper-writer-mount-hope',
        service: 'Signed the Goshen pledge, 1775 (not a soldier)', story: 'He signed the pledge to support the Continental Congress that went around Orange County, New York.', source: 'Calendar of New York Historical Manuscripts: Revolutionary Papers, vol. 1', check: 'cited',
      },
      {
        id: 'lanham-oath', name: 'Stephen Lanham Sr.', surname: 'Lanham', kin: 'ancestor', personId: 'stephen-lanham-sr',
        service: 'Took Maryland’s oath, 1778 (not a soldier)', story: 'He swore loyalty to Maryland’s new government in March 1778.', source: 'Maryland oath of fidelity returns', check: 'cited',
      },
      {
        id: 'matthias-pitzer', name: 'Matthias Pitzer', surname: 'Pittser', kin: 'ancestor', personId: 'matthias-pitzer-berkeley',
        service: 'Supplied the army in Virginia (not a soldier)', story: 'He was owed money for goods taken for the army.', source: 'Virginia public service claims, Berkeley County', check: 'cited',
      },
      {
        id: 'daniel-blodgett', name: 'Sgt. Daniel Blodgett III', label: 'Daniel Blodgett III', surname: 'Blodgett', years: '1739–1776', kin: 'brother', relation: 'Brother of John Blodgett', viaId: 'john-blodgett',
        service: 'Connecticut troops · captured at New York, 1776', story: 'He turned out for ten days after Lexington and enlisted again the next year. He was captured when the British took New York and died a prisoner there on November 12, 1776. His tenth child was born after he died.',
        source: 'Record of Connecticut Men in the Revolution (1889); family account', check: 'cited', fate: ['died', 'captured'],
      },
      {
        id: 'samuel-bliss-capt', name: 'Capt. Samuel Bliss', label: 'Samuel Bliss', surname: 'Bliss', kin: 'cousin', relation: 'Kinsman of Levi Bliss', viaId: 'levi-bliss',
        service: 'Captain, Rehoboth, April 1775', story: 'He led a Rehoboth company that marched on April 19, 1775.', source: `${MSS}, vol. 2`, check: 'read',
      },
      ...([
        ['Lt. Abraham Bliss Jr.', 'Abraham Bliss Jr.', 'Bliss', 'Brother of Levi Bliss', 'levi-bliss'],
        ['Isaac Bliss', 'Isaac Bliss', 'Bliss', 'Brother of Levi Bliss', 'levi-bliss'],
        ['Elkanah Bullock', 'Elkanah Bullock', 'Bullock', 'Brother of Levi Bliss’s wife Elizabeth', 'levi-bliss'],
        ['Daniel Bullock', 'Daniel Bullock', 'Bullock', 'Brother of Levi Bliss’s wife Elizabeth', 'levi-bliss'],
        ['Rowland Cobb', 'Rowland Cobb', 'Cobb', 'Brother-in-law of Abial Dunham', 'abial-dunham-sr'],
        ['Nathaniel Cobb III', 'Nathaniel Cobb III', 'Cobb', 'Brother-in-law of Abial Dunham', 'abial-dunham-sr'],
      ] as const).map(
        ([name, label, surname, relation, viaId]): WarPerson => ({
          id: `rev-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`, name, label, surname, kin: relation.startsWith('Brother of Levi Bliss’s') || relation.startsWith('Brother-in') ? 'inlaw' : 'brother', relation, viaId,
          service: 'Massachusetts militia', story: 'He is named on the Massachusetts rolls according to the family research. The entry hasn’t been matched to him yet, and several men shared these names.', source: MSS, check: 'cited',
        })
      ),
      {
        id: 'solomon-dunham', name: 'Solomon Dunham', surname: 'Dunham', kin: 'brother', relation: 'Brother of Abial Dunham', viaId: 'abial-dunham-sr',
        service: 'Attleborough, Massachusetts, 1776–77', story: 'The rolls list him from Attleborough in 1776 and 1777.', source: `${MSS}, vol. 5`, check: 'read',
      },
      {
        id: 'peter-bosworth', name: 'Peter Tomson Bosworth', label: 'Peter Bosworth', surname: 'Bosworth', kin: 'brother', relation: 'Brother of John Bosworth', viaId: 'john-bosworth',
        service: 'Massachusetts, 1781', story: 'The rolls list a Peter Bosworth serving in 1781.', source: `${MSS}, vol. 2`, check: 'read',
      },
      {
        id: 'john-call-jr', name: 'John Call Jr.', surname: 'Call', years: 'b. c. 1761', kin: 'brother', relation: 'Son of Deacon John Call', viaId: 'deacon-john-call',
        service: 'Massachusetts, 1778–81', story: 'He enlisted for nine months in 1778 and was at Fishkill and Fort Arnold, served again in 1780, and signed up for three years in 1781.', source: `${MSS}, vol. 3`, check: 'read',
      },
      {
        id: 'james-call', name: 'James Call', surname: 'Call', kin: 'brother', relation: 'Son of Deacon John Call', viaId: 'deacon-john-call',
        service: 'Hoisington’s Rangers, Vermont', story: 'Named in the Vermont rangers.', source: 'Vermont Revolutionary rolls', check: 'cited',
      },
      {
        id: 'matthew-buell', name: 'Lt. Matthew Buell', label: 'Matthew Buell', surname: 'Buell', kin: 'brother', relation: 'Brother of Thomas Buell', viaId: 'thomas-buell',
        service: 'Lieutenant, Somers, Connecticut', story: 'He is listed as a second lieutenant from Somers in 1775.', source: 'Record of Connecticut Men in the Revolution (1889)', check: 'read',
      },
      {
        id: 'joseph-buell-jr', name: 'Joseph Buell Jr.', surname: 'Buell', kin: 'brother', relation: 'Brother of Thomas Buell', viaId: 'thomas-buell',
        service: 'Connecticut, 1777', story: 'Cited for the 1777 Ticonderoga campaign.', source: 'Record of Connecticut Men in the Revolution (1889)', check: 'cited',
      },
      {
        id: 'elias-buell', name: 'Maj. Elias Buell', label: 'Elias Buell', surname: 'Buell', kin: 'cousin', relation: 'Cousin of Thomas Buell', viaId: 'thomas-buell',
        service: 'Major, Coventry, Connecticut', story: 'Listed from Coventry.', source: 'Record of Connecticut Men in the Revolution (1889)', check: 'read',
      },
      ...(['Jeremiah', 'Hubbell'] as const).map(
        (first): WarPerson => ({
          id: `stevens-${first.toLowerCase()}`, name: `${first} Stevens`, surname: 'Stevens', kin: 'inlaw', relation: 'Brother of Najah Bennett’s wife Mary', viaId: 'capt-najah-bennett',
          service: 'Connecticut militia', story: 'Named in the family research. Not matched to a roll yet.', source: 'Record of Connecticut Men in the Revolution (1889)', check: 'cited',
        })
      ),
      {
        id: 'john-teeple', name: 'John Teeple', surname: 'Teeple', kin: 'brother', relation: 'Brother of George Teeple', viaId: 'george-teeple-sloansville',
        service: 'Capt. Ten Eyck’s company, Somerset County, New Jersey', story: 'On the state list in the same company as the Montanyes.', source: STRYKER, check: 'read',
      },
      {
        id: 'abraham-montanye', name: 'Abraham Montanye', surname: 'Montanye', kin: 'brother', relation: 'Brother of Edward Montanye', viaId: 'edward-montanye',
        service: 'Capt. Ten Eyck’s company, Somerset County, New Jersey', story: 'On the state list as Abram, in his brother’s company.', source: STRYKER, check: 'read',
      },
      {
        id: 'isaac-montanye', name: 'Isaac Montanye', surname: 'Montanye', kin: 'brother', relation: 'Brother of Edward Montanye', viaId: 'edward-montanye',
        service: 'New Jersey militia', story: 'The Isaac Montanye on the state list is from Essex County, not Somerset, so he may be someone else.', source: STRYKER, check: 'unproven',
      },
      ...(['Joshua', 'Garrett'] as const).map(
        (first): WarPerson => ({
          id: `miller-${first.toLowerCase()}`, name: `${first} Miller${first === 'Garrett' ? ' Jr.' : ''}`, surname: 'Miller', kin: 'brother', relation: 'Son of Capt. Garrett Miller', viaId: 'capt-garrett-miller',
          service: 'New York militia', story: 'Named in the family research. Not matched to a roll yet.', source: 'New York in the Revolution as Colony and State', check: 'cited',
        })
      ),
      ...(['Lawrence', 'Aaron', 'John'] as const).map(
        (first): WarPerson => ({
          id: `kortright-${first.toLowerCase()}`, name: `${first} Kortright${first === 'Aaron' ? ' Jr.' : ''}`, surname: 'Kortright', kin: 'inlaw', relation: 'Brother of Eve Kortright', viaId: 'eve-kortright-writer',
          service: 'Orange County militia, New York', story: 'Kortrights are on the Orange County lists. This one hasn’t been matched yet.', source: 'New York in the Revolution as Colony and State', check: 'cited',
        })
      ),
      ...(['John', 'Christopher'] as const).map(
        (first): WarPerson => ({
          id: `coy-rev-${first.toLowerCase()}`, name: `${first} Coy${first === 'John' ? ' Jr.' : ''}`, surname: 'Coy', kin: 'brother', relation: 'Brother of William David Coy', viaId: 'william-david-coy',
          service: 'Montgomery County militia, Maryland', story: 'Listed in the same battalion as William.', source: 'Clements and Wright, The Maryland Militia in the Revolutionary War (1987)', check: 'cited',
        })
      ),
      {
        id: 'michael-pitzer', name: 'Michael Christian Pitzer', label: 'Michael Pitzer', surname: 'Pittser', kin: 'brother', relation: 'Brother of Matthias Pitzer', viaId: 'matthias-pitzer-berkeley',
        service: 'Virginia', story: 'The Daughters of the American Revolution accept him. We haven’t seen the record they used.', source: 'DAR ancestor no. A089477', check: 'cited',
      },
      {
        id: 'thomas-hughes-1778', name: 'Thomas Hughes Sr.', surname: 'Hughes', years: 'd. 1778', kin: 'brother', relation: 'Uncle of Sarah Abigail (Hughes) Stutler', viaId: 'ellis-hughes-west-fork',
        service: 'Killed near West’s Fort, 1778', story: 'He and Jonathan Lowther were shot down near West’s Fort on Hacker’s Creek, in what is now West Virginia.', source: WITHERS, check: 'read', fate: ['died'],
      },
      {
        id: 'ellis-hughes-rev', name: 'Elias “Ellis” Hughes', label: 'Ellis Hughes', surname: 'Hughes', years: 'd. 1844', kin: 'cousin', relation: 'First cousin of Sarah Abigail (Hughes) Stutler', viaId: 'ellis-hughes-west-fork',
        service: 'Captain of scouts, Virginia frontier', story: 'He scouted on the West Fork through the war and later drew a pension in Ohio.', source: `Pension file S9592; ${WITHERS}`, check: 'cited',
      },
      {
        id: 'jesse-hughes-rev', name: 'Jesse Hughes', surname: 'Hughes', kin: 'cousin', relation: 'First cousin of Sarah Abigail (Hughes) Stutler', viaId: 'ellis-hughes-west-fork',
        service: 'Scout, Virginia frontier', story: 'He appears all through Withers’s book as a scout on Hacker’s Creek.', source: WITHERS, check: 'read',
      },
      {
        id: 'peter-teeple', name: 'Peter Teeple', surname: 'Teeple', years: '1762–1847', kin: 'brother', relation: 'Brother of George Teeple', viaId: 'george-teeple-sloansville', crown: true,
        service: 'New Jersey Volunteers (British cavalry)', story: 'About 1779 American cavalry caught him leading his hidden horse to water and took it. He was so angry that he walked to the British in New York and joined up. After the war he settled in Ontario and became a justice of the peace. A Peter Teeple is on the American militia list first.',
        source: `Waterbury, Sketch of Peter Teeple (1899); ${STRYKER}`, check: 'read',
      },
      {
        id: 'luke-teeple', name: 'Luke Teeple', surname: 'Teeple', kin: 'brother', relation: 'Brother or cousin of George Teeple', viaId: 'george-teeple-sloansville', crown: true,
        service: 'Corporal, 3rd New Jersey Volunteers (British)', story: 'He is on the American militia list in Captain Ten Eyck’s company first. The British rolls cited have a Luke Teeple in South Carolina in 1781.', source: `${STRYKER}; Library and Archives Canada, RG 8`, check: 'cited',
      },
      {
        id: 'william-teeple', name: 'William Teeple', surname: 'Teeple', kin: 'brother', relation: 'Brother or cousin of George Teeple', viaId: 'george-teeple-sloansville', crown: true,
        service: '3rd New Jersey Volunteers (British)', story: 'Cited on the same British roll as Luke, in South Carolina in 1781.', source: 'Library and Archives Canada, RG 8', check: 'cited',
      },
      {
        id: 'philip-roblin', name: 'Philip Roblin', surname: 'Roblin', years: 'c. 1750–1788', kin: 'inlaw', relation: 'Son-in-law of Capt. Garrett Miller', viaId: 'capt-garrett-miller', crown: true,
        service: 'Worked for the British army in New York', story: 'He married Garrett Miller’s daughter Elizabeth. Her father died in a British prison, and Philip went over to the British. They ended up in Adolphustown, Ontario.', source: 'British National Archives, AO 12 and AO 13 (loyalist claims)', check: 'cited',
      },
      ...(['Warner', 'William', 'Suffrenus'] as const).map(
        (first): WarPerson => ({
          id: `casselman-${first.toLowerCase()}`, name: `${first} Casselman`, surname: 'Casselman', kin: 'brother', relation: `${first === 'Warner' ? 'Brother' : 'Kinsman'} of Johann Wilhelm Casselman Jr.`, viaId: 'johann-wilhelm-casselman-jr', crown: true,
          service: 'King’s Royal Regiment of New York (British)', story: 'He went north to Montreal and joined Sir John Johnson’s regiment, which raided the Mohawk Valley he came from. He settled in Dundas County, Ontario.', source: 'Carter, The Story of Dundas (1905); Haldimand Papers', check: 'cited',
        })
      ),
      {
        id: 'john-dockstader-lt', name: 'Lt. John Dockstader', label: 'John Dockstader', surname: 'Dockstader', kin: 'cousin', relation: 'Cousin of John Nicholas Dockstader', viaId: 'john-nicholas-dockstader', crown: true,
        service: 'British Indian Department', story: 'He led the raid that burned Currytown, New York, in July 1781.', source: 'Cruikshank, The Story of Butler’s Rangers (1893)', check: 'read',
      },
      {
        id: 'frederick-dockstader', name: 'Lt. Frederick Dockstader', label: 'Frederick Dockstader', surname: 'Dockstader', years: 'd. 1781', kin: 'cousin', relation: 'Cousin of John Nicholas Dockstader', viaId: 'john-nicholas-dockstader', crown: true,
        service: 'Butler’s Rangers (British)', story: 'The history of the Rangers says a Lieutenant Dockstader “died very suddenly” on the march in October 1781. It doesn’t say he was killed fighting, as an earlier version of this page did.', source: 'Cruikshank, The Story of Butler’s Rangers (1893)', check: 'read', fate: ['died'],
      },
    ],
  },
  {
    id: '1812',
    short: ['War of', '1812'],
    title: 'The War of 1812',
    years: '1812–1815',
    intro:
      'The Coy brothers went out with the Kentucky militia, and Thomas and Samuel were in a regiment that fought at New Orleans. Over the border, Peter Teeple was a militia captain on the British side.',
    art: 'The Battle of New Orleans, by E. Percy Moran, 1910.',
    artSide: 'right',
    people: [
      {
        id: 'thomas-coy', name: 'Thomas Coy', surname: 'Coy', years: '1780–1843', kin: 'ancestor', personId: 'thomas-coy',
        service: 'Capt. William Wood’s company, Slaughter’s Kentucky regiment', story: 'He enlisted on November 10, 1814, for six months. Slaughter’s regiment went down the river and was in Andrew Jackson’s line at New Orleans on January 8, 1815. An earlier version of this page had him in a different regiment.',
        source: KY1812, check: 'read',
      },
      {
        id: 'samuel-coy', name: 'Samuel Coy', surname: 'Coy', years: '1782–1833', kin: 'brother', relation: 'Brother of Thomas Coy', viaId: 'thomas-coy',
        service: 'Capt. William Wood’s company, Slaughter’s Kentucky regiment', story: 'He is on the same New Orleans roll as Thomas. A Samuel Coy was also in Captain Morrison’s infantry company earlier in the war.', source: KY1812, check: 'read',
      },
      {
        id: 'william-coy', name: 'William Coy Jr.', surname: 'Coy', years: 'b. c. 1784', kin: 'brother', relation: 'Brother of Thomas Coy', viaId: 'thomas-coy',
        service: 'Capt. Edward Rawlings’s company, Kentucky militia, 1813', story: 'He is on the roll of a company raised for six months in 1813. The roll doesn’t put him at the Battle of the Thames, as an earlier version of this page did.', source: KY1812, check: 'read',
      },
      {
        id: 'jesse-bosworth', name: 'Jesse Bosworth', surname: 'Bosworth', years: '1788–1869', kin: 'ancestor', personId: 'jesse-bosworth',
        service: 'Corporal, Massachusetts militia at Boston, 1814', story: 'A Jesse Bosworth was a corporal in Captain J. B. Brown’s company, on guard at Boston from September 13 to November 7, 1814. The printed roll gives no hometown, so he may be a man with the same name.',
        source: 'Records of the Massachusetts Volunteer Militia, War of 1812–14 (1913)', check: 'unproven',
      },
      {
        id: 'elias-stutler', name: 'Elias Stutler', surname: 'Stutler', years: '1786–1870', kin: 'brother', relation: 'Brother of Rev. William Stutler', viaId: 'rev-william-stutler',
        service: 'Virginia militia, 1814', story: 'He was called up when the British were raiding the Chesapeake.', source: 'Virginia Militia Pay Rolls, War of 1812', check: 'cited',
      },
      {
        id: 'joel-call', name: 'Joel Call Sr.', label: 'Joel Call', surname: 'Call', years: '1785–1860', kin: 'ancestor', personId: 'joel-call-sr',
        service: 'Captain, New York militia, 1822 (peacetime)', story: 'He was made captain of a Cortland County company seven years after the war ended.', source: 'Military Minutes of the Council of Appointment of New York, 3:2354', check: 'cited',
      },
      {
        id: 'peter-teeple-1812', name: 'Peter Teeple', surname: 'Teeple', years: '1762–1847', kin: 'brother', relation: 'Brother of George Teeple', viaId: 'george-teeple-sloansville', crown: true,
        service: 'Captain, Oxford militia, Upper Canada', story: 'At about fifty he was picked as a captain to defend Ontario against the Americans. His family said he fought at Queenston Heights and Lundy’s Lane, and that American scouts burned his mill.',
        source: 'Waterbury, Sketch of Peter Teeple (1899)', check: 'read',
      },
    ],
  },
  {
    id: 'civil-war',
    short: ['The', 'Civil War'],
    title: 'The Civil War',
    years: '1861–1865',
    intro:
      'Everyone we’ve found so far fought for the Union, even in Kentucky, western Virginia and Missouri, where neighbors went both ways. We haven’t searched Confederate records the same way, so that could change.',
    art: 'The Battle of the Wilderness, by Kurz & Allison, 1887.',
    people: [
      {
        id: 'adam-ferrell', name: 'Adam Ferrell', surname: 'Ferrell', years: '1828–1863', kin: 'ancestor', personId: 'pvt-adam-ferrell',
        service: 'Co. H, 34th Indiana Infantry', story: 'He joined up at Alto, Indiana, on October 7, 1861. The state’s report says he “died at Vicksburg, July 26, ’63”, three weeks after the city fell. His daughter Nancy married another Union soldier, John Pittser.',
        source: `${IND}, vol. 5`, check: 'read', fate: ['died'],
      },
      {
        id: 'john-b-kimbrell', name: 'John B. Kimbrell', surname: 'Kimbrell', years: 'c. 1828–1894', kin: 'ancestor', personId: 'john-b-kimbrell',
        service: 'Wagoner, Co. D, 14th Kentucky Cavalry, 1862–63', story: 'The regiment’s printed roll has him as the wagoner of Company D, and he told the 1890 veterans census the same. He is probably our John, but no record names him as Grant Kimbrell’s father. He was never at Andersonville.',
        source: 'The Union Regiments of Kentucky (1897); 1890 veterans census', check: 'unproven',
      },
      {
        id: 'samuel-holt', name: 'Capt. Samuel Holt', label: 'Samuel Holt', surname: 'Holt', years: '1836–1907', kin: 'ancestor', personId: 'capt-samuel-holt',
        service: 'Co. I, 6th West Virginia Infantry · captain, 17th West Virginia', story: 'He started as a sergeant in the 6th, which guarded the B&O Railroad, and is said to have finished as a captain in the 17th.', source: `${PRESTON}, for the 6th`, check: 'read',
      },
      {
        id: 'john-pittser', name: 'John Andrew Pittser', label: 'John Pittser', surname: 'Pittser', years: '1844–1933', kin: 'ancestor', personId: 'john-andrew-pittser',
        service: 'Co. E, 60th Ohio Infantry', story: 'He lived to 88. His obituary mentions a second regiment, the 101st Indiana, so his record needs another look.', source: 'Official Roster of the Soldiers of Ohio, vol. 5; 1933 obituary', check: 'cited',
      },
      {
        id: 'christian-gerding', name: 'Christian Gerding', surname: 'Gerding', years: '1827–1888', kin: 'ancestor', relation: '3rd-great-grandfather on the Gerding side', personId: 'christian-gerding',
        service: 'Co. I, 54th Enrolled Missouri Militia', story: 'He enrolled in August 1862. These were part-time soldiers who were called out to protect their own counties.', source: 'Missouri State Archives soldiers’ database', check: 'cited',
      },
      {
        id: 'samuel-l-bliss', name: 'Samuel L. Bliss', surname: 'Bliss', years: '1821–1904', kin: 'ancestor', personId: 'samuel-l-bliss',
        service: 'Lieutenant, New York state militia', story: 'He held a commission at home and wasn’t in the war.', source: 'Bliss Genealogy (1881), p. 367', check: 'cited',
      },
      {
        id: 'robert-hicks-draft', name: 'Robert Hicks Sr.', surname: 'Hicks', years: '1822–1882', kin: 'ancestor', personId: 'robert-hicks-sr',
        service: 'Registered for the draft, July 1863 (not a soldier)', story: 'He was signed up at Stratford, New York, and wasn’t called.', source: 'July 1863 draft registration', check: 'cited',
      },
      {
        id: 'james-b-hicks', name: 'James B. Hicks', surname: 'Hicks', years: 'c. 1815–1891', kin: 'brother', personId: 'james-b-hicks', relation: 'Brother of Robert Hicks Sr.', viaId: 'robert-hicks-sr', docId: 'doc-civil-war-16th-ny',
        service: 'Co. B, 16th New York Heavy Artillery', story: 'Born in County Cavan, he joined up when he was nearly fifty. The regiment was outside Petersburg and at the capture of Fort Fisher.', source: '1890 veterans census, Salisbury, N.Y.', check: 'cited',
      },
      {
        id: 'christian-biesemeier', name: 'Friedrich Christian Biesemeier', label: 'Christian Biesemeier', surname: 'Biesemeyer', years: '1844–1865', kin: 'brother', relation: 'Brother of Conrad Biesemeier', viaId: 'conrad-biesemeier-5th-iowa',
        service: 'Co. D, 5th Iowa Cavalry', story: 'He enlisted at 17. He was badly wounded at Pulaski, Tennessee, at the end of 1864 and died on January 14, 1865. The roster spells him “Beesmier”.', source: 'Roster and Record of Iowa Soldiers, vol. 4', check: 'cited', fate: ['died', 'wounded'],
      },
      {
        id: 'conrad-biesemeier', name: 'Conrad Biesemeier', surname: 'Biesemeyer', years: '1842–1923', kin: 'brother', personId: 'conrad-biesemeier-5th-iowa', relation: 'Older brother of Christian Ernst Biesemeier', viaId: 'christian-ernst-biesemeier',
        service: 'Corporal, Co. D, 5th Iowa Cavalry', story: 'He enlisted from Warrenton, Missouri, in 1861 with his brother and served until August 1865.', source: 'Roster and Record of Iowa Soldiers, vol. 4', check: 'cited',
      },
      {
        id: 'jesse-buell', name: 'Jesse M. Buell', surname: 'Buell', years: '1847–1889', kin: 'brother', relation: 'Brother of Clara (Buell) Call', viaId: 'clara-buell',
        service: 'Seaman, U.S. Navy', story: 'He joined the Navy as a teenager. His son Charles went to France in 1918.', source: 'Curtis, Descendants of Thomas (5) Buell (1956)', check: 'cited',
      },
      {
        id: 'daniel-doxtader', name: 'Daniel Doxtader', surname: 'Dockstader', years: 'c. 1826–1862', kin: 'brother', relation: 'Brother of Sarah (Dockstader) Bliss', viaId: 'sarah-dockstader',
        service: 'Co. K, 36th Indiana Infantry', story: 'He enlisted from Henry County, Indiana, with his brother Albert. He died at Nashville on November 5, 1862.', source: `${IND}, vol. 5; Doxtader papers, Michigan State University`, check: 'read', fate: ['died'],
      },
      {
        id: 'albert-doxtader', name: 'Sgt. Albert Doxtader', label: 'Albert Doxtader', surname: 'Dockstader', years: '1838–1928', kin: 'brother', relation: 'Brother of Sarah (Dockstader) Bliss', viaId: 'sarah-dockstader',
        service: 'Co. K, 36th Indiana Infantry', story: 'The state’s report shows him finishing as a sergeant in September 1864. His family papers say he was shot at Shiloh and lay on the field for more than a day before anyone saw he was alive.', source: `${IND}, vol. 5; Doxtader papers, Michigan State University`, check: 'read', fate: ['wounded'],
      },
      {
        id: 'philander-doxtader', name: 'Philander Doxtader', surname: 'Dockstader', years: 'b. c. 1834', kin: 'brother', relation: 'Brother of Sarah (Dockstader) Bliss', viaId: 'sarah-dockstader',
        service: 'Co. E, 115th New York Infantry', story: 'He was captured with the garrison at Harpers Ferry in September 1862. In August 1864 he was shot at Deep Bottom, Virginia, and lost his right arm.', source: '115th New York roster; pension papers at Michigan State University', check: 'cited', fate: ['captured', 'wounded'],
      },
      {
        id: 'dexter-buell', name: 'Dexter E. Buell', surname: 'Buell', years: '1842–1923', kin: 'cousin', relation: 'Relative of Clara (Buell) Call', viaId: 'clara-buell',
        service: 'Co. B, 27th New York Infantry', story: 'He joined at 18, wrote a history of his company in 1874, and served again in the 14th New York Heavy Artillery.', source: 'Buell, Brief History of Company B, 27th New York (1874)', check: 'cited',
      },
      {
        id: 'marquis-buell', name: 'Maj. Marquis D. L. Buell', label: 'Marquis Buell', surname: 'Buell', years: '1833–1916', kin: 'cousin', relation: 'Relative of Clara (Buell) Call', viaId: 'clara-buell',
        service: '38th and 144th Ohio Infantry', story: 'He rose from sergeant major to major.', source: 'Official Roster of the Soldiers of Ohio, vols. 4 and 9', check: 'cited',
      },
      ...([
        ['David B.', 'Captain, 28th Michigan Infantry', 'He led a company and was made a brevet major at the end of the war.', 'cited'],
        ['Alfred B.', 'Lieutenant, 4th Michigan Cavalry', 'His regiment caught Jefferson Davis in Georgia on May 10, 1865. The family said he kept a button from Davis’s cloak.', 'cited'],
        ['Joel C.', 'Co. A, 61st New York Infantry', 'He died in the service in 1864.', 'cited'],
        ['John R.', '9th Michigan Cavalry', 'He was a teenager when he joined.', 'cited'],
        ['Thomas L.', 'Co. F, 6th West Virginia Infantry', 'He was in the same regiment as Samuel Holt, from a side of the family that didn’t know the Holts yet.', 'read'],
        ['Oscar D.', 'Co. K, 6th West Virginia Infantry', 'He was in the same regiment as Samuel Holt, from a side of the family that didn’t know the Holts yet.', 'read'],
      ] as const).map(
        ([first, service, story, check]): WarPerson => ({
          id: `purinton-${first.slice(0, 4).toLowerCase()}`, name: `${first} Purinton`, label: `${first.split(' ')[0]} Purinton`, surname: 'Purinton', kin: 'cousin', relation: 'First cousin of Henry DeWitt Call, one of six brothers who all served', viaId: 'henry-call',
          service, story, source: check === 'read' ? PRESTON : 'Portrait and Biographical Album of Branch County, Michigan (1888)', check, fate: first === 'Joel C.' ? ['died'] : undefined,
        })
      ),
      {
        id: 'homer-call', name: 'Lt. Homer D. Call', label: 'Homer Call', surname: 'Call', years: '1843–1929', kin: 'cousin', relation: 'Probably a first cousin of Henry DeWitt Call', viaId: 'henry-call',
        service: '76th New York Infantry', story: 'Born in Truxton. He was wounded at Fredericksburg in December 1862, rose to first lieutenant, and was captured in the Wilderness on May 5, 1864. In 1914 he was New York’s state treasurer. How he fits into our Call family isn’t proven.',
        source: 'Wikipedia, citing the 76th New York roster', check: 'unproven', fate: ['captured', 'wounded'],
      },
      {
        id: 'david-kimbrell', name: 'David B. Kimbrell', surname: 'Kimbrell', years: '1835–1908', kin: 'brother', relation: 'Probably a brother of John B. Kimbrell', viaId: 'john-b-kimbrell',
        service: 'Co. A, 8th Kentucky Infantry', story: 'The 8th Kentucky was the regiment that put the flag on top of Lookout Mountain in November 1863. We haven’t found his name on the printed roll yet.', source: 'The Union Regiments of Kentucky (1897)', check: 'unproven',
      },
      {
        id: 'george-a-coy', name: 'George A. Coy', surname: 'Coy', years: 'c. 1840–1864', kin: 'cousin', relation: 'Relative of Betsey (Coy) Ferrell', viaId: 'betsey-coy',
        service: 'Co. A, 123rd Indiana Infantry', story: 'He is said to have died on February 29, 1864. We looked in the state’s report and haven’t found him yet.', source: `${IND}, vol. 7`, check: 'cited', fate: ['died'],
      },
      {
        id: 'john-coy-cw', name: 'John Coy', surname: 'Coy', years: 'b. c. 1837', kin: 'cousin', relation: 'First cousin of Betsey (Coy) Ferrell', viaId: 'betsey-coy',
        service: 'Indiana infantry', story: 'The family says he died in the war and left a widow, Sally. No regiment is known.', source: 'Coy family papers', check: 'unproven', fate: ['died'],
      },
      {
        id: 'joseph-stutler', name: 'Joseph N. Stutler', surname: 'Stutler', years: '1836–1864', kin: 'cousin', relation: 'First cousin of Sarah (Stutler) Randall', viaId: 'sarah-stutler',
        service: 'Union soldier, West Virginia', story: 'The family’s research says he died in Andersonville Prison on June 24, 1864. No regiment is given, and we haven’t found him on a prison list.', source: 'Russell Stutler’s family research', check: 'unproven', fate: ['died', 'captured'],
      },
      {
        id: 'granville-stutler', name: 'Granville Stutler', surname: 'Stutler', years: '1843–1935', kin: 'cousin', relation: 'First cousin of Sarah (Stutler) Randall', viaId: 'sarah-stutler',
        service: 'Co. E, 11th West Virginia Infantry', story: 'His regiment fought in the Shenandoah Valley.', source: 'West Virginia Adjutant General’s reports', check: 'cited',
      },
      {
        id: 'benjamin-stutler', name: 'Benjamin F. Stutler', surname: 'Stutler', years: 'b. 1830', kin: 'cousin', relation: 'First cousin of Sarah (Stutler) Randall', viaId: 'sarah-stutler',
        service: 'Doddridge County home guard', story: 'He served close to home.', source: 'Russell Stutler’s family research', check: 'cited',
      },
      ...([
        ['Nathaniel C.', 'b. 1836', 'Battery F, 1st West Virginia Light Artillery', 'He was later mayor of Fairmont.'],
        ['William H.', '1842–1865', '4th West Virginia Cavalry', 'He died on June 7, 1865, at 22, just after the war.'],
        ['James A.', 'b. 1845', '4th West Virginia Cavalry', 'He joined with his brother William.'],
      ] as const).map(
        ([first, years, service, story]): WarPerson => ({
          id: `cochran-${first.slice(0, 5).toLowerCase()}`, name: `${first} Cochran`, label: `${first.split(' ')[0]} Cochran`, surname: 'Cochran', years, kin: 'cousin', relation: 'Grandson of Capt. Nathaniel Cochran', viaId: 'capt-nathaniel-cochran',
          service, story, source: 'Hardesty’s Encyclopedia, Marion County (1883)', check: 'cited', fate: first === 'William H.' ? ['died'] : undefined,
        })
      ),
      {
        id: 'uriah-orr', name: 'Sgt. Uriah N. Orr', label: 'Uriah Orr', surname: 'Orr', kin: 'inlaw', relation: 'Stepbrother of Samuel Holt', viaId: 'capt-samuel-holt',
        service: 'Co. I, 6th West Virginia Infantry', story: 'He and Samuel Holt were sergeants in the same company. Uriah’s father had married Samuel’s widowed mother.', source: PRESTON, check: 'read',
      },
      {
        id: 'morgan-orr', name: 'Morgan D. Orr', surname: 'Orr', kin: 'inlaw', relation: 'Stepbrother of Samuel Holt', viaId: 'capt-samuel-holt',
        service: '3rd West Virginia Infantry', story: 'He is said to have been shot in the leg at Cross Keys on June 8, 1862.', source: 'Morton, History of Preston County (1914)', check: 'cited', fate: ['wounded'],
      },
      {
        id: 'miles-orr', name: 'Miles H. Orr', surname: 'Orr', kin: 'inlaw', relation: 'Stepbrother of Samuel Holt', viaId: 'capt-samuel-holt',
        service: '14th West Virginia Infantry', story: 'He is on the county’s list of soldiers.', source: PRESTON, check: 'read',
      },
      {
        id: 'eugenus-orr', name: 'Eugenus J. Orr', surname: 'Orr', years: 'd. 1868', kin: 'inlaw', relation: 'Stepbrother of Samuel Holt', viaId: 'capt-samuel-holt',
        service: 'Preston County home guard', story: 'He is said to have led local Union men.', source: 'Morton, History of Preston County (1914)', check: 'cited',
      },
      {
        id: 'thomas-mcgee-cw', name: 'Thomas H. McGee', surname: 'McGee', kin: 'inlaw', relation: 'Brother of Maria (McGee) Holt', viaId: 'capt-samuel-holt',
        service: 'Co. E, 15th West Virginia Infantry', story: 'He served under Cornelius Gandy, who later married into the family.', source: 'West Virginia Adjutant General’s reports', check: 'cited',
      },
      {
        id: 'cornelius-gandy', name: 'Capt. Cornelius Gandy', label: 'Cornelius Gandy', surname: 'Gandy', kin: 'inlaw', relation: 'Brother-in-law of Maria (McGee) Holt', viaId: 'capt-samuel-holt',
        service: 'Captain, 15th West Virginia Infantry', story: 'The county’s history lists him as a captain.', source: PRESTON, check: 'read',
      },
      {
        id: 'thomas-howard', name: 'Thomas D. Howard', surname: 'Howard', kin: 'inlaw', relation: 'Husband of Samuel Holt’s sister', viaId: 'capt-samuel-holt',
        service: 'Co. I, 6th West Virginia Infantry', story: 'He was in his brother-in-law’s company.', source: 'West Virginia Adjutant General’s reports', check: 'cited',
      },
      {
        id: 'henry-hartley', name: 'Henry A. Hartley', surname: 'Hartley', kin: 'cousin', relation: 'First cousin of Samuel Holt', viaId: 'capt-samuel-holt',
        service: '14th West Virginia Infantry', story: 'He is on the county’s list of soldiers. He was later in the state legislature.', source: PRESTON, check: 'read',
      },
      ...([
        ['Edom Ratcliff III', 'Ratcliff', '', 'Co. C, 101st Indiana Infantry', 'He came from a Quaker family, and Quakers don’t fight.', 'Uncle of John Andrew Pittser', 'john-andrew-pittser'],
        ['Isaiah Pitzer', 'Pittser', '', 'Co. E, 168th Ohio Infantry', 'His regiment guarded railroad bridges in Kentucky in 1864.', 'Half first cousin of John Andrew Pittser', 'john-andrew-pittser'],
        ['John T. Pitzer', 'Pittser', '', 'Co. E, 168th Ohio Infantry', 'His regiment guarded railroad bridges in Kentucky in 1864.', 'Half first cousin of John Andrew Pittser', 'john-andrew-pittser'],
        ['James Riley Upton', 'Upton', '', 'Co. A, 6th West Virginia Infantry', 'His regiment guarded the B&O Railroad.', 'First cousin of Sarah (Stutler) Randall', 'sarah-stutler'],
        ['Isaac N. Upton', 'Upton', '', 'Co. M, 4th West Virginia Cavalry', 'He joined as a teenager.', 'First cousin of Sarah (Stutler) Randall', 'sarah-stutler'],
      ] as const).map(
        ([name, surname, , service, story, relation, viaId]): WarPerson => ({
          id: `cw-${name.toLowerCase().replace(/[^a-z]+/g, '-')}`, name, surname, kin: relation.startsWith('Uncle') ? 'brother' : 'cousin', relation, viaId, service, story, source: 'State adjutant generals’ reports', check: 'cited',
        })
      ),
      {
        id: 'william-shrack', name: 'William H. Shrack', surname: 'Shrack', kin: 'cousin', relation: 'First cousin of Samuel Thompson Shrack', viaId: 'samuel-thompson-shrack',
        service: 'Co. B, 84th Indiana Infantry', story: 'He is said to have been wounded on the way to Atlanta in May 1864. The state’s report lists a William M. Shrack from Delaware County.', source: `${IND}, vol. 6`, check: 'cited', fate: ['wounded'],
      },
      {
        id: 'august-altheide', name: 'August Altheide', surname: 'Altheide', years: '1842–1898', kin: 'inlaw', relation: 'Son-in-law of Christian Gerding', viaId: 'anna-marie-gerding-altheide',
        service: 'Corporal, Co. D, 4th Missouri Cavalry', story: 'He rode in a German-speaking regiment that fought at Pea Ridge, Arkansas, in March 1862.', source: 'Goodspeed’s History of Franklin County, Missouri (1888)', check: 'cited',
      },
      {
        id: 'herman-lefholz', name: 'Herman Lefholz', surname: 'Lefholz', years: '1842–1932', kin: 'inlaw', relation: 'Brother-in-law of William Schroer', viaId: 'ottilie-schroer',
        service: 'Co. K, 49th Missouri Infantry', story: 'His regiment took part in the siege of Spanish Fort, Alabama, in April 1865. His father’s 1866 estate lists a “soldier’s cloak”.', source: 'Warren County, Missouri, probate file 883', check: 'cited',
      },
      ...([
        ['Moses H. Bliss', 'Bliss', '44th New York Infantry', 'He was in a regiment raised in memory of Colonel Ellsworth, the first Union officer killed.', 'samuel-l-bliss', false],
        ['Jerome E. Bliss', 'Bliss', 'Co. H, 97th New York Infantry', 'He kept a diary, which is at the New York State Military Museum.', 'samuel-l-bliss', false],
        ['Daniel B. Doxtader', 'Dockstader', 'Co. E, 115th New York Infantry', 'He was badly wounded at Olustee, Florida, and died at Beaufort, South Carolina, on March 14, 1864.', 'sarah-dockstader', true],
        ['Dr. George Montanye Teeple', 'Teeple', 'Assistant surgeon, 3rd New York Cavalry', 'He was a doctor with the regiment.', 'george-teeple-sloansville', false],
        ['Thomas A. Ratcliff', 'Ratcliff', 'Co. C, 101st Indiana Infantry', 'He was in the same company as Edom Ratcliff III.', 'john-andrew-pittser', false],
        ['Thomas Benton Pitzer', 'Pittser', 'Co. H, 34th Indiana Infantry', 'He was in Adam Ferrell’s company.', 'john-andrew-pittser', false],
        ['Solomon Sheley', 'Sheley', '154th Ohio Infantry', 'He served in 1864.', 'john-andrew-pittser', false],
      ] as const).map(
        ([name, surname, service, story, viaId, died]): WarPerson => ({
          id: `cw2-${name.toLowerCase().replace(/[^a-z]+/g, '-')}`, name, label: name.replace('Dr. George Montanye', 'George'), surname, kin: 'cousin', relation: 'Second cousin on this line', viaId, service, story, source: 'State rosters', check: 'cited', fate: died ? ['died', 'wounded'] : undefined,
        })
      ),
    ],
  },
  {
    id: 'ww1',
    short: ['World', 'War I'],
    title: 'World War I',
    years: '1917–1918',
    intro: 'Our great-grandfathers were mostly married with children by then. They filled in draft cards and stayed home. A Buell cousin went to France.',
    art: 'American gunners in the Meuse-Argonne, 1918.',
    people: [
      {
        id: 'charles-buell', name: 'Charles Buell', surname: 'Buell', years: '1887–1949', kin: 'cousin', relation: 'First cousin of Frances (Call) Muller', viaId: 'frances-call',
        service: 'Supply Company, 309th Infantry, 78th Division', story: 'He was the only child of Jesse Buell, who had been in the Union Navy. His division was at St.-Mihiel and in the Meuse-Argonne in the fall of 1918.', source: 'Curtis, Descendants of Thomas (5) Buell (1956), pp. 101, 145', check: 'cited',
      },
      {
        id: 'seward-hicks', name: 'Seward Bliss Hicks', label: 'Seward Hicks', surname: 'Hicks', kin: 'ancestor', personId: 'seward-hicks',
        service: 'Draft card, June 5, 1917 (not a soldier)', story: 'He was 27, married, and a bookkeeper at a bank in Syracuse.', source: 'WWI draft registration cards', check: 'cited',
      },
      {
        id: 'william-muller', name: 'William Peter Muller', label: 'William Muller', surname: 'Muller', kin: 'ancestor', personId: 'william-muller',
        service: 'Draft card, Sept. 12, 1918 (not a soldier)', story: 'He registered in Syracuse.', source: 'WWI draft registration cards', check: 'cited',
      },
      {
        id: 'john-gerding', name: 'John Rudolph Gerding', label: 'John Gerding', surname: 'Gerding', kin: 'ancestor', relation: 'Great-grandfather on the Gerding side', personId: 'john-r-gerding',
        service: 'Draft card, Sept. 12, 1918 (not a soldier)', story: 'He was a bridge carpenter for the MKT Railroad in Missouri.', source: 'WWI draft registration cards', check: 'cited',
      },
      {
        id: 'simon-biesemeyer', name: 'Simon F. Biesemeyer', label: 'Simon Biesemeyer', surname: 'Biesemeyer', kin: 'ancestor', relation: 'Great-grandfather on the Gerding side', personId: 'simon-biesemeyer',
        service: 'Draft card, Sept. 12, 1918 (not a soldier)', story: 'He farmed near New Franklin, Missouri.', source: 'WWI draft registration cards', check: 'cited',
      },
    ],
  },
  {
    id: 'ww2',
    short: ['World', 'War II'],
    title: 'World War II',
    years: '1941–1947',
    intro: 'Three grandfathers wore a uniform and a fourth worked on a secret Navy fuze. Les Kimbrell’s little brother Leland was lost from his ship in the Pacific six weeks after Japan surrendered. He was 18.',
    art: 'U.S.S. Zane, Leland Kimbrell’s ship. U.S. Navy photo.',
    people: [
      {
        id: 'leland-kimbrell', name: 'Leland Max Kimbrell', label: 'Leland Kimbrell', surname: 'Kimbrell', years: '1927–1945', kin: 'brother', relation: 'Younger brother of Les Kimbrell', viaId: 'les-kimbrell', docId: 'doc-nara-uss-zane-leland-kimbrell-1945',
        service: 'Fireman 2nd class, U.S. Navy · U.S.S. Zane', story: 'The Zane was on her way home from the Philippines. Her report says: “Death, 10/17. Missing at sea this date. Lat. 10° 32′ N, Long. 145° 14′ E. En route Eniwetok from Leyte.” That is in the open ocean south of Guam. His name is on the memorial in Honolulu.',
        source: 'U.S.S. Zane report of changes, Oct. 30, 1945 (the page is in What)', check: 'read', fate: ['died'],
      },
      {
        id: 'les-kimbrell', name: 'Les Kimbrell', surname: 'Kimbrell', years: '1924–2007', kin: 'ancestor', personId: 'les-kimbrell',
        service: 'U.S. Army, occupied Japan', story: 'He was sent to Japan after the war ended there, then went to Purdue on the GI Bill.', source: '2007 obituary', check: 'cited',
      },
      {
        id: 'leroy-gerding', name: 'Leroy Gerding', surname: 'Gerding', years: '1923–2015', kin: 'ancestor', relation: 'Grandfather on the Gerding side', personId: 'leroy-gerding',
        service: 'U.S. Navy', story: 'He came home to Missouri, married Carrie Biesemeyer, and worked in banking in Boonville. He died on Veterans Day.', source: '2015 obituary', check: 'cited',
      },
      {
        id: 'ronald-woody', name: 'Ronald “Woody” Woody', label: 'Ronald Woody', surname: 'Woody', years: '1927–2015', kin: 'ancestor', relation: 'Grandfather on the Gerding side', personId: 'ronald-h-woody',
        service: 'U.S. Army, 1945–47', story: 'He went in after finishing high school in Raytown, Missouri, in 1945.', source: '2015 obituary', check: 'cited',
      },
      {
        id: 'charles-hicks', name: 'Dr. Charles R. Hicks', label: 'Charles Hicks', surname: 'Hicks', years: '1920–2015', kin: 'ancestor', personId: 'charles-hicks',
        service: 'Civilian, Navy fuze work at Kodak, Rochester', story: 'He checked the quality of the proximity fuze, a tiny radio that set off a shell when it got near a plane. The work was secret.', source: 'Purdue memorial resolution (2015)', check: 'cited',
      },
      {
        id: 'ed-gruber', name: 'Capt. Ed Gruber', label: 'Ed Gruber', surname: 'Gruber', years: '1919–2014', kin: 'inlaw', relation: 'Husband of Les Kimbrell’s sister Cleone', viaId: 'les-kimbrell',
        service: 'Pilot, U.S. Army Air Forces', story: 'He trained British pilots and flew transports across the Atlantic.', source: '2014 obituary', check: 'cited',
      },
      {
        id: 'lew-goodwin', name: 'Lew Goodwin', surname: 'Goodwin', years: 'c. 1924–2007', kin: 'inlaw', relation: 'Husband of Jane Holt’s sister Jean', viaId: 'jane-holt',
        service: 'U.S. Navy, South Pacific', story: 'His son Lewie was a Marine in Vietnam.', source: '2007 obituary', check: 'cited',
      },
      {
        id: 'kenneth-biesemeyer', name: 'Kenneth Biesemeyer', surname: 'Biesemeyer', kin: 'cousin', relation: 'First cousin of Carrie (Biesemeyer) Gerding', viaId: 'carrie-biesemeyer',
        service: 'With the 11th Air Force, Aleutian Islands', story: 'He spent 27 months on Amchitka.', source: 'Obituary', check: 'cited',
      },
      {
        id: 'fred-biesemeyer', name: 'Lt. Fred Biesemeyer', label: 'Fred Biesemeyer', surname: 'Biesemeyer', kin: 'cousin', relation: 'First cousin of Carrie (Biesemeyer) Gerding', viaId: 'carrie-biesemeyer',
        service: 'Officer in World War II', story: 'He was a well-known coach in Boonville afterward.', source: 'Obituary', check: 'cited',
      },
      {
        id: 'howard-biesemeyer', name: 'Howard Biesemeyer', surname: 'Biesemeyer', kin: 'cousin', relation: 'First cousin of Carrie (Biesemeyer) Gerding', viaId: 'carrie-biesemeyer',
        service: 'Machinist’s mate 1st class, U.S. Navy', story: 'He is buried at Leavenworth National Cemetery.', source: 'Leavenworth National Cemetery', check: 'cited',
      },
      {
        id: 'carl-tiedt', name: 'Carl Tiedt', surname: 'Tiedt', kin: 'brother', relation: 'Half-brother of Louise (Tiedt) Woody', viaId: 'louise-tiedt-woody',
        service: 'Chief boatswain’s mate, U.S. Navy', story: 'He made the Navy his career and stayed twenty years.', source: 'Obituary', check: 'cited',
      },
      {
        id: 'irvin-dutton', name: 'Irvin Dutton Sr.', label: 'Irvin Dutton', surname: 'Dutton', kin: 'brother', relation: 'Half-brother of Louise (Tiedt) Woody', viaId: 'louise-tiedt-woody',
        service: 'Commissaryman, U.S. Navy', story: 'His 25 years in the Navy ran from World War II through Vietnam.', source: 'Obituary', check: 'cited',
      },
    ],
  },
  {
    id: 'since-1950',
    short: ['Korea', 'and since'],
    title: 'Korea, Vietnam and since',
    years: '1950 on',
    intro: 'Brothers, cousins and in-laws served in Korea and Vietnam, and the family still has someone in uniform.',
    art: 'U.S. Army helicopters in Vietnam.',
    people: [
      {
        id: 'charles-tiedt', name: 'Charles Raymond Tiedt', label: 'Charles Tiedt', surname: 'Tiedt', years: '1933–2011', kin: 'brother', relation: 'Brother of Louise (Tiedt) Woody', viaId: 'louise-tiedt-woody',
        service: 'U.S. Navy, U.S.S. Rochester, Korea', story: 'He followed two older half-brothers into the Navy and was on the cruiser Rochester off Korea.', source: '2011 obituary', check: 'cited',
      },
      {
        id: 'charles-johnson', name: 'SMSgt. Charles T. Johnson', label: 'Charles Johnson', surname: 'Johnson', years: '1931–2013', kin: 'cousin', relation: 'First cousin of Les Kimbrell', viaId: 'les-kimbrell',
        service: 'U.S. Air Force, 1950–70', story: 'His twenty years covered both Korea and Vietnam.', source: '2013 obituary', check: 'cited',
      },
      {
        id: 'robert-pechin', name: 'Robert E. Pechin Jr.', label: 'Robert Pechin', surname: 'Pechin', years: '1929–2014', kin: 'inlaw', relation: 'Husband of Jane Holt’s sister June', viaId: 'jane-holt',
        service: 'Yeoman, U.S. Navy, Norfolk', story: 'He served during the Korean War years and then went to Purdue.', source: '2014 obituary', check: 'cited',
      },
      {
        id: 'lewie-goodwin', name: 'Lewie Goodwin', surname: 'Goodwin', years: '1947–2020', kin: 'cousin', relation: 'Nephew of Jane (Holt) Kimbrell', viaId: 'jane-holt',
        service: 'U.S. Marine Corps, two tours in Vietnam', story: 'He was wounded and received the Purple Heart. He is buried at Marion National Cemetery in Indiana.', source: '2020 obituary; Marion National Cemetery', check: 'cited', fate: ['wounded'],
      },
      {
        id: 'ronald-hardisty', name: 'Ronald Hardisty', surname: 'Hardisty', years: '1945–2021', kin: 'cousin', relation: 'First cousin of Bob Hicks', viaId: 'bob-hicks',
        service: 'U.S. Marine Corps and U.S. Army, Vietnam era', story: 'He was a staff sergeant in the Marines and later served in the Army. He is buried at Quantico National Cemetery.', source: 'Quantico National Cemetery', check: 'cited',
      },
      {
        id: 'frank-gile', name: 'Frank Gile', surname: 'Gile', years: '1947–2019', kin: 'inlaw', relation: 'Son-in-law of Ronald and Louise Woody', viaId: 'ronald-h-woody',
        service: 'Officer, U.S. Army Military Intelligence, Vietnam era', story: 'He was a commissioned officer in Army intelligence.', source: '2019 obituary', check: 'cited',
      },
      {
        id: 'serving-now', name: priv(46), surname: 'Hicks', kin: 'brother', relation: priv(2233), personId: priv(41),
        service: priv(2234), story: priv(2235), source: priv(2236), check: 'cited',
      },
    ],
  },
]
