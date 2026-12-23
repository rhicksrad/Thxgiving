export type StorySegment =
  | { kind: 'text'; value: string }
  | { kind: 'person'; personId: string; label: string }
  | { kind: 'em'; value: string }
  | { kind: 'note'; noteId: number; term: string }

export interface StoryFootnote {
  id: number
  chapterLabel: string
  term: string
  explanation: string
}

export interface StoryBlock {
  type: 'paragraph' | 'recordQuote'
  segments: StorySegment[]
  citation?: string // optional subtle citation under a recordQuote
}

export interface CohesiveIllustration {
  docId: string
  plateLabel: string
  imageUrl: string
  alt: string
  caption: string
}

export interface CohesiveChapter {
  id: string
  kicker: string // e.g. "Chapter 1 · 1562–1621"
  title: string  // e.g. "Ten passengers on the Mayflower"
  illustration?: CohesiveIllustration
  blocks: StoryBlock[]
}

export const COHESIVE_STORY_FRONTISPIECE: CohesiveIllustration = {
  docId: 'doc-summary-art-frontispiece',
  plateLabel: 'Frontispiece · 1562–2026',
  imageUrl: './docs/tree/summary-art/frontispiece-convergence.jpg',
  alt: 'Editorial copperplate etching and watercolor triptych tracing the Mayflower crossing, the Rehoboth blacksmith forge, the Salisbury Center covered bridge, and the Wabash River sycamores in Indiana.',
  caption:
    'Four centuries on one stream: Atlantic square-riggers of 1620, the Bliss riverside smithy at Rehoboth, Salisbury Center’s 1875 covered bridge over Spruce Creek, and autumn sycamores along the Wabash in Lafayette.',
}

const t = (value: string): StorySegment => ({ kind: 'text', value })
const p = (personId: string, label: string): StorySegment => ({ kind: 'person', personId, label })
const em = (value: string): StorySegment => ({ kind: 'em', value })
const fn = (noteId: number, term: string): StorySegment => ({ kind: 'note', noteId, term })

const para = (...segments: StorySegment[]): StoryBlock => ({
  type: 'paragraph',
  segments,
})

const quote = (citation: string, ...segments: StorySegment[]): StoryBlock => ({
  type: 'recordQuote',
  segments,
  citation,
})

export const COHESIVE_STORY_CHAPTERS: CohesiveChapter[] = [
  {
    id: 'chapter-1',
    kicker: 'Chapter 1 · 1562–1621',
    title: 'Ten passengers on the Mayflower',
    illustration: {
      docId: 'doc-summary-art-ch1',
      plateLabel: 'Plate I · North Atlantic, Autumn 1620',
      imageUrl: './docs/tree/summary-art/ch1-mayflower-1620.jpg',
      alt: 'Etching and watercolor illustration of twenty-eight-year-old John Howland clinging to trailing topsail halyards aboard the storm-tossed Mayflower in a mid-Atlantic gale.',
      caption:
        'Mid-ocean aboard the Mayflower, autumn 1620: twenty-eight-year-old John Howland catches the trailing topsail halyards in a North Atlantic gale before signing the November 11 Compact alongside five fellow direct grandfathers.',
    },
    blocks: [
      para(
        t('In the middle years of Queen Elizabeth’s reign, along the limestone ridge of western Northamptonshire just south of Daventry, '),
        p('john-bliss-preston', 'John Bliss'),
        t(' worked iron over a coal forge at Preston Parva. Born around 1562, he spent his life fitting horseshoes and mending plowshares while two days’ ride north, on the low fens where Nottinghamshire met Yorkshire, a quieter restlessness was taking hold. In March 1590, an orphaned yeoman’s son named '),
        p('gov-william-bradford', 'William Bradford'),
        t(' was carried to the stone font at Austerfield. Before he was eighteen, Bradford was walking twelve miles across wet pasture on Sundays to hear dissenting preachers—above all the Cambridge theologian '),
        p('john-robinson-leiden', 'John Robinson'),
        t(', who had surrendered his pulpit rather than bow to '),
        fn(1, 'bishops’ courts'),
        t('.')
      ),
      para(
        t('Harried by King James’s constables in 1608, the congregation slipped across the North Sea and settled by 1609 among the brick canals of Leiden. For eleven years their lives revolved around the Green Gate courtyard across narrow Bell Alley from the tall Gothic nave of the Pieterskerk, where '),
        p('john-robinson-leiden', 'Pastor Robinson'),
        t(' taught three hundred English exiles. Around him gathered the tradesmen who would carry the congregation’s wager across the Atlantic: '),
        p('francis-cooke', 'Francis Cooke'),
        t(', a woolcomber resident in Leiden since 1603 with his '),
        fn(2, 'Walloon Huguenot'),
        t(' wife, '),
        p('hester-mahieu', 'Hester Mahieu'),
        t(', and '),
        p('thomas-rogers-mayflower', 'Thomas Rogers'),
        t(', a '),
        fn(3, 'camlet merchant'),
        t(' from Watford—six miles from the Bliss anvil near Daventry—who sold his house on the Barbarasteeg in April 1620 to outfit himself and his seventeen-year-old son, '),
        p('joseph-rogers', 'Joseph'),
        t('.')
      ),
      para(
        t('When the leaky '),
        em('Speedwell'),
        t(' failed twice that August, '),
        p('john-robinson-leiden', 'Robinson'),
        t(' stayed in Leiden with the majority of the flock after blessing the travelers on the quay at Delfshaven, while one hundred and two passengers crowded aboard the '),
        em('Mayflower'),
        t('. Only one passenger among them had seen America before. '),
        p('stephen-hopkins', 'Stephen Hopkins'),
        t(' of Hampshire—embarking with his wife Elizabeth and fourteen-year-old daughter '),
        p('constance-hopkins', 'Constance'),
        t('—had sailed for Jamestown in 1609 aboard the '),
        em('Sea Venture'),
        t(', survived its hurricane wreck on the reefs of Bermuda, argued his way clear of a martial-law death sentence for mutiny, and spent four hard years in Virginia before returning to London.')
      ),
      para(
        t('Nearby berthed '),
        p('john-tilley', 'John Tilley'),
        t(' and '),
        p('joan-hurst-tilley', 'Joan Hurst Tilley'),
        t(' of Henlow in Bedfordshire with thirteen-year-old '),
        p('elizabeth-tilley', 'Elizabeth'),
        t(', alongside twenty-eight-year-old '),
        p('john-howland', 'John Howland'),
        t(' of Fenstanton, steward to John Carver. Mid-ocean gales cracked one of the ship’s main beams and forced her to drift under bare poles; during one violent roll, '),
        p('john-howland', 'Howland'),
        t(' stepped above the gratings and was pitched clean into the Atlantic.')
      ),
      quote(
        'William Bradford, Of Plimoth Plantation, Book II (1620)',
        t('A lusty young man called John Howland, coming upon some occasion above the gratings, was, with a '),
        fn(4, 'seele of the ship'),
        t(', thrown into sea; but it pleased God that he caught hold of the topsail halyards which hung overboard and ran out at length. Yet he held his hold, though he was sundry fathoms under water, till he was hauled up by the same rope to the brim of the water, and then with a boat hook and other means got into the ship again.')
      ),
      para(
        t('Dropping anchor inside Provincetown Harbor on November 11, 1620, forty-one men gathered in the great cabin to sign a civil covenant before going ashore. Six of those signers were direct grandfathers in the room that morning: '),
        p('gov-william-bradford', 'William Bradford'),
        t(', '),
        p('john-howland', 'John Howland'),
        t(', '),
        p('francis-cooke', 'Francis Cooke'),
        t(', '),
        p('stephen-hopkins', 'Stephen Hopkins'),
        t(', '),
        p('john-tilley', 'John Tilley'),
        t(', and '),
        p('thomas-rogers-mayflower', 'Thomas Rogers'),
        t('.')
      ),
      para(
        t('Winter took half the company before spring. While '),
        p('gov-william-bradford', 'Bradford'),
        t(', '),
        p('stephen-hopkins', 'Hopkins'),
        t(', '),
        p('john-howland', 'Howland'),
        t(', and '),
        p('john-tilley', 'John Tilley'),
        t(' were out in an icy December '),
        fn(5, 'shallop'),
        t(' sounding Plymouth Harbor, Bradford’s young wife, Dorothy May, drowned at the anchorage. Between January and March, '),
        p('thomas-rogers-mayflower', 'Thomas Rogers'),
        t(' and both '),
        p('john-tilley', 'John'),
        t(' and '),
        p('joan-hurst-tilley', 'Joan Tilley'),
        t(' were buried on Coles Hill. Yet seven of the ten family passengers endured into the April sun of 1621: newly elected Governor '),
        p('gov-william-bradford', 'William Bradford'),
        t(', '),
        p('francis-cooke', 'Francis Cooke'),
        t(', '),
        p('stephen-hopkins', 'Stephen Hopkins'),
        t(', '),
        p('john-howland', 'John Howland'),
        t(', '),
        p('elizabeth-tilley', 'Elizabeth Tilley'),
        t('—whom Howland took into his household and married three years later—'),
        p('constance-hopkins', 'Constance Hopkins'),
        t(', and seventeen-year-old '),
        p('joseph-rogers', 'Joseph Rogers'),
        t('.')
      ),
    ],
  },
  {
    id: 'chapter-2',
    kicker: 'Chapter 2 · 1638–1783',
    title: 'Forges in Rehoboth and the drum at Lexington',
    illustration: {
      docId: 'doc-summary-art-ch2',
      plateLabel: 'Plate II · Rehoboth & Attleborough, 1643–1775',
      imageUrl: './docs/tree/summary-art/ch2-rehoboth-lexington.jpg',
      alt: 'Etching and watercolor diptych showing the glowing colonial Bliss blacksmith hearth beside the Seekonk River opening onto an April 1775 stone-walled Massachusetts lane where Drummer Abial Dunham marches.',
      caption:
        'Five generations of Bliss hammers beside the Seekonk River in Rehoboth (left), and Attleborough drummer Abial Dunham answering the Lexington alarm along the Boston road on April 19, 1775 (right).',
    },
    blocks: [
      para(
        t('Seventeen years after that first Plymouth spring, '),
        p('john-bliss-preston', 'John Bliss'),
        t('’s Northamptonshire forge crossed the ocean as well. His son '),
        p('thomas-bliss-rehoboth', 'Thomas Bliss'),
        t(', who had married '),
        p('dorothy-wheatley', 'Dorothy Wheatley'),
        t(' in Daventry and buried her there in May 1631, sailed to Massachusetts Bay in 1638 with twelve-year-old '),
        p('jonathan-bliss', 'Jonathan'),
        t('—who grew up beside Leicestershire emigrant '),
        p('rachel-puffer', 'Rachel Puffer'),
        t(' at Mount Wollaston—and in 1643 helped found Rehoboth on the western border of Plymouth Colony. For five generations—through '),
        p('jonathan-bliss', 'Jonathan'),
        t(', '),
        p('samuel-bliss-rehoboth', 'Samuel'),
        t(', ninety-year-old '),
        p('abraham-bliss', 'Abraham'),
        t(', and '),
        p('levi-bliss', 'Levi'),
        t('—Bliss hammers rang beside the Seekonk River.')
      ),
      para(
        t('All around Plymouth’s frontier, the children of 1620 were clearing new towns. '),
        p('john-robinson-leiden', 'Pastor Robinson'),
        t('’s Leiden-born son '),
        p('isaac-robinson', 'Isaac Robinson'),
        t(' arrived in 1631 to settle Barnstable. Out on Cape Cod at Eastham, '),
        p('joseph-rogers', 'Joseph Rogers'),
        t('’s son '),
        p('thomas-rogers-eastham', 'Thomas'),
        t(' married '),
        p('constance-hopkins', 'Constance Hopkins'),
        t('’s daughter '),
        p('elizabeth-snow', 'Elizabeth Snow'),
        t('. '),
        p('francis-cooke', 'Francis Cooke'),
        t('’s daughter '),
        p('mary-cooke', 'Mary'),
        t(' wed colony carpenter '),
        p('john-tomson', 'John Tomson'),
        t(' in Middleborough, while in July 1661 '),
        p('john-howland', 'John Howland'),
        t(' and '),
        p('elizabeth-tilley', 'Elizabeth Tilley'),
        t('’s daughter '),
        p('hannah-howland', 'Hannah Howland'),
        t(' married trooper '),
        p('jonathan-bosworth-jr', 'Jonathan Bosworth Jr.'),
        t(' on the borderlands of Swansea.')
      ),
      para(
        t('Swansea and Rehoboth bore the first fury of '),
        fn(6, 'King Philip’s War'),
        t(' in June 1675. '),
        p('john-tomson', 'Lieutenant John Tomson'),
        t(' held a fortified frontier garrison, '),
        p('gov-william-bradford', 'Governor Bradford'),
        t('’s son '),
        p('william-bradford-jr', 'Major William Bradford'),
        t(' took a musket ball he carried in his flesh for life, and Rehoboth burned around '),
        p('jonathan-bliss', 'Jonathan Bliss'),
        t('’s smithy in March 1676. Widowed '),
        p('elizabeth-tilley', 'Elizabeth Tilley Howland'),
        t(' spent her last winters under her daughter’s rebuilt Swansea roof, dying there at eighty in December 1687.')
      ),
      quote(
        'Last Will of Elizabeth (Tilley) Howland, Swansea, December 17, 1686',
        t('Item, I give unto my daughter Hannah Bosworth '),
        fn(7, 'twenty shillings'),
        t(', and to every one of my grandchildren, the children of my son-in-law Jonathan Bosworth, five shillings apiece.')
      ),
      para(
        t('Farther west in Connecticut, Huntingdonshire joiner '),
        p('william-buell', 'William Buell'),
        t(' had set up his workbench and carved oak sea chest at Windsor in the 1630s, where his son '),
        p('samuel-buell-windsor', 'Samuel'),
        t(' married '),
        p('deborah-griswold', 'Deborah Griswold'),
        t(', while across the river hills at Windham '),
        p('william-bradford-jr', 'Major Bradford'),
        t('’s daughter '),
        p('hannah-bradford', 'Hannah Bradford Ripley'),
        t(' practiced surgery and medicine as the settlement’s first physician, teaching Windham’s first male doctor his craft. In 1729 her granddaughter '),
        p('jerusha-bingham', 'Jerusha Bingham'),
        t(' married '),
        p('john-robinson-leiden', 'Pastor Robinson'),
        t('’s great-grandson '),
        p('benjamin-robinson', 'Benjamin Robinson'),
        t(', and their daughter '),
        p('irena-robinson', 'Irena'),
        t(' wed '),
        p('john-blodgett', 'Captain John Blodgett'),
        t(' of Stafford.')
      ),
      para(
        t('Six generations of town clearings answered when post riders galloped south on April 19, 1775. Just north of Rehoboth in Attleborough, thirty-five-year-old '),
        p('abial-dunham-sr', 'Abial Dunham'),
        t(' slung his snare drum and beat the march toward Lexington and Boston.')
      ),
      quote(
        'Massachusetts Revolutionary War Muster Rolls, April 19, 1775',
        t('Dunham, Abiel, Attleborough. Drummer, Capt. Caleb Richardson’s co., Col. Timothy Walker’s regt., which marched on the '),
        fn(8, 'alarm of April 19, 1775'),
        t('; service, 12 days.')
      ),
      para(
        t('Every cousin line stepped forward beside him. In Rehoboth, '),
        p('levi-bliss', 'Private Levi Bliss'),
        t(' marched in Colonel Christopher Lippitt’s Rhode Island Regiment in 1776; in Plymouth, '),
        p('stoddard-totman', 'Private Stoddard Totman'),
        t(' served with the Massachusetts troops before moving inland to Colrain; and in Connecticut, '),
        p('john-blodgett', 'Captain John Blodgett'),
        t(' commanded Stafford militia and saw his daughter '),
        p('irene-blodgett', 'Irene'),
        t(' marry '),
        p('thomas-buell', 'Thomas Buell'),
        t(' in January 1780. When peace came in 1783, their children turned ox teams west toward New York.')
      ),
    ],
  },
  {
    id: 'chapter-3',
    kicker: 'Chapter 3 · 1760–1889',
    title: 'The cartmaker of Drumbullion and two packets from Liverpool',
    illustration: {
      docId: 'doc-summary-art-ch3',
      plateLabel: 'Plate III · County Cavan to Spruce Creek, 1841–1889',
      imageUrl: './docs/tree/summary-art/ch3-drumbullion-salisbury.jpg',
      alt: 'Etching and watercolor panorama joining Richard Hix’s stone cartmaker cottage in Drumbullion, County Cavan, and Liverpool packet ships at sea with the 1875 Salisbury Center covered bridge and general store in Herkimer County, New York.',
      caption:
        'From master cartmaker Richard Hix’s House 23 workshop on the drumlins of Killashandra, County Cavan, and the Liverpool packets Kate Hunter (1849) and President (1851) to Salisbury Center’s 1875 covered bridge and Robert H. Hicks’s village store.',
    },
    blocks: [
      para(
        t('Across the Atlantic during those same decades, an Ulster tenant farmer born around 1760 named '),
        p('john-hicks-sr-drumbullion', 'John Hix Snr.'),
        t(' worked a '),
        fn(9, 'drumlin hillside'),
        t(' called Drumbullion in Killashandra Parish, County Cavan—eight miles up the Erne valley from Kilkannan, where '),
        p('john-hickes-kilkannan', 'John Hickes'),
        t(' had proved a will in 1707. On December 1, 1838, seventy-eight-year-old '),
        p('john-hicks-sr-drumbullion', 'John Hix Snr.'),
        t(' assigned his '),
        fn(10, 'two-lives Drumbullion lease'),
        t(' to his younger son '),
        p('john-hicks-drumbullion-jr', 'John Hix Jnr.'),
        t(' in House 22 without landlord consent, prompting Henry Maxwell, seventh Baron Farnham, to seize the deed and endorse its back.')
      ),
      quote(
        'Farnham Estate Papers, National Library of Ireland (MS 41,131/11)',
        t('Lease for two lives in Drumbullion, from John Hix Snr. to John Hix Jnr., 1 Dec. 1838. — Given up to me in consequence of alienation without my permission. 11 Feb. 1839. Farnham.')
      ),
      para(
        t('The patriarch died at eighty in 1840 in daughter '),
        p('elizabeth-hicks-mccormick', 'Elizabeth McCormick'),
        t('’s House 25. Two doors over in House 23 stood the shop of his elder son, '),
        p('richard-hicks', 'Richard Hix'),
        t(', a fifty-year-old master cartmaker whose household return survived on the '),
        fn(11, 'sole extant 1841 census parish'),
        t(' in County Cavan—recording both '),
        p('richard-hicks', 'Richard'),
        t(' and his forty-five-year-old wife, '),
        p('ann-hicks-cavan', 'Ann'),
        t(', as able to read and write.')
      ),
      quote(
        'Census of Ireland, Parish of Killashandra, County Cavan, June 6, 1841',
        t('House 23, Drumbullion: Richard Hix, age 50, Head of Family, Married 1817, Cartmaker, Read and Write, Co. Cavan. Ann Hix, 45, Wife, Read and Write. John Hix, 22. Elizabeth Hix, 20. Robert Hix, 18, Son, Labourer, Can Read. Richard Hix, 14. William Hix, 13. Samuel Hix, 10.')
      ),
      para(
        t('When potato blight blackened Cavan after 1845, '),
        p('richard-hicks', 'Richard Hix'),
        t(' held fast as a registered '),
        fn(12, 'ten-pound freeholder'),
        t(' through March 1847, but four sons looked across the sea. Eldest brother '),
        p('james-b-hicks', 'James Hicks'),
        t('—enumerated down the lane in Corradarren House 38 in 1841—sailed from Liverpool with his wife Isabella, twelve-year-old Jane, and six-year-old William aboard the '),
        fn(13, 'packet'),
        t(' '),
        em('Kate Hunter'),
        t(', landing in New York on January 10, 1849. Nine weeks later in Killeshandra, on March 15, 1849, '),
        p('robert-hicks-sr', 'Robert Hicks'),
        t(' married neighbor '),
        p('mary-cassidy', 'Mary Anne Cassidy'),
        t(', daughter of '),
        p('william-cassidy', 'William Cassidy'),
        t(' of Drumconlester.')
      ),
      para(
        t('After their first son, '),
        p('christopher-hicks', 'Christopher'),
        t(', was born in Cavan, the younger brothers followed out of Liverpool: on March 7, 1851, the packet '),
        em('President'),
        t(' docked in New York carrying twenty-year-old '),
        p('william-hicks-salisbury', 'William Hicks'),
        t(', eighteen-year-old '),
        p('samuel-hicks', 'Samuel Hicks'),
        t(', and a twenty-nine-year-old brother matching '),
        p('robert-hicks-sr', 'Robert'),
        t('’s exact age. Rejoining '),
        p('james-b-hicks', 'James'),
        t(', the four brothers climbed north from the Mohawk Valley onto the spruce ridges of Stratford, Norway, and Salisbury.')
      ),
      para(
        t('Grief met them early. In 1856 epidemic illness took all three of '),
        p('robert-hicks-sr', 'Robert'),
        t(' and '),
        p('mary-cassidy', 'Mary Anne'),
        t('’s young daughters—Mary E., Delilah, and Dulfiny—in one year. In Norway, '),
        p('mary-cassidy', 'Mary Anne'),
        t(' bore '),
        p('robert-h-hicks', 'Robert H. Hicks'),
        t(' on July 14, 1858, and '),
        p('emma-hicks-scannell', 'Emma Ann'),
        t(' in 1860, then died at thirty-five in 1861. Widowed '),
        p('robert-hicks-sr', 'Robert'),
        t(' married Harriet Bennett in January 1863 and registered for the Union draft that July, while fifty-year-old '),
        p('james-b-hicks', 'Private James B. Hicks'),
        t(' enlisted in the 16th New York Heavy Artillery and fought at Virginia and Fort Fisher.')
      ),
      para(
        t('Already rooted on those same ridges were the children of New England Patriots and Mohawk Valley Palatines. '),
        p('levi-bliss', 'Levi Bliss'),
        t('’s son '),
        p('jacob-bliss', 'Jacob Bliss'),
        t('—bound out at eleven after his mother '),
        p('elizabeth-bullock', 'Elizabeth Bullock'),
        t(' died—had bought his freedom four months early by clearing four acres of heavy timber at an acre a month, his famous '),
        fn(14, '“freedom job,”'),
        t(' before farming Stratford with '),
        p('eunice-bennett', 'Eunice Bennett'),
        t(' (daughter of Fairfield Patriot officer '),
        p('capt-najah-bennett', 'Captain Najah Bennett'),
        t(') and living to ninety-four in Salisbury. His son, Highway Commissioner '),
        p('samuel-l-bliss', 'Lieutenant Samuel L. Bliss'),
        t(', married '),
        p('sarah-dockstader', 'Sarah Dockstader'),
        t('—daughter of German Flatts '),
        fn(15, 'Palatine descendants'),
        t(' '),
        p('heinrich-doxtader', 'Heinrich Doxtader'),
        t(' and '),
        p('maria-casselman', 'Maria Casselman'),
        t('—and watched her brother-in-law Alvah Hopson build Salisbury Center’s covered bridge over Spruce Creek in 1875. Just down the Mohawk and Schoharie valleys at Sloansville and Fonda, the descendants of Palatine emigrant '),
        p('johann-georg-dippel', 'Johann Georg Dippel'),
        t(' and Pluckemin farmer '),
        p('george-teeple-sloansville', 'George Teeple'),
        t(' were sending '),
        p('charles-teeple', 'Charles Edward Teeple'),
        t(' and '),
        p('jennie-wood', 'Jennie E. Wood'),
        t(' west along the Erie Canal toward Syracuse.')
      ),
      para(
        t('Beside that 1875 covered bridge, Fairfield Academy graduate '),
        p('robert-h-hicks', 'Robert H. Hicks'),
        t(' bought the Salisbury Center general store in 1889, became village Postmaster, and married schoolteacher '),
        p('ina-bliss', 'Ina A. Bliss'),
        t('—joining Drumbullion’s cartmaker cottage to the Rehoboth anvil, while sixty miles west in Cortland and Syracuse the New England lines of '),
        p('henry-call', 'Henry DeWitt Call'),
        t(' and '),
        p('clara-buell', 'Clara Estelle Buell'),
        t(' welcomed '),
        p('frances-call', 'Frances Isabel Call'),
        t(' in the very same year.')
      ),
    ],
  },
  {
    id: 'chapter-4',
    kicker: 'Chapter 4 · 1833–1930',
    title: 'Up the Missouri River, forty-seven Union banners, and the Indiana prairies',
    illustration: {
      docId: 'doc-summary-art-ch4',
      plateLabel: 'Plate IV · The Missouri Rhineland & Wabash Prairie, 1848–1920',
      imageUrl: './docs/tree/summary-art/ch4-missouri-union.jpg',
      alt: 'Etching and watercolor panorama of a sidewheel steamer passing the limestone bluffs of the Missouri River, Union cavalry and infantry marching under Stars-and-Stripes banners, and autumn Indiana farmsteads.',
      caption:
        'Steaming past the limestone bluffs of Franklin and Warren Counties, Missouri (1848), forty-seven direct, brother, uncle, and first-cousin servicemen marching exclusively under Union blue across eight states (1861–1865, 0 Confederates), and the Wingate and Hillsboro farmsteads of west-central Indiana.',
    },
    blocks: [
      para(
        t('In the winter of 1848—the same revolutionary year that turned the Cavan brothers toward Liverpool—twenty-year-old '),
        p('christian-gerding', 'Christian Heinrich Gerding'),
        t(', son of '),
        p('friedrich-wilhelm-gerding-hille', 'Friedrich Wilhelm Gerding'),
        t(' and '),
        p('sophie-caroline-louise-stelze', 'Sophie Caroline Louise Stelze'),
        t(' of Hille in Westphalia, sailed from Bremen to New Orleans (landing February 11, 1848) and steamed up the Missouri River into the wooded limestone bluffs of Franklin County. Across the river in southern Warren County, Tecklenburger settlers '),
        p('johann-heinrich-wilhelm-schroer', 'Johann Heinrich Wilhelm Schroer'),
        t(' and '),
        p('maria-elsabein-kuck', 'Maria Elsabein Kuck'),
        t(' had cleared land in 1837 alongside 1833 '),
        fn(16, 'Lippe-Detmold'),
        t(' pioneer '),
        p('friedrich-biesemeyer', 'Friedrich Biesemeyer'),
        t(', and in 1849 '),
        p('christian-friedrich-biesemeier', 'Christian Friedrich Biesemeier'),
        t('—son of Hummerbruch No. 144 patriarch '),
        p('christian-friedrich-biesemeier-1751', 'Christian Friedrich Biesemeier Sr.'),
        t('—brought his wife '),
        p('dorothea-luise-winter', 'Dorothea Luise Winter'),
        t(' and seven children from Extertal in Lippe-Detmold to Pinckney, dying there in the July 1849 cholera epidemic. Together those German Evangelical townships west of St. Louis—Boeuf Township, New Haven, Pinckney, Holstein, and Marthasville—formed the Missouri Rhineland.')
      ),
      para(
        t('When the Civil War broke over America in April 1861, our families lived not only in Northern free states like New York, Michigan, Indiana, and Ohio, but straight across three bitterly divided slaveholding Border States—Missouri, Kentucky, and western Virginia. Yet an exhaustive audit of every direct grandfather, brother, stepbrother, brother-in-law, uncle, and male first cousin across the entire tree leaves zero ambiguity about which side our family fought on: one hundred percent of every documented Civil War serviceman—forty-seven uniformed immediate-kin Union soldiers and sailors (fifteen plus one July 1863 Union draftee on Ryan Hicks’s paternal lines, twenty-seven on Ryan Hicks’s maternal lines, and five on Mike Gerding’s German-Missouri lines, plus seven verified second-cousin Union soldiers) and zero Confederates—wore Union blue. Eight close kin gave their lives in Union uniform from Vicksburg, Nashville, and Pulaski to Andersonville Prison; '),
        p('sarah-dockstader', 'Sarah Dockstader Bliss'),
        t(' lost one brother at Nashville while two more survived Shiloh wounds and a Virginia battlefield amputation; '),
        p('henry-call', 'Henry DeWitt Call'),
        t('’s first cousin First Lieutenant Alfred B. Purinton rode with the 4th Michigan Cavalry in the May 1865 capture of fleeing Confederate President Jefferson Davis while two of Alfred’s brothers served in the 6th West Virginia Union Infantry—the exact same regiment as maternal ancestor '),
        p('capt-samuel-holt', 'Captain Samuel Holt'),
        t('—and Linda (Woody) Gerding’s verified Jackson County and St. Joseph Missouri lines record zero Civil War combatants on either side prior to her father '),
        p('ronald-h-woody', 'Ronald Harold Woody'),
        t('’s 1945–1947 World War II United States Army service.')
      ),
      para(
        t('Along the Missouri River, '),
        p('christian-gerding', 'Christian Heinrich Gerding'),
        t('—who had married Kleekamp-born '),
        p('louise-keisker', 'Louise Marie Keisker'),
        t(' in Franklin County on June 14, 1852—enrolled at Washington on August 15, 1862 in Company I of the '),
        fn(17, '54th Enrolled Missouri Militia'),
        t(' to guard rail bridges and river landings through Price’s 1864 Raid, while across the river orphaned Lippe immigrant '),
        p('conrad-biesemeier-5th-iowa', 'Corporal Conrad Friedrich Anton Biesemeier'),
        t(' rode four full years in Company D of the 5th Iowa Volunteer Cavalry (“Curtis Horse”) and his younger brother Friedrich Christian Biesemeier gave his life from Union combat wounds in 1865.')
      ),
      quote(
        'Missouri Provost Marshal & Enrolled Missouri Militia Service Roll (1862–1864)',
        t('Gerding, Christian H. — Private, Company I, 54th Regiment Enrolled Missouri Militia, Capt. Peter King, Col. Daniel Q. Gale; enrolled Aug. 15, 1862 at Washington, Franklin County, Missouri; active duty 1862–1864.')
      ),
      para(
        t('At the turn of the twentieth century, when the Missouri-Kansas-Texas (“Katy”) Railroad laid level track along the north river bluffs from Marthasville, Pinckney, and Holstein straight into its division hub at New Franklin in southern Howard County opposite Boonville, Conrad’s youngest brother '),
        p('christian-ernst-biesemeier', 'Christian Ernst Ludwig Carl Biesemeier'),
        t(' and wife '),
        p('catherine-lisette-wessel', 'Catherine Lisette Wessel'),
        t(' joined an entire German Evangelical migration upriver alongside the Gerding, '),
        p('heinrich-wilhelm-dieckmann', 'Dieckmann'),
        t(', and '),
        p('william-heinrich-schroer', 'Schroer'),
        t(' families. Outside New Franklin, near Immanuel Evangelical Church and Mount Pleasant Cemetery, '),
        p('john-r-gerding', 'John Rudolph Gerding Sr.'),
        t(' and '),
        p('emma-dickmann', 'Emma Mary Dickmann'),
        t(' raised six children including '),
        p('erna-gerding-biesemeyer', 'Erna'),
        t(', Century Farm steward '),
        p('esther-gerding-wilmsmeyer', 'Esther Wilmsmeyer'),
        t(', and '),
        p('leroy-gerding', 'Leroy George Gerding'),
        t(' (born March 8, 1923)—three years before neighbors '),
        p('simon-biesemeyer', 'Simon F. Biesemeyer'),
        t(' (born March 24, 1885) and '),
        p('ottilie-schroer', 'Ottilie Schroer'),
        t(' welcomed '),
        p('carrie-biesemeyer', 'Carrie Anna Biesemeyer'),
        t(' on January 12, 1926, while ninety miles west in Raytown, Jackson County, '),
        p('merle-woody', 'Merle'),
        t(' and '),
        p('myrtle-mickey-woody', 'Myrtle (“Mickey”) Woody'),
        t(' welcomed '),
        p('ronald-h-woody', 'Ronald Harold Woody'),
        t(' on December 10, 1927.')
      ),
      para(
        t('Across the Ohio and Wabash valleys, the maternal branches of the family had their own Ulster Irish crossing and paid an equally steep price in America’s wars before converging on Indiana. Half a century before the Cavan Hicks brothers boarded Liverpool packets, '),
        p('henry-p-leeper', 'Henry P. Leeper'),
        t(' sailed out of County Donegal in northwestern Ulster—just thirty-five miles down the Erne river basin from Killashandra—married '),
        p('mary-polly-meyers', 'Mary (“Polly”) Meyers'),
        t(' in New Jersey, and in 1795 blazed '),
        fn(18, '“tomahawk rights”'),
        t(' with a hatchet along the West Fork of the Monongahela at Yellow Rock Ford (Monongah), where he co-founded the settlement’s first church in 1803 and watched his son '),
        p('william-harrison-leeper', 'William Harrison Leeper'),
        t(' marry '),
        p('eleanor-miller-leeper', 'Eleanor (“Nelley”) Miller'),
        t('. During the Revolution, Nelley’s grandfather, Somerset County militia commander '),
        p('capt-garrett-miller', 'Captain Garrett Miller Sr.'),
        t(', had perished on October 6, 1777, inside a British prisoner-of-war prison in New York while her teenage father '),
        p('pvt-peter-miller', 'Private Peter Miller'),
        t(' fought on and later crossed the Alleghenies to Fairmont beside frontier ranger '),
        p('capt-nathaniel-cochran', 'Captain Nathaniel Cochran'),
        t(' and New Jersey pensioner '),
        p('thomas-mcgee-sr', 'Private Thomas McGee Sr.'),
        t('—joined down the Ohio by Maryland Patriot '),
        p('william-david-coy', 'Private William David Coy'),
        t(' and his War of 1812 son '),
        p('thomas-coy', 'Thomas Coy'),
        t('. When the Civil War came, '),
        p('thomas-coy', 'Thomas Coy'),
        t('’s son-in-law '),
        p('pvt-adam-ferrell', 'Private Adam Ferrell'),
        t(' marched down the Mississippi with Company H of the 34th Indiana Infantry and died at Vicksburg on July 26, 1863, three weeks after the fortress surrendered; his daughter '),
        p('nancy-jane-ferrell', 'Nancy Jane Ferrell'),
        t(' later wed fellow Union veteran '),
        p('john-andrew-pittser', 'Private John Andrew Pittser'),
        t(' of the 60th Ohio Infantry.')
      ),
      para(
        t('In the Kentucky hills of Estill and Powell Counties, Union soldier '),
        p('john-b-kimbrell', 'Private John B. Kimbrell'),
        t(' of the 14th Kentucky Infantry and 4th Kentucky Mounted Infantry survived imprisonment inside Confederate '),
        fn(19, 'Andersonville'),
        t(' and returned home to '),
        p('tempa-kimbrell', 'Tempa Kimbrell'),
        t(' to name their newborn July 1865 son '),
        p('grant-kimbrell', 'Ulysses Grant Kimbrell'),
        t('. And high in the Alleghenies of Preston County, '),
        p('capt-samuel-holt', 'Captain Samuel Holt'),
        t(' led Company I of the 17th West Virginia Volunteer Infantry, married '),
        p('maria-elizabeth-mcgee', 'Maria Elizabeth McGee'),
        t(' in January 1865, and brought his young family west to Liberty Township and Selma in Delaware County, Indiana—where his grandson '),
        p('paul-holt', 'Paul Jones Holt'),
        t(' would wed '),
        p('jeff-leeper', 'Jeff Leeper'),
        t('’s daughter '),
        p('dorothea-leeper', 'Dorothea Hope Leeper'),
        t('. One county over from Crawfordsville, '),
        p('grant-kimbrell', 'Ulysses Grant Kimbrell'),
        t(' and '),
        p('elizabeth-jane-howard', 'Eliza Howard'),
        t(' farmed near Wingate within easy reach of '),
        p('william-pittser', 'William Andrew Pittser'),
        t(' and '),
        p('ida-mae-swisher', 'Ida Mae Swisher'),
        t('’s farmstead west of Hillsboro in Fountain County, where their children '),
        p('mart-kimbrell', 'Mart Howard Kimbrell'),
        t(' and '),
        p('florence-pittser', 'Florence Marie Pittser'),
        t(' were wed a week before Christmas in 1920.')
      ),
      quote(
        'Fountain County Marriage Register & Attica Ledger, December 1920',
        t('Miss Florence Marie Pittser, eldest daughter of William Pittser of west of Hillsboro, and Mart Howard Kimbrell, son of Mr. and Mrs. Grant Kimbrell of near Wingate, were united in marriage Saturday afternoon, December 18, 1920, at the Pittser home.')
      ),
      para(
        t('On October 1, 1924, '),
        p('mart-kimbrell', 'Mart'),
        t(' and '),
        p('florence-pittser', 'Florence'),
        t(' welcomed '),
        p('les-kimbrell', 'Leslie M. “Les” Kimbrell'),
        t(' in Darlington before moving up to Lafayette, while eighty miles east in Selma and Muncie, '),
        p('paul-holt', 'Paul J. Holt'),
        t(' and '),
        p('dorothea-leeper', 'Dorothea Leeper'),
        t(' were raising six Delaware County children led by eldest daughter '),
        p('jane-holt', 'Gertrude Jane Holt'),
        t(', born July 18, 1924.')
      ),
    ],
  },
  {
    id: 'chapter-5',
    kicker: 'Chapter 5 · 1918–1953',
    title: '221 McLennan Avenue, a secret radar shell, and Tokyo Bay',
    illustration: {
      docId: 'doc-summary-art-ch5',
      plateLabel: 'Plate V · Syracuse, Rochester & the Pacific Fleet, 1940–1948',
      imageUrl: './docs/tree/summary-art/ch5-radar-pacific.jpg',
      alt: 'Etching and watercolor illustration of Charles R. Hicks’s lamp-lit statistical notebooks and cutaway vacuum-tube Mark 53 VT proximity fuze nose cone beside U.S. Navy destroyers and Pacific anti-aircraft searchlights.',
      caption:
        'Mathematical acceptance-sampling notebooks and a cutaway miniature vacuum-tube Mark 53 VT radio-proximity fuze certified by Charles R. Hicks during World War II, defending Pacific waters sailed by Seaman Leroy Gerding and entered at Tokyo Bay by Les Kimbrell.',
    },
    blocks: [
      para(
        t('Born beside Salisbury Center’s covered bridge in 1895, '),
        p('seward-hicks', 'Seward Bliss Hicks'),
        t(' moved with his parents’ dry-goods counter through West Winfield to Syracuse, where he married '),
        p('abbie-teeple', 'Abigail “Abbie” Wood Teeple'),
        t('—daughter of '),
        p('charles-teeple', 'Charles Edward Teeple'),
        t(' and '),
        p('jennie-wood', 'Jennie E. Wood'),
        t('—on June 15, 1918. Their son '),
        p('charles-hicks', 'Charles Robert Hicks'),
        t(' arrived on April 7, 1920, six months before '),
        p('william-muller', 'William Peter Muller'),
        t(' and '),
        p('frances-call', 'Frances Isabel Call'),
        t(' welcomed '),
        p('ruth-muller', 'Ruth Frances Muller'),
        t('.')
      ),
      para(
        t('Growing up under the duplex roof at 221 McLennan Avenue beside his parents '),
        p('seward-hicks', 'Seward'),
        t(' and '),
        p('abbie-teeple', 'Abbie Hicks'),
        t(' (who remained together in that home past the April 1950 census, overturning an old 1956 genealogy misprint) and widowed grandmother '),
        p('jennie-wood', 'Jennie Wood Teeple'),
        t(', '),
        p('charles-hicks', 'Charles'),
        t(' first crossed paths with '),
        p('ruth-muller', 'Ruth Muller'),
        t(' in the corridors of Syracuse’s Onondaga Valley Academy. In their 1938 senior yearbook—three pages before Ruth’s portrait praised her as “a worthwhile friend for me or you”—eighteen-year-old '),
        p('charles-hicks', 'Charles'),
        t(' appeared on Page 11 in wire-rimmed glasses ('),
        em('“Contrary to his name he’s no ‘hick.’ As an excellent scholar he knows every trick”'),
        t('), playing three seasons in the school orchestra and sharing the stage with Ruth in the '),
        em('Dracova ’38'),
        t(' dramatic society. After '),
        p('william-muller', 'William Peter Muller'),
        t(' died suddenly in January 1940, their high-school bond deepened across '),
        p('charles-hicks', 'Charles'),
        t('’s mathematics years at Syracuse University.')
      ),
      quote(
        'Syracuse University Onondagan, Class of 1942, Leaves 276–277',
        t('Charles R. Hicks, 221 McLennan Ave., Syracuse, N.Y. — Liberal Arts and Education, Mathematics; Sigma Pi Sigma; Kappa Phi Kappa; Pi Mu Epsilon, Director.')
      ),
      para(
        t('Days after marrying '),
        p('ruth-muller', 'Ruth'),
        t(' on June 13, 1942, '),
        p('charles-hicks', 'Charles'),
        t(' reported to Eastman Kodak’s Naval Ordnance Division on a project rivaling the Manhattan Project in secrecy: the Mark 53 VT radio-proximity fuze. Engineers had packed a miniature vacuum-tube Doppler radar into the nose cone of a five-inch anti-aircraft shell so reflected radio waves would detonate it within seventy feet of an enemy plane. Every glass tube had to survive twenty thousand Gs of firing shock and spin at four hundred and fifty revolutions per second without bursting prematurely—yet testing a fuze destroyed it. '),
        p('charles-hicks', 'Charles'),
        t(' designed the mathematical '),
        fn(20, 'acceptance-sampling trials'),
        t(' that certified millions of fuzes for the fleet while earning his 1944 physics master’s and welcoming eldest son '),
        p('bill-hicks', 'Bill'),
        t('.')
      ),
      para(
        t('Across the oceans those shells defended, '),
        p('leroy-gerding', 'Seaman Leroy George Gerding'),
        t(' (Boonville High ’41) sailed aboard United States Navy vessels before coming home to New Franklin and Boonville to marry '),
        p('carrie-biesemeyer', 'Carrie Anna Biesemeyer'),
        t(' on November 2, 1946—the second wedding uniting their two households after Leroy’s sister '),
        p('erna-gerding-biesemeyer', 'Erna'),
        t(' wed Carrie’s brother '),
        p('virgil-biesemeyer', 'Virgil Biesemeyer'),
        t(' in 1939. In Raytown outside Kansas City, 1945 track standout '),
        p('ronald-h-woody', 'Ronald Harold Woody'),
        t(' enlisted straight out of Raytown High School for two years in the United States Army (1945–1947), while in Indiana eighteen-year-old Lafayette Jeff graduate '),
        p('les-kimbrell', 'Les Kimbrell'),
        t(' shipped out with the United States Army into Tokyo Bay and Occupied Japan, returning to marry '),
        p('jane-holt', 'Gertrude Jane Holt'),
        t(' in October 1948 and enter Purdue on the GI Bill. Co-founding the American Society for Quality Control in 1946, '),
        p('charles-hicks', 'Charles'),
        t(' and '),
        p('ruth-muller', 'Ruth'),
        t(' welcomed '),
        p('bob-hicks', 'Bob'),
        t(' in January 1950 and '),
        p('john-c-hicks', 'John'),
        t(' in November 1952, completed Charles’s Syracuse Ph.D. in 1953, and headed west toward the Wabash.')
      ),
    ],
  },
  {
    id: 'chapter-6',
    kicker: 'Chapter 6 · 1953–2026',
    title: 'Two workshops on the Wabash, and the road forward',
    illustration: {
      docId: 'doc-summary-art-ch6',
      plateLabel: 'Plate VI · Lafayette, Boonville, Columbia & Wanakena, 1953–2026',
      imageUrl: './docs/tree/summary-art/ch6-wabash-road-ahead.jpg',
      alt: 'Etching and watercolor autumn panorama of the Wabash River valley linking Les Kimbrell’s USAC stopwatch and garage workbench, Purdue’s brick clocktower, the six Columns of Mizzou’s Francis Quadrangle, and Adirondack pines beside a Wanakena footbridge.',
      caption:
        'Across the Wabash and beyond: Les Kimbrell’s USAC timing stopwatch and garage workbench, Purdue’s brick tower, the six Columns on Francis Quadrangle at the University of Missouri where Kelly Hicks and Ryan Gerding met, and northern Adirondack pines at Wanakena.',
    },
    blocks: [
      para(
        t('In the autumn of 1953, two workshops opened on opposite sides of the Wabash River with the same ethic of honest measurement. Moving into 1016 South 22nd Street in Lafayette with '),
        p('bill-hicks', 'Bill'),
        t(', three-year-old '),
        p('bob-hicks', 'Bob'),
        t(', and infant '),
        p('john-c-hicks', 'John'),
        t(', '),
        p('charles-hicks', 'Charles'),
        t(' and '),
        p('ruth-muller', 'Ruth Hicks'),
        t(' planted roots at Purdue, where Charles wrote '),
        em('Fundamental Concepts in the Design of Experiments'),
        t(', chaired the Department of Education, presided over Phi Beta Kappa, and served on the Lafayette School Board.')
      ),
      quote(
        'Harlow Dunham Curtis, Descendants of Thomas (5) Buell (1956), p. 145',
        t('Ruth Frances Muller, b. Oct. 14, 1920; m. June 13, 1942, Syracuse, N.Y., Prof. Charles Robert Hicks, son of Seward Bliss and Abbie Wood (Teeple) Hicks. Res. 1016 S. 22nd St., Lafayette, Ind. Children: William Seward, b. July 19, 1944; Robert Peter, b. Jan. 12, 1950; John Charles, b. Nov. 10, 1952.')
      ),
      para(
        t('That same semester, '),
        p('les-kimbrell', 'Les Kimbrell'),
        t(' took his 1953 Purdue Mechanical Engineering degree across the river to open Kimbrell’s Garage, raising '),
        p('bud-kimbrell', 'Bud'),
        t(', '),
        p('sarah-kimbrell', 'Sarah Jane'),
        t(', and '),
        p('susie-mccord', 'Susie'),
        t(' with '),
        p('jane-holt', 'Jane'),
        t(', and on January 8, 1956, became the charter first '),
        fn(21, 'official scorer in USAC'),
        t(' history—spending decades in the Indianapolis 500 timing tower clocking roadsters to the thousandth of a second. Over in Boonville, Missouri, '),
        p('leroy-gerding', 'Leroy'),
        t(' and '),
        p('carrie-biesemeyer', 'Carrie Gerding'),
        t(' built the same kind of civic anchor—eighteen years at the National Bank of Boonville, co-owning Cooper County Abstract, working in the Cooper County Recorder of Deeds office, presiding over the Boonville School Board, leading Scout Troop 69, raising '),
        p('mike-gerding', 'Mike'),
        t(' and Bob, and sitting in the Cardinals dugout in a Ducky Medwick jersey at ninety—while west in Raytown, '),
        p('ronald-h-woody', 'Ronald H. Woody'),
        t(' and his wife '),
        p('louise-tiedt-woody', 'W. Louise (Tiedt) Woody'),
        t(' built North Hills Linoleum & Tile and Woody’s Carpets and spent thirty-seven summers with their blended family on the Lake of the Ozarks.')
      ),
      para(
        t('In August 1970, at First Baptist Church in downtown Lafayette, '),
        p('bob-hicks', 'Bob Hicks'),
        t(' married '),
        p('sarah-kimbrell', 'Sarah Jane Kimbrell'),
        t('. Graduating Purdue in 1975 and commissioned a '),
        fn(22, 'Sagamore of the Wabash'),
        t(' by Governor Otis R. Bowen, M.D. at twenty-six on October 13, 1976—cited on the gold-sealed parchment for “his Humanity in Living, his Loyalty in Friendship, his Wisdom in Council, and his Inspiration in Leadership”—'),
        p('bob-hicks', 'Bob'),
        t(' devoted thirty-eight years to teaching and serving as Athletic Director at Southwestern and Wea Ridge Middle Schools, stood as 2002 nominee for Indiana House District 27, and chaired the Tippecanoe County Republican Party for six years from 2007 to 2013 as “Campaign Bob,” spending summer weeks with '),
        p('sarah-kimbrell', 'Sarah'),
        t(' in the northern Adirondack pines at the Wanakena camp, eighty miles north of old Salisbury Center.')
      ),
      para(
        t('In the city schools, '),
        p('sarah-kimbrell', 'Sarah'),
        t(' was appointed to the Lafayette School Board in 1987 and re-elected in 1990, 1994, and 1998—serving three terms as Board President, Regional Director of the Indiana School Boards Association, two-time member of Indiana’s State Advisory Committee for Textbook Adoption, Vice President at Bank One, and 2001 inductee into the Lafayette Jeff Wall of Fame.')
      ),
      para(
        t('In the generation that grew up in that Lafayette household—where '),
        p('ryan-hicks', 'Ryan Hicks'),
        t(' was born in 1981 alongside '),
        p('kelly-gerding', 'Kelly'),
        t(' and '),
        p('kevin-hicks', 'Kevin'),
        t('—the branches widened across the Midwest. Beneath the six Columns on Francis Quadrangle at the University of Missouri, '),
        p('kelly-gerding', 'Kelly Hicks'),
        t(' and fellow Missouri Students Association officer '),
        p('ryan-gerding', 'Ryan Gerding'),
        t('—son of '),
        p('mike-gerding', 'Mike Gerding'),
        t(' and Raytown Educational Foundation president and Truman Heartland director '),
        p('linda-gerding', 'Linda (Woody) Gerding'),
        t('—met in student government and made their home in Lee’s Summit, raising '),
        p('jack-gerding', 'Jack'),
        t(', '),
        p('kyle-gerding', 'Kyle'),
        t(', and '),
        p('nick-gerding', 'Nick'),
        t(', while in Valparaiso '),
        p('kevin-hicks', 'Kevin'),
        t(' and '),
        p('cindy-hicks', 'Cindy Hicks'),
        t(' raised '),
        p('avery-hicks', 'Avery'),
        t(', '),
        p('carson-hicks', 'Carson'),
        t(', '),
        p('xavier-hicks', 'Xavier'),
        t(', and '),
        p('maddie-hicks', 'Maddie'),
        t(', who christened '),
        p('bob-hicks', 'Bob'),
        t(' “GrandBob.”')
      ),
      para(
        t('And the chronicle does not end in Lafayette—because the youngest generation is already carrying those sixteen centuries-old threads back out across the oceans, newsrooms, and stages of the world. Out of Valparaiso, '),
        p('xavier-hicks', 'Xavier Hicks'),
        t(' stepped into the uniform of the United States Navy, carrying the unbroken 1760 County Cavan Hicks surname back onto blue water four centuries after '),
        p('john-howland', 'John Howland'),
        t(' caught a trailing topsail halyard in a mid-Atlantic gale, a century and a half after Union Seaman '),
        p('clara-buell', 'Jesse M. Buell'),
        t(', and eighty years after great-grandfathers '),
        p('leroy-gerding', 'Leroy Gerding'),
        t(' and '),
        p('charles-hicks', 'Charles Hicks'),
        t(' served the World War II fleet—while fourth-generation Boilermaker '),
        p('avery-hicks', 'Avery Hicks'),
        t(' carried the family torch onto the Purdue campus in West Lafayette, '),
        p('carson-hicks', 'Carson'),
        t(' carried on his grandfather’s love of walking historic landmarks, and sixteen-year-old '),
        p('maddie-hicks', 'Maddie'),
        t('—still in high school back home in Valparaiso—carries forward the affectionate bond of the granddaughter who first named him “GrandBob.” Out of Lee’s Summit, '),
        p('kyle-gerding', 'Kyle Gerding'),
        t(' graduated from college into broadcast journalism, won a 50th Annual Mid-America Emmy Award for Evening Newscast coverage ('),
        em('“House Explosion 5PM”'),
        t(' at KSDK in St. Louis), and now works for a news organization right alongside his mother '),
        p('kelly-gerding', 'Kelly'),
        t('—while '),
        p('nick-gerding', 'Nick Gerding'),
        t(' crossed the Atlantic in reverse to sing Mozart’s '),
        em('Die Zauberflöte'),
        t(' on stage in Berlin with the Berlin Opera Academy (bringing the family’s voice back to Germany nearly two centuries after his Westphalian, Lippe-Detmold, Rhineland, and Palatine ancestors sailed out of Bremen and the Rhine), and eldest brother '),
        p('jack-gerding', 'Jack Gerding'),
        t(' studied music in Heidelberg, graduated from Pepperdine, and sings baritone in Kansas City with Kantorei KC. Four hundred and sixty years on, the voyage is still underway.')
      ),
    ],
  },
]

export const COHESIVE_STORY_FOOTNOTES: StoryFootnote[] = [
  {
    id: 1,
    chapterLabel: 'Chapter 1 · 1606',
    term: 'Bishops’ courts',
    explanation:
      'Church of England ecclesiastical courts under King James I that fined, jailed, or stripped unlicensed "Separatist" and Puritan ministers of their pulpits—and fined parishioners who skipped their local state church to hear dissenting sermons.',
  },
  {
    id: 2,
    chapterLabel: 'Chapter 1 · 1603',
    term: 'Walloon Huguenot',
    explanation:
      'Walloons were French-speaking Calvinist Protestants ("Huguenots") from the southern Low Countries—modern southern Belgium and northern France around Lille and Avesnes—who fled Spanish Catholic persecution into sanctuary cities like Canterbury and Leiden.',
  },
  {
    id: 3,
    chapterLabel: 'Chapter 1 · 1620',
    term: 'Camlet merchant',
    explanation:
      'Camlet was a prized, tightly woven, nearly waterproof early-modern cloth spun from fine wool blended with silk or Angora goat hair—used for cloaks that had to shed cold North Sea and English rain.',
  },
  {
    id: 4,
    chapterLabel: 'Chapter 1 · 1620',
    term: 'Seele of the ship (& bare poles / topsail halyards)',
    explanation:
      'A "seele" is a sudden, violent sideways roll of a wooden ship in heavy seas. Sailing "under bare poles" meant every sail was furled because canvas would rip apart in the gale; the "topsail halyards" were the long hemp ropes used to hoist upper sail yards, trailing overboard in the storm.',
  },
  {
    id: 5,
    chapterLabel: 'Chapter 1 · Dec. 1620',
    term: 'Shallop',
    explanation:
      'A roughly thirty-foot open wooden coastal workboat fitted with oars and a single mast. The Pilgrims stowed their shallop cut into sections between the Mayflower’s decks and reassembled it at Cape Cod to explore shallow bays the ocean ship could not enter.',
  },
  {
    id: 6,
    chapterLabel: 'Chapter 2 · 1675–1676',
    term: 'King Philip’s War',
    explanation:
      'Named for Metacom ("King Philip"), Sachem of the Pokanoket Wampanoag, this 1675–1676 war across New England was proportionally the deadliest conflict in American history, destroying or burning more than half of New England’s frontier towns—starting directly in Swansea and Rehoboth.',
  },
  {
    id: 7,
    chapterLabel: 'Chapter 2 · 1686',
    term: 'Twenty shillings',
    explanation:
      'In pre-decimal British currency, twenty shillings equaled £1 sterling (12 pence to a shilling, 20 shillings to a pound). In 1680s frontier New England—where silver coin was scarce and most trades ran on barter—twenty shillings equaled roughly the value of a milk cow or two weeks of skilled carpentry.',
  },
  {
    id: 8,
    chapterLabel: 'Chapter 2 · April 19, 1775',
    term: 'Alarm of April 19, 1775',
    explanation:
      'Massachusetts towns maintained mounted alarm riders and pre-signed militia "minute rolls"; when British regulars marched on Lexington and Concord before dawn, church bells and drumbeats relayed the alarm southward to Bristol County within hours.',
  },
  {
    id: 9,
    chapterLabel: 'Chapter 3 · County Cavan',
    term: 'Drumlin hillside',
    explanation:
      'From the Irish droimnín ("little ridge"): steep, tear-shaped, whale-backed hills of compacted glacial clay left by Ice Age glaciers. County Cavan lies in the middle of Ireland’s dense drumlin belt—a maze of small green hills, winding lanes, and lakes. ("Drumbullion" itself comes from Droim Bhuilín.)',
  },
  {
    id: 10,
    chapterLabel: 'Chapter 3 · 1838–1839',
    term: 'Two-lives Drumbullion lease (& alienation)',
    explanation:
      'Instead of lasting a fixed number of years (like 30 years), an Irish "lease for lives" lasted for as long as two or three specific people named in the deed remained alive. "Alienation" is property-law shorthand for transferring or sub-assigning that lease to someone else—even your own son—which Baron Farnham’s strict landlord covenant forbade without his personal signature, letting him seize the deed back.',
  },
  {
    id: 11,
    chapterLabel: 'Chapter 3 · June 6, 1841',
    term: 'Sole extant 1841 census parish in County Cavan',
    explanation:
      'Almost all of Ireland’s nineteenth-century household census returns were pulped during World War I paper shortages or destroyed when the Public Record Office at Dublin’s Four Courts exploded on June 30, 1922. By pure archival luck, the original 1841 enumerators’ books for Killashandra Parish in County Cavan survived intact—preserving Richard Hix’s House 23 family sheet word for word.',
  },
  {
    id: 12,
    chapterLabel: 'Chapter 3 · 1847',
    term: 'Ten-pound freeholder',
    explanation:
      'When Britain passed Catholic Emancipation in 1829, Parliament simultaneously raised the Irish rural voting requirement fivefold—from a 40-shilling (£2) lease to a £10 freehold—wiping out 80% of rural voters overnight. Qualifying as a registered "£10 freeholder" meant county assessors certified Richard Hix’s holding was worth at least £10 a year above his rent, placing a village cartmaker well above landless day-laborers even during the Famine.',
  },
  {
    id: 13,
    chapterLabel: 'Chapter 3 · 1849–1851',
    term: 'Packet (ship)',
    explanation:
      'Originally named for carrying royal mail "packets," a mid-1800s Liverpool packet was a fast, square-rigged transatlantic sailing ship operating on a fixed departure timetable—rain or shine, full hold or not—carrying freight and hundreds of steerage emigrants in below-deck wooden bunks across to Castle Garden in 4 to 6 weeks.',
  },
  {
    id: 14,
    chapterLabel: 'Chapter 3 · c. 1803',
    term: '“Freedom job” (& bound out)',
    explanation:
      'When a colonial or early-republic parent died, town selectmen or guardians routinely "bound out" (indentured) children around age ten or eleven to a local farmer or tradesman for room, board, and schooling until their 21st birthday. Four months shy of twenty-one, young Jacob Bliss struck a bargain with his master to buy out his remaining indenture early by axe-clearing four acres of virgin forest at one acre per month.',
  },
  {
    id: 15,
    chapterLabel: 'Chapter 3 · 1709–1710',
    term: 'Palatine descendants',
    explanation:
      'Over 3,000 German Protestant refugees from the Rhine Palatinate (Kurpfalz)—devastated by French armies and the brutal freeze of 1708–1709—were shipped by Britain’s Queen Anne to New York in 1710 to make pine tar for the Royal Navy before striking out inland to pioneer the Schoharie and Mohawk Valleys (including German Flatts).',
  },
  {
    id: 16,
    chapterLabel: 'Chapter 4 · 1833–1849',
    term: 'Lippe-Detmold (& the Missouri Rhineland)',
    explanation:
      'Lippe-Detmold was a small independent German principality beside Westphalia at the edge of the Teutoburg Forest. Inspired by Gottfried Duden’s 1829 glowing book comparing the Missouri River bluffs west of St. Louis to the Rhine, thousands of Westphalian and Lippe families settled Franklin and Warren Counties—creating a fiercely anti-slavery, Union-loyal German corridor inside a slaveholding Border State.',
  },
  {
    id: 17,
    chapterLabel: 'Chapter 4 · 1862–1864',
    term: '54th Enrolled Missouri Militia',
    explanation:
      'Created by Union General John Schofield’s General Order No. 19 in July 1862, the Enrolled Missouri Militia (E.M.M.) drafted loyal Missouri men into local county regiments that could be called into active field service at an hour’s notice to defend rail bridges, river steamboat landings, and courthouses against Confederate guerrillas and Gen. Sterling Price’s 1864 invasion.',
  },
  {
    id: 18,
    chapterLabel: 'Chapter 4 · 1795',
    term: '“Tomahawk rights”',
    explanation:
      'On the late-1700s trans-Allegheny frontier of western Virginia, pioneers staked informal homestead claims ahead of official government land surveyors by girdling ("deadening") a ring of boundary trees around a spring head and chopping their initials into the bark with a tomahawk or hatchet—a customary claim Virginia land commissioners later recognized if the settler built a cabin and planted corn.',
  },
  {
    id: 19,
    chapterLabel: 'Chapter 4 · 1864–1865',
    term: 'Andersonville',
    explanation:
      'Officially Camp Sumter in southwestern Georgia, Andersonville was the deadliest prisoner-of-war stockade of the Civil War: an open, treeless timber pen crammed with up to 33,000 enlisted Union soldiers at once, where polluted water, starvation, and exposure killed nearly 13,000 of the 45,000 Union prisoners held there.',
  },
  {
    id: 20,
    chapterLabel: 'Chapter 5 · 1942–1945',
    term: 'Acceptance-sampling trials (& Mark 53 VT proximity fuze)',
    explanation:
      'Code-named "VT" ("Variable Time") to hide how it worked, the proximity fuze packed a miniature Doppler radar transmitter/receiver of ruggedized glass vacuum tubes into an artillery shell’s nose so it exploded automatically near an enemy warplane—increasing anti-aircraft lethality five- to tenfold. Because firing a fuze destroyed it, you could not test 100% of production; Charles Hicks designed mathematical statistical sampling plans proving whole factory lots would survive 20,000 Gs of cannon shock without misfiring.',
  },
  {
    id: 21,
    chapterLabel: 'Chapter 6 · Jan. 8, 1956',
    term: 'Official scorer in USAC',
    explanation:
      'Formed in late 1955 after the AAA exited auto racing, the United States Auto Club (USAC) became the official governing body of the Indianapolis 500 and National Championship racing. Before electronic transponders, the Chief Official Scorer directed teams of lap-chart auditors in the Speedway Pagoda to track 33 cars at 140+ mph lap-by-lap without error.',
  },
  {
    id: 22,
    chapterLabel: 'Chapter 6 · Oct. 1976',
    term: 'Sagamore of the Wabash',
    explanation:
      'Created in the 1940s, the Sagamore of the Wabash is the highest civilian honor an Indiana Governor can bestow—comparable to a Kentucky Colonel, but reserved for distinguished civic leadership and service to the state. "Sagamore" was the Northeastern Algonquian title for a wise tribal leader and counselor to the chief.',
  },
]
