export interface CrossedPathBranchGroup {
  branchLabel: string
  ancestorIds: string[]
}

export interface CrossedPathEncounter {
  id: string
  years: string
  location: string
  interactionType: string
  yearsBeforeUnionBadge: string
  headline: string
  imageUrl: string
  docId: string
  branchesInvolved: CrossedPathBranchGroup[]
  narrative: string
  primaryProof: string
}

export const CROSSED_PATHS_ENCOUNTERS: CrossedPathEncounter[] = [
  {
    id: 'cp-1777-pluckemin-three-way',
    years: 'January 4–5, 1777',
    location: 'Pluckemin & Basking Ridge, Somerset County, New Jersey',
    interactionType: 'Three Separate Family Quadrants on the Same 5-Mile Winter Road',
    yearsBeforeUnionBadge: '142 yrs before Hicks–Teeple · 193 yrs before Hicks–Kimbrell',
    headline: 'Pvt. Levi Bliss Marches With Washington Straight Through the Teeple, Montanye & Miller Farmsteads',
    imageUrl: './docs/tree/summary-art/cp-1777-pluckemin-artillery.jpg',
    docId: 'doc-art-cp-1777-pluckemin',
    branchesInvolved: [
      {
        branchLabel: 'Dad’s Paternal Bliss Line (Marching from R.I./Mass.)',
        ancestorIds: ['levi-bliss'],
      },
      {
        branchLabel: 'Dad’s Paternal Teeple–Montanye Line (Living in Pluckemin, N.J.)',
        ancestorIds: ['johann-georg-dippel', 'george-teeple-sloansville', 'edward-montanye'],
      },
      {
        branchLabel: 'Mom’s Maternal Holt–Leeper–Miller Line (5 Miles Away at Basking Ridge, N.J.)',
        ancestorIds: ['capt-garrett-miller', 'pvt-peter-miller'],
      },
    ],
    narrative:
      'On January 4–5, 1777 — the morning after fighting under George Washington at the Battle of Princeton — Pvt. Levi Bliss marched north with the 160 exhausted survivors of Col. Christopher Lippitt’s Rhode Island Continental Regiment directly into the crossroads village of Pluckemin, Somerset County, New Jersey, where local farm families fed and provisioned the column before it marched five miles past Basking Ridge into Morristown winter quarters. Living right in Pluckemin that winter were 83-year-old Palatine patriarch Johann Georg Dippel (who died there in 1777), his grandson George Teeple, and Edward Montanye — the ancestors of Seward Hicks’s future wife Abbie Teeple. Five miles up the exact same Somerset ridge road at Basking Ridge lived militia officer Capt. Garrett Miller Sr. (captured later in 1777 and killed in a British NY prison) and his teenaged soldier son Pvt. Peter Miller — Sarah (Kimbrell) Hicks’s maternal ancestors. Three completely separate quadrants of Ryan Hicks’s family tree physically converged on five miles of frozen New Jersey road nearly two centuries before Bob Hicks married Sarah Kimbrell in Lafayette.',
    primaryProof:
      'NPS Morristown / Ten Crucial Days Campaign Roll of Col. Christopher Lippitt’s R.I. Regt. (Jan. 3–18, 1777); Pluckemin & Raritan First Reformed Church Registers (Somerset Co., N.J.); Basking Ridge Gravestone & Militia Roll of Capt. Garrett Miller Sr.',
  },
  {
    id: 'cp-1729-raritan-church',
    years: '1729–1776',
    location: 'Raritan First Reformed Church & Bedminster/Basking Ridge, Somerset Co., N.J.',
    interactionType: 'Same Colonial Country Parish Across Dad’s & Mom’s Sides',
    yearsBeforeUnionBadge: '241 years before Bob Hicks married Sarah Kimbrell (1970)',
    headline: 'Dad’s Teeple–Montanye Ancestors and Mom’s Miller Ancestors Worshiped in the Same Somerset County Valley',
    imageUrl: './docs/tree/summary-art/cp-1729-raritan-dutch-church.jpg',
    docId: 'doc-art-cp-1729-raritan',
    branchesInvolved: [
      {
        branchLabel: 'Dad’s Paternal Teeple & Montanye Line',
        ancestorIds: ['johann-georg-dippel', 'edward-montanye', 'george-teeple-sloansville'],
      },
      {
        branchLabel: 'Mom’s Maternal Holt & Leeper (Double Miller) Line',
        ancestorIds: ['william-miller-basking-ridge', 'capt-garrett-miller', 'pvt-peter-miller'],
      },
    ],
    narrative:
      'Before one line migrated north to Schoharie and Fonda, New York, and the other migrated over the Alleghenies to Marion and Preston Counties, West Virginia (and later Selma, Indiana), both families lived five miles apart in northern Somerset County, New Jersey, for nearly fifty years. On May 25, 1729, William Miller and Margaritha Strassweg brought their infant son Garrett Miller Sr. (Mom’s ancestor) to the baptismal font of the First Reformed Dutch Church of Raritan (Somerville) — the exact Dutch Reformed parish network serving Ide and Edward Montanye and neighboring Pluckemin Palatine settlers Johann Georg Dippel and George "Jurey" Teeple (Dad’s ancestors).',
    primaryProof:
      'First Reformed Church of Raritan (Somerville) Baptismal Register, May 25, 1729 (Somerset Co. Historical Quarterly); Somerset County Tax Ratables of Bedminster, Bridgewater & Bernards Townships.',
  },
  {
    id: 'cp-1615-leiden-walloon-church',
    years: '1615–1620',
    location: 'Walloon Reformed Church (Vrouwekerk), Leiden, Holland',
    interactionType: 'Fellow Communicants in the Same French-Speaking Refugee Church',
    yearsBeforeUnionBadge: '322 years before Charles Hicks married Ruth Muller (1942)',
    headline: 'Two Exiled Families Shared Pews in Leiden’s Walloon Church — Then Founded Plymouth and Manhattan Separately',
    imageUrl: './docs/tree/leiden-pieterskerk.jpg',
    docId: 'doc-photo-leiden-pieterskerk',
    branchesInvolved: [
      {
        branchLabel: 'Grandma Ruth Muller’s Mayflower Cooke–Mahieu Line (Bound for Plymouth, 1620)',
        ancestorIds: ['francis-cooke', 'hester-mahieu', 'john-robinson-leiden', 'gov-william-bradford'],
      },
      {
        branchLabel: 'Grandpa Charles Hicks’s Teeple–Montanye–de Forest Line (Bound for New Amsterdam, 1624/37)',
        ancestorIds: ['jesse-de-forest', 'dr-johannes-delamontagne', 'rachel-de-forest'],
      },
    ],
    narrative:
      'Between 1615 and July 1620 inside the walled university city of Leiden, two groups of French-speaking Protestant exiles attended communion and baptisms under the same roof at the Walloon Reformed Church (the Vrouwekerk): woolcomber Francis Cooke and his Walloon wife Hester le Mahieu (admitted June 1603), alongside Walloon dyer Jessé de Forest and Leiden University medical student Johannes Mousnier de la Montagne (enrolled Nov. 19, 1619, who married Jessé’s daughter Rachel de Forest in Leiden). In July 1620 Francis Cooke sailed on the Mayflower to help plant Plymouth Colony; months later Jessé de Forest drafted the famous 1621 Leiden Round-Robin Petition that led to the founding of New Amsterdam (Manhattan). After diverging between New England and Dutch New York for ten generations, their descendants Charles Robert Hicks and Ruth Frances Muller reunited in Syracuse on June 13, 1942.',
    primaryProof:
      'Walloon Church Registers of Leiden (Vrouwekerk Communion & Baptismal Rolls, 1603–1624); Leiden University Matriculation Album (Nov. 19, 1619); 1621 Round-Robin Petition (British National Archives CO 1/1).',
  },
  {
    id: 'cp-1630-plymouth-middleborough-deeds',
    years: '1630–1669',
    location: 'Plymouth Village & Namassakett (Middleborough), Plymouth Colony',
    interactionType: 'Direct Land Deeds & Co-Proprietors of the 1662 Twenty-Six Men’s Purchase',
    yearsBeforeUnionBadge: '312 years before Charles Hicks married Ruth Muller (1942)',
    headline: 'John Howland & Lt. John Tomson Signed Plymouth Deeds and Bought Middleborough Alongside Samuel Eddy',
    imageUrl: './docs/tree/mayflower-harbor-1882.jpg',
    docId: 'doc-bradford-passengers',
    branchesInvolved: [
      {
        branchLabel: 'Grandpa Charles Hicks’s Bliss–Bullock–Eddy Line',
        ancestorIds: ['samuel-eddy-plymouth'],
      },
      {
        branchLabel: 'Grandma Ruth Muller’s Mayflower Bradford, Howland & Cooke–Tomson Lines',
        ancestorIds: ['gov-william-bradford', 'john-howland', 'john-tomson', 'mary-cooke'],
      },
    ],
    narrative:
      'When 22-year-old Cranbrook tailor Samuel Eddy landed at Plymouth aboard the Handmaid on October 29, 1630 (an ancestor of Grandpa Charles Hicks via Ina Bliss), the tiny village of fewer than 300 souls was governed directly by Gov. William Bradford, and Eddy’s immediate neighbors and land-deed partners were Mayflower passengers John Howland, Francis Cooke, and Stephen Hopkins (all ancestors of Grandma Ruth Muller). In 1638/1645 Samuel Eddy and John Howland executed direct Plymouth land conveyances, and in March 1661/62 Samuel Eddy and Lt. John Tomson (husband of Mayflower daughter Mary Cooke) joined together as co-proprietors of the landmark Twenty-Six Men’s Purchase from Sachem Wampatuck to found the town of Middleborough.',
    primaryProof:
      'Plymouth Colony Records: Deeds, Vol. 1; Thomas Weston, History of the Town of Middleboro, Massachusetts (Twenty-Six Men’s Purchase of 1662); R.C. Anderson, The Great Migration Begins.',
  },
  {
    id: 'cp-1643-rehoboth-king-philips-war',
    years: '1643–1676',
    location: 'Rehoboth "Ring of the Green" & Swansea, Plymouth Colony',
    interactionType: 'Town Clerk Recording Neighbor’s Deeds & Joint Garrison Defense Under Fire',
    yearsBeforeUnionBadge: '299 years before Charles Hicks married Ruth Muller (1942)',
    headline: 'Rehoboth Town Clerk Richard Bullock Recorded the Bosworths’ Lands — Then Maj. William Bradford Jr. Relieved Their Burning Garrisons',
    imageUrl: './docs/tree/king-philips-war-1675.jpg',
    docId: 'doc-art-king-philips-war',
    branchesInvolved: [
      {
        branchLabel: 'Grandpa Charles Hicks’s Rehoboth Founders (Bliss, Bullock, Bowen, Ormsbee, Kendrick, Eddy)',
        ancestorIds: ['thomas-bliss-rehoboth', 'jonathan-bliss', 'richard-bullock', 'richard-bowen', 'john-ormsbee', 'george-kendrick'],
      },
      {
        branchLabel: 'Grandma Ruth Muller’s Swansea/Plymouth Line (Bosworth, Howland & Maj. Bradford)',
        ancestorIds: ['jonathan-bosworth-sr', 'jonathan-bosworth-jr', 'hannah-howland', 'elizabeth-tilley', 'william-bradford-jr'],
      },
    ],
    narrative:
      'Three centuries before Charles Hicks and Ruth Muller met in Syracuse, their ancestors lived side by side around the Seekonk Common ("Ring of the Town") in Rehoboth and neighboring Swansea. From 1659 to 1667, Rehoboth’s 2nd Town Clerk Richard Bullock (Charles’s ancestor) recorded in his own handwriting the town allotments and vital entries of tailor Jonathan Bosworth Sr. and Jonathan Bosworth Jr. (Ruth’s ancestors), while blacksmiths Thomas and Jonathan Bliss worked the town forge down the green and Deputy Richard Bowen presided at town meetings. When King Philip’s War erupted in Swansea in June 1675 and forty Rehoboth houses burned on March 28, 1676, Plymouth Commander-in-Chief Maj. William Bradford Jr. (Ruth’s ancestor) marched directly to the relief of the Swansea and Rehoboth garrisons sheltering both branches (where Mayflower survivor Elizabeth Tilley Howland also lived out her final years with daughter Hannah Bosworth until 1687).',
    primaryProof:
      'Rehoboth Town Proprietors’ & Town Meeting Books (1643–1676, clerk entries of Richard Bullock); James N. Arnold, Vital Record of Rehoboth, 1642–1896; Plymouth Colony War Council Records (1675–76).',
  },
  {
    id: 'cp-1648-hingham-diary',
    years: 'May 18, 1648',
    location: 'Old Ship Parish, Hingham, Massachusetts Bay Colony',
    interactionType: 'Minister Recording Another Branch Ancestor’s Burial in His Personal Diary',
    yearsBeforeUnionBadge: '196 years before John H. Buell married Susan Sarepta Bosworth (1844)',
    headline: 'Rev. Peter Hobart Personally Recorded Widow Mary Bosworth’s Death in His Hingham Diary',
    imageUrl: './docs/tree/summary-art/cp-1648-hingham-ship-church.jpg',
    docId: 'doc-art-cp-1648-hingham',
    branchesInvolved: [
      {
        branchLabel: 'Buell–Blodgett–Robinson–Bingham–Ripley–Hobart Sub-Branch',
        ancestorIds: ['rev-peter-hobart', 'william-ripley'],
      },
      {
        branchLabel: 'Bosworth–Howland Sub-Branch',
        ancestorIds: ['mary-bosworth', 'jonathan-bosworth-sr'],
      },
    ],
    narrative:
      'Fourteen years after Edward Bosworth died aboard the Elizabeth & Dorcas entering Boston Harbor in 1634, his widow Mary Bosworth passed away in Hingham on May 18, 1648. The minister who pastored her family and entered her May 18, 1648 death in his famous Hingham Diary was Cambridge-educated founding pastor Rev. Peter Hobart (1604–1679) — himself a direct ancestor on a completely separate Connecticut branch (via Elizabeth Hobart → Joshua Ripley → Faith Ripley Bingham → Jerusha Bingham Robinson → Irena Robinson Blodgett → Irene Blodgett Buell) that would not marry a Bosworth descendant until Truxton, New York, nearly two centuries later.',
    primaryProof:
      'Diary of Rev. Peter Hobart of Hingham (entry of May 18, 1648, NEHGR 121:19); History of the Town of Hingham, Massachusetts.',
  },
  {
    id: 'cp-1667-killingworth-cousins',
    years: '1667–1776',
    location: 'Killingworth, Connecticut Colony',
    interactionType: 'Co-Founding Town Neighbors & Newly Uncovered 7th-Cousin Loop',
    yearsBeforeUnionBadge: '256 years before Charles Hicks married Ruth Muller (1942)',
    headline: 'Ensign Joseph Buell and Town Moderator Elnathan Stevens Were First Cousins in Tiny Killingworth',
    imageUrl: './docs/tree/windsor-connecticut-colonial.jpg',
    docId: 'doc-buell-1956-bradford',
    branchesInvolved: [
      {
        branchLabel: 'Grandma Ruth Muller’s Buell–Griswold–Stevens Line',
        ancestorIds: ['edward-griswold', 'william-stevens', 'mary-meigs', 'judith-stevens', 'ensign-joseph-buell'],
      },
      {
        branchLabel: 'Grandpa Charles Hicks’s Bliss–Bennett–Stevens Line',
        ancestorIds: ['deacon-josiah-stevens', 'elnathan-stevens', 'mary-stevens-bennett', 'capt-najah-bennett'],
      },
    ],
    narrative:
      'Cross-checking our 464-person pedigree uncovered a genuine colonial cousinship between Grandpa Dr. Charles R. Hicks and Grandma Ruth Frances Muller: Killingworth pioneers William Stevens (1630–1704) and Mary (Meigs) Stevens (1633–1703) are direct ancestors of BOTH! Through daughter Judith (Stevens) Buell, they were ancestors of Ruth Muller; through son Deacon Josiah Stevens and grandson Elnathan Stevens (1703–1776, moderator of Killingworth’s 1774 Revolutionary town meetings and father of Mary [Stevens] Bennett), they were ancestors of Charles Hicks. For more than sixty years in Killingworth, first cousins Ensign Joseph Buell (1710–1790) and Elnathan Stevens (1703–1776) farmed neighboring homesteads and sat in the same meetinghouse — making Charles Hicks and Ruth Muller 7th cousins once removed.',
    primaryProof:
      'Barbour Collection of Killingworth, Conn. Vital Records (marriages of Judith Stevens 1686, Josiah Stevens 1699, Elnathan Stevens 1728, Mary Stevens 1777); Killingworth Town Meeting Records (1774).',
  },
  {
    id: 'cp-1698-windham-clerk-neighbors',
    years: '1697–1727',
    location: 'Windham, Connecticut Colony',
    interactionType: 'Town Clerk & Selectman Governing Another Branch’s Homestead & Marriage',
    yearsBeforeUnionBadge: '239 years before Charles Hicks married Ruth Muller (1942)',
    headline: 'Windham Town Clerk Joshua Ripley & Deacon Thomas Bingham Governed the Frontier Village Where Samuel Abbe & Mercy Ormsbee Settled',
    imageUrl: './docs/tree/windham-connecticut-historic.jpg',
    docId: 'doc-buell-1956-bradford',
    branchesInvolved: [
      {
        branchLabel: 'Grandma Ruth Muller’s Ripley–Bradford–Bingham–Robinson Line',
        ancestorIds: ['joshua-ripley', 'hannah-bradford', 'thomas-bingham', 'peter-robinson'],
      },
      {
        branchLabel: 'Grandpa Charles Hicks’s Bliss–Ormsbee–Abbe Line',
        ancestorIds: ['samuel-abbe', 'mercy-abbe', 'jonathan-ormsbee'],
      },
    ],
    narrative:
      'Five years after testifying in the 1692 Salem Witchcraft proceedings against Sarah Good, Salem Village farmer Samuel Abbe moved his family to the newly laid-out eastern Connecticut settlement of Windham in 1697, where he died in March 1698 and where his daughter Mercy Abbe married Rehoboth-born Jonathan Ormsbee on June 8, 1703 (ancestors of Charles Hicks via Ina Bliss). Serving as Windham’s very first Town Clerk, Town Treasurer, and Justice of the Peace recording the village’s deeds, estates, and vital registers was Joshua Ripley — husband of Plymouth Colony’s first female physician Hannah (Bradford) Ripley — alongside founding Windham Deacon Thomas Bingham and Lt. Peter Robinson (all ancestors of Ruth Muller).',
    primaryProof:
      'Windham, Conn. Town & Probate Records (Vol. 1, 1692–1727, clerkship of Joshua Ripley); Barbour Collection Windham VRs (Ormsbee–Abbe marriage, June 8, 1703).',
  },
  {
    id: 'cp-1597-daventry-market',
    years: '1597–1618',
    location: 'Daventry, Preston Parva & Watford, Northamptonshire, England',
    interactionType: 'Neighboring Villages 5.5 Miles Apart Sharing the Same Market Town',
    yearsBeforeUnionBadge: '330+ years before Charles Hicks married Ruth Muller (1942)',
    headline: 'Blacksmiths John & Thomas Bliss and Mayflower Signer Thomas Rogers Shared the Daventry Market Ridge',
    imageUrl: './docs/tree/northamptonshire-daventry-church.jpg',
    docId: 'doc-photo-daventry',
    branchesInvolved: [
      {
        branchLabel: 'Grandpa Charles Hicks’s Paternal Bliss Blacksmith Line (Preston Parva & Daventry)',
        ancestorIds: ['john-bliss-preston', 'thomas-bliss-rehoboth', 'dorothy-wheatley'],
      },
      {
        branchLabel: 'Grandma Ruth Muller’s Mayflower Rogers Line (Watford, 5.5 Miles North)',
        ancestorIds: ['thomas-rogers-mayflower', 'alice-cosford', 'joseph-rogers'],
      },
    ],
    narrative:
      'In late Elizabethan and early Jacobean Northamptonshire, village blacksmith John Bliss worked his forge at Preston Parva while his son Thomas Bliss lived in the borough of Daventry (marrying Dorothy Wheatlie at Holy Cross Church, Daventry, in Nov. 1614). Just five and a half miles north across the same upland ridge in Watford lived camlet merchant Thomas Rogers and Alice Cosford (married at Watford in Oct. 1597) with young son Joseph Rogers before departing for Leiden and the 1620 Mayflower. Daventry was the statutory weekly market borough where Watford clothiers and Preston/Daventry smiths traded side by side — yet their lines did not unite until June 13, 1942 in Syracuse, New York, when Dr. Charles Robert Hicks (10th generation from John Bliss via Thomas, Jonathan, Samuel, Abraham, Pvt. Levi, Jacob, Lt. Samuel L. Bliss, Ina Bliss Hicks, and Seward Bliss Hicks) married Ruth Frances Muller (11th generation from Thomas Rogers via Lt. Joseph, Thomas, Eleazer, Experience Rogers Totman, Joshua, Pvt. Stoddard Totman, Elizabeth Totman Call, Joel Call Jr., Henry DeWitt Call, and Frances Call Muller).',
    primaryProof:
      'Holy Cross Parish Register, Daventry, Northamptonshire (1614); St. Peter & St. Paul Parish Register, Watford, Northamptonshire (1597–1603); Archdeaconry of Northampton Probate Rolls.',
  },
  {
    id: 'cp-1864-petersburg-trenches',
    years: 'June–December 1864',
    location: 'Siege of Petersburg & Bermuda Hundred, Virginia',
    interactionType: 'Manning Parallel Union Siege Lines From Two Different States',
    yearsBeforeUnionBadge: '106 years before Bob Hicks married Sarah Kimbrell (1970)',
    headline: 'Cavan Immigrant Pvt. James B. Hicks (16th N.Y.) and Hoosier Pioneer Pvt. John Andrew Pittser (60th Ohio) Fought Side by Side at Petersburg',
    imageUrl: './docs/tree/summary-art/cp-1864-petersburg-trenches.jpg',
    docId: 'doc-art-cp-1864-petersburg',
    branchesInvolved: [
      {
        branchLabel: 'Dad’s Paternal County Cavan Hicks Line (16th N.Y. Heavy Artillery)',
        ancestorIds: ['james-b-hicks'],
      },
      {
        branchLabel: 'Mom’s Maternal Pittser Line (Co. E, 60th Ohio Volunteer Infantry)',
        ancestorIds: ['john-andrew-pittser'],
      },
    ],
    narrative:
      'During the grueling summer and autumn of 1864 outside Petersburg, Virginia, two Union soldiers from opposite halves of our modern family stood within earshot of the same Confederate artillery barrages without knowing their descendants would one day unite in Lafayette, Indiana: twenty-year-old Pvt. John Andrew Pittser of Company E, 60th Ohio Infantry (Burnside’s IX Corps, pressing the eastern Petersburg earthworks after Cold Harbor) and fifty-year-old County Cavan immigrant Pvt. James B. Hicks of the 16th New York Heavy Artillery (Butler’s Army of the James, holding the adjacent Bermuda Hundred and Petersburg siege sector before sailing to storm Fort Fisher).',
    primaryProof:
      'Official Records of the Union and Confederate Armies, Series I, Vol. XL & XLII (Petersburg & Bermuda Hundred Operations, June–Dec. 1864); 1890 Union Veterans Schedule (Salisbury, N.Y.) & Pension Roll (Kirklin, Ind.).',
  },
  {
    id: 'cp-1848-missouri-river-bend',
    years: '1848–1864',
    location: 'New Haven (Franklin Co.) & Pinckney / Marthasville (Warren Co.), Missouri',
    interactionType: 'Opposite Banks of the Same 10-Mile Missouri River Bend & 1864 Union Defense',
    yearsBeforeUnionBadge: '80+ years before the 1939 & 1946 Gerding–Biesemeyer Weddings',
    headline: 'Four German Pioneer Families Settled Opposite Banks of One Missouri River Bend Before Moving Together Up the Katy Railroad',
    imageUrl: './docs/tree/missouri-rhineland-hermann.jpg',
    docId: 'doc-missouri-rhineland',
    branchesInvolved: [
      {
        branchLabel: 'Mike Gerding’s Paternal Gerding & Dieckmann Pioneers (New Haven & Marthasville)',
        ancestorIds: ['christian-gerding', 'louise-keisker', 'heinrich-wilhelm-dieckmann'],
      },
      {
        branchLabel: 'Mike Gerding’s Maternal Biesemeier & Schroer Pioneers (Pinckney & Holstein)',
        ancestorIds: ['christian-friedrich-biesemeier', 'christian-ernst-biesemeier', 'conrad-biesemeier-5th-iowa', 'william-heinrich-schroer'],
      },
    ],
    narrative:
      'Decades before their descendants met at Immanuel Evangelical Church in New Franklin, Howard County, all four of Mike Gerding’s Westphalian and Lippe-Detmold ancestral families lived across a single ten-mile ferry crossing of the Missouri River: William Heinrich Schroer’s Ladbergen colony (1837) and Christian Friedrich Biesemeier’s Lippe family (1848–49) on the north bank at Pinckney and Holstein in Warren County, alongside William Dieckmann at nearby Marthasville and 1848 Minden immigrant Pvt. Christian Heinrich Gerding directly opposite on the south bluff at Boeuf Township / New Haven in Franklin County. All four households weathered the 1849 Missouri River cholera summer and Gen. Sterling Price’s 1864 Confederate raid along the river hills before the MKT ("Katy") Railroad drew the next generations upriver to New Franklin.',
    primaryProof:
      '1850 & 1860 U.S. Federal Censuses of Boeuf Twp. (Franklin Co.) & Pinckney/Elkhorn Twps. (Warren Co., Mo.); Enrolled Missouri Militia Service Roll (54th E.M.M., 1863–64); Lippe Emigration Archives.',
  },
  {
    id: 'cp-1953-purdue-campus',
    years: 'Spring & Autumn 1953',
    location: 'Purdue University Campus, West Lafayette, Indiana',
    interactionType: 'Graduating GI Bill Senior & Newly Arrived Purdue Professor in the Same Year',
    yearsBeforeUnionBadge: '17 years before Bob Hicks married Sarah Jane Kimbrell (Aug. 1970)',
    headline: 'WWII Veteran Les Kimbrell Graduated From Purdue Engineering the Exact Year Dr. Charles R. Hicks Joined the Purdue Faculty',
    imageUrl: './docs/tree/purdue-university-arch.jpg',
    docId: 'doc-purdue-arch',
    branchesInvolved: [
      {
        branchLabel: 'Paternal Hicks Side (Arriving from Syracuse University, 1953)',
        ancestorIds: ['charles-hicks', 'bob-hicks'],
      },
      {
        branchLabel: 'Maternal Kimbrell Side (Purdue Mechanical Engineering Class of 1953)',
        ancestorIds: ['les-kimbrell', 'sarah-kimbrell'],
      },
    ],
    narrative:
      'Seventeen years before Robert Peter "Bob" Hicks and Sarah Jane Kimbrell stood together at First Baptist Church in downtown Lafayette in August 1970, their fathers crossed paths in the same pivotal academic year of 1953 on the Purdue University campus: WWII Army veteran Les Kimbrell completed his GI Bill Bachelor of Science in Mechanical Engineering in the Class of 1953 just as WWII Naval Ordnance proximity-fuze statistician Dr. Charles R. Hicks arrived from Syracuse to join the Purdue faculty (where Charles taught engineering design-of-experiments across the very quadrangle Les had just walked) and moved three-year-old Bob to 1016 South 22nd Street across the Wabash.',
    primaryProof:
      'Purdue University Commencement & Alumni Register (B.S.M.E. Class of 1953, Leslie M. Kimbrell); Purdue University Faculty Appointment Roll (1953, Dr. Charles R. Hicks).',
  },
  {
    id: 'cp-1770-ulster-erne-corridor',
    years: 'c. 1760–1849',
    location: 'Killashandra, Co. Cavan & Southern Co. Donegal (River Erne Basin, Ulster, Ireland)',
    interactionType: 'Both Parents’ Trees Emerging From Neighboring Ulster Counties 35 Miles Apart',
    yearsBeforeUnionBadge: '200 years before Bob Hicks married Sarah Jane Kimbrell (1970)',
    headline: 'Dad’s County Cavan Hicks & Cassidy Ancestors and Mom’s County Donegal Pioneer Henry P. Leeper Originated Along the Same Northwest Ulster River Basin',
    imageUrl: './docs/tree/ai-drumbullion-cavan-1841.jpg',
    docId: 'doc-ai-drumbullion-1841',
    branchesInvolved: [
      {
        branchLabel: 'Dad’s Paternal County Cavan Ulster Line (Drumbullion & Drumconlester)',
        ancestorIds: ['john-hicks-sr-drumbullion', 'richard-hicks', 'robert-hicks-sr', 'mary-cassidy'],
      },
      {
        branchLabel: 'Mom’s Maternal County Donegal Ulster Line (Donegal -> New Jersey -> Monongah, W.Va.)',
        ancestorIds: ['henry-p-leeper', 'william-harrison-leeper', 'dorothea-leeper'],
      },
    ],
    narrative:
      'Long before Bob Hicks and Sarah Jane Kimbrell met in Lafayette, both sides of the family shared roots in neighboring counties of northwestern Ulster, Ireland. While John Hix Snr. (b. c. 1760) and cartmaker Richard Hix worked the Erne headwater drumlins of Killashandra Parish in County Cavan, Mom’s 4th-great-grandfather Henry P. Leeper (c. 1770–1822) was born right down the River Erne corridor in neighboring County Donegal — sailing across the Atlantic in the post-Revolutionary wave, marrying Mary "Polly" Meyers in New Jersey, and blazing 1795 tomahawk boundary rights at Monongah on the West Fork of the Monongahela fifty-four years before the Cavan Hicks brothers boarded Liverpool packets for New York.',
    primaryProof:
      '1841 Census of Ireland, Killashandra Parish, Co. Cavan (NAI); Geo. A. Dunnington, History and Progress of the County of Marion, W.Va. (1880); WVU Harry T. Leeper & Thomas M. Leeper Family Papers.',
  },
]
