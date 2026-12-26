// What still needs proof, or where two sources disagree. Shown at the top of that person's page.
// When a record settles one of these, delete its entry and put the record in the tree.
export interface OpenQuestion {
  /** 'link': a parent, child or identity isn't proven. 'detail': the person is right but a fact about them isn't. */
  kind: 'link' | 'detail'
  note: string
}

export const OPEN_QUESTIONS: Record<string, OpenQuestion> = {
  'john-b-kimbrell': {
    kind: 'link',
    note: 'The 1890 veterans census for Powell County, Ky. lists a John B. Kimbrell who served in Co. D, 14th Kentucky Cavalry from Aug. 15, 1862 to Sept. 16, 1863. Grant Kimbrell’s obituary names his father only as John. No record found so far proves they are the same man. An earlier version of this page said he survived Andersonville Prison. The 1890 list doesn’t mention prison, and Andersonville opened in February 1864, after that service ended.',
  },
  'jesse-bosworth': {
    kind: 'detail',
    note: 'The Bosworth Genealogy (No. 774) names Jesse, born Aug. 13, 1788, as a son of John Bosworth and Silence Maxham, and says he married Nancy Totman. The 1956 Buell genealogy calls the wife of Jesse Bosworth of Truxton Betsey Totman. The two are probably the same couple, because John Bosworth was living in Truxton when he applied for his pension in 1818, but the first name needs a record.',
  },
  'betsey-totman': {
    kind: 'link',
    note: 'The 1956 Buell genealogy calls her Betsey. The Bosworth Genealogy calls Jesse Bosworth’s wife Nancy Totman. No record found so far names her parents, so Stoddard Totman as her father, and the Rogers and Hopkins Mayflower lines through him, are not proven.',
  },
  'elizabeth-totman': {
    kind: 'link',
    note: 'The tree cites the Colrain town records for her parents, but there is no picture of that page here. Until someone finds it, Stoddard Totman as her father, and the Rogers and Hopkins Mayflower lines through him, are not proven.',
  },
  'heinrich-doxtader': {
    kind: 'link',
    note: 'His parents are not settled. The tree shows John Nicholas Dockstader and Catharina Van der Werken, but the research note on his own page names Margaretha Walrath as the mother. The Dockstader Family by Doris Dockstader Rooney is the book to check.',
  },
  'robert-hicks-sr': {
    kind: 'link',
    note: 'The match to the Robert Hicks of Drumbullion, County Cavan is likely but not proven. It rests on an index entry for an 1849 Killeshandra marriage, and there is no picture of the entry here. Some ages don’t fit, and the 1851 ship list reads “Rich.”, not Robert. A picture of the marriage entry, or a New York record naming his home parish, would settle it.',
  },
  'richard-hicks': {
    kind: 'link',
    note: 'He is Robert Hicks Sr.’s father only if Robert is the Robert Hicks listed at Drumbullion in 1841, which is likely but not proven.',
  },
  'christian-gerding': {
    kind: 'link',
    note: 'The Missouri family is on firmer ground than the German one. No record found so far proves who his parents in Germany were.',
  },
  'emma-dickmann': {
    kind: 'link',
    note: 'No record found so far proves who her parents were. A marriage or death certificate naming them would settle it.',
  },
  'ottilie-schroer': {
    kind: 'link',
    note: 'Her parents are not proven. The mother shown here would have been about 49 when Ottilie was born. A baptism or death certificate would settle it.',
  },
  'christian-ernst-biesemeier': {
    kind: 'link',
    note: 'No record found so far proves the link to the parents shown here.',
  },
  'jennie-wood': {
    kind: 'detail',
    note: 'Sources disagree about her birth year. Her 1948 death notice fits March 1865, but the 1930 census gives her age as 69, which means about 1861.',
  },
  'eunice-bennett': {
    kind: 'detail',
    note: 'Sources disagree about her birth year. The 1881 Bliss genealogy, p. 202, says Aug. 31, 1781. Families of Old Fairfield is cited for 1780, which also fits the age of 70 in the 1850 census.',
  },
  'pvt-peter-miller': {
    kind: 'link',
    note: 'His father is not settled. The tree shows Captain Garrett Miller of Smith’s Clove, who died in a British prison in 1777. The WeRelate page for the same pensioner names Henry Miller and Margaret Hempen, and its list of Garrett’s children has no Peter. A will or baptism naming his father would settle it.',
  },
  'levi-bliss': {
    kind: 'detail',
    note: 'His service with Lippitt’s regiment is a family tradition. The 1881 Bliss genealogy, p. 109, says only “It is said he was in Capt. Peck’s company, in Col. Lippitt’s R. I. regiment, in 1776.” The regiment fought at Trenton and Princeton, but no muster roll found so far puts him there. The Massachusetts rolls do list a Levi Bliss of Rehoboth in 1777 and 1778.',
  },
  'john-r-gerding': {
    kind: 'link',
    note: 'No record found so far names his parents. The tree tentatively links him through Henry Gerding of Warren County, Mo., who married Emma Niemann on March 11, 1875, because the direct attachment to Christian Heinrich Gerding and Louise Marie Keisker (born 1828) is chronologically impossible. John Rudolph Gerding Sr.’s Missouri death certificate should name his father and settle the link.',
  },
  'henry-gerding-warren': {
    kind: 'link',
    note: 'Two links here need proof: whether he was the father of John Rudolph Gerding Sr. of New Franklin, and who his own parents were. Warren County monuments and registers record a Henry Gerding (1844–1915) who married Emma Niemann on March 11, 1875 — eight years too early in birth to be a son of Christian Heinrich Gerding and Louise Marie Keisker, who married in Franklin County on June 14, 1852. Both links remain tentative until census and death certificates are checked.',
  },
  'simon-biesemeyer': {
    kind: 'link',
    note: 'His link as a son of Henry Simon William Biesemeyer and Anna Elizabeth Feldmann in Warren County, Mo., rests on neighborhood and naming evidence along the MKT corridor; a baptismal entry or Missouri death certificate naming his parents would confirm it.',
  },
  'james-b-hicks': {
    kind: 'link',
    note: 'He is placed as an elder son or close kinsman of Richard Hicks of Drumbullion because he settled alongside Robert Hicks Sr. in Stratford and Salisbury, Herkimer County, N.Y. However, the June 6, 1841 Killashandra census lists James Hix (age 25, born c. 1815–1816, married 1836) at Corradarren House 38, whereas Richard and Ann Hicks at Drumbullion House 23 recorded an 1817 marriage. James may have been born shortly before 1817, by an earlier wife, or in a brother’s household.',
  },
  'william-cassidy': {
    kind: 'link',
    note: 'William Cassidy of Drumconlester is proven by his daughter Mary Anne Cassidy’s March 15, 1849 Killeshandra marriage entry and the 1857 Griffith’s Valuation (Sheet 19). The further link to John Cassidy on the 1796 Killashandra flax-growers list is only a lead based on surname scarcity in that parish.',
  },
  'john-hicks-sr-drumbullion': {
    kind: 'link',
    note: 'John Hicks Sr. (c. 1760–1840) of Drumbullion is proven by the Dec. 1, 1838 Farnham two-lives lease (NLI MS 41,131/11) and the 1841 Killashandra census mortality table (House 25). Any connection above him to William Hicks of the 1761 County Cavan poll book or John Hickes of Kilkannan (1707 will) is an unproven parish-corridor lead.',
  },
  'mary-margaret-shipman': {
    kind: 'link',
    note: 'She is documented as the wife of George “Jurey” Teeple in colonial Somerset County, N.J., Lutheran baptismal registers, but her placement as a daughter of Harmon Shipman and Elizabeth — rests on neighborhood naming patterns rather than a probate or baptismal record.',
  },
  'ruth-cobb-dunham': {
    kind: 'link',
    note: 'Attleborough, Mass. vital records document her June 13, 1761 marriage intentions with Abial Dunham Sr. and the births of their children, but no baptism or Bristol County probate record found so far proves which Taunton or Norton Cobb household were her parents.',
  },
  'william-wood-fonda': {
    kind: 'link',
    note: 'His Fonda and Mohawk Township census entries and Caughnawaga Cemetery monument establish his 1836–1887 lifespan and marriage to Abigail E. Wilson, while his upstream Montgomery County Wood parentage still awaits an explicit probate or death-record citation.',
  },
  'sarah-helen-ansell': {
    kind: 'link',
    note: 'Her placement as a daughter of Job Ansell rests on English parish and immigration clues; a certified civil or parish marriage entry naming her father would confirm it.',
  },
  'maria-casselman': {
    kind: 'link',
    note: 'Mohawk Valley church and family records establish her marriage into the Dockstader line, while her exact Casselman parental link warrants primary baptismal image verification in the Stone Arabia / Palatine church registers.',
  },
  'dewitt-clinton-jones': {
    kind: 'link',
    note: 'His marriage to Margaret Rebecca Randall and residences in Bartholomew County, Ind., and Danville, Ill., are well documented, while his upstream Jones parentage awaits an explicit probate, Bible, or death-certificate image.',
  },
  'jasper-writer-randall': {
    kind: 'link',
    note: 'His Orange County, N.Y., birth (1800) and Wabash Valley pioneer household with Sarah Stutler are well documented, while the upstream Orange County Randall/Writer parental link still awaits a primary will or deed citation.',
  },
  'thomas-buell': {
    kind: 'detail',
    note: 'Harlow Dunham Curtis’s 1956 Descendants of Thomas (5) Buell traces his colonial Connecticut parentage to Ensign Joseph Buell and Anna Submit Colton; verifying the original Somers/Coventry town vital and probate pages directly would back the published genealogy with primary scans.',
  },
}
