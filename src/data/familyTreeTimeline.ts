export type CrisisCategory = 'war' | 'famine' | 'migration' | 'modern'

export interface WorldTimelineEvent {
  id: string
  years: string
  shortYear: string
  category: CrisisCategory
  categoryLabel: string
  headline: string
  metricBadge: string
  imageUrl: string
  imageCaption: string
  imageDocId: string
  worldContext: string
  familyParticipation: string
  ancestorIds: string[]
  docId?: string
}

export const WORLD_TIMELINE: WorldTimelineEvent[] = [
  {
    id: 'evt-1588-exile',
    years: '1588–1609',
    shortYear: '1608',
    category: 'migration',
    categoryLabel: 'Persecution & Exile',
    headline: 'Tudor-Stuart Crackdowns & Flight Across the North Sea to Holland',
    metricBadge: '4 exiled Leiden families · Eighty Years’ War truce (1609)',
    imageUrl: './docs/tree/john-robinson-leiden.jpg',
    imageCaption:
      'Pastor John Robinson (10th-great-grandfather) kneeling in farewell prayer on the deck of the Speedwell at Delfshaven, July 1620 (detail from R. W. Weir’s U.S. Capitol Rotunda painting).',
    imageDocId: 'doc-photo-robinson-prayer',
    worldContext:
      'In the wake of the Spanish Armada and the late-1590s English grain dearths, King James I’s 1604 conformity decrees criminalized independent Separatist worship. Across the Channel, the Dutch Republic paused its Eighty Years’ War against Spain with the Twelve Years’ Truce of 1609, turning Leiden into Europe’s refuge for religious dissidents.',
    familyParticipation:
      'Teenage William Bradford and Cambridge theologian Rev. John Robinson escaped England in 1608 for Amsterdam and Leiden, joining woolcomber Francis Cooke — whose wife Hester Mahieu was herself a Walloon Protestant refugee from Spanish warfare in the Low Countries — along with Alexander Carpenter, George Morton, and Thomas Rogers. Meanwhile, village blacksmith John Bliss worked his forge in Northamptonshire through the Elizabethan dearths.',
    ancestorIds: [
      'gov-william-bradford',
      'john-robinson-leiden',
      'francis-cooke',
      'hester-mahieu',
      'thomas-rogers-mayflower',
      'john-bliss-preston',
    ],
    docId: 'doc-bradford-compact',
  },
  {
    id: 'evt-1609-starving-time',
    years: '1609–1610',
    shortYear: '1609',
    category: 'famine',
    categoryLabel: 'Shipwreck & Famine',
    headline: 'The Bermuda Hurricane Wreck & Jamestown’s "Starving Time"',
    metricBadge: '80% mortality at Jamestown (Winter 1609–10)',
    imageUrl: './docs/tree/jamestown-1609-fort.jpg',
    imageCaption:
      'Jamestown’s 1609–10 winter "Starving Time," which claimed 440 of 500 colonists before Stephen Hopkins and the Bermuda Sea Venture castaways arrived in May 1610.',
    imageDocId: 'doc-art-starving-time',
    worldContext:
      'In July 1609 a fierce Atlantic hurricane drove Virginia Company flagship Sea Venture onto the reefs of uninhabited Bermuda — the wreck that inspired Shakespeare’s The Tempest. When castaways built two cedar pinnaces and reached Jamestown in May 1610, they found only sixty gaunt survivors out of five hundred colonists after the horrific winter "Starving Time" famine and Powhatan siege.',
    familyParticipation:
      '11th-great-grandfather Stephen Hopkins was aboard the wrecked Sea Venture. Stranded nine months on Bermuda, he challenged the governor’s martial-law authority, was sentenced to death for mutiny, and won a dramatic pardon before sailing into famine-stricken Jamestown in May 1610. He survived four years of hunger and frontier war in Virginia before returning to London — making him the only Mayflower passenger with prior New World survival experience.',
    ancestorIds: ['stephen-hopkins', 'constance-hopkins'],
    docId: 'doc-art-starving-time',
  },
  {
    id: 'evt-1620-mayflower-famine',
    years: '1620–1623',
    shortYear: '1620',
    category: 'famine',
    categoryLabel: 'Epidemic & Famine',
    headline: 'The Mayflower’s First Winter & Plymouth’s Five-Kernel Starving Years',
    metricBadge: '10 ancestors aboard · 3 lost in first winter (50% ship mortality)',
    imageUrl: './docs/tree/mayflower-harbor-1882.jpg',
    imageCaption:
      'William Formby Halsall’s 1882 painting of the Mayflower riding in winter ice off Plymouth Harbor while the shallop rows ashore.',
    imageDocId: 'doc-art-mayflower-harbor',
    worldContext:
      'Arriving at Cape Cod at the onset of a Little Ice Age winter, half of the Mayflower’s 102 passengers perished between December 1620 and March 1621 from scurvy, pneumonia, and malnutrition. From 1621 through the spring drought of 1623, unscheduled arrivals and meager harvests pushed Plymouth to near-starvation, famously rationing households to a handful of parched corn a day.',
    familyParticipation:
      'Ten direct ancestors endured that winter. Three died in the epidemic and were buried in unmarked graves on Coles Hill so hostile observers could not count the dead: John Tilley, his wife Joan (Hurst) Tilley, and Thomas Rogers — orphaning 13-year-old Elizabeth Tilley and 17-year-old Joseph Rogers. John Howland survived being hurled overboard in a mid-ocean gale; Gov. William Bradford survived fierce January fever, forged the peace treaty with Massasoit, and ended the 1623 famine by assigning each family its own corn plot.',
    ancestorIds: [
      'gov-william-bradford',
      'john-howland',
      'elizabeth-tilley',
      'john-tilley',
      'joan-hurst-tilley',
      'thomas-rogers-mayflower',
      'joseph-rogers',
      'francis-cooke',
      'stephen-hopkins',
      'constance-hopkins',
    ],
    docId: 'doc-bradford-passengers',
  },
  {
    id: 'evt-1630-civil-war-migration',
    years: '1630–1649',
    shortYear: '1638',
    category: 'migration',
    categoryLabel: 'Civil War Exodus',
    headline: 'Charles I’s "Eleven Years’ Tyranny," The Great Migration & English Civil War',
    metricBadge: '20,000 emigrants before war halted Atlantic shipping (1642)',
    imageUrl: './docs/tree/pilgrims-going-to-church.jpg',
    imageCaption:
      'George Henry Boughton’s Pilgrims Going to Church (1867), depicting armed New England settlers during the early frontier decades.',
    imageDocId: 'doc-art-pilgrims-church',
    worldContext:
      'King Charles I dissolved Parliament in 1629 and Archbishop Laud purged Puritan parishes across England, sparking the Great Migration of the 1630s before England erupted into bloody Civil War (1642–1651) and the execution of the king.',
    familyParticipation:
      'Huntingdonshire carpenter William Buell sailed in 1630 and settled Windsor, Connecticut, on the heels of the 1637 Pequot War. Edward Bosworth died aboard the Elizabeth & Dorcas entering Boston Harbor in 1634 after asking to be carried on deck to glimpse land before dying. Thomas Blodgett crossed on the Increase in 1635, and Puritan blacksmith Thomas Bliss emigrated with young son Jonathan in 1638, helping plant the frontier ring-town of Rehoboth in 1643.',
    ancestorIds: ['thomas-bliss-rehoboth', 'jonathan-bliss', 'rachel-puffer', 'william-buell', 'edward-bosworth', 'thomas-blodgett', 'rev-peter-hobart'],
    docId: 'doc-art-pilgrims-church',
  },
  {
    id: 'evt-1675-king-philips-war',
    years: '1675–1676',
    shortYear: '1675',
    category: 'war',
    categoryLabel: 'Colonial War',
    headline: 'King Philip’s War — The Burning of Swansea, Rehoboth & Middleborough',
    metricBadge: 'Bloodiest war per capita in American history · 12 towns destroyed',
    imageUrl: './docs/tree/king-philips-war-1675.jpg',
    imageCaption:
      '19th-century engraving by F. O. C. Darley depicting a frontier attack during King Philip’s War (1675–1676), when Swansea and Rehoboth were burned.',
    imageDocId: 'doc-art-king-philips-war',
    worldContext:
      'In June 1675, Pokanoket Sachem Metacom (King Philip) launched a pan-tribal uprising to halt English expansion. Over fourteen months, more than half of New England’s ninety towns were attacked, twelve were wiped off the map, and nearly one in ten colonial men of military age was killed.',
    familyParticipation:
      'The family stood at ground zero. Maj. William Bradford Jr. served as Commander-in-Chief of Plymouth Colony forces, leading troops into the freezing Great Swamp Fight (Dec. 19, 1675) and taking a musket ball he carried in his flesh for life. The war’s very first attacks struck Swansea — home of Jonathan Bosworth Jr. and Hannah (Howland) Bosworth — while neighboring Rehoboth was put to the torch in March 1676 around blacksmith Jonathan Bliss. At Middleborough, Lt. John Tomson (husband of Mary Cooke) commanded the fortified Tomson Garrison before watching his homestead burn and rebuilding from ashes.',
    ancestorIds: [
      'william-bradford-jr',
      'jonathan-bosworth-jr',
      'hannah-howland',
      'jonathan-bliss',
      'john-tomson',
      'mary-cooke',
    ],
    docId: 'doc-bosworth-howland',
  },
  {
    id: 'evt-1709-palatine-famine',
    years: '1709–1756',
    shortYear: '1709',
    category: 'famine',
    categoryLabel: 'European Famine & Border War',
    headline: 'Europe’s "Great Frost" Famine of 1709 & The Palatine Refugee Crisis',
    metricBadge: '13,000 Rhineland famine refugees · Mohawk frontier raids',
    imageUrl: './docs/tree/herkimer-little-falls.jpg',
    imageCaption:
      'Historic stone canal mill at Little Falls on the Mohawk River — gateway to the Palatine German settlements of Oppenheim and Herkimer County.',
    imageDocId: 'doc-photo-little-falls',
    worldContext:
      'During the War of the Spanish Succession, French armies scorched the German Palatinate just as the winter of 1708–1709 ("The Great Frost") froze rivers solid across Europe, destroying winter wheat and vineyards and triggering mass famine. Over 13,000 starving German "Palatines" fled to London tent camps; Queen Anne shipped 2,800 to colonial New York in 1710.',
    familyParticipation:
      'Both the Mohawk Valley Dockstader and Schoharie/Fonda Teeple branches emerged from this Palatine German exodus. Johann Georg Dippel (ancestor of the Somerset Co., N.J. and Sloansville/Fonda Teeple line) crossed to colonial New Jersey, while the Mohawk Valley Palatine forebears of Heinrich "Henry" Doxtader (b. 1786 German Flatts), his wife Maria Casselman, and daughter Sarah (Dockstader) Bliss (b. 1821 Oppenheim) pushed onto exposed frontier farmsteads along the Mohawk River and East Canada Creek.',
    ancestorIds: ['johann-georg-dippel', 'heinrich-doxtader', 'maria-casselman', 'sarah-dockstader', 'samuel-l-bliss'],
    docId: 'doc-bliss-1881-ina',
  },
  {
    id: 'evt-1775-revolution',
    years: '1775–1783',
    shortYear: '1775',
    category: 'war',
    categoryLabel: 'War of Independence',
    headline: 'The American Revolution — From Lexington & British POW Ships to the Western Frontier',
    metricBadge: '10 documented Patriots across all 4 paternal & maternal quadrants',
    imageUrl: './docs/tree/washington-delaware-1776.jpg',
    imageCaption:
      'Washington Crossing the Delaware (Dec. 1776): 5th-great-grandfather Pvt. Levi Bliss’s unit, Col. Christopher Lippitt’s Rhode Island Regiment, marched in Washington’s winter Trenton-Princeton campaign while Capt. Garrett Miller Sr. gave his life as a British POW in New York in Oct. 1777.',
    imageDocId: 'doc-art-washington-delaware',
    worldContext:
      'At dawn on April 19, 1775, British regulars and Massachusetts militia exchanged fire on Lexington Green and Concord’s North Bridge, igniting an eight-year war of independence marked by winter privation, lethal British prison hulks in New York, and brutal frontier warfare along the Ohio and Monongahela.',
    familyParticipation:
      'Ten direct grandfathers across both Mom’s and Dad’s branches took the field. On April 19, 1775, Drummer Abial Dunham Sr. marched from Attleborough on the Lexington Alarm. Pvt. Levi Bliss of Rehoboth marched with Col. Lippitt’s R.I. Regiment through Trenton and Princeton; Pvt. Stoddard Totman served from Plymouth; Capt. John Blodgett and Capt. Najah Bennett led Connecticut militia companies in Stafford and Fairfield County. On Grandma Jane Holt’s side, New Jersey militia officer Capt. Garrett Miller Sr. died on Oct. 6, 1777 in a British POW prison in New York while his teenage son Pvt. Peter Miller fought on, frontier ranger Capt. Nathaniel Cochran survived Indian captivity on the Virginia border, and Pvt. Thomas McGee Sr. fought in New Jersey before pioneering Preston County. And on Grandpa Les Kimbrell’s side, Maryland patriot Pvt. William David Coy served in the Revolution before settling Switzerland County, Indiana.',
    ancestorIds: [
      'abial-dunham-sr',
      'levi-bliss',
      'stoddard-totman',
      'john-blodgett',
      'capt-najah-bennett',
      'capt-garrett-miller',
      'pvt-peter-miller',
      'capt-nathaniel-cochran',
      'thomas-mcgee-sr',
      'william-david-coy',
    ],
    docId: 'doc-mass-soldiers-dunham',
  },
  {
    id: 'evt-1816-tambora-famine',
    years: '1812–1817',
    shortYear: '1816',
    category: 'famine',
    categoryLabel: 'War & Volcanic Famine',
    headline: 'The War of 1812 & The 1816 "Year Without a Summer" Harvest Failure',
    metricBadge: 'June 1816 snowstorms & August killer frosts across Upstate N.Y.',
    imageUrl: './docs/tree/tambora-1816-winter.jpg',
    imageCaption:
      'Climatological anomaly reconstruction of Summer 1816 ("Eighteen-Hundred-and-Froze-to-Death") after Mount Tambora’s volcanic eruption.',
    imageDocId: 'doc-art-tambora-1816',
    worldContext:
      'Barely had New York demobilized from the War of 1812 along the Canadian border when the cataclysmic April 1815 eruption of Mount Tambora in Indonesia shrouded the Northern Hemisphere in sulfate aerosols. In 1816 ("Eighteen-Hundred-and-Froze-to-Death"), snow fell across New York and New England in June, hard freezes killed corn and hay in July and August, grain prices tripled, and livestock starved.',
    familyParticipation:
      'The crisis hit the family’s high-elevation hill farms directly. In Stratford and Salisbury on the southern edge of the Adirondacks (elevation 1,400 ft), Revolutionary veteran Levi Bliss (d. 1819) and his son Jacob Bliss — who had cleared four acres of virgin forest for his "freedom job" and 100 acres in Stratford — fought to keep cattle and young children fed through the failed harvest. In Cortland and Madison Counties, Thomas (5) Buell, Samuel Buell, Joel Call Sr., and Jesse Bosworth weathered the same crop collapse, spurring the next generation’s move toward the Erie Canal port of Lyons.',
    ancestorIds: ['jacob-bliss', 'levi-bliss', 'samuel-buell', 'joel-call-sr', 'jesse-bosworth', 'thomas-coy'],
    docId: 'doc-bliss-1881-jacob',
  },
  {
    id: 'evt-1848-famine-westphalia',
    years: '1845–1854',
    shortYear: '1849',
    category: 'famine',
    categoryLabel: 'Great Famine & 1848 Exodus',
    headline: 'An Gorta Mór in County Cavan & The 1848 German Crossing to Missouri',
    metricBadge: '30% of County Cavan lost (1841–51) · March 15, 1849 Killeshandra wedding',
    imageUrl: './docs/tree/irish-famine-emigrants.jpg',
    imageCaption:
      'December 1849 engraving from the peak winter of the Great Irish Potato Famine — the exact year Robert Hicks Sr. and Mary Anne Cassidy married in Killeshandra, County Cavan.',
    imageDocId: 'doc-irish-famine-1849',
    worldContext:
      'Beginning in autumn 1845, Phytophthora infestans turned Ireland’s potato crop into blackened mire across four successive harvests, killing one million people and driving another million onto Atlantic steerage ships. Simultaneously, the 1848 European revolutions and rural land pressure sent hundreds of thousands of Westphalian and Prussian farmers streaming toward the Missouri River valley.',
    familyParticipation:
      'Both the paternal Hicks and Missouri Gerding lines were forged in this exact transatlantic crucible. On March 15, 1849 — in the hardest year of the famine in Ulster, where County Cavan’s population plunged from 243,158 to 174,064 — Robert Hicks Sr. (son of Richard Hicks) married Mary Anne Cassidy (daughter of William Cassidy of Drumconlester) in Killeshandra, welcomed infant son Christopher, and crossed the ocean to join brothers James B., William, and Samuel Hicks along New York’s Stratford/Norway timber border. Just months earlier in 1848, twenty-one-year-old Christian Heinrich Gerding sailed from Hille, Westphalia, to clear farmland in Boeuf Township, Franklin County, Missouri.',
    ancestorIds: [
      'richard-hicks',
      'robert-hicks-sr',
      'mary-cassidy',
      'christopher-hicks',
      'james-b-hicks',
      'christian-gerding',
    ],
    docId: 'doc-cavan-1849-marriage',
  },
  {
    id: 'evt-1861-civil-war',
    years: '1856–1865',
    shortYear: '1861',
    category: 'war',
    categoryLabel: 'Epidemic & Civil War',
    headline: 'The American Civil War (1861–1865) — 47 Direct, Brother & First-Cousin Union Soldiers (0 Confederate)',
    metricBadge: '47 Uniformed Union Kin (+1 Draft & +7 2nd Cousins) · 0 Confederate · NY · MI · IN · OH · KY · WV · MO · IA',
    imageUrl: './docs/tree/civil-war-16th-ny-artillery.jpg',
    imageCaption:
      '16th New York Heavy Artillery soldier — standing alongside 47 verified direct, brother, uncle, and first-cousin Union servicemen (and 0 Confederates), including 8 Gold-Star wartime Union dead across Vicksburg, Nashville, Andersonville, and Pulaski.',
    imageDocId: 'doc-civil-war-16th-ny',
    worldContext:
      'Virulent pre-antibiotic waves of rural diphtheria and scarlet fever preceded the American Civil War (1861–1865), which tore Border States like Kentucky, western Virginia, and Missouri house against house and claimed more than 620,000 lives from Vicksburg and Andersonville to Petersburg.',
    familyParticipation:
      'Exhaustive Direct, Brother, Uncle & First-Cousin Audit — 100% Union (47 uniformed immediate-kin Union servicemen + 1 July 1863 Union Draft registrant + 7 verified 2nd-cousin Union soldiers = 55 Union men, 0 Confederate): (1) Ryan Hicks’s Paternal NY / New England Lines (15 uniformed + 1 draft, 0 CSA): Pvt. James B. Hicks (16th N.Y. Heavy Art.), brother Robert Hicks Sr. (July 1863 N.Y. Draft), Lt. Samuel L. Bliss (N.Y. Militia), Seaman Jesse M. Buell (U.S. Navy), Sarah Dockstader Bliss’s 3 brothers (Pvt. Daniel Doxtader [36th Ind., d. Nashville 1862], amputee Pvt. Philander Doxtader [115th N.Y.] & Shiloh survivor Sgt. Albert Doxtader), Pvt. Dexter E. Buell (14th N.Y. Heavy Art.), Maj. M. D. L. Buell (144th Ohio), 1st Lt. Homer D. Call (76th N.Y. POW), and Henry DeWitt Call’s 6 Purinton 1st cousins (including 1st Lt. Alfred B. Purinton [4th Mich. Cav., capture of Jefferson Davis] and Pvts. Thomas & Oscar Purinton in the 6th W.Va. Inf.). (2) Ryan Hicks’s Maternal IN, OH, KY & W.Va. Lines (27 uniformed Union, 0 CSA): Vicksburg martyr Pvt. Adam Ferrell (34th Ind.), Pvt. John A. Pittser (60th Ohio), Andersonville survivor Pvt. John B. Kimbrell (14th Ky. Cav. & 4th Ky. Mtd. Inf.) & brother Cpl. David B. Kimbrell (8th Ky. Inf., Lookout Mountain), Capt. Samuel Holt (6th & 17th W.Va. Inf.), plus 22 Ratcliff, Coy, Pitzer, Shrack, Stutler, Upton, McGee, Gandy, Howard, Hartley, Orr & Cochran brothers and 1st cousins (including Gold-Star dead Pvt. George A. Coy, Pvt. John Coy, Andersonville martyr Pvt. Joseph N. Stutler & Pvt. William H. Cochran). (3) Mike Gerding’s German-Missouri Lines (5 uniformed Union, 0 CSA/MSG): Pvt. Christian H. Gerding (54th Enrolled Mo. Militia), Cpl. Conrad Biesemeier & Gold-Star brother Pvt. Friedrich Christian Biesemeier (5th Iowa Cav., DOW Jan. 1865), Cpl. August Altheide (4th Mo. Cav., Pea Ridge), and Pvt. Herman Lefholz (49th Mo. Inf., Spanish Fort). (4) Linda (Woody) Gerding’s Missouri Branch: 0 verified Civil War combatants on either side prior to Ronald H. Woody’s 1945–47 WWII U.S. Army service.',
    ancestorIds: [
      'pvt-adam-ferrell',
      'john-b-kimbrell',
      'capt-samuel-holt',
      'john-andrew-pittser',
      'james-b-hicks',
      'robert-hicks-sr',
      'christian-gerding',
      'conrad-biesemeier-5th-iowa',
      'samuel-l-bliss',
      'clara-buell',
    ],
    docId: 'doc-civil-war-16th-ny',
  },
  {
    id: 'evt-1918-wwi-flu',
    years: '1917–1921',
    shortYear: '1918',
    category: 'war',
    categoryLabel: 'World War & Pandemic',
    headline: 'World War I, The 1918 Influenza Pandemic & The Farm Boom-Bust',
    metricBadge: '675,000 U.S. flu deaths (1918–19) · 3 great-grandparent weddings',
    imageUrl: './docs/tree/flu-pandemic-1918.jpg',
    imageCaption:
      'Emergency military hospital ward during the autumn 1918 Influenza pandemic, months after Seward Bliss Hicks and Abbie Wood Teeple married in Syracuse.',
    imageDocId: 'doc-art-1918-flu',
    worldContext:
      'America’s 1917–1918 mobilization for the Western Front collided with the deadliest pandemic of the modern era as the 1918 H1N1 influenza swept military camps, rail hubs like Syracuse, and rural Midwest townships alike, followed immediately by the 1920–21 agricultural price collapse.',
    familyParticipation:
      'Twenty-two-year-old Seward Bliss Hicks — part of the 1917–18 World War I draft registration cohort — married Abbie Wood Teeple in Syracuse on June 15, 1918, just months before the autumn flu wave peaked across Onondaga County. Both Syracuse households emerged intact to welcome Charles Robert Hicks (April 1920) and Ruth Frances Muller (October 1920), while in Indiana, eighteen-year-old Wingate farmer Mart Howard Kimbrell married seventeen-year-old Florence Pittser on Dec. 18, 1920, launching a Montgomery County farm family straight into the 1920s farm slump.',
    ancestorIds: [
      'seward-hicks',
      'abbie-teeple',
      'william-muller',
      'frances-call',
      'mart-kimbrell',
      'florence-pittser',
    ],
    docId: 'doc-fountain-1920-kimbrell',
  },
  {
    id: 'evt-1929-depression-wwii',
    years: '1929–1946',
    shortYear: '1944',
    category: 'war',
    categoryLabel: 'Depression & World War II',
    headline: 'World War II Across Three Fronts — U.S. Army Japan, U.S. Navy & The Secret VT Fuze',
    metricBadge: 'U.S. Army (Japan) · U.S. Navy · Mark 53 Naval Ordnance Proximity Fuze',
    imageUrl: './docs/tree/wwii-tokyo-bay-1945.jpg',
    imageCaption:
      'Allied officers aboard USS Missouri in Tokyo Bay, Sept. 2, 1945 — uniting Seaman Leroy G. Gerding’s WWII U.S. Navy service, Les Kimbrell’s U.S. Army deployment in Japan, and Charles R. Hicks’s Naval Ordnance VT Proximity Fuze engineering.',
    imageDocId: 'doc-wwii-tokyo-bay',
    worldContext:
      'Emerging from a decade of Great Depression hardship, sixteen million Americans mobilized across the Atlantic, Pacific, and classified wartime laboratories to defeat the Axis powers between 1941 and 1945.',
    familyParticipation:
      'All three grandfathers of the modern Hicks–Gerding family served the Allied war effort directly. In Lafayette, 1945 Jeff graduate Leslie M. "Les" Kimbrell deployed with the U.S. Army to the Pacific and served in Occupied Japan when the war ended. In Boonville, Missouri, 1941 graduate Leroy George Gerding went to sea with the U.S. Navy before returning to marry Carrie Anna Biesemeyer in Nov. 1946. And in New York, newlywed mathematician Charles Robert Hicks (orphaned at twenty in 1940) worked in Eastman Kodak’s Naval Ordnance Division perfecting statistical quality control on the top-secret Mark 53 VT radio-proximity artillery fuze.',
    ancestorIds: ['les-kimbrell', 'leroy-gerding', 'charles-hicks', 'ruth-muller', 'jane-holt', 'carrie-biesemeyer'],
    docId: 'doc-wwii-proximity-fuze',
  },
  {
    id: 'evt-1953-modern-lafayette',
    years: '1950–Present',
    shortYear: '1970',
    category: 'modern',
    categoryLabel: 'Korea, Cold War & Modern Convergence',
    headline: 'Korea, The GI Bill Boom & Convergence in Lafayette and Kansas City',
    metricBadge: 'Purdue ’53 & ’75 · Mizzou MSA (1994) · 15 Generations United',
    imageUrl: './docs/tree/purdue-university-hall.jpg',
    imageCaption:
      'Purdue University in West Lafayette — where both Les Kimbrell (B.S.M.E. ’53) and Prof. Charles R. Hicks arrived in 1953, followed by Bill (’66) and Bob Hicks (’75).',
    imageDocId: 'doc-photo-purdue',
    worldContext:
      'Across the Korean War (1950–53), the Vietnam era, and the GI Bill boom, Midwest land-grant universities and civic institutions knitted veterans’ children from Upstate New York, Indiana, and Missouri into one extended American family.',
    familyParticipation:
      'In 1953 — the final year of the Korean War — Les Kimbrell completed his GI Bill Mechanical Engineering degree at Purdue in the exact same year Dr. Charles R. Hicks moved his young family from Syracuse to 1016 S. 22nd Street to join the Purdue faculty. Seventeen years later their children Bob Hicks and Sarah Kimbrell married at First Baptist Church (Aug. 1970), and in the early 1990s their daughter Kelly Hicks met Leroy Gerding’s grandson Ryan Gerding in student government beneath the Columns at Mizzou.',
    ancestorIds: ['bob-hicks', 'sarah-kimbrell', 'kelly-gerding', 'ryan-gerding', 'kevin-hicks', 'ryan-hicks'],
    docId: 'doc-portrait-bob-hicks',
  },
]

export interface SoldierHonorRecord {
  personId: string
  rankAndName: string
  branchOfService: string
  unitOrProgram: string
  yearsServed: string
  theater: string
  relationNote: string
  serviceStory: string
  docId: string
}

export interface WarRollChapter {
  id: string
  warTitle: string
  years: string
  eraBadge: string
  heroImageUrl: string
  heroCaption: string
  heroDocId: string
  historicalOverview: string
  soldiers: SoldierHonorRecord[]
}

export const FAMILY_WARS: WarRollChapter[] = [
  {
    id: 'war-colonial-1675',
    warTitle: 'Colonial Frontier & King Philip’s War',
    years: '1637–1676',
    eraBadge: '5 Colonial Commanders & Garrison Defenders',
    heroImageUrl: './docs/tree/king-philips-war-1675.jpg',
    heroCaption:
      'King Philip’s War (1675–76) erupted in Swansea and Rehoboth while Maj. William Bradford Jr. commanded Plymouth Colony’s field forces.',
    heroDocId: 'doc-art-king-philips-war',
    historicalOverview:
      'Per capita the bloodiest conflict in North American history, King Philip’s War saw more than half of New England’s frontier towns attacked — including Swansea, Rehoboth, and Middleborough, where five direct ancestors held command or defended stockaded garrisons.',
    soldiers: [
      {
        personId: 'william-bradford-jr',
        rankAndName: 'Maj. William Bradford Jr. (1624–1704)',
        branchOfService: 'Plymouth Colony Militia',
        unitOrProgram: 'Commander-in-Chief, Plymouth Colony Forces',
        yearsServed: '1675–1676',
        theater: 'Swansea, Mount Hope & Great Swamp Fight (R.I.)',
        relationNote: '10th-Great-Grandfather (Son of Gov. William Bradford)',
        serviceStory:
          'Led Plymouth Colony’s regiments throughout King Philip’s War. Severely wounded on Dec. 19, 1675 storming the Narragansett palisade in the freezing blizzard of the Great Swamp Fight, carrying a musket ball in his flesh for the remaining twenty-eight years of his life.',
        docId: 'doc-art-king-philips-war',
      },
      {
        personId: 'joseph-rogers',
        rankAndName: 'Lt. Joseph Rogers (1603–1678)',
        branchOfService: 'Nauset (Eastham) Colonial Militia',
        unitOrProgram: 'Lieutenant & Member of Plymouth Council of War',
        yearsServed: '1647–1676',
        theater: 'Cape Cod & Plymouth Colony',
        relationNote: '10th-Great-Grandfather · 1620 Mayflower Passenger',
        serviceStory:
          'Having crossed on the Mayflower at age seventeen, he was commissioned Lieutenant of the Eastham trainband in 1647 and sat on Plymouth Colony’s Council of War organizing coastal and frontier defense.',
        docId: 'doc-bradford-passengers',
      },
      {
        personId: 'john-tomson',
        rankAndName: 'Lt. John Tomson (1616–1696)',
        branchOfService: 'Middleborough Frontier Garrison',
        unitOrProgram: 'Commander, Fortified Tomson Garrison House',
        yearsServed: '1675–1676',
        theater: 'Middleborough & Halifax, Plymouth Colony',
        relationNote: '9th-Great-Grandfather (Husband of Mary Cooke)',
        serviceStory:
          'Built and commanded the stockaded Tomson Garrison sheltering thirty-five settlers when Middleborough’s outlying farmhouses — including his own first dwelling — were burned to the ground in 1675.',
        docId: 'doc-art-king-philips-war',
      },
      {
        personId: 'jonathan-bliss',
        rankAndName: 'Way-Warden Jonathan Bliss (1626–1687)',
        branchOfService: 'Rehoboth Town Defense & Forge',
        unitOrProgram: 'Rehoboth Ring of the Green Garrison',
        yearsServed: '1675–1676',
        theater: 'Rehoboth, Plymouth Colony',
        relationNote: '8th-Great-Grandfather (Paternal Bliss Line)',
        serviceStory:
          'Maintained his blacksmith forge and town defense duties through the March 28, 1676 assault in which forty Rehoboth homes and thirty barns burned around the town common.',
        docId: 'doc-art-pilgrims-church',
      },
    ],
  },
  {
    id: 'war-revolution-1775',
    warTitle: 'The American Revolutionary War',
    years: '1775–1783',
    eraBadge: '10 Documented Revolutionary War Patriots Across All Branches',
    heroImageUrl: './docs/tree/washington-delaware-1776.jpg',
    heroCaption:
      'Pvt. Levi Bliss marched in Col. Christopher Lippitt’s R.I. Regiment with Washington’s winter 1776–77 Trenton & Princeton army, while Capt. Garrett Miller Sr. died a British POW in New York in Oct. 1777.',
    heroDocId: 'doc-art-washington-delaware',
    historicalOverview:
      'From the morning of April 19, 1775 through the freezing Delaware crossing, British POW prisons in New York, and frontier ranger patrols on the Monongahela, ten direct grandfathers across both paternal and maternal quadrants bore arms for American independence.',
    soldiers: [
      {
        personId: 'abial-dunham-sr',
        rankAndName: 'Drummer Abial Dunham Sr. (1742–1820)',
        branchOfService: 'Massachusetts Minutemen & Militia',
        unitOrProgram: 'Capt. Caleb Richardson’s Co., Col. Timothy Walker’s Regt.',
        yearsServed: '1775, 1776, 1780',
        theater: 'April 19, 1775 Lexington Alarm · Boston Siege & R.I. Alarms',
        relationNote: '6th-Great-Grandfather (Buell / Pilgrim Branch)',
        serviceStory:
          'Grabbed his drum in Attleborough and marched twelve days on the alarm of April 19, 1775 toward Cambridge, returning to active duty in Col. Danforth Keyes’s and Col. Abiel Mitchell’s regiments on the 1776 and 1780 Rhode Island alarms.',
        docId: 'doc-mass-soldiers-dunham',
      },
      {
        personId: 'capt-garrett-miller',
        rankAndName: 'Capt. Garrett Miller Sr. (1729–1777)',
        branchOfService: 'New Jersey Patriot Militia',
        unitOrProgram: 'Somerset County Militia Company Commander (British POW)',
        yearsServed: '1776–Oct. 6, 1777 (Died in Captivity)',
        theater: 'New Jersey Campaigns & British POW Prison, New York',
        relationNote: '6th-Great-Grandfather (Maternal Holt–Leeper–Miller Line)',
        serviceStory:
          'Baptized on the Raritan in Somerset County, New Jersey, he took command in the Patriot militia during the New Jersey campaigns, was captured by British forces, and died a prisoner of war in British-occupied New York on Oct. 6, 1777 (FG #61142480).',
        docId: 'doc-rec-capt-garrett-miller',
      },
      {
        personId: 'levi-bliss',
        rankAndName: 'Pvt. Levi Bliss (1747–1819)',
        branchOfService: 'Rhode Island State Troops / Continental Line',
        unitOrProgram: 'Col. Christopher Lippitt’s Rhode Island Regiment',
        yearsServed: '1776–1777',
        theater: 'Harlem Heights, White Plains, Delaware Crossing, Trenton & Princeton',
        relationNote: '5th-Great-Grandfather (Paternal Hicks–Bliss Line)',
        serviceStory:
          'Enlisted from the Rehoboth border into Col. Lippitt’s Regiment, which marched south in Sept. 1776 to reinforce George Washington, crossed into Pennsylvania ahead of Cornwallis, and recrossed the ice-choked Delaware for the decisive winter victories at Assunpink Creek (Trenton) and Princeton.',
        docId: 'doc-bliss-1881-levi',
      },
      {
        personId: 'capt-najah-bennett',
        rankAndName: 'Capt. Najah Bennett (1742–1821)',
        branchOfService: 'Connecticut Patriot Militia',
        unitOrProgram: '4th Regiment Connecticut Militia (Fairfield County)',
        yearsServed: '1776–1781',
        theater: 'Connecticut Coast & Long Island Sound Defense (Weston / Stratfield)',
        relationNote: '5th-Great-Grandfather (Father of Eunice Bennett Bliss)',
        serviceStory:
          'Commanded Fairfield County militia defending the western Connecticut shoreline against British raids on Danbury, Fairfield, and Norwalk; buried in Easton, Connecticut (FG #241876724).',
        docId: 'doc-rec-capt-najah-bennett',
      },
      {
        personId: 'capt-nathaniel-cochran',
        rankAndName: 'Capt. Nathaniel Cochran (1757–1808)',
        branchOfService: 'Virginia Frontier Rangers & Continental Scouts',
        unitOrProgram: 'Monongahela Valley Ranger Company (POW / Captive Survivor)',
        yearsServed: '1776–1782',
        theater: 'Upper Ohio & Monongahela Frontier (Western Virginia)',
        relationNote: '5th-Great-Grandfather (Maternal Holt–Leeper–Bowman Line)',
        serviceStory:
          'Enlisted at nineteen on the western Virginia frontier, survived capture and imprisonment at British Detroit before escaping home to command a Monongahela Valley ranger company in present-day Marion County, West Virginia (FG #64735157).',
        docId: 'doc-rec-capt-nathaniel-cochran',
      },
      {
        personId: 'pvt-peter-miller',
        rankAndName: 'Pvt. Peter Miller (1759–1838)',
        branchOfService: 'New Jersey / Virginia Revolutionary Forces',
        unitOrProgram: 'Patriot Militia & Continental Detachments',
        yearsServed: '1776–1781',
        theater: 'Mid-Atlantic & Western Frontier',
        relationNote: '5th-Great-Grandfather (Son of Martyr Capt. Garrett Miller Sr.)',
        serviceStory:
          'Fought in the Revolution while his father Capt. Garrett Miller Sr. perished in a British New York prison in 1777; later migrated over the Alleghenies to Fairmont, Marion County, Virginia (W.Va.), where he lived to age 78 (FG #43348252).',
        docId: 'doc-rec-pvt-peter-miller',
      },
      {
        personId: 'thomas-mcgee-sr',
        rankAndName: 'Pvt. Thomas McGee Sr. (1757–1849)',
        branchOfService: 'New Jersey Militia & State Troops',
        unitOrProgram: 'Cumberland & Monmouth County New Jersey Companies',
        yearsServed: '1776–1780 (1833 Federal Rev. War Pensioner)',
        theater: 'New Jersey Campaigns',
        relationNote: '6th-Great-Grandfather (Maternal Holt–McGee Line)',
        serviceStory:
          'Born in Cumberland County, New Jersey, married Margaret Turner in Monmouth County during the war (Feb. 1780), pioneered Preston County in western Virginia, and was awarded a federal Revolutionary War pension in 1833 before living to age 92.',
        docId: 'doc-rec-thomas-mcgee-sr',
      },
      {
        personId: 'william-david-coy',
        rankAndName: 'Pvt. William David Coy (1756–1833)',
        branchOfService: 'Maryland Revolutionary Forces',
        unitOrProgram: 'Montgomery County Maryland Patriot Militia',
        yearsServed: '1776–1781',
        theater: 'Maryland & Mid-Atlantic Theater',
        relationNote: '6th-Great-Grandfather (Maternal Kimbrell–Pittser–Ferrell Line)',
        serviceStory:
          'Served from Montgomery County, Maryland, married Mary Ann Dennis there in Nov. 1779, migrated down the Ohio River through Kentucky, and settled as a venerable Revolutionary veteran in Switzerland County, Indiana (FG #6902427).',
        docId: 'doc-rec-william-david-coy',
      },
      {
        personId: 'stoddard-totman',
        rankAndName: 'Pvt. Stoddard Totman (1756–1845)',
        branchOfService: 'Massachusetts Revolutionary Forces',
        unitOrProgram: 'Plymouth County Militia & Continental Detachments',
        yearsServed: '1775–1780',
        theater: 'Massachusetts Coastal & New England Campaigns',
        relationNote: '5th-Great-Grandfather (Rogers & Hopkins Mayflower Line)',
        serviceStory:
          'Born within sight of Plymouth Harbor, he enlisted at nineteen in the Massachusetts Revolutionary forces, married Rebecca Cobb in Plympton in 1780 during the war, and lived to age 88 in Colrain.',
        docId: 'doc-art-washington-delaware',
      },
      {
        personId: 'john-blodgett',
        rankAndName: 'Capt. John Blodgett (1733–1813)',
        branchOfService: 'Connecticut / Massachusetts Patriot Militia',
        unitOrProgram: 'Stafford & Western Massachusetts Frontier Companies',
        yearsServed: '1775–1781',
        theater: 'New England & Northern Department Support',
        relationNote: '6th-Great-Grandfather (Husband of Irena Robinson)',
        serviceStory:
          'Veteran colonial and Revolutionary officer whose household in Stafford, Connecticut, united Pilgrim Pastor John Robinson’s and Gov. William Bradford’s lines.',
        docId: 'doc-buell-1956-bradford',
      },
    ],
  },
  {
    id: 'war-1812',
    warTitle: 'The War of 1812',
    years: '1812–1815',
    eraBadge: '3 Documented 1812 Soldiers Across New York, Mass. & Kentucky',
    heroImageUrl: './docs/tree/war-of-1812-battle.jpg',
    heroCaption:
      'Frontier volunteers from Kentucky, New York militia, and Massachusetts coastal defense troops mobilized between 1812 and 1815.',
    heroDocId: 'doc-war-1812-plate',
    historicalOverview:
      'When Britain blockaded Atlantic ports and fought along the Great Lakes and Northwest frontier, three pioneer grandfathers served across New York, Massachusetts, and Kentucky.',
    soldiers: [
      {
        personId: 'thomas-coy',
        rankAndName: 'Pvt. Thomas Coy (1780–1843)',
        branchOfService: 'Kentucky Volunteer Militia',
        unitOrProgram: 'War of 1812 Western Frontier Detachment',
        yearsServed: '1812–1815',
        theater: 'Northwest / Kentucky Militia Mobilization',
        relationNote: '5th-Great-Grandfather (Maternal Kimbrell–Pittser–Ferrell Line)',
        serviceStory:
          'Son of Revolutionary veteran William David Coy; served from Kentucky in the War of 1812, married Rosanna Warren in Madison County, Ky. in Dec. 1817, and pioneered Adams Township, Decatur County, Indiana (FG #48330213).',
        docId: 'doc-rec-thomas-coy',
      },
      {
        personId: 'joel-call-sr',
        rankAndName: 'Capt. Joel Call Sr. (1783–1860)',
        branchOfService: 'New York State Militia',
        unitOrProgram: 'Cortland County Frontier Militia Company',
        yearsServed: '1812–1814',
        theater: 'Upstate New York Northern Frontier',
        relationNote: '4th-Great-Grandfather (Truxton Pioneer)',
        serviceStory:
          'Having migrated by ox-sled from Colrain, Massachusetts, into the timbered hills of Truxton, Cortland County, he held a militia captaincy during the War of 1812 mobilization.',
        docId: 'doc-war-1812-plate',
      },
      {
        personId: 'jesse-bosworth',
        rankAndName: 'Cpl. Jesse Bosworth (c. 1785–aft. 1850)',
        branchOfService: 'Massachusetts Volunteer Militia',
        unitOrProgram: 'Capt. J. B. Brown’s Co., Lt. Col. Thomas Longley’s Regt.',
        yearsServed: 'Sept.–Nov. 1814',
        theater: 'Defense of Boston Harbor',
        relationNote: '4th-Great-Grandfather (Howland & Cooke Mayflower Line)',
        serviceStory:
          'Served as Corporal defending Boston against British Royal Navy raids in autumn 1814 before moving his family west to Truxton, Cortland County, New York.',
        docId: 'doc-war-1812-plate',
      },
    ],
  },
  {
    id: 'war-civil-1861',
    warTitle: 'The American Civil War',
    years: '1861–1865',
    eraBadge: '47 Uniformed Union Kin (+1 Draft & +7 2nd Cousins) · 0 Confederate · 100% Union',
    heroImageUrl: './docs/tree/civil-war-16th-ny-artillery.jpg',
    heroCaption:
      'Union defenders across every family quadrant — 47 verified direct, brother, stepbrother, uncle, and first-cousin Union soldiers & sailors (plus 7 second cousins and 0 Confederates) across 8 states, including 8 Gold-Star wartime Union dead.',
    heroDocId: 'doc-civil-war-16th-ny',
    historicalOverview:
      'Exhaustive Brother, Uncle & First-Cousin Audit — 100% Union (47 uniformed immediate-kin Union servicemen + 1 July 1863 Union Draft registrant + 7 verified 2nd-cousin Union soldiers; 0 Confederate): Checking every verified brother, stepbrother, brother-in-law, uncle, and male first cousin across all branches confirms 15 uniformed Union servicemen (+1 Union draftee) on Ryan Hicks’s paternal NY/MI/W.Va. lines, 27 uniformed Union servicemen on Ryan Hicks’s maternal IN/OH/KY/W.Va. lines, and 5 uniformed Union servicemen on Mike Gerding’s German-Missouri lines — with 0 Confederates or Missouri State Guardsmen anywhere on the verified tree, even across three slaveholding Border States (Kentucky, Western Virginia, and Missouri). Eight immediate kin gave their lives in Union uniform (Pvt. Adam Ferrell at Vicksburg, Pvt. Friedrich Christian Biesemeier after Pulaski, Pvt. Daniel Doxtader at Nashville, Pvt. Joseph N. Stutler inside Andersonville Prison, Pvt. George A. Coy, Pvt. John Coy, Pvt. Joel C. Purinton & Pvt. William H. Cochran), and seven relatives from both sides of Ryan’s parents’ tree served inside the single 6th West Virginia Union Infantry Regiment.',
    soldiers: [
      {
        personId: 'pvt-adam-ferrell',
        rankAndName: 'Pvt. Adam Ferrell (1828–1863)',
        branchOfService: 'Union Army · Indiana Volunteers',
        unitOrProgram: 'Company H, 34th Indiana Volunteer Infantry ("Morton Rifles")',
        yearsServed: '1861–July 26, 1863 (Died at Vicksburg)',
        theater: 'Champion Hill, Siege of Vicksburg & Mississippi River Campaign',
        relationNote: '4th-Great-Grandfather (Maternal Kimbrell–Pittser Line)',
        serviceStory:
          'Left his young wife Betsey Coy and children in Indiana to march south with Company H of the 34th Indiana Infantry through Grant’s Vicksburg campaign. Died in Union service at Vicksburg, Mississippi, on July 26, 1863 — twenty-two days after the Confederate garrison surrendered — and rests in Vicksburg National Cemetery (FG #8370544).',
        docId: 'doc-vault-kimbrell-29',
      },
      {
        personId: 'john-b-kimbrell',
        rankAndName: 'Pvt. / Cpl. John B. Kimbrell (c. 1827–1894) & Brother Cpl. David B. Kimbrell (1835–1908)',
        branchOfService: 'Union Army · Kentucky Volunteers (POW Survivor & Lookout Mountain)',
        unitOrProgram: 'Co. D, 14th Kentucky Vol. Cavalry & Co. C, 4th Ky. Mounted Inf. (Brother: Co. A, 8th Ky. Vol. Inf.)',
        yearsServed: '1861–1865 (Andersonville POW Survivor)',
        theater: 'Cumberland Gap, Stones River, Lookout Mountain, Georgia & Andersonville Prison, Ga.',
        relationNote: '3rd-Great-Grandfather & 3rd-Great-Granduncle (Maternal Kimbrell Line)',
        serviceStory:
          'Loyal Union mountaineers from divided Border-State Kentucky (Clark, Estill & Powell Counties): John B. Kimbrell enlisted at Mount Sterling on Aug. 18, 1862 in Co. D, 14th Ky. Vol. Cavalry and Co. C, 4th Ky. Mounted Infantry, survived Confederate captivity at Camp Sumter (Andersonville Prison), and named his July 12, 1865 son Ulysses Grant Kimbrell — while full brother Cpl. David B. Kimbrell fought with Co. A, 8th Ky. Union Infantry through Stones River, Chickamauga, and the "Battle Above the Clouds" on Lookout Mountain.',
        docId: 'doc-vault-kimbrell-40',
      },
      {
        personId: 'capt-samuel-holt',
        rankAndName: 'Capt. Samuel Holt (1836–1907)',
        branchOfService: 'Union Army · West Virginia Volunteers',
        unitOrProgram: '6th W.Va. Inf. & Captain, Co. I / E, 17th West Virginia Volunteer Infantry',
        yearsServed: '1861–June 30, 1865',
        theater: 'B&O Railroad Viaducts, Clarksburg, Bulltown & Trans-Allegheny W.Va. Defense',
        relationNote: '3rd-Great-Grandfather (Direct Maternal Holt Line)',
        serviceStory:
          'Standing with pro-Union western Virginia against Confederate secession, he guarded the vital B&O Railroad with the 6th W.Va. Infantry, was commissioned Captain in the 17th W.Va. Volunteer Infantry, married Maria Elizabeth McGee on winter leave (Jan. 3, 1865), mustered out at Wheeling on June 30, 1865, and settled near Selma, Delaware County, Indiana (FG #90570717).',
        docId: 'doc-vault-holt-06',
      },
      {
        personId: 'john-andrew-pittser',
        rankAndName: 'Pvt. John Andrew Pittser (1844–1933)',
        branchOfService: 'Union Army · Ohio Volunteers (IX Corps, Army of the Potomac)',
        unitOrProgram: 'Company E, 60th Ohio Volunteer Infantry',
        yearsServed: '1864–1865',
        theater: 'Wilderness, Spotsylvania, Cold Harbor & Siege of Petersburg, Va.',
        relationNote: '3rd-Great-Grandfather (Maternal Pittser Line)',
        serviceStory:
          'Grandson of Highland County abolitionist pioneer John C. Pitzer and Quaker elder Edom Ratcliff; fought in Co. E, 60th Ohio Infantry through Grant’s Overland Campaign and Petersburg trenches, married Vicksburg martyr Adam Ferrell’s daughter Nancy Jane Ferrell on March 4, 1869, and lived to age 88 in Kirklin, Indiana (FG #46575191).',
        docId: 'doc-vault-kimbrell-24',
      },
      {
        personId: 'james-b-hicks',
        rankAndName: 'Pvt. James B. Hicks (1813–1891)',
        branchOfService: 'Union Army · U.S. Volunteers',
        unitOrProgram: '16th New York Heavy Artillery Regiment',
        yearsServed: '1864–1865',
        theater: 'Army of the James, Bermuda Hundred, Petersburg & Capture of Fort Fisher, N.C.',
        relationNote: '3rd-Great-Granduncle (Eldest Brother of Robert Hicks Sr.)',
        serviceStory:
          'Born in County Cavan, Ireland, and landed in New York aboard the Kate Hunter on Jan. 10, 1849, he enlisted from Salisbury/Stratford around age fifty in the 16th N.Y. Heavy Artillery, survived the Virginia trenches and the Jan. 1865 assault on Fort Fisher, and was honored on the 1890 Union Veterans Schedule in Salisbury.',
        docId: 'doc-vault-cbt-1864-16th-ny-heavy-artillery-muster',
      },
      {
        personId: 'christian-gerding',
        rankAndName: 'Pvt. Christian Heinrich Gerding (1827–1888)',
        branchOfService: 'Enrolled Missouri Militia (Union Home Defense Forces)',
        unitOrProgram: 'Company I, 54th Regiment Enrolled Missouri Militia (Capt. Peter King / Col. D. Q. Gale)',
        yearsServed: '1862–1864 (Enrolled Aug. 15, 1862)',
        theater: 'Missouri River & Pacific Railroad Corridor (Franklin & Warren Counties, Mo.)',
        relationNote: 'Ryan Gerding’s 3rd-Great-Grandfather (Mike Gerding’s 2nd-Great-Grandfather)',
        serviceStory:
          'Born in Hille, Westphalia, and landed at New Orleans from Bremen on Feb. 11, 1848, he stood with Franklin County’s fiercely pro-Union German farm communities, enrolling Aug. 15, 1862 at Washington, Mo., in Capt. Peter King’s Co. I, 54th E.M.M. to guard Missouri River landings and rail bridges through Price’s 1864 Missouri Raid.',
        docId: 'doc-vault-civil-war-54th-emm-muster',
      },
      {
        personId: 'conrad-biesemeier-5th-iowa',
        rankAndName: 'Cpl. Conrad Friedrich Anton Biesemeier (1842–1923)',
        branchOfService: 'United States Volunteer Cavalry (Union Army)',
        unitOrProgram: 'Company D, 5th Regiment Iowa Volunteer Cavalry ("Curtis Horse")',
        yearsServed: '1861–1865 (Veteran Volunteer Re-Enlistment)',
        theater: 'Western Theater (Missouri, Fort Donelson, Tennessee & Atlanta Campaign)',
        relationNote: 'Elder Brother of New Franklin Biesemeyer Patriarch Christian Ernst Biesemeier (1847–1917)',
        serviceStory:
          'Born in Hummerbruch, Lippe-Detmold, and orphaned at age seven by the July 1849 Pinckney cholera epidemic in Warren Co., Mo., he enlisted at nineteen in Co. D, 5th Iowa Cavalry ("Curtis Horse"), campaigning four full years across the Western Theater and rising to Corporal — while younger brother Pvt. Friedrich Christian Biesemeier (1844–1865) also wore Union blue and died of Civil War combat wounds.',
        docId: 'doc-vault-5th-iowa-cavalry-conrad-biesemeier',
      },
      {
        personId: 'samuel-l-bliss',
        rankAndName: 'Lt. Samuel L. Bliss (1821–aft. 1881)',
        branchOfService: 'New York State Militia (Union)',
        unitOrProgram: 'Herkimer County Militia Company',
        yearsServed: '1850s–1865',
        theater: 'Herkimer County Home & Draft Mobilization',
        relationNote: '3rd-Great-Grandfather (Father of Ina A. Bliss)',
        serviceStory:
          'Commissioned Lieutenant in the New York State Militia at Salisbury before serving thirteen consecutive years (1865–1878) as Salisbury’s Commissioner of Highways.',
        docId: 'doc-bliss-1881-ina',
      },
      {
        personId: 'robert-hicks-sr',
        rankAndName: 'Robert Hicks Sr. (1822/23–1882)',
        branchOfService: 'U.S. Provost Marshal Union Civil War Draft Roll',
        unitOrProgram: '20th Congressional District N.Y. Draft Registration (Stratford)',
        yearsServed: 'Registered July 1863',
        theater: 'Fulton / Herkimer County, N.Y.',
        relationNote: '3rd-Great-Grandfather (Direct Paternal Line)',
        serviceStory:
          'Registered for the Union draft in Stratford in July 1863 at age forty-two (born in Ireland) just six months after remarrying Harriet Bennett while caring for young children Christopher, Robert H., and Emma Ann; his gravestone in Salisbury Rural Cemetery bears a veteran emblem.',
        docId: 'doc-herkimer-1893-bio',
      },
      {
        personId: 'clara-buell',
        rankAndName: 'Seaman Jesse M. Buell (Oct. 13, 1847 – Oct. 25, 1889, Brother of Clara Buell)',
        branchOfService: 'United States Navy (Union)',
        unitOrProgram: 'Union Naval Blockade & River Squadron',
        yearsServed: '1863–1865',
        theater: 'Atlantic / Riverine Naval Operations',
        relationNote: '3rd-Great-Granduncle (Son of John H. & Susan Bosworth Buell)',
        serviceStory:
          'Enlisted out of Lyons, Wayne County, as a teenager in the Union Navy while sister Clara Estelle Buell kept watch on the Erie Canal home front, alongside uncle Pvt. Dexter E. Buell (27th N.Y. Inf. & 14th N.Y. Heavy Art.) and first cousin Maj. Marquis de Lafayette Buell (38th & 144th Ohio Inf.).',
        docId: 'doc-art-civil-war-navy',
      },
      {
        personId: 'christian-ernst-biesemeier',
        rankAndName: 'Pvt. / Cpl. Friedrich Christian Biesemeier (1844–Jan. 14, 1865) · Gold-Star Union Martyr',
        branchOfService: 'United States Volunteer Cavalry (Union Army)',
        unitOrProgram: 'Company D, 5th Iowa Volunteer & Veteran Cavalry ("Curtis Horse")',
        yearsServed: '1861–Jan. 14, 1865 (Died of Wounds)',
        theater: 'Fort Donelson, Tennessee & Hood’s Nashville–Pulaski Campaign',
        relationNote: 'Elder Brother of Christian Ernst Biesemeier (Mike Gerding Line)',
        serviceStory:
          'Enlisted alongside elder brother Cpl. Conrad Biesemeier in Co. D, 5th Iowa Cavalry; mortally wounded in action against Hood’s retreating Confederate army at Pulaski, Tennessee (Dec. 25, 1864), and died of his combat wounds on Jan. 14, 1865 at age twenty — while Missouri kin Cpl. August Phillip Altheide (Co. D, 4th Mo. Cav., Pea Ridge) and Pvt. Herman Rudolph Lefholz (Co. K, 49th Mo. Inf., Spanish Fort) also fought for the Union.',
        docId: 'doc-vault-5th-iowa-cavalry-conrad-biesemeier',
      },
      {
        personId: 'sarah-dockstader',
        rankAndName: 'Pvt. Daniel Doxtader (d. 1862), Pvt. Philander Doxtader & Sgt. Albert Doxtader',
        branchOfService: 'Union Army · Indiana & New York Volunteers',
        unitOrProgram: 'Co. K, 36th Indiana Vol. Inf. & Co. E, 115th New York Vol. Inf. ("Iron Hearted Regiment")',
        yearsServed: '1861–1865 (1 Died in Service, 2 Severely Wounded)',
        theater: 'Shiloh, Nashville, Harpers Ferry, Olustee & Deep Bottom (Petersburg)',
        relationNote: 'Three Brothers of 3rd-Great-Grandmother Sarah (Dockstader) Bliss',
        serviceStory:
          'All three brothers of Herkimer County matriarch Sarah (Dockstader) Bliss paid in blood for the Union: Pvt. Daniel Doxtader died in service at Nashville on Nov. 5, 1862 (Nashville National Cemetery); Sgt. Albert Doxtader was shot and left for dead for 24+ hours on the battlefield of Shiloh (April 7, 1862) before recovering to finish the war; and Pvt. Philander Doxtader survived 1862 POW capture at Harpers Ferry only to lose his right arm in combat at Deep Bottom, Virginia, on Aug. 16, 1864.',
        docId: 'doc-bliss-1881-ina',
      },
      {
        personId: 'henry-call',
        rankAndName: '1st Lt. Alfred B. Purinton & Five Purinton / Call Union First Cousins',
        branchOfService: 'Union Army · Michigan, New York & West Virginia Volunteers',
        unitOrProgram: '4th Mich. Cav., 28th Mich. Inf., 9th Mich. Cav., 61st & 76th N.Y. Inf., 6th W.Va. Inf.',
        yearsServed: '1861–1865 (Capture of Jefferson Davis & 1 Died in Service)',
        theater: 'Fredericksburg, Wilderness, B&O Railroad (W.Va.), Atlanta & Irwinville, Ga.',
        relationNote: 'Seven First Cousins of 2nd-Great-Grandfather Henry DeWitt Call',
        serviceStory:
          'Six sons of Henry DeWitt Call’s uncle Thomas Purinton wore Union blue: 1st Lt. Alfred B. Purinton (Co. I, 4th Michigan Cavalry) rode in the May 10, 1865 detachment that captured fleeing Confederate President Jefferson Davis at Irwinville, Georgia; Pvt. Joel C. Purinton (61st N.Y. Inf.) died in Union service in 1864; Capt. & Brevet Maj. David B. Purinton led Co. C, 28th Mich. Inf.; Pvt. John R. Purinton rode in the 9th Mich. Cav.; and Pvts. Thomas L. & Oscar D. Purinton served in the 6th West Virginia Union Infantry — the exact same regiment as maternal ancestor Capt. Samuel Holt! Probable first cousin 1st Lt. Homer D. Call (76th N.Y. Inf.) was wounded at Fredericksburg, captured at the Wilderness, and later elected New York State Treasurer.',
        docId: 'doc-civil-war-16th-ny',
      },
    ],
  },
  {
    id: 'war-wwi-1917',
    warTitle: 'World War I',
    years: '1917–1918',
    eraBadge: 'First Selective Service Cohort & Wartime Home Front',
    heroImageUrl: './docs/tree/wwi-meuse-argonne-1918.jpg',
    heroCaption:
      'American machine-gunners in the autumn 1918 Meuse-Argonne Offensive during the WWI mobilization for which Seward Bliss Hicks registered on June 5, 1917.',
    heroDocId: 'doc-wwi-meuse-argonne',
    historicalOverview:
      'When Congress passed the Selective Service Act in May 1917, every male ancestor between ages 21 and 45 across Syracuse, Indiana, and Missouri answered the federal registration call while sustaining wartime industry and agriculture.',
    soldiers: [
      {
        personId: 'seward-hicks',
        rankAndName: 'Seward Bliss Hicks (1895–1940)',
        branchOfService: 'U.S. WWI Selective Service First Registration',
        unitOrProgram: 'June 5, 1917 Draft Registration · Syracuse, N.Y.',
        yearsServed: '1917–1918 Wartime Cohort',
        theater: 'Syracuse, Onondaga Co., N.Y.',
        relationNote: 'Great-Grandfather (Father of Dr. Charles R. Hicks)',
        serviceStory:
          'Having turned twenty-one in November 1916, he stood in America’s very first WWI draft registration on June 5, 1917, and married Abbie Wood Teeple in wartime Syracuse on June 15, 1918.',
        docId: 'doc-wwi-meuse-argonne',
      },
      {
        personId: 'john-r-gerding',
        rankAndName: 'John Rudolph Gerding Sr. & Simon F. Biesemeyer',
        branchOfService: 'U.S. WWI Selective Service & War Food Production',
        unitOrProgram: 'Howard County Local Board · New Franklin, Mo.',
        yearsServed: '1917–1918',
        theater: 'Howard County, Missouri',
        relationNote: 'Ryan Gerding’s Great-Grandfathers',
        serviceStory:
          'Registered in Sept. 1918 in Howard County while operating Missouri River grain and livestock farms during the Allied Food Administration push.',
        docId: 'doc-boonville-missouri',
      },
    ],
  },
  {
    id: 'war-wwii-1941',
    warTitle: 'World War II',
    years: '1941–1945',
    eraBadge: '4 WWII Grandfathers: U.S. Army (2), U.S. Navy & Secret VT Proximity Fuze',
    heroImageUrl: './docs/tree/wwii-tokyo-bay-1945.jpg',
    heroCaption:
      'Sept. 2, 1945 aboard USS Missouri in Tokyo Bay — linking U.S. Navy veteran Leroy G. Gerding, U.S. Army veterans Les Kimbrell & Ronald H. Woody, and Naval Ordnance proximity-fuze statistician Charles R. Hicks.',
    heroDocId: 'doc-wwii-tokyo-bay',
    historicalOverview:
      'World War II touched all four modern branches of the Hicks–Kimbrell–Gerding–Woody family simultaneously: two grandfathers in the U.S. Army (Japan & 1945–47 service), one grandfather at sea in the U.S. Navy, and one grandfather perfecting the secret radio-proximity artillery fuze for U.S. Naval Ordnance.',
    soldiers: [
      {
        personId: 'les-kimbrell',
        rankAndName: 'Leslie M. "Les" Kimbrell (1924–2007)',
        branchOfService: 'United States Army',
        unitOrProgram: 'Pacific Theater & Allied Occupation Forces in Japan',
        yearsServed: '1945–1946',
        theater: 'Japan (Pacific Theater)',
        relationNote: 'Maternal Grandfather (Father of Sarah Kimbrell Hicks)',
        serviceStory:
          'Entered the U.S. Army out of Lafayette Jefferson High School (Class of 1945) and was stationed on the ground in Japan as World War II ended, returning home to earn his Mechanical Engineering degree at Purdue in 1953 under the GI Bill.',
        docId: 'doc-wwii-tokyo-bay',
      },
      {
        personId: 'leroy-gerding',
        rankAndName: 'Seaman Leroy George Gerding (1923–2015)',
        branchOfService: 'United States Navy',
        unitOrProgram: 'WWII Naval Fleet Operations',
        yearsServed: '1942–1946',
        theater: 'World War II Naval Service',
        relationNote: 'Gerding Grandfather (Paternal Grandfather of Ryan Gerding)',
        serviceStory:
          'Graduated Boonville High School in 1941 just months before Pearl Harbor, served his country in the U.S. Navy through World War II, came home to marry Carrie Anna Biesemeyer on Nov. 2, 1946, and fittingly passed away at age 92 on Veterans Day (Nov. 11, 2015).',
        docId: 'doc-vault-leroy-gerding-2015-obit',
      },
      {
        personId: 'ronald-h-woody',
        rankAndName: 'Ronald Harold "Woody" Woody (1927–2015)',
        branchOfService: 'United States Army',
        unitOrProgram: 'WWII Close & Postwar U.S. Army Active Service',
        yearsServed: '1945–1947',
        theater: 'United States Army Mobilization',
        relationNote: 'Woody Grandfather (Father of Linda Woody Gerding; Maternal Grandfather of Ryan Gerding)',
        serviceStory:
          'Graduated Raytown High School in the Class of 1945 (voted "King of Sports") and immediately enlisted in the U.S. Army, serving two years (1945–1947) before returning to Jackson County to launch North Hills Linoleum & Tile and Woody’s Carpets in Raytown.',
        docId: 'doc-vault-woody-1945-raytown-army',
      },
      {
        personId: 'charles-hicks',
        rankAndName: 'Dr. Charles Robert Hicks (1920–2015)',
        branchOfService: 'U.S. Naval Ordnance Division (Defense Engineering)',
        unitOrProgram: 'Mark 53 VT Radio-Proximity Fuze Quality Control, Eastman Kodak',
        yearsServed: '1942–1945',
        theater: 'Classified Naval Ordnance Production (New York)',
        relationNote: 'Paternal Grandfather (Father of Bill, Bob & John Hicks)',
        serviceStory:
          'Recruited straight out of Syracuse University’s math and physics honors program into Eastman Kodak’s Naval Ordnance Division, he designed statistical acceptance-sampling tests for the classified VT Proximity Fuze — miniature radar-triggered shells that had to withstand 20,000 Gs in anti-aircraft guns to shoot down V-1 buzz bombs and Pacific kamikazes.',
        docId: 'doc-wwii-proximity-fuze',
      },
    ],
  },
  {
    id: 'war-korea-vietnam-coldwar',
    warTitle: 'Korea, Vietnam & The Cold War Era',
    years: '1950–1991',
    eraBadge: 'GI Bill Engineering, Defense Statistics & Midwest Service',
    heroImageUrl: './docs/tree/korean-war-us-troops.jpg',
    heroCaption:
      'Korean War winter column (1950–53) — the exact years Bob (1950) and John Hicks (1952) were born and both Charles R. Hicks and Les Kimbrell converged at Purdue (1953).',
    heroDocId: 'doc-korea-war-plate',
    historicalOverview:
      'From the Korean War armistice of 1953 through Vietnam and the close of the Cold War, military service, GI Bill engineering, and industrial quality-control research shaped the communities of West Lafayette, Muncie, and Boonville.',
    soldiers: [
      {
        personId: 'charles-hicks',
        rankAndName: 'Prof. Charles R. Hicks & Purdue Statistical Laboratory',
        branchOfService: 'Cold War Defense & Industrial Experimental Design',
        unitOrProgram: 'ASQC Co-Founder & Purdue Statistical Lab (1953–1980s)',
        yearsServed: '1950s–1980s',
        theater: 'Purdue University, West Lafayette, Ind.',
        relationNote: 'Paternal Grandfather',
        serviceStory:
          'Trained thousands of Cold War aerospace, ordnance, and manufacturing engineers through his Purdue courses and his 1964 classic Fundamental Concepts in the Design of Experiments.',
        docId: 'doc-debris-1973-charles',
      },
      {
        personId: 'jane-holt',
        rankAndName: 'Extended Holt, Kimbrell & Gerding Cold War / Vietnam Cousins',
        branchOfService: 'U.S. Army, Navy & Indiana / Missouri National Guard',
        unitOrProgram: 'Delaware Co., Tippecanoe Co. & Cooper Co. Service',
        yearsServed: '1950–1975',
        theater: 'Korea, Vietnam & Cold War Stations',
        relationNote: 'Extended Indiana & Missouri Branches',
        serviceStory:
          'Across Muncie, Lafayette, and Boonville — where Leroy G. Gerding led Boy Scout Troop 69 and civic veteran ceremonies and Bob Hicks earned Indiana’s Sagamore of the Wabash in America’s 1976 Bicentennial year — service remained a defining family ethic.',
        docId: 'doc-vietnam-war-plate',
      },
    ],
  },
]
