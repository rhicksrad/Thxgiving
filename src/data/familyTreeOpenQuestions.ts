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
}
