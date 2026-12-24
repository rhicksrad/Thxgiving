import { priv, privFix } from './treePrivate'
export type TimelineLensKey = 'all' | 'wars' | 'crossed' | 'crises'

export type EventDispatchKind = 'war' | 'crisis' | 'migration' | 'crossed' | 'modern'

export interface TimelineEraZone {
  id: string
  romanLabel: string
  yearsLabel: string
  startYear: number
  endYear: number
  eraTitle: string
  worldOngoings: string
  backdropImageUrl: string
  backdropDocId: string
  accentHex: string
  paperWashCss: string
  darkWashCss: string
}

export interface EventParticipantRole {
  personId: string
  roleInEvent: string
  branchTag: string
  detail: string
}

export interface HorizontalTimelineEvent {
  id: string
  yearSort: number
  axisYearLabel: string
  yearsSpanLabel: string
  locationLabel: string
  eraZoneId: string
  kind: EventDispatchKind
  lenses: readonly ('wars' | 'crossed' | 'crises')[]
  categoryBadge: string
  accentHex: string
  headline: string
  stakesBadge: string
  popupHook: string
  imageUrl: string
  imageCaption: string
  imageDocId: string
  worldWhyItHappened: string[]
  familyHowAndWhy: string[]
  primaryProof: string
  primaryQuote?: {
    quote: string
    citation: string
  }
  showRevWarAllegianceBreakdown?: boolean
  showCivilWarUnionBreakdown?: boolean
  participants: EventParticipantRole[]
}

export const TIMELINE_ERA_ZONES: readonly TimelineEraZone[] = [
  {
    id: 'era-1-exile-sail',
    romanLabel: 'ERA I · 1588–1629',
    yearsLabel: '1588–1629',
    startYear: 1585,
    endYear: 1629,
    eraTitle: 'Reformation Exile, The Dutch Truce & The Atlantic Wager',
    worldOngoings:
      'Post-Armada English conformity crackdowns · 1609 Dutch Twelve Years’ Truce in Leiden · 1609 Bermuda Sea Venture wreck · 1620 Mayflower crossing',
    backdropImageUrl: './docs/tree/summary-art/ch1-mayflower-1620.jpg',
    backdropDocId: 'doc-summary-art-ch1',
    accentHex: '#8E5B3A',
    paperWashCss:
      'linear-gradient(180deg, rgba(247, 241, 229, 0.56) 0%, rgba(238, 226, 204, 0.25) 22%, rgba(238, 226, 204, 0.24) 78%, rgba(244, 238, 227, 0.58) 100%)',
    darkWashCss:
      'linear-gradient(180deg, rgba(19, 16, 13, 0.62) 0%, rgba(24, 19, 14, 0.28) 22%, rgba(24, 19, 14, 0.28) 78%, rgba(18, 16, 14, 0.66) 100%)',
  },
  {
    id: 'era-2-colonial-wars',
    romanLabel: 'ERA II · 1630–1753',
    yearsLabel: '1630–1753',
    startYear: 1630,
    endYear: 1753,
    eraTitle: 'The Great Migration, New Netherland, King Philip’s War & 1709 Great Frost',
    worldOngoings:
      'Charles I dissolves Parliament · English Civil War · 1664 seizure of Dutch New Netherland · 1675 King Philip’s War · Penn’s Holy Experiment · 1709 Palatine famine exodus',
    backdropImageUrl: './docs/tree/summary-art/ch2-rehoboth-lexington.jpg',
    backdropDocId: 'doc-summary-art-ch2',
    accentHex: '#735838',
    paperWashCss:
      'linear-gradient(180deg, rgba(246, 242, 233, 0.56) 0%, rgba(232, 225, 208, 0.25) 22%, rgba(232, 225, 208, 0.24) 78%, rgba(245, 240, 231, 0.58) 100%)',
    darkWashCss:
      'linear-gradient(180deg, rgba(18, 17, 14, 0.62) 0%, rgba(24, 21, 16, 0.28) 22%, rgba(24, 21, 16, 0.28) 78%, rgba(17, 16, 14, 0.66) 100%)',
  },
  {
    id: 'era-3-revolution-tambora',
    romanLabel: 'ERA III · 1754–1819',
    yearsLabel: '1754–1819',
    startYear: 1754,
    endYear: 1819,
    eraTitle: 'Seven Years’ War, The American Revolution & Tambora’s Frozen Summer',
    worldOngoings:
      '1757 Mohawk frontier raids · 1775 Lexington Alarm & 1776–77 Delaware/Pluckemin campaign · 1787 Free-Soil Northwest Ordinance · War of 1812 · 1816 Volcanic Winter',
    backdropImageUrl: './docs/tree/summary-art/cp-1777-pluckemin-artillery.jpg',
    backdropDocId: 'doc-art-cp-1777-pluckemin',
    accentHex: '#8C4633',
    paperWashCss:
      'linear-gradient(180deg, rgba(246, 241, 234, 0.56) 0%, rgba(233, 224, 214, 0.25) 22%, rgba(233, 224, 214, 0.24) 78%, rgba(245, 240, 233, 0.58) 100%)',
    darkWashCss:
      'linear-gradient(180deg, rgba(20, 16, 15, 0.62) 0%, rgba(28, 20, 18, 0.28) 22%, rgba(28, 20, 18, 0.28) 78%, rgba(18, 16, 15, 0.66) 100%)',
  },
  {
    id: 'era-4-canals-famine-1848',
    romanLabel: 'ERA IV · 1820–1860',
    yearsLabel: '1820–1860',
    startYear: 1820,
    endYear: 1860,
    eraTitle: 'The Erie Canal, An Gorta Mór in Ulster & Europe’s 1848 Revolutions',
    worldOngoings:
      '1825 Erie Canal & Wabash platting · 1845–51 Great Irish Potato Famine in Co. Cavan · 1848 German Revolutions · 1849 Missouri River Cholera Pandemic',
    backdropImageUrl: './docs/tree/summary-art/ch3-drumbullion-salisbury.jpg',
    backdropDocId: 'doc-summary-art-ch3',
    accentHex: '#466B5E',
    paperWashCss:
      'linear-gradient(180deg, rgba(244, 244, 238, 0.56) 0%, rgba(226, 232, 224, 0.25) 22%, rgba(226, 232, 224, 0.24) 78%, rgba(243, 242, 236, 0.58) 100%)',
    darkWashCss:
      'linear-gradient(180deg, rgba(15, 19, 18, 0.62) 0%, rgba(19, 26, 24, 0.28) 22%, rgba(19, 26, 24, 0.28) 78%, rgba(16, 18, 17, 0.66) 100%)',
  },
  {
    id: 'era-5-civil-war-rails',
    romanLabel: 'ERA V · 1861–1913',
    yearsLabel: '1861–1913',
    startYear: 1861,
    endYear: 1913,
    eraTitle: 'The Civil War (100% Union Blue) & Transcontinental Heartland Railroads',
    worldOngoings:
      '1861–65 Civil War across free & divided Border States · Vicksburg, Petersburg & Fort Fisher · MKT "Katy" Railroad & Midwest Courthouse Towns',
    backdropImageUrl: './docs/tree/summary-art/ch4-missouri-union.jpg',
    backdropDocId: 'doc-summary-art-ch4',
    accentHex: '#2C5680',
    paperWashCss:
      'linear-gradient(180deg, rgba(243, 245, 248, 0.56) 0%, rgba(225, 232, 240, 0.25) 22%, rgba(225, 232, 240, 0.24) 78%, rgba(243, 243, 239, 0.58) 100%)',
    darkWashCss:
      'linear-gradient(180deg, rgba(14, 18, 23, 0.62) 0%, rgba(18, 24, 32, 0.28) 22%, rgba(18, 24, 32, 0.28) 78%, rgba(16, 18, 21, 0.66) 100%)',
  },
  {
    id: 'era-6-world-wars-radar',
    romanLabel: 'ERA VI · 1914–1952',
    yearsLabel: '1914–1952',
    startYear: 1914,
    endYear: 1952,
    eraTitle: 'World War I, 1918 Influenza, World War II & The Secret Radar Proximity Fuze',
    worldOngoings:
      '1917 Selective Service · 1918 H1N1 Pandemic · Great Depression · 1941–45 Pacific Naval War, Occupied Japan & Mark 53 VT Radio-Proximity Fuze',
    backdropImageUrl: './docs/tree/summary-art/ch5-radar-pacific.jpg',
    backdropDocId: 'doc-summary-art-ch5',
    accentHex: '#3E6560',
    paperWashCss:
      'linear-gradient(180deg, rgba(243, 246, 244, 0.56) 0%, rgba(226, 234, 231, 0.25) 22%, rgba(226, 234, 231, 0.24) 78%, rgba(244, 244, 240, 0.58) 100%)',
    darkWashCss:
      'linear-gradient(180deg, rgba(15, 19, 19, 0.62) 0%, rgba(19, 27, 27, 0.28) 22%, rgba(19, 27, 27, 0.28) 78%, rgba(16, 18, 18, 0.66) 100%)',
  },
  {
    id: 'era-7-modern-horizons',
    romanLabel: 'ERA VII · 1953–2026',
    yearsLabel: '1953–2026',
    startYear: 1953,
    endYear: 2026,
    eraTitle: 'GI Bill Boom, Wabash & Mizzou Convergence & A New Generation Worldwide',
    worldOngoings:
      '1953 GI Bill engineering boom at Purdue · 1976 Bicentennial civic leadership · 1990s Mizzou reunion · U.S. Navy fleet, Emmy journalism & Berlin opera stage',
    backdropImageUrl: './docs/tree/summary-art/ch6-wabash-road-ahead.jpg',
    backdropDocId: 'doc-summary-art-ch6',
    accentHex: '#7C5A3B',
    paperWashCss:
      'linear-gradient(180deg, rgba(248, 245, 239, 0.56) 0%, rgba(238, 231, 219, 0.25) 22%, rgba(238, 231, 219, 0.24) 78%, rgba(248, 246, 241, 0.58) 100%)',
    darkWashCss:
      'linear-gradient(180deg, rgba(18, 17, 15, 0.62) 0%, rgba(25, 21, 18, 0.28) 22%, rgba(25, 21, 18, 0.28) 78%, rgba(17, 16, 15, 0.66) 100%)',
  },
] as const

export const HORIZONTAL_TIMELINE_EVENTS: readonly HorizontalTimelineEvent[] = [
  {
    id: 'htl-1604-daventry-exile',
    yearSort: 1608,
    axisYearLabel: '1608',
    yearsSpanLabel: '1597–1609',
    locationLabel: 'Northamptonshire, Scrooby & Amsterdam/Leiden',
    eraZoneId: 'era-1-exile-sail',
    kind: 'migration',
    lenses: ['crises', 'crossed'],
    categoryBadge: 'PERSECUTION & EXILE',
    accentHex: '#8E5B3A',
    headline: 'Stuart Conformity Crackdowns & Secret Flight Across the North Sea',
    stakesBadge: '4 exiled Leiden families · Daventry market ridge shared 5.5 mi apart',
    popupHook:
      'Why teenage William Bradford, Pastor John Robinson & Francis Cooke fled England by night while Bliss smiths & Mayflower Rogers neighbors shared Daventry market.',
    imageUrl: './docs/tree/john-robinson-leiden.jpg',
    imageCaption:
      'Pastor John Robinson (10th-great-grandfather) leading the farewell prayer on the deck of the Speedwell at Delfshaven (detail from R. W. Weir’s Capitol Rotunda painting).',
    imageDocId: 'doc-photo-robinson-prayer',
    worldWhyItHappened: [
      'After the Spanish Armada and the harsh late-1590s English grain dearths, King James I’s 1604 Hampton Court conformity decrees made independent Separatist congregations punishable by imprisonment, heavy fines, and seizure of property.',
      'Across the North Sea, the Dutch Republic negotiated the Twelve Years’ Truce of 1609 in its Eighty Years’ War against Habsburg Spain — turning the university cloth city of Leiden into Europe’s freest haven for English Separatists and French-speaking Walloon Protestants.',
    ],
    familyHowAndWhy: [
      priv(146),
      priv(147),
      'Across the next three centuries, those two neighboring Northamptonshire lines traveled completely separate roads to that June 13, 1942 altar in Syracuse: Grandpa Charles Hicks descended ten generations from blacksmiths John and Thomas Bliss (via Rehoboth’s Jonathan, Samuel, and Abraham Bliss, Revolutionary soldier Pvt. Levi Bliss, Adirondack pioneer Jacob Bliss, Lt. Samuel L. Bliss, Ina A. Bliss — who married Irish Famine immigrant Christopher Hicks in 1889 — and Seward Bliss Hicks), while Grandma Ruth Muller descended eleven generations from Watford clothier Thomas Rogers and Lt. Joseph Rogers through her maternal grandfather Henry DeWitt Call (via Eastham’s Thomas and Eleazer Rogers, Experience Rogers Totman, Revolutionary veteran Pvt. Stoddard Totman, Elizabeth Totman Call, Joel Call Jr., Henry DeWitt Call, and Frances Isabel Call Muller).',
    ],
    primaryProof:
      'Gov. William Bradford, Of Plimoth Plantation (Book I, Ch. 2–3); Holy Cross Parish Register, Daventry (1614); Watford Parish Register (1597–1603); Leiden Municipal Betrothal Books; Syracuse Marriage Record of Charles R. Hicks & Ruth F. Muller (June 13, 1942).',
    participants: [
      {
        personId: 'gov-william-bradford',
        roleInEvent: '18-Year-Old Scrooby Escapee (1608) · 10th-Great-Grandfather of Ruth Muller',
        branchTag: 'Grandma Ruth Muller · Bradford → Ripley → Bingham → Robinson → Blodgett → Buell → Call',
        detail: 'Walked out of Austerfield, escaped Lincolnshire for Holland, and leads 11 generations down through Clara (Buell) Call and Frances (Call) Muller to Ruth (Muller) Hicks.',
      },
      {
        personId: 'john-robinson-leiden',
        roleInEvent: 'Pastor of the Exiled Congregation · 10th-Great-Grandfather of Ruth Muller',
        branchTag: 'Grandma Ruth Muller · Robinson → Blodgett → Buell → Call',
        detail: 'Shepherded 300 English exiles in Leiden; his son Isaac sailed to Plymouth in 1631, and his grandson Benjamin Robinson married Bradford descendant Jerusha Bingham.',
      },
      {
        personId: 'francis-cooke',
        roleInEvent: 'Leiden Woolcomber & Walloon Ally · 10th-Great-Grandfather of Ruth Muller',
        branchTag: 'Grandma Ruth Muller · Cooke → Tomson → Bosworth → Buell → Call',
        detail: 'Married Walloon refugee Hester le Mahieu in Leiden (1603); their daughter Mary (Cooke) Tomson’s Bosworth descendants united with the Bradford–Robinson–Buell line.',
      },
      {
        personId: 'thomas-rogers-mayflower',
        roleInEvent: 'Watford Clothier → Leiden Citizen (1618) · 9th-Great-Grandfather of Ruth Muller',
        branchTag: 'Grandma Ruth Muller · Rogers → Totman → Call → Muller',
        detail: 'Lived 5.5 miles north of the Bliss forge before joining the Leiden exiles; descends via son Lt. Joseph Rogers, Experience (Rogers) Totman, and Henry DeWitt Call to Ruth Muller.',
      },
      {
        personId: 'john-bliss-preston',
        roleInEvent: 'Preston Parva & Daventry Blacksmith · 8th-Great-Grandfather of Charles Hicks',
        branchTag: 'Grandpa Charles Hicks · Bliss (8 gens) → Ina Bliss Hicks → Seward Hicks',
        detail: 'Worked the Northamptonshire forge 5.5 miles from Thomas Rogers; descends via son Thomas Bliss of Rehoboth, Ina (Bliss) Hicks, and Seward Bliss Hicks to Dr. Charles R. Hicks.',
      },
      {
        personId: 'charles-hicks',
        roleInEvent: 'June 13, 1942 Groom · 10th-Generation Bliss Descendant',
        branchTag: 'Paternal Grandfather · Bliss–Hicks Line',
        detail: 'Brought the Preston Parva & Daventry Bliss blacksmith line (via mother-in-lineage Ina Bliss Hicks and father Seward Bliss Hicks) into the June 13, 1942 Syracuse marriage.',
      },
      {
        personId: 'ruth-muller',
        roleInEvent: 'June 13, 1942 Bride · 11th-Generation Rogers, Bradford, Robinson & Cooke Descendant',
        branchTag: 'Paternal Grandmother · Muller–Call–Buell Line',
        detail: 'Carried Watford’s Thomas Rogers line AND Leiden’s Bradford, Robinson, and Cooke–Mahieu lines (through mother Frances Call Muller) into the June 13, 1942 marriage.',
      },
    ],
  },
  {
    id: 'htl-1609-bermuda-jamestown',
    yearSort: 1609.5,
    axisYearLabel: '1609',
    yearsSpanLabel: '1609–1610',
    locationLabel: 'Bermuda Reefs & Jamestown Fort, Virginia',
    eraZoneId: 'era-1-exile-sail',
    kind: 'crisis',
    lenses: ['crises'],
    categoryBadge: 'HURRICANE & STARVING TIME',
    accentHex: '#B86A2E',
    headline: 'The Sea Venture Bermuda Shipwreck & Jamestown’s 80% "Starving Time"',
    stakesBadge: '440 of 500 Jamestown colonists perished · Death sentence pardoned on Bermuda',
    popupHook:
      'Stephen Hopkins wrecked in a 1609 hurricane on Bermuda, survived a martial-law mutiny sentence, and sailed into starving Jamestown — ten years before boarding the Mayflower.',
    imageUrl: './docs/tree/jamestown-1609-fort.jpg',
    imageCaption:
      'Jamestown’s 1609–10 winter "Starving Time," relieved in May 1610 by the two cedar pinnaces built on Bermuda by Stephen Hopkins and his fellow Sea Venture castaways.',
    imageDocId: 'doc-art-starving-time',
    worldWhyItHappened: [
      'In June 1609 the Virginia Company dispatched a nine-ship relief fleet to rescue struggling Jamestown. Caught in a four-day July hurricane, the flagship Sea Venture wedged between coral reefs off uninhabited Bermuda — the real-life shipwreck that inspired William Shakespeare’s The Tempest.',
      'Without the flagship’s leadership and provisions, Jamestown collapsed into the winter 1609–1610 "Starving Time" amid drought and Powhatan siege, reducing 500 English colonists to just 60 skeletal survivors.',
    ],
    familyHowAndWhy: [
      '11th-great-grandfather Stephen Hopkins sailed aboard the Sea Venture as minister’s clerk because Virginia promised land to modest Hampshire families shut out of English estates. Stranded nine months on Bermuda, Hopkins argued that the Virginia Company’s governor lost legal authority once the ship wrecked — drawing a court-martial death sentence for mutiny before his tearful plea won a full pardon.',
      'Hopkins helped build the cedar pinnace Deliverance, sailed into famine-ravaged Jamestown in May 1610, endured four years on the Virginia frontier, and returned to London when his wife died — making him the single passenger aboard the 1620 Mayflower who already knew how to survive in North America.',
    ],
    primaryProof:
      'William Strachey, A True Reportory of the Wracke and Redemption of Sir Thomas Gates (1610, naming Stephen Hopkins’s Bermuda trial & pardon).',
    primaryQuote: {
      quote:
        'So penitent hee was, and made so much moane, alleadging the ruine of his Wife and Children in this his trespasse, as it wrought in the hearts of all the better sorts of the Company to procure his pardon.',
      citation: 'William Strachey, eye-witness dispatch on Stephen Hopkins’s Bermuda pardon, July 1610',
    },
    participants: [
      {
        personId: 'stephen-hopkins',
        roleInEvent: 'Sea Venture Castaway & Jamestown Survivor (1609–14)',
        branchTag: 'Grandma Ruth Muller · Call–Totman–Hopkins Line',
        detail: 'Survived the 1609 Bermuda hurricane, mutiny conviction pardon, and four years at Jamestown before sailing again on the 1620 Mayflower.',
      },
      {
        personId: 'constance-hopkins',
        roleInEvent: 'Young Daughter Kept Alive in England → 1620 Mayflower',
        branchTag: 'Grandma Ruth Muller · Call–Totman–Hopkins Line',
        detail: 'Lost her mother Mary in Hursley/London while her father was in Virginia (1613), then crossed beside him on the Mayflower at age 14.',
      },
    ],
  },
  {
    id: 'htl-1618-leiden-walloon-divergence',
    yearSort: 1618,
    axisYearLabel: '1618',
    yearsSpanLabel: '1615–1624',
    locationLabel: 'Walloon Church (Vrouwekerk), Leiden → Plymouth & Manhattan',
    eraZoneId: 'era-1-exile-sail',
    kind: 'crossed',
    lenses: ['crossed', 'crises'],
    categoryBadge: 'CROSSED PATHS · 322-YR LOOP',
    accentHex: '#6E5A8A',
    headline: 'Two Refugee Families Shared Pews in Leiden — Then Founded Plymouth and Manhattan Separately',
    stakesBadge: 'Reunited 322 years later when Charles Hicks married Ruth Muller (1942)',
    popupHook:
      'With the Spanish war truce expiring in 1621, two Leiden Walloon Church families made opposite bets: one boarded the Mayflower, the other petitioned to plant New Amsterdam.',
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    imageCaption:
      'Leiden’s historic Reformed sanctuary district, where both our Plymouth Mayflower Cooke–Mahieu ancestors and our Manhattan Montanye–de Forest ancestors lived before 1620.',
    imageDocId: 'doc-photo-leiden-pieterskerk',
    worldWhyItHappened: [
      'As 1621 approached, everyone in Leiden knew the Twelve Years’ Truce between the Dutch Republic and Catholic Spain was about to expire, threatening to plunge Holland back into siege warfare.',
      'At the same moment, competing English (Virginia Company) and Dutch (soon-to-be Dutch West India Company) colonial charters opened rival doors across the Atlantic.',
    ],
    familyHowAndWhy: [
      'Inside Leiden’s French-speaking Walloon Reformed Church (the Vrouwekerk), two families from opposite halves of our modern pedigree took communion under the same roof between 1615 and July 1620: Grandma Ruth Muller’s ancestors Francis Cooke and Hester le Mahieu alongside Grandpa Charles Hicks’s ancestors Walloon dyer Jessé de Forest and Leiden medical student Johannes Mousnier de la Montagne (enrolled Nov. 19, 1619).',
      'Faced with the looming Spanish war, Francis Cooke boarded the Speedwell and Mayflower in July 1620 for New England. Six months later, Jessé de Forest drafted the famous February 1621 Round-Robin Petition and led the Walloon enterprise that planted New Amsterdam (Manhattan), where Dr. de la Montagne settled New Harlem. Ten generations later, their descendants Charles Hicks and Ruth Muller married in Syracuse in 1942.',
    ],
    primaryProof:
      'Walloon Church Registers of Leiden (Vrouwekerk Rolls, 1603–1624); Leiden University Matriculation Album (Nov. 19, 1619); 1621 Round-Robin Petition (UK National Archives CO 1/1).',
    participants: [
      {
        personId: 'francis-cooke',
        roleInEvent: 'Vrouwekerk Communicant → 1620 Mayflower Pioneer',
        branchTag: 'Grandma Ruth Muller Side',
        detail: 'Sailed with son John on the Mayflower in July 1620 while Hester and the younger children followed to Plymouth on the Anne in 1623.',
      },
      {
        personId: 'hester-mahieu',
        roleInEvent: 'Walloon Refugee Member of Leiden’s Vrouwekerk',
        branchTag: 'Grandma Ruth Muller Side',
        detail: 'Admitted to the Leiden Walloon Church in June 1603 before uniting her French-speaking refugee heritage with Plymouth Colony.',
      },
      {
        personId: 'jesse-de-forest',
        roleInEvent: 'Author of the 1621 Leiden Round-Robin Petition',
        branchTag: 'Grandpa Charles Hicks · Teeple–Montanye Side',
        detail: 'Organized 56 Walloon & Huguenot families in Leiden seeking New World settlement, paving the way for Dutch New Amsterdam.',
      },
      {
        personId: 'dr-johannes-delamontagne',
        roleInEvent: '1619 Leiden Medical Student → New Netherland Councilor',
        branchTag: 'Grandpa Charles Hicks · Teeple–Montanye Side',
        detail: 'Married Rachel de Forest in Leiden (1626) and became the first university-trained physician on Manhattan Island (1637).',
      },
    ],
  },
  {
    id: 'htl-1620-mayflower-crossing',
    yearSort: 1620,
    axisYearLabel: '1620',
    yearsSpanLabel: '1620–1623',
    locationLabel: 'North Atlantic, Provincetown Harbor & Plymouth Colony',
    eraZoneId: 'era-1-exile-sail',
    kind: 'crisis',
    lenses: ['crises'],
    categoryBadge: 'VOYAGE & FIRST WINTER',
    accentHex: '#9C5A34',
    headline: 'The Mayflower Compact, First Winter Epidemic & Five-Kernel Starving Years',
    stakesBadge: '10 direct ancestors aboard · 5 Compact signers · 3 lost on Coles Hill',
    popupHook:
      'Ten ancestors crossed on the 66-day Mayflower voyage; John Howland was swept overboard and saved on a topsail halyard before half the ship died that first winter.',
    imageUrl: './docs/tree/mayflower-harbor-1882.jpg',
    imageCaption:
      priv(148),
    imageDocId: 'doc-art-mayflower-harbor',
    worldWhyItHappened: [
      'Delayed until September 1620 after the leaky Speedwell twice turned back, the cargo fluyt Mayflower hit ferocious autumn North Atlantic gales that cracked a main structural beam and blew the ship north of Virginia Company jurisdiction to Cape Cod.',
      'With non-Separatist "Strangers" threatening to strike out without law once ashore outside their patent, 41 adult men drafted the Mayflower Compact on November 11, 1620 — establishing civil self-government by consent just before a Little Ice Age winter epidemic killed half of the 102 passengers.',
    ],
    familyHowAndWhy: [
      'Ten direct ancestors stood on that deck — nearly one-tenth of the entire passenger manifest. Mid-ocean, young John Howland was pitched into mountainous seas and dragged back aboard only because he clung to a trailing topsail halyard under water. Five grandfathers signed the Mayflower Compact in Provincetown cabin: William Bradford, John Howland, Francis Cooke, Stephen Hopkins, and Thomas Rogers (alongside John Tilley).',
      'That terrible winter took three of the ten — John Tilley, Joan (Hurst) Tilley, and Thomas Rogers — leaving 13-year-old orphan Elizabeth Tilley (taken into John Howland’s household, whom she later married) and 17-year-old Joseph Rogers. Elected Governor in April 1621, 31-year-old William Bradford forged the Wampanoag alliance with Massasoit and broke the 1623 famine by ending communal farming so every family planted its own corn parcel.',
    ],
    primaryProof:
      'Gov. William Bradford’s Manuscript Passenger & Increase List, Of Plimoth Plantation (1651, Massachusetts State Library).',
    primaryQuote: {
      quote:
        'In two or three months’ time half of their company died, especially in January and February, being the depth of winter, and wanting houses and other comforts…',
      citation: 'Gov. William Bradford (11th-great-grandfather), Of Plimoth Plantation, Book II',
    },
    participants: [
      {
        personId: 'gov-william-bradford',
        roleInEvent: 'Compact Signer & 30-Term Governor of Plymouth',
        branchTag: 'Mayflower Line',
        detail: 'Survived near-fatal January 1621 sickness and loss of first wife Dorothy in Cape Cod Harbor to lead Plymouth Colony for over three decades.',
      },
      {
        personId: 'john-howland',
        roleInEvent: 'Swept Overboard Mid-Ocean · Compact Signer #13',
        branchTag: 'Mayflower Line',
        detail: 'Pulled from the North Atlantic by a boat-hook, signed the Compact, and sheltered orphaned fellow passenger Elizabeth Tilley.',
      },
      {
        personId: 'elizabeth-tilley',
        roleInEvent: '13-Year-Old First-Winter Orphan Survivor',
        branchTag: 'Mayflower Line',
        detail: 'Watched both parents John and Joan (Hurst) Tilley die in the winter epidemic of 1620–21, then built one of New England’s largest families with John Howland.',
      },
      {
        personId: 'stephen-hopkins',
        roleInEvent: 'Compact Signer & First Diplomatic Host to Samoset',
        branchTag: 'Mayflower Line',
        detail: 'Used his 1610–14 Jamestown experience to guide Capt. Miles Standish’s Cape Cod scouting parties and lodge envoy Samoset in his house.',
      },
      {
        personId: 'joseph-rogers',
        roleInEvent: '17-Year-Old Survivor Whose Father Died First Winter',
        branchTag: 'Mayflower Line',
        detail: 'Lost his father Thomas Rogers in early 1621 and went on to pioneer Duxbury and Eastham on outer Cape Cod.',
      },
    ],
  },
  {
    id: 'htl-1630-great-migration',
    yearSort: 1635,
    axisYearLabel: '1635',
    yearsSpanLabel: '1630–1643',
    locationLabel: 'Boston Harbor, Plymouth, Windsor (Conn.) & New Harlem',
    eraZoneId: 'era-2-colonial-wars',
    kind: 'migration',
    lenses: ['crises', 'crossed'],
    categoryBadge: 'GREAT MIGRATION',
    accentHex: '#735838',
    headline: 'Charles I’s "Eleven Years’ Tyranny" & The 1630s Great Migration Wave',
    stakesBadge: '20,000 emigrants before English Civil War halted ships · 1638 Plymouth deeds',
    popupHook:
      'Archbishop Laud’s parish purges drove blacksmith Thomas Bliss, joiner William Buell, Rev. Peter Hobart & Edward Bosworth (who died entering Boston Harbor) across the sea.',
    imageUrl: './docs/tree/pilgrims-going-to-church.jpg',
    imageCaption:
      'Armed early New England colonists walking to Sabbath worship during the 1630s–40s frontier settlements (G. H. Boughton, 1867).',
    imageDocId: 'doc-art-pilgrims-church',
    worldWhyItHappened: [
      'In March 1629 King Charles I locked the doors of Parliament for eleven years while Archbishop William Laud suspended nonconformist ministers and levied unparliamentary "Ship Money" taxes across English counties.',
      'Between 1630 and 1640 — just before England exploded into its own Civil War — roughly 20,000 Puritan artisans, yeomen, and dissenting clergy sold ancestral leases to join the Great Migration to Massachusetts Bay, Plymouth, and the Connecticut River.',
    ],
    familyHowAndWhy: [
      'Dozen of our New England lines crossed in that single decade for conscience and freehold land: Huntingdonshire master joiner William Buell (1630, helping carve Windsor, Connecticut), tailor Samuel Eddy (landing at Plymouth in Oct. 1630, where he signed land deeds directly with John Howland), glover Thomas Blodgett (1635 aboard the Increase), Cambridge-educated minister Rev. Peter Hobart (founding Hingham in 1635, where he recorded widow Mary Bosworth’s 1648 burial in his diary), and blacksmith Thomas Bliss (1638 to Braintree and 1643 to Rehoboth).',
      'The human cost was stark: in summer 1634 aboard the crowded Elizabeth & Dorcas, 45-year-old Edward Bosworth fell mortally ill from ship fever; as the vessel entered Boston Harbor, he begged to be carried up on deck so he could see the promised coastline with his own eyes before dying.',
    ],
    primaryProof:
      'Winthrop’s Journal (1634 entry on the Elizabeth & Dorcas); Hingham Diary of Rev. Peter Hobart (1635–1648); Plymouth Colony Deeds Vol. 1 (Howland–Eddy conveyances); Anderson, The Great Migration.',
    participants: [
      {
        personId: 'thomas-bliss-rehoboth',
        roleInEvent: '1638 Emigrant Blacksmith → 1643 Co-Founder of Rehoboth',
        branchTag: 'Grandpa Charles Hicks · Bliss Line',
        detail: 'Left Daventry/Northamptonshire with young son Jonathan to set up his anvil at Braintree (1638) and the Seekonk frontier ring-town of Rehoboth (1643).',
      },
      {
        personId: 'edward-bosworth',
        roleInEvent: 'Died on Deck Entering Boston Harbor (1634)',
        branchTag: 'Grandma Ruth Muller · Bosworth Line',
        detail: 'Carried onto the deck of the Elizabeth & Dorcas to glimpse Massachusetts Bay moments before dying; Plymouth Court ordered his family’s passage debt relieved.',
      },
      {
        personId: 'william-buell',
        roleInEvent: priv(149),
        branchTag: 'Grandma Ruth Muller · Buell Line',
        detail: 'Built the panel-work and pews of colonial Windsor’s meetinghouse in the first English town on the Connecticut River.',
      },
      {
        personId: 'samuel-eddy-plymouth',
        roleInEvent: '1630 Handmaid Passenger & Land Partner of John Howland',
        branchTag: 'Grandpa Charles Hicks · Bliss–Bullock–Eddy Line',
        detail: 'Crossed 312 years before his descendant Charles Hicks wed Howland’s descendant Ruth Muller, yet signed Plymouth & 1662 Middleborough deeds beside Howland & Tomson.',
      },
      {
        personId: 'rev-peter-hobart',
        roleInEvent: '1635 Founding Minister of Hingham Old Ship Parish',
        branchTag: 'Grandma Ruth Muller · Ripley–Hobart Line',
        detail: 'Defied episcopal censures in Suffolk to found Hingham, Mass., and personally logged neighbor Mary Bosworth’s May 18, 1648 burial.',
      },
    ],
  },
  {
    id: 'htl-1664-new-netherland-seizure',
    yearSort: 1664,
    axisYearLabel: '1664',
    yearsSpanLabel: '1656–1664',
    locationLabel: 'Fort Orange (Albany), New Amsterdam & New Harlem',
    eraZoneId: 'era-2-colonial-wars',
    kind: 'migration',
    lenses: ['crises'],
    categoryBadge: 'EMPIRE & BORDER SHIFT',
    accentHex: '#486A80',
    headline: 'Four English Frigates Seize Dutch New Netherland Without Firing a Broadside',
    stakesBadge: 'Fort Orange becomes Albany (Sept. 1664) · Dutch councilors swear English oath',
    popupHook:
      'Vice-Director Dr. Johannes de la Montagne commanded Fort Orange when King Charles II’s warships forced Dutch Manhattan and the Hudson Valley to become English New York.',
    imageUrl: './docs/tree/ai-castle-garden-packet-1851.jpg',
    imageCaption:
      'Lower Manhattan harbor — where Dutch New Amsterdam became English New York in September 1664 while our Montanye, Vermilye, and Van Huyse ancestors held farms in Harlem and Bloomingdale.',
    imageDocId: 'doc-ai-castle-garden-1851',
    worldWhyItHappened: [
      'Determined to close the Dutch commercial gap between New England and Maryland/Virginia ahead of the Second Anglo-Dutch War, King Charles II granted his brother James, Duke of York, all territory between the Connecticut and Delaware Rivers.',
      'In late August 1664 Col. Richard Nicolls anchored four Royal Navy frigates off wooden-walled New Amsterdam; outgunned Director-General Peter Stuyvesant surrendered on September 8, and Fort Orange upriver capitulated two weeks later as "Albany."',
    ],
    familyHowAndWhy: [
      'Our Teeple–Montanye–Vermilye ancestors sat directly inside the Dutch colonial government when the flags changed. Huguenot physician Dr. Johannes Mousnier de la Montagne had served since 1638 as Peter Stuyvesant’s sole Council partner on Manhattan before taking command upriver in 1656 as Vice-Director of Fort Orange (Albany) through the Esopus Indian Wars.',
      'In September 1664 Dr. de la Montagne formally surrendered Fort Orange to the English commissioners and took the oath of allegiance to the Crown so his children could retain their Vredendahl ("Quiet Dale") patent in New Harlem — where Walloon magistrate Isaac Vermilye and Bloomingdale farmer Theunis Idens Van Huyse transitioned from Dutch burghers into English subjects.',
    ],
    primaryProof:
      'Documents Relative to the Colonial History of the State of New-York (O’Callaghan, Vol. II–III: Sept. 1664 Articles of Capitulation & Fort Orange oath of Vice-Director Johannes de la Montagne); Riker, Revised History of Harlem.',
    participants: [
      {
        personId: 'dr-johannes-delamontagne',
        roleInEvent: 'Dutch Vice-Director Who Handed Over Fort Orange (1664)',
        branchTag: 'Grandpa Charles Hicks · Teeple–Montanye Line',
        detail: 'Governed the upper Hudson fur post from 1656 to 1664 and signed the September 1664 English allegiance roll to safeguard Harlem land titles (also documented in 1661 dispatches as holding enslaved laborers — tagged ● on our tree).',
      },
      {
        personId: 'edward-montanye',
        roleInEvent: 'Harlem Descendant Carrying the Line Into Somerset Co., N.J.',
        branchTag: 'Grandpa Charles Hicks · Teeple–Montanye Line',
        detail: 'Grandson of the Harlem–Bloomingdale Dutch-Huguenot community who carried the Montanye family from English New York into Raritan/Bridgewater, New Jersey.',
      },
    ],
  },
  {
    id: 'htl-1675-king-philips-war',
    yearSort: 1675,
    axisYearLabel: '1675',
    yearsSpanLabel: '1675–1676',
    locationLabel: 'Swansea, Rehoboth, Middleborough & Great Swamp (R.I.)',
    eraZoneId: 'era-2-colonial-wars',
    kind: 'war',
    lenses: ['wars', 'crossed'],
    categoryBadge: 'COLONIAL WAR',
    accentHex: '#A63D2F',
    headline: 'King Philip’s War — Burning of Swansea, Rehoboth & Middleborough',
    stakesBadge: 'Bloodiest war per capita in U.S. history · 5 ancestors in command or garrisons',
    popupHook:
      'When forty Rehoboth homes burned around blacksmith Jonathan Bliss and the Bosworths, Plymouth Commander-in-Chief Maj. William Bradford Jr. marched to relieve them.',
    imageUrl: './docs/tree/king-philips-war-1675.jpg',
    imageCaption:
      'Frontier garrison defense during King Philip’s War (1675–76), whose opening shots struck Swansea and Rehoboth where two separate halves of our New England tree lived side by side.',
    imageDocId: 'doc-art-king-philips-war',
    worldWhyItHappened: [
      'After fifty years of rapidly expanding English livestock, land deeds, and Plymouth court encroachments upon Wampanoag sovereignty, Pokanoket Sachem Metacom ("King Philip") forged a pan-tribal coalition in June 1675.',
      'Over fourteen terrible months, more than half of New England’s ninety towns were attacked, twelve were burned off the map, Indigenous nations suffered catastrophic losses and enslavement, and nearly one in ten colonial men of military age perished.',
    ],
    familyHowAndWhy: [
      'Our ancestors were not distant observers — they lived on the exact Swansea–Rehoboth–Middleborough border where the war broke out on June 20, 1675. Two branches that would not unite until Dr. Charles Robert Hicks (descended from Rehoboth’s Jonathan Bliss via Ina Bliss Hicks and Seward Bliss Hicks) married Ruth Frances Muller (descended from Swansea’s Bosworth–Howland, Plymouth’s Bradford, and Middleborough’s Tomson–Cooke lines via Frances Call Muller) on June 13, 1942 sheltered in neighboring blockhouses: in Rehoboth ("Ring of the Green"), blacksmith Jonathan Bliss and former Town Clerk Richard Bullock’s family endured the March 28, 1676 raid that burned forty houses and thirty barns; next door in Swansea, Jonathan Bosworth Jr., Hannah (Howland) Bosworth, and aged Mayflower widow Elizabeth Tilley Howland evacuated into fortified garrisons.',
      'Commanding Plymouth Colony’s entire field army sent to relieve those exact towns was Ruth Muller’s 10th-great-grandfather Maj. William Bradford Jr., who took a musket ball leading the December 19, 1675 blizzard assault at the Great Swamp Fight and carried the lead ball in his body for his remaining 28 years. Twenty miles east at Middleborough, Lt. John Tomson (husband of Mayflower daughter Mary Cooke) held the fortified Tomson Garrison while his first farmhouse burned in sight of the walls.',
    ],
    primaryProof:
      'Plymouth Colony Council of War Records (1675–1676); Rehoboth Town War Loss Tax Assessment Roll (1676); Weston, History of Middleboro (Tomson Garrison).',
    participants: [
      {
        personId: 'william-bradford-jr',
        roleInEvent: 'Commander-in-Chief, Plymouth Colony Field Forces',
        branchTag: 'Grandma Ruth Muller · Bradford–Ripley Line',
        detail: 'Marched to Swansea on the war’s opening alarm and was severely wounded storming the Narragansett palisade in the Dec. 19, 1675 Great Swamp Fight.',
      },
      {
        personId: 'john-tomson',
        roleInEvent: 'Lieutenant & Commander of the Fortified Tomson Garrison',
        branchTag: 'Grandma Ruth Muller · Bosworth–Tomson Line',
        detail: 'Protected 35 Middleborough neighbors inside his timber stockade after raiders burned outlying farms, then rebuilt Middleborough after 1676.',
      },
      {
        personId: 'jonathan-bliss',
        roleInEvent: 'Rehoboth Blacksmith & Ring-of-the-Green Defender',
        branchTag: 'Grandpa Charles Hicks · Bliss Line',
        detail: 'Contributed war funds and defended Rehoboth through the March 28, 1676 Nine Men’s Misery & town burning.',
      },
      {
        personId: 'joseph-rogers',
        roleInEvent: 'Lieutenant, Eastham Militia & Plymouth Council of War',
        branchTag: 'Grandma Ruth Muller · Rogers Line',
        detail: '72-year-old Mayflower survivor serving on Plymouth Colony’s wartime defense council on Cape Cod.',
      },
      {
        personId: 'hannah-howland',
        roleInEvent: 'Swansea Frontier Garrison Survivor (With Mother Elizabeth Tilley)',
        branchTag: 'Grandma Ruth Muller · Bosworth–Howland Line',
        detail: 'Lived with husband Jonathan Bosworth Jr. at Swansea — the very first English parish struck in June 1675 — and sheltered her mother Elizabeth Tilley Howland thereafter.',
      },
    ],
  },
  {
    id: 'htl-1682-penn-holy-experiment',
    yearSort: 1682,
    axisYearLabel: '1682',
    yearsSpanLabel: '1681–1715',
    locationLabel: 'Delaware River & Middletown / Solebury Twp., Bucks Co., Pa.',
    eraZoneId: 'era-2-colonial-wars',
    kind: 'migration',
    lenses: ['crises'],
    categoryBadge: 'QUAKER HOLY EXPERIMENT',
    accentHex: '#4B7A6C',
    headline: 'William Penn’s 1682 Quaker Charter & The Ship Amity Tragedy at Sea',
    stakesBadge: '1682 Ship Amity · Henry Paxson born 1683 in Middletown Twp., Bucks Co., Pa.',
    popupHook:
      'Fleeing English conventicle fines for William Penn’s new Pennsylvania, the Paxson family lost mother and brother at sea aboard the Amity before rooting in Bucks County.',
    imageUrl: './docs/tree/colonial-blacksmith-forge.jpg',
    imageCaption:
      'Rolling Delaware and Piedmont valleys settled by William Penn’s 1682 Bucks County Quaker pioneers, launching our maternal Paxson–Hartley–Leeper–Holt chain.',
    imageDocId: 'doc-photo-shenandoah',
    worldWhyItHappened: [
      'Under King Charles II’s Conventicle and Quaker Acts, thousands of English Friends (Quakers) were jailed for refusing state church tithes, military oaths, and hat-honor.',
      'To cancel a £16,000 Crown debt owed to Admiral Sir William Penn, Charles II granted William Penn the massive proprietary charter of Pennsylvania in March 1681 — launching the "Holy Experiment" of religious liberty and negotiated Lenape land treaties along the Delaware River.',
    ],
    familyHowAndWhy: [
      'In spring 1682 — the very year William Penn sailed on the Welcome — our Buckinghamshire/Oxfordshire Quaker ancestors James Paxson Jr. and Jane Gurden boarded the ship Amity at London alongside James’s brothers William and Henry Paxson.',
      'Mid-Atlantic epidemic struck the Amity, claiming Henry’s wife and son at sea, while James and Jane survived to land on the Delaware and clear farmland in Middletown Township, Bucks County, Pennsylvania. There their son Henry Paxson (1683–1756) was born in September 1683, later settling Solebury Township (Buckingham Monthly Meeting) — where granddaughter Elizabeth’s marriage to Squire Edward Hartley eventually carried this Quaker line to Monongalia/Marion County (W.Va.) and Selma, Indiana.',
    ],
    primaryProof:
      'Bucks County Arrival Register & Middletown / Buckingham Monthly Meeting Quaker Minutes (1682–1756); Solebury Twp. Will of Henry Paxson (proved Sept. 1756).',
    participants: [
      {
        personId: 'henry-paxson-solebury',
        roleInEvent: 'First-Generation Bucks Co. Quaker Freehold Farmer (1683–1756)',
        branchTag: priv(150),
        detail: 'Born in Middletown Twp. one year after his parents’ 1682 Amity crossing; farmed 200+ acres in Solebury Twp. and served in the Pennsylvania Provincial Assembly.',
      },
    ],
  },
  {
    id: 'htl-1692-salem-windham',
    yearSort: 1692,
    axisYearLabel: '1692',
    yearsSpanLabel: '1692–1703',
    locationLabel: 'Salem Village, Mass. → Windham, Connecticut Colony',
    eraZoneId: 'era-2-colonial-wars',
    kind: 'crisis',
    lenses: ['crises', 'crossed'],
    categoryBadge: 'SALEM TRIALS & EXODUS',
    accentHex: '#7A5475',
    headline: 'The 1692 Salem Witchcraft Hysteria & The Exodus to Frontier Windham',
    stakesBadge: '1692 Court of Oyer & Terminer deposition · 1697 move to Joshua Ripley’s Windham',
    popupHook:
      'Salem Village farmer Samuel Abbe testified in the 1692 Sarah Good trial — then left deeply scarred Salem Village for Windham, Conn., governed by another branch ancestor.',
    imageUrl: './docs/tree/windham-connecticut-historic.jpg',
    imageCaption:
      'Historic Windham, eastern Connecticut — where Salem Village’s Samuel Abbe resettled in 1697 under Town Clerk Joshua Ripley and physician Hannah (Bradford) Ripley.',
    imageDocId: 'doc-buell-1956-bradford',
    worldWhyItHappened: [
      'In winter 1691–92, Salem Village (modern Danvers, Massachusetts) was a fractured parish gripped by King William’s War frontier refugees, charter vacuum, bitter pulpit feuds over Rev. Samuel Parris, and Little Ice Age crop anxiety.',
      'Between February and September 1692, accusations of witchcraft snowballed into over 150 arrests and 20 executions before Governor William Phips dissolved the Court of Oyer and Terminer.',
    ],
    familyHowAndWhy: [
      priv(151),
      'After Sarah Good’s hanging left Salem Village bitterly divided, Samuel Abbe sold out in 1697 and moved his family to the brand-new eastern Connecticut frontier town of Windham. In a remarkable cross-branch convergence 239 years before Charles Hicks married Ruth Muller, Windham’s founding Town Clerk recording Abbe’s land and estate was Ruth’s ancestor Joshua Ripley — husband of colonial America’s pioneering female physician Hannah (Bradford) Ripley.',
    ],
    primaryProof:
      'Salem Witchcraft Papers (Boyer & Nissenbaum, Vol. II: Deposition of Samuel Abbey vs. Sarah Good, 1692); Windham, Conn. Town & Probate Records Vol. 1 (Clerkship of Joshua Ripley, 1697–1703).',
    participants: [
      {
        personId: 'samuel-abbe',
        roleInEvent: '1692 Salem Village Deponent → 1697 Windham Settler',
        branchTag: 'Grandpa Charles Hicks · Bliss–Ormsbee–Abbe Line',
        detail: 'Farmed in Salem Village during the 1692 trials before migrating to Windham, Conn., where daughter Mercy married Jonathan Ormsbee in 1703.',
      },
      {
        personId: 'joshua-ripley',
        roleInEvent: 'First Town Clerk, Treasurer & Magistrate of Windham',
        branchTag: 'Grandma Ruth Muller · Buell–Ripley Line',
        detail: 'Recorded Windham’s founding deeds, probates, and vital registers when the Abbe and Ormsbee families arrived.',
      },
      {
        personId: 'hannah-bradford',
        roleInEvent: 'Frontier Physician & Granddaughter of Gov. William Bradford',
        branchTag: 'Grandma Ruth Muller · Buell–Ripley Line',
        detail: 'Celebrated in colonial Connecticut records as a skilled woman physician ("doctress") tending Windham frontier families.',
      },
    ],
  },
  {
    id: 'htl-1709-palatine-frost-raritan',
    yearSort: 1710,
    axisYearLabel: '1710',
    yearsSpanLabel: '1709–1750',
    locationLabel: 'Rhineland → New York & Raritan / Pluckemin, Somerset Co., N.J.',
    eraZoneId: 'era-2-colonial-wars',
    kind: 'crisis',
    lenses: ['crises', 'crossed'],
    categoryBadge: '1709 GREAT FROST & PARISH',
    accentHex: '#8E6238',
    headline: 'Europe’s 1709 "Great Frost" Famine, Palatine Refugee Camps & One Shared Jersey Valley',
    stakesBadge: '13,000 Rhineland refugees · Dad’s & Mom’s ancestors 5 miles apart on the Raritan',
    popupHook:
      'Driven out of Germany by the 1709 freeze and war, Palatine families settled Mohawk NY and Somerset Co., NJ — where Dad’s Teeples & Mom’s Millers shared one church network.',
    imageUrl: './docs/tree/summary-art/cp-1729-raritan-dutch-church.jpg',
    imageCaption:
      'Colonial Raritan Dutch Reformed parish in Somerset County, New Jersey — shared in the 1720s–70s by both Dad’s Teeple/Montanye ancestors and Mom’s Miller ancestors.',
    imageDocId: 'doc-art-cp-1729-raritan',
    worldWhyItHappened: [
      'In January 1709 Europe suffered its coldest winter in 500 years ("The Great Frost"): rivers and harbors froze solid, winter grain and Rhine vineyards shattered, and French armies in the War of the Spanish Succession devastated the German Palatinate.',
      'More than 13,000 starving German "Palatines" streamed down the Rhine to tent camps outside London; in 1710 Queen Anne’s government transported nearly 3,000 across the Atlantic to New York and New Jersey.',
    ],
    familyHowAndWhy: [
      'Three separate German colonial threads of our family came out of this exact refugee wave: Mohawk Valley pioneers behind Georg Dachstätter / Heinrich Doxtader and Maria Casselman on the exposed German Flatts frontier, alongside Johann Georg Dippel (patriarch of the Teeple surname) and German immigrant William Miller in northern Somerset County, New Jersey.',
      priv(152),
    ],
    primaryProof:
      'Hank Z. Jones, The Palatine Families of New York (1710); First Reformed Church of Raritan Baptismal Register (May 25, 1729 baptism of Garrett Miller); Pluckemin Lutheran & Reformed Rolls.',
    participants: [
      {
        personId: 'johann-georg-dippel',
        roleInEvent: 'Palatine Immigrant Patriarch of Pluckemin, N.J. (1694–1777)',
        branchTag: 'Dad Bob Hicks · Teeple Line',
        detail: 'Crossed from Germany to Somerset County, New Jersey, where his Dippel surname anglicized into Teeple.',
      },
      {
        personId: 'william-miller-basking-ridge',
        roleInEvent: 'German Pioneer of Raritan & Basking Ridge, N.J.',
        branchTag: priv(153),
        detail: 'Baptized son Garrett Miller Sr. at Raritan First Reformed Church in 1729 just down the road from the Montanye and Teeple farms.',
      },
      {
        personId: 'edward-montanye',
        roleInEvent: 'Somerset County Dutch-Huguenot Parish Neighbor',
        branchTag: 'Dad Bob Hicks · Teeple–Montanye Line',
        detail: 'Farmed along the Raritan valley where his branch intertwined with the Palatine Teeple family.',
      },
      {
        personId: 'heinrich-doxtader',
        roleInEvent: 'Mohawk Valley Palatine Frontier Descendant (German Flatts)',
        branchTag: 'Dad Bob Hicks · Bliss–Dockstader Line',
        detail: 'Born at German Flatts (1786) in the Mohawk River Palatine community that held New York’s western stockades.',
      },
    ],
  },
  {
    id: 'htl-1775-lexington-boston',
    yearSort: 1775,
    axisYearLabel: '1775',
    yearsSpanLabel: '1775–1776',
    locationLabel: 'Attleborough, Cambridge, Plymouth & Connecticut',
    eraZoneId: 'era-3-revolution-tambora',
    kind: 'war',
    lenses: ['wars'],
    categoryBadge: '22–0 DIRECT PATRIOTS · LEXINGTON',
    accentHex: '#B23A2C',
    headline: '1775–1783 Revolutionary War Breakdown: 22 Direct Patriots, 0 Direct Tories — and 10 Loyalist Brothers & Cousins',
    stakesBadge: '22 Direct Patriots (19 Soldiers + 3 Civil) · 44 Patriot Kin vs. 10 Loyalist Kin · 0 Hessians',
    popupHook:
      'Drummer Abial Dunham marched April 19, 1775 launching 22–0 direct Patriot allegiance — though a confiscated Pluckemin horse, mill seizures & Mohawk raids turned 10 kin into Canadian Loyalists.',
    imageUrl: './docs/tree/summary-art/ch2-rehoboth-lexington.jpg',
    imageCaption:
      'April 19, 1775 militia muster across Bristol and Plymouth Counties — opening an eight-year struggle in which 22 direct grandfathers stood for American independence.',
    imageDocId: 'doc-summary-art-ch2',
    showRevWarAllegianceBreakdown: true,
    worldWhyItHappened: [
      'Following the Boston Tea Party and Parliament’s Coercive Acts shutting Boston Harbor and suspending Massachusetts self-government, provincial towns organized armed minuteman companies and cached gunpowder — while in New Jersey, New York’s Mohawk Valley, and the Southern backcountry, neighbors braced for America’s first internal civil war between Patriots, Crown Loyalists ("Tories"), and religious pacifists.',
      'Before dawn on April 19, 1775, Gen. Thomas Gage’s 700 British regulars marched out to seize colonial stores at Concord, sparking gunfire on Lexington Green and Concord’s North Bridge and triggering express riders across every colony.',
    ],
    familyHowAndWhy: [
      'Along the direct bloodline, all 22 colonial grandfathers who took a side (19 uniformed soldiers/officers plus 3 Association/Oath/Supply signers, with 3 Quaker branches holding strict religious pacifism) backed the United States. In New England (9 direct soldiers, 0 Loyalists), 35-year-old Drummer Abial Dunham Sr. slung his drum in Attleborough and marched nine days on the April 19, 1775 alarm in Capt. Moses Willmarth’s company, Col. John Dagget’s regiment; father-and-son Mayflower descendants Sgt. Joshua Totman (2nd Mass. Continentals) and 19-year-old Pvt. Stoddard Totman enlisted out of Plymouth; father-and-son Cpl. Nehemiah Bosworth Jr. and teenage Pvt. John Bosworth mustered in Plymouth County; Pvt./Deacon John Call Sr. marched with Colrain’s Hampshire militia; Capt. John Blodgett mobilized Stafford, Conn. (while his brother Sgt. Daniel Blodgett III died a British POW in NYC on Nov. 12, 1776); Capt. Najah Bennett defended the Fairfield coast; and Pvt. Levi Bliss is recorded in the Bliss genealogy as joining Col. Lippitt’s Rhode Island Continentals.',
      'Yet checking brothers, brothers-in-law, uncles, and cousins uncovers 10 verified British Crown Loyalists across three families! In Pluckemin, N.J., while direct grandfathers Pvt. George Teeple and Pvt. Edward Montanye (DAR #A081277) fought in the 1st Bn. Somerset Patriot Militia, Patriot cavalrymen seized 16-year-old brother Peter Teeple’s prized horse at a watering hole — driving Peter into the Loyalist King’s American Dragoons (-> Ontario UEL) while kinsmen Cpl. Luke and Pvt. William Teeple fought in Skinner’s Greens (3rd Bn. N.J. Volunteers) as far south as Ninety Six, South Carolina! In Smith’s Clove, N.Y., while Capt. Garrett Miller Sr. died as a British POW in Brooklyn, his own son-in-law Philip Roblin joined the British in NYC, causing New York to confiscate his wife Elizabeth Miller’s share of the family mills; and on the Mohawk River, Casselman brothers Warner, William & Suffrenus (King’s Royal Regt. of N.Y.) and cousins Capt. John, 2nd Lt. Frederick (KIA 1781), & Sgt. John Dockstader (Butler’s Rangers / KRRNY) fought for the Crown before resettling in Ontario.',
    ],
    primaryProof:
      'Mass. Soldiers & Sailors 5:38, 41 (Abiel Dunham, April 19, 1775); NARA Rev. Pensions S.31433 (Totman), W.6733 (Cochran), SW7456 (P. Miller); NJ Somerset Militia Rolls; Haldimand / Montreal Loyalist Claims (1788).',
    participants: [
      {
        personId: 'abial-dunham-sr',
        roleInEvent: 'Minuteman Drummer on the April 19, 1775 Lexington Alarm',
        branchTag: 'Grandma Ruth Muller · Call–Dunham Line',
        detail: 'Marched April 19, 1775 from Attleborough in Capt. Willmarth’s Co. and served again in Rhode Island in 1778, 1779 and 1780.',
      },
      {
        personId: 'stoddard-totman',
        roleInEvent: '19-Year-Old Plymouth County Patriot Private',
        branchTag: 'Grandma Ruth Muller · Call–Totman Line',
        detail: 'Enlisted from Plymouth/Plympton in 1775, served five wartime years, and later pioneered the hill farms of Colrain.',
      },
      {
        personId: 'john-blodgett',
        roleInEvent: 'Captain, Stafford Connecticut Patriot Militia',
        branchTag: 'Grandma Ruth Muller · Buell–Blodgett Line',
        detail: 'Led northern Connecticut militia musters supporting the New England and Northern Department campaigns.',
      },
      {
        personId: 'capt-najah-bennett',
        roleInEvent: 'Captain, 4th Regiment Connecticut Militia (Fairfield Co.)',
        branchTag: 'Grandpa Charles Hicks · Bliss–Bennett Line',
        detail: 'Defended the western Connecticut coast through British raids on Danbury, Fairfield, and Norwalk.',
      },
    ],
  },
  {
    id: 'htl-1777-delaware-pluckemin-pow',
    yearSort: 1777,
    axisYearLabel: '1777',
    yearsSpanLabel: 'Dec. 1776 – Oct. 1777',
    locationLabel: 'Delaware River, Princeton, Pluckemin (N.J.) & British NY POW Prisons',
    eraZoneId: 'era-3-revolution-tambora',
    kind: 'war',
    lenses: ['wars', 'crossed'],
    categoryBadge: '3-BRANCH WINTER ROAD & POW',
    accentHex: '#9E3329',
    headline: 'Crossing the Delaware, The 3-Branch Pluckemin March & A British POW Martyr',
    stakesBadge: 'Jan. 4–5, 1777: 3 family quadrants on 5 miles of NJ road · Oct. 6, 1777 POW death',
    popupHook:
      'Pvt. Levi Bliss crossed the frozen Delaware with Washington and marched straight through the Teeple & Miller farms — months before Capt. Garrett Miller died a British POW.',
    imageUrl: './docs/tree/washington-delaware-1776.jpg',
    imageCaption:
      'Washington’s winter 1776–77 Trenton & Princeton campaign — in which Pvt. Levi Bliss marched directly past the Pluckemin and Basking Ridge homesteads of two other family branches.',
    imageDocId: 'doc-art-washington-delaware',
    worldWhyItHappened: [
      'By December 1776 the American Revolution stood days from collapse: British Gen. William Howe had captured New York City, driven Washington’s dwindling army across New Jersey, and packed captured Americans into lethal New York sugar-house prisons and harbor hulks.',
      'With enlistments expiring on December 31, Washington staked everything on the "Ten Crucial Days" — recrossing the ice-choked Delaware to strike Trenton, holding Assunpink Creek on January 2, defeating British regulars at Princeton on January 3, 1777, and marching north up the Somerset hills into Morristown winter quarters.',
    ],
    familyHowAndWhy: [
      'January 4–5, 1777 may have brought three branches of the family to the same few miles of road. Marching north from the smoke of Princeton were the 160 ragged survivors of Col. Christopher Lippitt’s Rhode Island Continental Regiment. The Bliss genealogy says Dad’s paternal ancestor Levi Bliss is said to have been one of them, though no roll naming him has been found yet.',
      'Washington halted that exhausted column overnight in the tiny crossroads village of Pluckemin, Somerset County, New Jersey — where local farm families fed the troops. Living right in Pluckemin that winter were 83-year-old Johann Georg Dippel, George Teeple, and Edward Montanye (Dad’s future Teeple line). And five miles up that exact road at Basking Ridge lived militia commander Capt. Garrett Miller Sr. and teenage Pvt. Peter Miller (Mom’s maternal line)! Later that year British troops captured Capt. Garrett Miller Sr.; refusing to abandon the Patriot cause, he died a prisoner of war in British-occupied New York on October 6, 1777.',
    ],
    primaryProof:
      'NPS Morristown / Ten Crucial Days Roll of Col. Christopher Lippitt’s R.I. Regt. (Jan. 1777); 1881 Bliss Genealogy, p. 193; Basking Ridge Presbyterian Patriot Gravestone of Capt. Garrett Miller (d. Oct. 6, 1777, POW NY).',
    participants: [
      {
        personId: 'levi-bliss',
        roleInEvent: 'Private, Col. Lippitt’s R.I. Regt. (Delaware, Trenton, Princeton & Pluckemin)',
        branchTag: 'Dad Bob Hicks · Bliss Line',
        detail: 'Said to have served in this regiment, which fought at Assunpink Creek and Princeton and passed through Pluckemin on Jan. 4–5, 1777.',
      },
      {
        personId: 'capt-garrett-miller',
        roleInEvent: 'Somerset Co. Militia Captain · Died British POW (Oct. 6, 1777)',
        branchTag: priv(153),
        detail: 'Commanded Somerset County Patriot militia at Basking Ridge until captured; perished in a British New York prison at age 48.',
      },
      {
        personId: 'pvt-peter-miller',
        roleInEvent: '18-Year-Old Patriot Private Carrying On After Father’s POW Death',
        branchTag: priv(153),
        detail: 'Fought through the New Jersey war years after losing his father in British captivity, then migrated over the Alleghenies to Marion Co. (W.Va.).',
      },
      {
        personId: 'george-teeple-sloansville',
        roleInEvent: 'Pluckemin Homestead Youth Along Washington’s Jan. 1777 Column',
        branchTag: 'Dad Bob Hicks · Teeple Line',
        detail: 'Grew up in Pluckemin during the January 1777 encampment before pioneering Schoharie County (Sloansville), New York.',
      },
      {
        personId: 'thomas-mcgee-sr',
        roleInEvent: 'New Jersey Militia Soldier & 1833 Federal Pensioner',
        branchTag: priv(154),
        detail: 'Fought in Cumberland and Monmouth County New Jersey companies before settling Preston County, western Virginia.',
      },
    ],
  },
  {
    id: 'htl-1778-western-frontier-revolution',
    yearSort: 1779,
    axisYearLabel: '1779',
    yearsSpanLabel: '1777–1783',
    locationLabel: 'Upper Monongahela, British Fort Detroit & Montgomery Co., Md.',
    eraZoneId: 'era-3-revolution-tambora',
    kind: 'war',
    lenses: ['wars'],
    categoryBadge: 'WESTERN FRONTIER WAR',
    accentHex: '#8C4633',
    headline: 'War Beyond the Alleghenies: Captivity at British Detroit & Winning Independence',
    stakesBadge: '10 total Rev. War Patriots · Capt. Nathaniel Cochran escaped British captivity',
    popupHook:
      'While eastern armies fought Cornwallis, 19-year-old Monongahela scout Nathaniel Cochran survived gauntlet captivity to British Detroit and returned as a frontier ranger Captain.',
    imageUrl: './docs/tree/wm-monongahela-river-fairmont-bridge-wv.jpg',
    imageCaption:
      'Upper Monongahela Valley in Marion County, West Virginia — defended by ranger Capt. Nathaniel Cochran and settled after the Peace of 1783 by four maternal Patriot lines.',
    imageDocId: 'doc-wm-monongahela-river-fairmont',
    worldWhyItHappened: [
      'From Fort Detroit, British Lt. Gov. Henry Hamilton ("the Hair Buyer") armed frontier raiding parties across the Ohio and Monongahela watersheds to tie down Virginia and Pennsylvania settlers and starve the Continental Army of western recruits.',
      'The western war raged without quarter until after Cornwallis’s surrender at Yorktown (1781) and the 1783 Treaty of Paris ceded all territory east of the Mississippi to the new United States.',
    ],
    familyHowAndWhy: [
      'Maternal West Virginia ancestors fought in the thick of this trans-Allegheny theater. Hoeing corn alongside Capt. James Booth on Booth’s Creek on June 16, 1778, 21-year-old Virginia Ranger Nathaniel Cochran saw Booth shot dead and took two musket balls himself (across the breastbone inches from his heart and through the forearm). Spared when a Shawnee chief declared the Great Spirit guarded his heart, he ran the gauntlet, marched to Fort Detroit, broke free into the Maumee Old Towns before recapture, was sold to the British past Niagara Falls, refused to turn coat across 4 years and 8 months locked in Quebec prisons, and walked hundreds of miles home across winter mountains on Feb. 10, 1783 — later receiving an 1802 Virginia Militia Captain’s commission from Gov. James Monroe.',
      'Nearby on the West Fork, Pvt. John Adam Stutler Jr. (DAR #A134129) defended Nutter’s Fort and wed Sarah Abigail Hughes (niece and cousin of legendary border scouts Thomas, Elias, and Jesse Hughes), while in Montgomery County, Maryland, Pvt. William David Coy served in the Maryland Patriot militia before migrating down the Ohio into Kentucky and Indiana.',
    ],
    primaryProof:
      'NARA Revolutionary War Widow’s Pension File W.6733 (Capt. Nathaniel Cochran & Elizabeth Ford Cochran); Withers, Chronicles of Border Warfare (1831); DAR #A134129 (Stutler) & Md. Militia Rolls (William David Coy).',
    participants: [
      {
        personId: 'capt-nathaniel-cochran',
        roleInEvent: 'Shot Twice on Booth’s Creek, Survived Gauntlet, Detroit Escape & 4 Years in Quebec Prison',
        branchTag: priv(155),
        detail: 'Ambushed June 16, 1778, recaptured in Maumee Old Towns fleeing Detroit, sold at Niagara, held in Quebec until walking home Feb. 10, 1783; commissioned Captain by Gov. James Monroe (1802).',
      },
      {
        personId: 'john-adam-stutler',
        roleInEvent: 'Virginia Frontier Militia Soldier (DAR #A134129) · West Fork Defenses',
        branchTag: priv(155),
        detail: 'Defended northwestern Virginia valleys and wed Sarah Abigail Hughes of the celebrated border-scout Hughes clan.',
      },
      {
        personId: 'william-david-coy',
        roleInEvent: 'Private, Montgomery County Maryland Patriot Militia',
        branchTag: priv(156),
        detail: 'Served in Maryland during the Revolution before pioneering Kentucky and southeastern Indiana.',
      },
    ],
  },
  {
    id: 'htl-1795-free-soil-donegal-ohio',
    yearSort: 1800,
    axisYearLabel: '1800',
    yearsSpanLabel: '1787–1805',
    locationLabel: 'Co. Donegal → Monongah (W.Va.) & N.C. Piedmont → Free-Soil Ohio',
    eraZoneId: 'era-3-revolution-tambora',
    kind: 'migration',
    lenses: ['crises', 'crossed'],
    categoryBadge: 'FREE-SOIL & FRONTIER PUSH',
    accentHex: '#4E7559',
    headline: 'Donegal "Tomahawk Rights" on the Monongahela & The 1804 Anti-Slavery Quaker Trek',
    stakesBadge: 'Article VI Free-Soil Northwest (1787) · 2 Ulster counties 35 miles apart',
    popupHook:
      'Why Henry P. Leeper blazed 1795 Monongah trees out of Donegal while North Carolina Quaker Edom Ratcliff walked his entire family north in 1804 to refuse a slave economy.',
    imageUrl: './docs/tree/fountain-county-courthouse-in.jpg',
    imageCaption:
      'Early Ohio and Indiana Northwest Territory courthouse country — opened as free soil by the 1787 Northwest Ordinance, drawing our anti-slavery Carolina Quakers north in 1804.',
    imageDocId: 'doc-photo-fountain-courthouse',
    worldWhyItHappened: [
      'Two seismic shifts reshaped American migration between 1787 and 1804: first, Congress enacted the Northwest Ordinance of 1787 banning slavery forever north of the Ohio River; second, Eli Whitney’s 1793 cotton gin triggered an aggressive expansion of plantation slavery across Virginia and the Carolinas.',
      'Across the Atlantic, rising Ulster linen rents and the 1790s United Irish turmoil propelled thousands of northwestern Ulster families from Donegal and Cavan toward Mid-Atlantic ports and Appalachian river valleys.',
    ],
    familyHowAndWhy: [
      'In 1795 Mom’s 4th-great-grandfather Henry P. Leeper — born c. 1770 in County Donegal just 35 miles down the River Erne basin from where Dad’s Hicks ancestors lived in County Cavan! — crossed the Alleghenies from New Jersey with Mary "Polly" Meyers and blazed "tomahawk boundary rights" with his axe into virgin timber at Monongah on the West Fork River.',
      'Nine years later in 1804, Mom’s paternal Pittser–Ratcliff Quaker ancestors made a deliberate moral choice: refusing to raise their children inside North Carolina’s hardening slave system, Chatham County Friends Edom Ratcliff Sr. and Rachel Cashatt packed wagons and trekked across the Appalachians into newly admitted free-state Highland and Clinton Counties, Ohio — putting our maternal branches squarely on free-soil and pro-Union ground sixty years before Fort Sumter.',
    ],
    primaryProof:
      'Dunnington, History of Marion County, W.Va. (1880, Henry P. Leeper’s 1795 Monongah settlement); Hinshaw, Encyclopedia of American Quaker Genealogy (Cane Creek MM, N.C. → Fairfield/Clear Creek MM, Highland Co., Ohio, 1804 certificate of Edom Ratcliff).',
    participants: [
      {
        personId: 'henry-p-leeper',
        roleInEvent: 'County Donegal Immigrant & 1795 Monongah Tomahawk-Right Pioneer',
        branchTag: priv(157),
        detail: 'Born in Ulster downriver from Cavan; blazed 1795 homestead bounds in Marion County, western Virginia.',
      },
      {
        personId: 'edom-ratcliff-sr',
        roleInEvent: '1804 Anti-Slavery Quaker Migrant (Chatham Co., N.C. → Highland Co., Ohio)',
        branchTag: priv(158),
        detail: 'Joined the great Carolina Quaker exodus across the Ohio River so his descendants would live on Northwest Ordinance free soil.',
      },
    ],
  },
  {
    id: 'htl-1812-war-of-1812',
    yearSort: 1813,
    axisYearLabel: '1812',
    yearsSpanLabel: '1812–1815',
    locationLabel: 'Boston Harbor, Cortland Co. (N.Y.) & Kentucky Northwest Frontier',
    eraZoneId: 'era-3-revolution-tambora',
    kind: 'war',
    lenses: ['wars'],
    categoryBadge: 'WAR OF 1812',
    accentHex: '#9C4634',
    headline: 'The War of 1812: British Blockades, Great Lakes Alarms & Kentucky Volunteers',
    stakesBadge: '3 grandfathers mobilized across Kentucky, Upstate New York & Boston Harbor',
    popupHook:
      'When Royal Navy squadrons raided the coast and Tecumseh’s alliance fought on the Northwest border, three pioneer grandfathers mustered in KY, NY & MA.',
    imageUrl: './docs/tree/war-of-1812-battle.jpg',
    imageCaption:
      'War of 1812 volunteer militia — engaging Thomas Coy in Kentucky, Capt. Joel Call Sr. in Cortland County, New York, and Cpl. Jesse Bosworth at Boston Harbor.',
    imageDocId: 'doc-war-1812-plate',
    worldWhyItHappened: [
      'Locked in global struggle against Napoleon, Great Britain impressed thousands of sailors off American merchant ships, blockaded European trade, and backed Indigenous confederacies resisting U.S. expansion in the Old Northwest (Indiana Territory and the Great Lakes).',
      'In June 1812 the United States declared war; by 1814 British veterans burned Washington, D.C., raided coastal New England, and threatened invasion down Lake Champlain and the Niagara frontier.',
    ],
    familyHowAndWhy: [
      'Three pioneer grandfathers on opposite edges of the young republic answered the call. Out in Kentucky — the backbone of William Henry Harrison’s Northwest campaigns that secured Indiana for settlement — Revolutionary veteran’s son Pvt. Thomas Coy marched with the Kentucky volunteer militia before pioneering Decatur County, Indiana.',
      'In the newly cleared hill town of Truxton, Cortland County, New York (south of Lake Ontario’s Sackets Harbor naval base), ox-sled pioneer Capt. Joel Call Sr. commanded a New York frontier militia company; and in autumn 1814, Mayflower descendant Cpl. Jesse Bosworth stood coastal defense duty guarding Boston Harbor in Lt. Col. Thomas Longley’s regiment before moving his own family west to Truxton — where his granddaughter later married Joel Call’s line.',
    ],
    primaryProof:
      'Massachusetts Militia in the War of 1812 (Cpl. Jesse Bosworth, Sept.–Nov. 1814); Cortland Co. N.Y. Militia Commissions (Capt. Joel Call); Kentucky War of 1812 Roster (Pvt. Thomas Coy).',
    participants: [
      {
        personId: 'thomas-coy',
        roleInEvent: 'Private, Kentucky Volunteer Militia (Northwest Theater)',
        branchTag: priv(156),
        detail: 'Served from Kentucky in 1812–15, married Rosanna Warren in Madison Co., Ky. (1817), and settled Decatur Co., Indiana.',
      },
      {
        personId: 'joel-call-sr',
        roleInEvent: 'Captain, Cortland County New York Frontier Militia',
        branchTag: 'Grandma Ruth Muller · Call Line',
        detail: 'Led local militia defense in central New York after hauling his family over winter snow by ox-sled from Colrain, Mass.',
      },
      {
        personId: 'jesse-bosworth',
        roleInEvent: 'Corporal, Defense of Boston Harbor (Autumn 1814)',
        branchTag: 'Grandma Ruth Muller · Buell–Bosworth Line',
        detail: 'Guarded Boston against Royal Navy amphibious raids during the peak 1814 British offensive, then migrated west to Cortland Co., N.Y.',
      },
    ],
  },
  {
    id: 'htl-1816-tambora-summer',
    yearSort: 1816,
    axisYearLabel: '1816',
    yearsSpanLabel: 'April 1815 – 1817',
    locationLabel: 'Stratford / Salisbury (Adirondack Foothills) & Cortland Co., N.Y.',
    eraZoneId: 'era-3-revolution-tambora',
    kind: 'crisis',
    lenses: ['crises'],
    categoryBadge: 'VOLCANIC CLIMATE CRISIS',
    accentHex: '#5B6E7D',
    headline: 'Mount Tambora’s 1816 "Year Without a Summer" Freezes Our 1,400-Foot Hill Farms',
    stakesBadge: 'June 6, 1816 snowstorms · July & August hard frosts · Corn & hay wiped out',
    popupHook:
      'An Indonesian super-volcano turned summer 1816 into June snow and August ice across Jacob Bliss’s Adirondack clearing and the Buell & Call farms, driving families toward the Erie Canal.',
    imageUrl: './docs/tree/tambora-1816-winter.jpg',
    imageCaption:
      '1816 global temperature anomaly after Mount Tambora’s VEI-7 eruption — known across our Upstate New York hill towns as "Eighteen-Hundred-and-Froze-to-Death."',
    imageDocId: 'doc-art-tambora-1816',
    worldWhyItHappened: [
      'In April 1815 Mount Tambora on Sumbawa Island, Indonesia, exploded in the largest volcanic eruption in recorded human history (VEI-7), blasting 150 cubic kilometers of ash and sulfur dioxide into the stratosphere.',
      'By spring 1816 a global sulfate veil dimmed sunlight across North America and Europe: six inches of snow fell across Upstate New York and New England on June 6, lakes iced in July, killer frosts blackened corn in August, oat prices tripled, and America’s first mass wave of farm foreclosures and westward flight followed.',
    ],
    familyHowAndWhy: [
      'Nobody felt 1816 harder than pioneer families above 1,200 feet elevation. Along the 1,400-foot southern rim of the Adirondacks at Stratford and Salisbury, 69-year-old Revolutionary veteran Levi Bliss and his son Jacob Bliss — who had chopped down 100 acres of hardwood wilderness by hand — watched summer frosts kill corn and winter fodder, scraping by on maple sugar, potash sales, and brook trout to keep their young children fed.',
      'Sixty miles southwest on the high hills of Cortland and Madison Counties, the Samuel Buell, Joel Call, and Jesse Bosworth farms suffered the exact same harvest failure — directly prompting the next Buell generation to move down onto the low, frost-moderated Erie Canal plain at Lyons and Syracuse, while Indiana’s newly admitted statehood (Dec. 1816) beckoned Ohio and Kentucky pioneers into the Wabash Valley.',
    ],
    primaryProof:
      'John Homer Bliss, Genealogy of the Bliss Family in America (1881, Stratford/Salisbury pioneer narrative of Jacob Bliss); New York State 1816 Agricultural & Canal Migration Reports.',
    participants: [
      {
        personId: 'jacob-bliss',
        roleInEvent: 'Stratford / Salisbury Adirondack Foothill Pioneer Farmer',
        branchTag: 'Grandpa Charles Hicks · Bliss Line',
        detail: 'Cleared 100 acres on the Fulton/Herkimer timber line and held the family homestead together through the 1816 harvest collapse.',
      },
      {
        personId: 'samuel-buell',
        roleInEvent: 'Central New York Hill Farmer → Erie Canal Generation',
        branchTag: 'Grandma Ruth Muller · Buell Line',
        detail: 'Weathered the 1816 crop failures on New York’s upland ridges before the family anchored along the Erie Canal corridor.',
      },
    ],
  },
  {
    id: 'htl-1825-erie-canal-wabash-duden',
    yearSort: 1829,
    axisYearLabel: '1825',
    yearsSpanLabel: '1825–1837',
    locationLabel: 'Erie Canal (Syracuse/Lyons), Wabash River (Lafayette) & Missouri Rhineland',
    eraZoneId: 'era-4-canals-famine-1848',
    kind: 'migration',
    lenses: ['crises'],
    categoryBadge: 'CANALS & NEW FRONTIERS',
    accentHex: '#466B5E',
    headline: '1825: The Erie Canal Opens, Lafayette Is Platted on the Wabash & Missouri’s "Rhineland" Begins',
    stakesBadge: 'Oct. 1825 Erie Canal · May 1825 Lafayette platted · 1837 Ladbergen → Missouri',
    popupHook:
      'Within one decade, three transportation revolutions created the exact three hubs — Syracuse, Lafayette, and the Missouri River bluffs — where our entire modern family would unite.',
    imageUrl: './docs/tree/syracuse-clinton-square-1900.jpg',
    imageCaption:
      'Clinton Square on the Erie Canal in downtown Syracuse — opened in October 1825, transforming Onondaga, Wayne, and Herkimer Counties just as Lafayette was platted on the Wabash.',
    imageDocId: 'doc-syracuse-clinton-square',
    worldWhyItHappened: [
      'In October 1825 Governor DeWitt Clinton’s 363-mile Erie Canal connected the Hudson River to the Great Lakes, slashing freight costs by 90% and turning Syracuse and Lyons into booming inland ports.',
      'That exact same spring (May 1825), Wabash riverboat trader William Digby platted Lafayette, Indiana, at the head of steamboat navigation; four years later in Germany, Gottfried Duden published his famous 1829 Report on a Journey to the Western States of North America, describing the limestone bluffs of Warren and Franklin Counties, Missouri, as a new Rhine Valley waiting for Westphalian farmers.',
    ],
    familyHowAndWhy: [
      'Every branch of our family followed these new water highways. In Upstate New York, the Erie Canal drew our Buell, Muller, Spencer, Jutton, and Teeple families into Lyons, Fonda, and Syracuse while giving Salisbury’s Adirondack lumber mills a market.',
      priv(159),
    ],
    primaryProof:
      '1825 Tippecanoe/Lafayette Plat; Erie Canal Weighlock & Wayne/Onondaga Census Rolls; Kamphoefner, The Westfalians: From Germany to Missouri (1837 Ladbergen migration to Warren Co., Mo.).',
    participants: [
      {
        personId: 'william-heinrich-schroer',
        roleInEvent: '1837 Westphalian Pioneer of Warren County, Missouri',
        branchTag: priv(160),
        detail: 'Emigrated from Tecklenburg/Westphalia in the earliest Duden-era wave to help plant the German Evangelical community at Pinckney & Holstein, Mo.',
      },
      {
        personId: 'clara-buell',
        roleInEvent: 'Erie Canal Generation of Lyons, Wayne Co., N.Y.',
        branchTag: 'Grandma Ruth Muller · Muller–Call–Buell Line',
        detail: 'Raised at the Erie Canal lock town of Lyons where New England Mayflower lines met Rhineland German immigrant Peter Muller’s family.',
      },
    ],
  },
  {
    id: 'htl-1848-irish-famine-cavan',
    yearSort: 1849,
    axisYearLabel: '1849',
    yearsSpanLabel: '1845–1851',
    locationLabel: 'Drumbullion & Killashandra, Co. Cavan → Liverpool → Castle Garden → Salisbury, N.Y.',
    eraZoneId: 'era-4-canals-famine-1848',
    kind: 'crisis',
    lenses: ['crises'],
    categoryBadge: 'AN GORTA MÓR · GREAT FAMINE',
    accentHex: '#3B6E52',
    headline: 'The Great Irish Potato Famine in County Cavan, A March 15, 1849 Wedding & Liverpool Packets',
    stakesBadge: 'County Cavan lost ~30% of its people (243,158 → 174,064) · Ship Kate Hunter (Jan. 10, 1849)',
    popupHook:
      'As blight hollowed out Killashandra Parish, four Cavan Hicks brothers refused the workhouse — wedding Mary Anne Cassidy on March 15, 1849 and sailing Liverpool packets to New York.',
    imageUrl: './docs/tree/irish-famine-emigrants.jpg',
    imageCaption:
      'Emigrants departing rural Ireland in 1849 — the exact famine year James B. Hicks landed in New York on the Kate Hunter (Jan. 10, 1849) and Robert Hicks Sr. married Mary Anne Cassidy in Killashandra (March 15, 1849).',
    imageDocId: 'doc-irish-famine-1849',
    worldWhyItHappened: [
      'Arriving in autumn 1845, the water-mold blight Phytophthora infestans rotted Ireland’s subsistence potato harvest across four consecutive seasons (1845, 1846, "Black ’47," and the devastating relapse of 1848–49) while absentee grain exports and punitive Poor Law evictions stripped smallholders of everything.',
      'Across Ireland one million people died of starvation and typhus and over 1.5 million boarded emigrant ships; inland Ulster’s County Cavan saw its population plummet by 69,094 souls (nearly 30%) in a single decade.',
    ],
    familyHowAndWhy: [
      'The 1841 Census of Ireland captures cartmaker Richard Hix, wife Ann, and sons living in Houses 22–25 of Drumbullion Townland, Killashandra Parish, County Cavan — small Protestant tenant artisans and flax/oat smallholders suddenly surrounded by collapsing local markets, typhus fever, and crushing famine poor-rates by 1848.',
      'They organized a classic chain migration to save the family: eldest brother James B. Hicks sailed from Liverpool aboard the packet ship Kate Hunter, landing at New York on January 10, 1849 to scout work in the Adirondack foothill tanneries and sawmills of Stratford/Salisbury. Two months later on March 15, 1849, 26-year-old Robert Hicks Sr. married Drumconlester’s Mary Anne Cassidy at Killashandra Parish Church, welcomed baby Christopher, and crossed via Liverpool and Castle Garden to reunite the four brothers (James, Robert, William, and Samuel) on Herkimer/Fulton County soil.',
    ],
    primaryProof:
      '1841 Census of Ireland, Drumbullion, Killashandra Parish, Co. Cavan (NAI); NARA M237 Passenger Manifest of Ship Kate Hunter (Jan. 10, 1849, James Hicks); Killashandra Civil Marriage Register (March 15, 1849, Robert Hicks & Mary Anne Cassidy).',
    participants: [
      {
        personId: 'robert-hicks-sr',
        roleInEvent: '1849 Killashandra Groom & Famine-Era Emigrant to Stratford/Salisbury',
        branchTag: 'Direct Paternal Hicks Line',
        detail: 'Married Mary Anne Cassidy on March 15, 1849 at the height of the Cavan famine crisis and crossed with infant Christopher to Upstate New York.',
      },
      {
        personId: 'mary-cassidy',
        roleInEvent: 'Drumconlester Bride Who Carried Infant Christopher Across the Atlantic',
        branchTag: 'Direct Paternal Hicks Line',
        detail: 'Daughter of William Cassidy; braved Liverpool steerage and pioneer Stratford winters before her early death in 1861.',
      },
      {
        personId: 'james-b-hicks',
        roleInEvent: 'Advance Scout Brother Aboard Ship Kate Hunter (Landed Jan. 10, 1849)',
        branchTag: 'Paternal Hicks Line',
        detail: 'First of the Cavan brothers documented stepping off a Liverpool packet at New York Harbor to establish the Stratford/Salisbury foothold.',
      },
      {
        personId: 'richard-hicks',
        roleInEvent: 'Drumbullion Cartmaker Patriarch Seeing Four Sons Across the Sea',
        branchTag: 'Paternal Hicks Line',
        detail: 'Recorded in 1841 Drumbullion House 24 building carts before the Great Famine scattered Killashandra’s young generation across the ocean.',
      },
      {
        personId: 'christopher-hicks',
        roleInEvent: 'Infant Crossing Survivor → Founder of Salisbury Center General Store',
        branchTag: 'Direct Paternal Hicks Line',
        detail: 'Survived an infant Atlantic crossing around 1850–51 and grew up to become Salisbury’s beloved merchant and Town Clerk.',
      },
    ],
  },
  {
    id: 'htl-1848-german-revolutions-cholera',
    yearSort: 1849.5,
    axisYearLabel: '1848',
    yearsSpanLabel: '1848–1849',
    locationLabel: 'Hille (Westphalia) & Lippe-Detmold → Bremen → New Orleans → Missouri River',
    eraZoneId: 'era-4-canals-famine-1848',
    kind: 'crisis',
    lenses: ['crises', 'crossed'],
    categoryBadge: '1848 EXODUS & 1849 CHOLERA',
    accentHex: '#8C6833',
    headline: 'Europe’s 1848 Upheavals, Bremen Steerage & The July 1849 Missouri River Cholera Tragedy',
    stakesBadge: 'Feb. 11, 1848 New Orleans landing · 4 German branches on one 10-mi river bend',
    popupHook:
      'Christian Gerding landed from Bremen in Feb. 1848 just before the 1849 cholera pandemic swept Missouri steamboats and orphaned the young Biesemeier boys across the river.',
    imageUrl: './docs/tree/missouri-rhineland-hermann.jpg',
    imageCaption:
      priv(161),
    imageDocId: 'doc-missouri-rhineland',
    worldWhyItHappened: [
      'Across Prussia, Minden-Ravensberg (Westphalia), and the Principality of Lippe-Detmold, the collapse of domestic hand-linen spinning under British factory competition, partible inheritance pressures, Prussian military conscription, and the Revolutions of 1848 triggered a massive emigration wave out of Bremen.',
      'Steaming up the Mississippi from New Orleans in 1848–49, emigrants collided directly with the global 1849 Asiatic Cholera Pandemic — which killed a tenth of St. Louis and devastated river towns along the lower Missouri.',
    ],
    familyHowAndWhy: [
      'Twenty-year-old Christian Heinrich Gerding of Hille (Minden, Westphalia) sailed from Bremen and stepped ashore at New Orleans on February 11, 1848 — thirteen days before revolution toppled the French king and ignited barricades across Germany — steaming upriver to clear timber on the south bank of the Missouri in Boeuf Township / New Haven, Franklin County.',
      'Directly across the ten-mile Missouri River bend on the north bank at Pinckney, Warren County, Lippe-Detmold immigrants Christian Friedrich Biesemeier and Wilhelmine walked straight into the July 1849 cholera outbreak: cholera struck their pioneer cabin, orphaning seven-year-old Conrad and two-year-old toddler Christian Ernst Biesemeier (raised by their German Evangelical neighbors, the Schroers and Dieckmanns, eighty years before their descendants united with the Gerdings in New Franklin).',
    ],
    primaryProof:
      'New Orleans Passenger Manifest (Feb. 11, 1848, Christian Gerding from Bremen); Lippe Emigration Archives & Pinckney/Holstein Warren Co. Mo. Evangelical Parish & Probate Records (July 1849 Biesemeier cholera deaths).',
    participants: [
      {
        personId: 'christian-gerding',
        roleInEvent: 'Feb. 1848 Westphalian Emigrant to Boeuf Twp., Franklin Co., Mo.',
        branchTag: priv(162),
        detail: 'Sailed from Hille via Bremen and New Orleans (Feb. 11, 1848), weathered the 1849 river cholera summer, and married fellow Westphalian Louise Keisker.',
      },
      {
        personId: 'christian-ernst-biesemeier',
        roleInEvent: '2-Year-Old Orphan Survivor of the July 1849 Pinckney Cholera Outbreak',
        branchTag: priv(163),
        detail: 'Born in Hummerbruch, Lippe-Detmold (1847); survived the 1849 Warren County cholera tragedy that claimed his parents and later founded the New Franklin Biesemeyer farmstead.',
      },
      {
        personId: 'conrad-biesemeier-5th-iowa',
        roleInEvent: '7-Year-Old Cholera Orphan → Future 4-Year Union Cavalry Corporal',
        branchTag: priv(163),
        detail: 'Helped his orphaned younger brothers survive on the Missouri frontier before riding four years in the 5th Iowa Union Cavalry.',
      },
      {
        personId: 'heinrich-wilhelm-dieckmann',
        roleInEvent: 'Westphalian Neighbor on the Marthasville / Warren Co. Bluff',
        branchTag: priv(164),
        detail: 'Part of the tight-knit four-family Westphalian/Lippe circle straddling one bend of the lower Missouri River.',
      },
    ],
  },
  {
    id: 'htl-1861-civil-war-union',
    yearSort: 1862.5,
    axisYearLabel: '1861',
    yearsSpanLabel: '1861–1865',
    locationLabel: 'NY · MI · IN · OH · Divided Border States KY, W.Va. & MO · IA',
    eraZoneId: 'era-5-civil-war-rails',
    kind: 'war',
    lenses: ['wars'],
    categoryBadge: '100% UNION · 47 KIN · 0 CSA',
    accentHex: '#224B7D',
    headline: 'The American Civil War — 47 Direct, Brother & First-Cousin Union Servicemen (and 0 Confederates) Across 8 States',
    stakesBadge: '47 Uniformed Union Kin (+1 Draft & +7 2nd Cousins) · 0 Confederate · 8 Gold-Star Wartime Dead',
    popupHook:
      'A search for every brother, stepbrother, uncle, and male first cousin across Free and divided Border States has found 47 uniformed Union servicemen (+7 second cousins) and no Confederates so far.',
    imageUrl: './docs/tree/civil-war-16th-ny-artillery.jpg',
    imageCaption:
      'Union volunteer artilleryman — representing 47 verified direct, brother, uncle, and first-cousin Union soldiers & sailors (plus 7 second cousins and 0 Confederates) across NY, MI, IN, OH, KY, W.Va., MO, and IA.',
    imageDocId: 'doc-civil-war-16th-ny',
    showCivilWarUnionBreakdown: true,
    worldWhyItHappened: [
      'When eleven Southern slaveholding states seceded after Abraham Lincoln’s election and fired on Fort Sumter in April 1861, the survival of the United States and the fate of four million enslaved people hung on whether the free states could hold the strategic Border States — Maryland, western Virginia, Kentucky, and Missouri.',
      'Inside those Border States, the war was an intimate neighborhood struggle that regularly split brothers and cousins onto opposite sides: Confederate raiders burned B&O Railroad bridges in western Virginia, Confederate armies invaded Kentucky, and bushwhackers terrorized pro-Union German farmsteads along the Missouri River.',
    ],
    familyHowAndWhy: [
      'Checking not only direct grandfathers but every brother, stepbrother, brother-in-law, uncle, and male first cousin across the tree has found 47 uniformed Union servicemen (plus July 1863 Union draft registrant Robert Hicks Sr. and 7 verified second-cousin Union soldiers) and no Confederates so far. A few of these men still need a record tying the soldier to the family. On the paternal New York & New England side (15 uniformed + 1 draft), Cavan immigrant Pvt. James B. Hicks (16th N.Y. Heavy Art.), Lt. Samuel L. Bliss, and Seaman Jesse M. Buell (U.S. Navy) stood alongside Sarah Dockstader Bliss’s three brothers — Gold-Star Pvt. Daniel Doxtader (36th Ind., d. Nashville 1862), Deep Bottom amputee Pvt. Philander Doxtader (115th N.Y.), and Shiloh survivor Sgt. Albert Doxtader — plus Henry DeWitt Call’s six Purinton first cousins, including 1st Lt. Alfred B. Purinton (4th Mich. Cav., present at the May 10, 1865 capture of Confederate President Jefferson Davis) and Pvts. Thomas & Oscar Purinton, who served in the exact same 6th West Virginia Union Infantry as maternal ancestor Capt. Samuel Holt!',
      'Across Indiana, Ohio, and the slaveholding Border States of Kentucky, West Virginia, and Missouri, free-soil Quaker, upland mountaineer, and German "Forty-Eighter" convictions show in every soldier found so far (32 uniformed Union kin, 0 Confederate): Vicksburg martyr Pvt. Adam Ferrell (34th Ind.), Pvt. John A. Pittser (60th Ohio), Pvt. John B. Kimbrell (14th Ky. Cav.) and his brother Cpl. David B. Kimbrell (8th Ky. Inf., Lookout Mountain), Capt. Samuel Holt (6th & 17th W.Va. Inf.) with 14 McGee, Gandy, Howard, Hartley, Orr, Stutler, Upton & Cochran brothers and cousins (including Andersonville martyr Pvt. Joseph N. Stutler), and in Missouri/Iowa Pvt. Christian H. Gerding (54th Enrolled Mo. Militia), Cpl. Conrad Biesemeier & Gold-Star brother Pvt. Friedrich Christian Biesemeier (5th Iowa Cav., DOW Jan. 1865), Cpl. August Altheide (4th Mo. Cav., Pea Ridge), and Pvt. Herman Lefholz (49th Mo. Inf.).',
    ],
    primaryProof:
      'NARA CMSR & Pension Files; Official AG Rosters of NY, MI, IN (Terrell), OH, KY (Speed), W.Va., MO & IA (5th Iowa Cav.): 47 verified immediate-kin Union servicemen (+1 Union draftee, +7 2nd cousins), 0 CSA/MSG.',
    participants: [
      {
        personId: 'capt-samuel-holt',
        roleInEvent: 'Union Captain, 6th & Co. I, 17th West Virginia Infantry (1861–65)',
        branchTag: priv(165),
        detail: 'Guarded vital B&O Railroad viaducts in breakaway pro-Union western Virginia, rose to Captain, married Maria McGee on Jan. 1865 winter leave, and mustered out June 30, 1865.',
      },
      {
        personId: 'christian-gerding',
        roleInEvent: 'Union Private, Co. I, 54th Enrolled Missouri Militia (Franklin Co.)',
        branchTag: priv(166),
        detail: 'Enrolled Aug. 15, 1862 at Washington, Mo., defending Missouri River landings and Pacific Railroad bridges against Confederate raids including Price’s 1864 invasion.',
      },
      {
        personId: 'conrad-biesemeier-5th-iowa',
        roleInEvent: '4-Year Veteran Union Corporal, Co. D, 5th Iowa Cavalry ("Curtis Horse")',
        branchTag: priv(167),
        detail: 'Campaigned from Fort Donelson through Tennessee and Georgia (1861–65), while younger brother Pvt. Friedrich Christian Biesemeier died of Union combat wounds in 1865.',
      },
      {
        personId: 'james-b-hicks',
        roleInEvent: '50-Year-Old Irish Immigrant Private, 16th N.Y. Heavy Artillery',
        branchTag: 'Dad Bob Hicks · Hicks Line',
        detail: 'Served in Virginia trenches and stormed Confederate Fort Fisher, N.C. (Jan. 1865), protecting the last coastal lifeline of Wilmington.',
      },
      {
        personId: 'samuel-l-bliss',
        roleInEvent: 'Lieutenant, New York State Militia (Salisbury, Herkimer Co.)',
        branchTag: 'Dad Bob Hicks · Bliss Line',
        detail: 'Held militia commission in Herkimer County during the Union mobilization before 13 terms as Salisbury Highway Commissioner.',
      },
      {
        personId: 'robert-hicks-sr',
        roleInEvent: 'July 1863 Union Civil War Draft Roll Registrant (Stratford, N.Y.)',
        branchTag: 'Dad Bob Hicks · Hicks Line',
        detail: 'Registered at age 42 in the 20th N.Y. Congressional District Union Draft while raising young Christopher and Robert H. Hicks.',
      },
    ],
  },
  {
    id: 'htl-1864-vicksburg-andersonville-petersburg',
    yearSort: 1864.5,
    axisYearLabel: '1864',
    yearsSpanLabel: 'July 1863 – Jan. 1865',
    locationLabel: 'Vicksburg (Miss.) & Petersburg Trenches (Va.)',
    eraZoneId: 'era-5-civil-war-rails',
    kind: 'war',
    lenses: ['wars', 'crossed'],
    categoryBadge: 'TRENCHES & SACRIFICE',
    accentHex: '#1E466E',
    headline: 'Death at Vicksburg & Parallel Union Trenches at Petersburg',
    stakesBadge: 'July 26, 1863 Vicksburg sacrifice · 2 branches side by side at Petersburg',
    popupHook:
      'Adam Ferrell died winning the Mississippi at Vicksburg; a Kentucky family named its 1865 baby Ulysses Grant; and two unaware branches fought side by side at Petersburg.',
    imageUrl: './docs/tree/summary-art/cp-1864-petersburg-trenches.jpg',
    imageCaption:
      'Summer 1864 Siege of Petersburg, Virginia — where Cavan immigrant Pvt. James B. Hicks (16th N.Y.) and Hoosier/Ohio soldier Pvt. John Andrew Pittser (60th Ohio) held adjacent Union sectors 106 years before their branches married.',
    imageDocId: 'doc-art-cp-1864-petersburg',
    worldWhyItHappened: [
      'After Grant split the Confederacy by capturing Vicksburg on July 4, 1863, the war’s final eighteen months ground into industrial trench warfare outside Petersburg, Virginia, and catastrophic mortality inside overcrowded prisons after prisoner exchanges broke down — above all Camp Sumter at Andersonville, Georgia, where nearly 13,000 of 45,000 Union prisoners died of starvation and dysentery.',
    ],
    familyHowAndWhy: [
      'Three family stories unfolded during those months. At Vicksburg, Mississippi, young Indiana father Pvt. Adam Ferrell (Co. H, 34th Indiana Infantry) died in Union service on July 26, 1863 — twenty-two days after Vicksburg fell — leaving widow Betsey Coy and young daughter Nancy Jane Ferrell behind as he was laid in Vicksburg National Cemetery.',
      privFix(168, [
        'In Georgia, Kentucky Union soldier Pvt. John B. Kimbrell (14th & 4th Ky. Inf.) was captured and endured the open stockade hell of Andersonville Prison; walking home gaunt to Kentucky in 1865, he and Tempa Curtis named their newborn son born July 12, 1865 Ulysses Grant Kimbrell!',
        'In Kentucky, Pvt. John B. Kimbrell served with the 14th Kentucky Cavalry until September 1863. He is probably the John who, with Tempa Curtis, named a son born July 12, 1865 Ulysses Grant Kimbrell.',
      ]),
    ],
    primaryProof:
      'Vicksburg National Cemetery Roll (Pvt. Adam Ferrell, d. July 26, 1863); 1890 Veterans Schedule, Powell Co., Ky. (John B. Kimbrell); Official Records Series I Vol. XL (Petersburg 1864: 60th Ohio & 16th N.Y. Heavy Art.).',
    participants: [
      {
        personId: 'pvt-adam-ferrell',
        roleInEvent: 'Died in Union Service at Vicksburg, Miss. (July 26, 1863)',
        branchTag: priv(169),
        detail: 'Marched through Champion Hill and the 47-day Siege of Vicksburg with Co. H, 34th Indiana Infantry; buried at Vicksburg National Cemetery.',
      },
      {
        personId: 'john-b-kimbrell',
        roleInEvent: 'Private, Co. D, 14th Kentucky Cavalry (1862–1863)',
        branchTag: priv(170),
        detail: 'Served from Aug. 15, 1862 to Sept. 16, 1863. Probably the John who named his July 1865 son Ulysses Grant Kimbrell.',
      },
      {
        personId: 'john-andrew-pittser',
        roleInEvent: '20-Year-Old Trench Rifleman at Wilderness, Cold Harbor & Petersburg (60th Ohio)',
        branchTag: priv(171),
        detail: 'Fought adjacent to the 16th N.Y. sector at Petersburg in 1864, then came home to marry Vicksburg martyr Adam Ferrell’s daughter Nancy Jane in 1869.',
      },
      {
        personId: 'james-b-hicks',
        roleInEvent: 'Heavy Artilleryman at Bermuda Hundred, Petersburg & Fort Fisher (16th N.Y.)',
        branchTag: 'Dad Bob Hicks · Hicks Line',
        detail: 'Held the Army of the James siege lines beside Burnside’s IX Corps in 1864 before storming Fort Fisher in January 1865.',
      },
    ],
  },
  {
    id: 'htl-1885-katy-railroad-general-store',
    yearSort: 1889,
    axisYearLabel: '1889',
    yearsSpanLabel: '1873–1905',
    locationLabel: 'Salisbury Center (N.Y.), Selma & Wingate (Ind.) & New Franklin "Katy" Rail Hub (Mo.)',
    eraZoneId: 'era-5-civil-war-rails',
    kind: 'migration',
    lenses: ['crises'],
    categoryBadge: 'RAILROAD & TOWN BOOM',
    accentHex: '#5C6B4D',
    headline: 'Gilded-Age Railroads Rewire Our Geography: Katy Division Hubs, Hoosier Pikes & Salisbury Store',
    stakesBadge: '1889 Salisbury Store & Town Clerk · 1890s MKT "Katy" Rail Junction at New Franklin',
    popupHook:
      'Railroad junctions pulled four German river-bluff families together at New Franklin, Mo., brought Union veterans onto Indiana farms, and drew our Hicks line toward Syracuse.',
    imageUrl: './docs/tree/ai-salisbury-center-1889.jpg',
    imageCaption:
      'Christopher Hicks’s general store and post-road corner in Salisbury Center, Herkimer County, New York (c. 1889–1893), before the next generation rode the New York Central into Syracuse.',
    imageDocId: 'doc-ai-salisbury-1889',
    worldWhyItHappened: [
      'Between 1870 and 1900 America’s rail network quadrupled, shifting economic gravity overnight away from isolated river landings and mountain lumber hamlets toward railroad division points, county-seat grain elevators, and industrial cities.',
    ],
    familyHowAndWhy: [
      'Every branch moved along the new steel rails. In Missouri, when the Missouri-Kansas-Texas ("Katy") Railroad built its major Missouri River bridge and division yards at Boonville and New Franklin in the early 1890s, both the Gerding–Dickmann and Biesemeyer–Schroer families moved upriver from Franklin and Warren Counties into Howard County — placing their farms in the same New Franklin parish (Immanuel Evangelical Church).',
      'In Indiana, Union Capt. Samuel Holt moved from West Virginia rail lines to rich Delaware County farmland at Selma while the Kimbrell and Pittser families converged on Montgomery and Fountain County rail depots at Wingate and Hillsboro. And in Upstate New York, famine infant Christopher Hicks rose to run Salisbury Center’s general store and serve as Town Clerk (marrying Mayflower/Bliss descendant Ina Bliss in 1889) just before industrial Syracuse drew their son Seward Bliss Hicks onto the New York Central line.',
    ],
    primaryProof:
      'Hardin, History of Herkimer County, N.Y. (1893 biographical sketch of merchant & Town Clerk Christopher Hicks); 1900 Federal Censuses of Howard Co., Mo., Delaware/Montgomery Co., Ind. & Herkimer/Onondaga Co., N.Y.',
    participants: [
      {
        personId: 'christopher-hicks',
        roleInEvent: 'Salisbury Center General Merchant & Town Clerk (1880s–1910s)',
        branchTag: 'Dad Bob Hicks · Hicks Line',
        detail: 'United our 1849 Irish Famine Hicks immigrants with our 1620/1638 New England Bliss line by marrying Ina A. Bliss on March 24, 1889.',
      },
      {
        personId: 'john-r-gerding',
        roleInEvent: 'Howard County Farm Patriarch in the New Franklin Katy Rail Corridor',
        branchTag: priv(166),
        detail: 'Anchored the move from the lower Missouri River bluffs up the Katy Railroad corridor to New Franklin and Boonville.',
      },
    ],
  },
  {
    id: 'htl-1918-wwi-influenza',
    yearSort: 1918,
    axisYearLabel: '1918',
    yearsSpanLabel: '1917–1921',
    locationLabel: 'Syracuse (N.Y.), Wingate & Hillsboro (Ind.) & New Franklin (Mo.)',
    eraZoneId: 'era-6-world-wars-radar',
    kind: 'war',
    lenses: ['wars', 'crises'],
    categoryBadge: 'WWI & 1918 FLU PANDEMIC',
    accentHex: '#7A5448',
    headline: 'World War I Selective Service, The 1918 Influenza Pandemic & Three Wartime-Era Weddings',
    stakesBadge: 'June 5, 1917 First WWI Draft · 675,000 U.S. flu deaths · Charles & Ruth born 1920',
    popupHook:
      'Seward Hicks registered in America’s very first WWI draft (June 1917) and married Abbie Teeple in Syracuse months before the deadly October 1918 flu wave hit Onondaga County.',
    imageUrl: './docs/tree/flu-pandemic-1918.jpg',
    imageCaption:
      'Emergency military influenza ward in autumn 1918 — peaking across Syracuse and Midwest rail lines just months after Seward Hicks and Abbie Teeple wed on June 15, 1918.',
    imageDocId: 'doc-art-1918-flu',
    worldWhyItHappened: [
      'When the United States entered World War I in April 1917, Congress enacted the Selective Service Act requiring every man aged 21–30 to register on June 5, 1917, mobilizing four million doughboys and running war-production factories and Midwest grain farms flat-out.',
      'Troop trains and Atlantic transports inadvertently accelerated the lethal autumn 1918 second wave of H1N1 Influenza, killing 675,000 Americans — disproportionately healthy young adults aged 20 to 35 — before the 1920–21 postwar farm price crash hit rural counties.',
    ],
    familyHowAndWhy: [
      'Having just turned 21, great-grandfather Seward Bliss Hicks stood in America’s inaugural WWI draft registration in Syracuse on June 5, 1917, while out in Howard County, Missouri, John Rudolph Gerding Sr. and Simon F. Biesemeyer registered on the 1918 draft rolls while producing wartime grain and livestock under Herbert Hoover’s Food Administration push.',
      'On June 15, 1918, Seward Hicks married Abbie Wood Teeple in wartime Syracuse just twelve weeks before the October 1918 flu wave shut Syracuse’s theaters, churches, and streetcar windows. Both the Hicks–Teeple and neighboring Muller–Call households survived the pandemic to welcome Charles Robert Hicks (April 1920) and Ruth Frances Muller (Oct. 1920) — who grew up to become classmates and Dracova ’38 drama club peers at Onondaga Valley Academy — while in Indiana, teenage newlyweds Mart Kimbrell and Florence Pittser (wed Dec. 18, 1920) weathered the 1921 agricultural collapse in Montgomery County.',
    ],
    primaryProof:
      'U.S. WWI Selective Service Draft Registration Cards (June 5, 1917 Syracuse card of Seward Bliss Hicks; Sept. 1918 Howard Co. Mo. cards); June 15, 1918 Syracuse Marriage Record; Dec. 18, 1920 Indiana Marriage Register.',
    participants: [
      {
        personId: 'seward-hicks',
        roleInEvent: 'June 5, 1917 First WWI Draft Cohort & June 1918 Syracuse Groom',
        branchTag: 'Dad Bob Hicks · Hicks Line',
        detail: 'Registered in the nation’s first WWI draft call in Syracuse and married Abbie Teeple just ahead of the autumn 1918 flu wave.',
      },
      {
        personId: 'abbie-teeple',
        roleInEvent: '1918 Wartime Syracuse Bride & 1950 McLennan Ave. Matriarch',
        branchTag: 'Dad Bob Hicks · Teeple Line',
        detail: 'Carried the family through the 1918 pandemic, the Great Depression, and 221 McLennan Ave. into the postwar era (verified living with Seward on the April 1950 Census!).',
      },
      {
        personId: 'mart-kimbrell',
        roleInEvent: '1920 Montgomery County Farm Groom Entering the Post-WWI Farm Slump',
        branchTag: priv(172),
        detail: 'Married Florence Pittser at Wingate/Fountain Co. on Dec. 18, 1920 and worked Indiana farms and Lafayette shops through the 1920s–30s.',
      },
      {
        personId: 'john-r-gerding',
        roleInEvent: '1918 WWI Draft Registrant & Missouri Wartime Grain Producer',
        branchTag: priv(166),
        detail: 'Registered with the Howard County Local Board while sustaining central Missouri farm output during WWI.',
      },
    ],
  },
  {
    id: 'htl-1944-wwii-four-grandfathers',
    yearSort: 1944,
    axisYearLabel: '1944',
    yearsSpanLabel: '1941–1947',
    locationLabel: 'Pacific Navy Fleet, Occupied Japan, U.S. Army & Secret Kodak VT Fuze Lab (N.Y.)',
    eraZoneId: 'era-6-world-wars-radar',
    kind: 'war',
    lenses: ['wars'],
    categoryBadge: 'WORLD WAR II · 4 GRANDFATHERS',
    accentHex: '#2F5E59',
    headline: 'World War II Across Every Branch: Pacific Navy, Occupied Japan & The Secret Radar Proximity Fuze',
    stakesBadge: 'All 4 modern grandfathers in WWII service · Top-Secret Mark 53 VT Fuze (20,000 Gs)',
    popupHook:
      'Leroy Gerding sailed in the U.S. Navy, Les Kimbrell deployed with the U.S. Army to Japan, Woody served in the U.S. Army, and Charles Hicks perfected the top-secret radar proximity shell.',
    imageUrl: './docs/tree/wwii-tokyo-bay-1945.jpg',
    imageCaption:
      'Tokyo Bay, September 2, 1945 — linking U.S. Navy sailor Leroy G. Gerding, U.S. Army soldiers Les Kimbrell (Japan) & Ronald H. Woody, and Naval Ordnance VT Proximity Fuze statistician Charles R. Hicks.',
    imageDocId: 'doc-wwii-tokyo-bay',
    worldWhyItHappened: [
      'After the December 7, 1941 attack on Pearl Harbor plunged the United States into a two-ocean global war, Allied survival against German V-1 buzz bombs in Europe and mass kamikaze attacks in the Pacific depended not only on 16 million service members in uniform, but also on the war’s second-most-secret weapons project after the Manhattan Project: the VT (Variable Time) Radio-Proximity Artillery Fuze.',
    ],
    familyHowAndWhy: [
      'All four grandfathers of the modern Hicks–Kimbrell–Gerding–Woody tree served the WWII mobilization directly. Out of Boonville, Missouri (Class of ’41), Seaman Leroy George Gerding went to sea in the U.S. Navy (1942–46). Out of Lafayette Jeff High School (Class of ’45), Leslie M. "Les" Kimbrell deployed across the Pacific with the U.S. Army and served on the ground in Occupied Japan. Out of Raytown High School (Class of ’45 "King of Sports"), Ronald Harold "Woody" Woody enlisted in the U.S. Army (1945–47).',
      'And in New York, Syracuse math/physics honors graduate Charles Robert Hicks (who had married his 1938 Onondaga Valley Academy classmate Ruth Muller in June 1942) was recruited into Eastman Kodak’s classified Naval Ordnance Division. Because firing a test shell destroyed it, Charles designed pioneering statistical acceptance-sampling experiments to ensure miniature glass vacuum-tube Doppler radar transmitters inside Mark 53 naval shells survived 20,000 Gs of cannon acceleration — turning U.S. Navy 5-inch anti-aircraft fire 500% more lethal in the Pacific fleet where Leroy Gerding sailed!',
    ],
    primaryProof:
      'U.S. Naval Ordnance VT Proximity Fuze Quality-Control Citation & ASQC Fellow Biography of Dr. Charles R. Hicks; WWII U.S. Navy Service Record of Leroy G. Gerding; WWII U.S. Army Records of Leslie M. Kimbrell (Japan) & Ronald H. Woody.',
    participants: [
      {
        personId: 'charles-hicks',
        roleInEvent: 'Naval Ordnance Statistical Engineer · Top-Secret Mark 53 VT Proximity Fuze',
        branchTag: 'Paternal Hicks Grandfather',
        detail: 'Designed destructive-test statistical quality control at Kodak’s Naval Ordnance Division (1942–45) for radar-triggered anti-aircraft shells.',
      },
      {
        personId: 'les-kimbrell',
        roleInEvent: 'United States Army · Pacific Deployment & Allied Occupation of Japan',
        branchTag: 'Maternal Kimbrell Grandfather',
        detail: 'Served in Japan at war’s end (1945–46), returning to Lafayette to marry Jane Holt and earn his GI Bill Mechanical Engineering degree at Purdue.',
      },
      {
        personId: 'leroy-gerding',
        roleInEvent: 'United States Navy Seaman (1942–1946)',
        branchTag: 'Paternal Gerding Grandfather',
        detail: priv(173),
      },
      {
        personId: 'ronald-h-woody',
        roleInEvent: 'United States Army Active Service (1945–1947)',
        branchTag: 'Maternal Woody–Gerding Grandfather',
        detail: 'Enlisted straight out of Raytown High School (1945) for two years of U.S. Army service before founding Woody’s Carpets in Raytown.',
      },
    ],
  },
  {
    id: priv(174),
    yearSort: 1953,
    axisYearLabel: '1953',
    yearsSpanLabel: '1953–1976',
    locationLabel: 'Purdue University & Lafayette, Indiana (Wabash Valley)',
    eraZoneId: 'era-7-modern-horizons',
    kind: 'crossed',
    lenses: ['crossed'],
    categoryBadge: 'GI BILL & 1953 CONVERGENCE',
    accentHex: '#8E5B3A',
    headline: '1953: The GI Bill Engineering Boom Puts Both Fathers on Purdue’s Campus 17 Years Before the Wedding',
    stakesBadge: priv(175),
    popupHook:
      'In the exact Korean War armistice year of 1953, GI Bill senior Les Kimbrell graduated Purdue Engineering just as Prof. Charles Hicks arrived from Syracuse to join Purdue’s faculty.',
    imageUrl: './docs/tree/purdue-university-hall.jpg',
    imageCaption:
      'Purdue University in West Lafayette — where WWII veteran Les Kimbrell earned his B.S.M.E. in 1953 in the exact year WWII statistician Dr. Charles R. Hicks joined the faculty.',
    imageDocId: 'doc-purdue-arch',
    worldWhyItHappened: [
      'Powered by the Servicemen’s Readjustment Act (the GI Bill) and Cold War aerospace and manufacturing investment at the close of the Korean War (1953), Midwest land-grant engineering universities like Purdue doubled in scale, recruiting top wartime scientists and training returning veterans side by side.',
    ],
    familyHowAndWhy: [
      priv(176),
      priv(177),
    ],
    primaryProof:
      priv(178),
    participants: [
      {
        personId: 'charles-hicks',
        roleInEvent: '1953 Purdue Faculty Arrival & Author of Design of Experiments (1964)',
        branchTag: 'Paternal Hicks Side',
        detail: 'Moved the Hicks branch from Syracuse to Lafayette in 1953, chairing Education and training generations of Purdue engineers.',
      },
      {
        personId: 'les-kimbrell',
        roleInEvent: 'Purdue B.S.M.E. Class of 1953 (GI Bill WWII Veteran)',
        branchTag: 'Maternal Kimbrell Side',
        detail: 'Turned WWII Army service into a Purdue Mechanical Engineering degree in the exact year his future in-laws moved to Lafayette.',
      },
      {
        personId: 'bob-hicks',
        roleInEvent: '1970 Groom, 1976 Sagamore of the Wabash & 38-Year Educator / AD',
        branchTag: 'Hicks–Kimbrell Union',
        detail: priv(179),
      },
      {
        personId: priv(8),
        roleInEvent: priv(180),
        branchTag: priv(181),
        detail: priv(182),
      },
    ],
  },
  {
    id: 'htl-1994-2026-modern-world',
    yearSort: 2026,
    axisYearLabel: '2026',
    yearsSpanLabel: '1994–2026',
    locationLabel: 'Lafayette, Valparaiso, Mizzou / Kansas City, St. Louis, U.S. Navy & Berlin',
    eraZoneId: 'era-7-modern-horizons',
    kind: 'modern',
    lenses: ['wars'],
    categoryBadge: 'MODERN WORLD · 16 GENERATIONS',
    accentHex: '#4B8378',
    headline: 'From Mizzou’s Columns to the U.S. Navy Fleet, Mid-America Emmy Newsrooms & Berlin Opera',
    stakesBadge: priv(183),
    popupHook:
      'Four centuries after Leiden, Cavan, and Westphalia, the 16th generation sails in the U.S. Navy, wins a Mid-America Emmy in broadcast news, and sings Mozart in Berlin.',
    imageUrl: priv(184),
    imageCaption:
      priv(185),
    imageDocId: priv(186),
    worldWhyItHappened: [
      'In the digital and global era spanning the 1990s to 2026, American Naval deployments on open oceans, breaking local television journalism in major metro markets, land-grant university clinical professions, and transatlantic European cultural exchanges connect Midwest hometowns directly back to the wider world.',
    ],
    familyHowAndWhy: [
      priv(187),
      privFix(188, [
        'serves at sea in the United States Navy',
        'serves on active duty in the United States Navy stationed out in San Diego, California',
      ]),
    ],
    primaryProof:
      privFix(189, ['U.S. Navy Active Service Roll', 'U.S. Navy Active Service Roll (San Diego, Calif.)']),
    participants: [
      {
        personId: priv(41),
        roleInEvent: privFix(190, ['United States Navy Sailor', 'United States Navy Sailor (Stationed in San Diego, Calif.)']),
        branchTag: priv(191),
        detail: privFix(192, ['in active U.S. Navy service.', 'in active U.S. Navy service stationed in San Diego, California.']),
      },
      {
        personId: priv(31),
        roleInEvent: priv(193),
        branchTag: priv(194),
        detail: priv(195),
      },
      {
        personId: priv(33),
        roleInEvent: priv(196),
        branchTag: priv(194),
        detail: priv(197),
      },
      {
        personId: priv(29),
        roleInEvent: priv(198),
        branchTag: priv(194),
        detail: priv(199),
      },
      {
        personId: priv(37),
        roleInEvent: priv(200),
        branchTag: priv(201),
        detail: priv(202),
      },
      {
        personId: priv(17),
        roleInEvent: priv(203),
        branchTag: priv(204),
        detail: priv(205),
      },
    ],
  },
] as const
