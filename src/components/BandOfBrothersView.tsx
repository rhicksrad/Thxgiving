import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { priv } from '../data/treePrivate'
import {
  BAND_OF_BROTHERS_SUMMARY_STATS,
  MILITARY_CONFLICT_ERAS,
  type BandOfBrothersMember,
  type FamilyQuadrant,
} from '../data/familyBandOfBrothersData'
import { PEOPLE_MAP, isDocumentedSlaveholder } from '../data/familyTreePeople'
import { getPersonSurname, getSurnameHex } from '../data/familySurnameColors'
import { getPersonVisual, isAiGeneratedVisual } from '../data/familyTreeDocs'

export type MilitaryRosterLens =
  | 'all'
  | 'gold-star'
  | 'pow-wounded'
  | 'direct'
  | 'collateral'
  | 'loyalist'

export interface BandOfBrothersViewProps {
  surface: 'paper' | 'dark'
  liveAvatarByPersonId?: Record<string, string>
  onSelectPerson: (personId: string) => void
  onOpenDoc: (docId: string) => void
}

const QUADRANT_LABELS: Record<FamilyQuadrant | 'all', string> = {
  all: 'All 4 Family Quadrants (Default)',
  'hicks-paternal': 'Hicks Side · Paternal (Hicks, Bliss, Call, Teeple)',
  'hicks-maternal': 'Kimbrell & Holt Side · Maternal (Kimbrell, Holt, Pittser, Leeper)',
  'gerding-paternal': 'Gerding Side · Paternal (Gerding, Biesemeyer, Schroer)',
  'gerding-maternal': 'Woody & Tiedt Side · Maternal (Woody, Tiedt, Dutton, Gile)',
}

const LENS_LABELS: Record<MilitaryRosterLens, string> = {
  all: 'All Service Members (Default)',
  'gold-star': '★ Gold-Star Fallen & MIA Roll',
  'pow-wounded': '⛓ Prisoners of War & Wounded in Action',
  direct: 'Direct Ancestors & Gen 0 Only',
  collateral: 'Brothers, Uncles, In-Laws & Cousins Only',
  loyalist: '♔ British Crown Loyalists (1775–1814)',
}

function resolveMemberThumb(
  member: BandOfBrothersMember,
  liveAvatarByPersonId?: Record<string, string>
): string {
  if (member.customThumbUrl) return member.customThumbUrl
  const pid = member.personId && PEOPLE_MAP[member.personId]
    ? member.personId
    : member.anchorPersonId
  if (liveAvatarByPersonId?.[pid]) return liveAvatarByPersonId[pid]
  const node = PEOPLE_MAP[pid]
  if (!node) return './docs/tree/civil-war-16th-ny-artillery.jpg'
  return getPersonVisual(node.id, node.branch, node.gen).imageUrl
}

function resolveMemberAccent(
  member: BandOfBrothersMember,
  fallbackHex: string
): string {
  if (member.allegiance === 'loyalist') return '#7A2848'
  const pid = member.personId && PEOPLE_MAP[member.personId]
    ? member.personId
    : member.anchorPersonId
  const node = PEOPLE_MAP[pid]
  if (!node) return fallbackHex
  return getSurnameHex(getPersonSurname(node))
}

export default function BandOfBrothersView({
  surface,
  liveAvatarByPersonId,
  onSelectPerson,
  onOpenDoc,
}: BandOfBrothersViewProps) {
  const [lens, setLens] = useState<MilitaryRosterLens>('all')
  const [quadrant, setQuadrant] = useState<FamilyQuadrant | 'all'>('all')
  const [eraFilter, setEraFilter] = useState<string>('all')
  const [query, setQuery] = useState<string>('')
  const [optionsOpen, setOptionsOpen] = useState<boolean>(false)
  const [dossierMember, setDossierMember] = useState<BandOfBrothersMember | null>(null)
  const [topSlotEl, setTopSlotEl] = useState<HTMLElement | null>(null)

  const optionsWrapRef = useRef<HTMLDivElement | null>(null)
  const scrollWrapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setTopSlotEl(document.getElementById('tree-topbar-options-slot'))
  }, [])

  useEffect(() => {
    if (!optionsOpen) return
    const onAway = (e: PointerEvent) => {
      if (!optionsWrapRef.current?.contains(e.target as Node)) {
        setOptionsOpen(false)
      }
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOptionsOpen(false)
    }
    document.addEventListener('pointerdown', onAway)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('pointerdown', onAway)
      document.removeEventListener('keydown', onEsc)
    }
  }, [optionsOpen])

  useEffect(() => {
    if (!dossierMember) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDossierMember(null)
    }
    document.addEventListener('keydown', onEsc)
    return () => document.removeEventListener('keydown', onEsc)
  }, [dossierMember])

  const filteredEras = useMemo(() => {
    const q = query.trim().toLowerCase()
    return MILITARY_CONFLICT_ERAS.filter((era) =>
      eraFilter === 'all' ? true : era.id === eraFilter
    )
      .map((era) => {
        const members = era.members.filter((m) => {
          if (quadrant !== 'all' && m.quadrant !== quadrant) return false
          if (lens === 'gold-star' && !m.distinctions?.includes('gold-star')) return false
          if (
            lens === 'pow-wounded' &&
            !m.distinctions?.includes('pow') &&
            !m.distinctions?.includes('wounded')
          ) {
            return false
          }
          if (lens === 'direct' && m.kinshipKind !== 'direct') return false
          if (lens === 'collateral' && m.kinshipKind === 'direct') return false
          if (lens === 'loyalist' && m.allegiance !== 'loyalist') return false

          if (!q) return true
          const hay = [
            m.name,
            m.rank,
            m.years,
            m.serviceBranchOrState,
            m.unit,
            m.allegianceLabel,
            m.kinshipLabel,
            m.distinctionBadge ?? '',
            m.story,
            m.primarySource,
            era.title,
          ]
            .join(' ')
            .toLowerCase()
          return hay.includes(q)
        })
        return { era, members }
      })
      .filter((entry) => entry.members.length > 0)
  }, [eraFilter, quadrant, lens, query])

  const visibleCardCount = useMemo(
    () => filteredEras.reduce((acc, item) => acc + item.members.length, 0),
    [filteredEras]
  )

  const hasNonDefaultFilter =
    lens !== 'all' || quadrant !== 'all' || eraFilter !== 'all' || query.trim() !== ''

  const handleJumpToEra = (targetEraId: string) => {
    if (targetEraId === 'all') {
      setEraFilter('all')
      scrollWrapRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setEraFilter('all')
    window.setTimeout(() => {
      const el = document.getElementById(`bob-era-${targetEraId}`)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 30)
  }

  const handleCardClick = (member: BandOfBrothersMember) => {
    if (member.personId && PEOPLE_MAP[member.personId]) {
      onSelectPerson(member.personId)
      return
    }
    setDossierMember(member)
  }

  const optionsButtonLabel =
    lens !== 'all'
      ? LENS_LABELS[lens].replace(' (Default)', '')
      : quadrant !== 'all'
        ? 'Branch Filtered'
        : 'Options'

  return (
    <div
      ref={scrollWrapRef}
      className={`utv-page-scroll bob-root is-${surface}`}
    >
      <style>{BOB_CSS}</style>

      {/* Portal single ⚙ Options ▾ menu into unified top bar slot (Zero floating clutter!) */}
      {topSlotEl &&
        createPortal(
          <div
            ref={optionsWrapRef}
            style={{ position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={`tb-pill tree-tb-pill ${optionsOpen ? 'is-open' : ''}`}
              onClick={() => setOptionsOpen((o) => !o)}
              aria-expanded={optionsOpen}
            >
              <span>⚙ {optionsButtonLabel}</span>
              <span className="tb-caret">▾</span>
            </button>

            {optionsOpen && (
              <div className="tb-popover" style={{ width: 310, padding: 10 }}>
                <div className="tb-popover-kicker">Roll of Honor Filter</div>
                <div className="tb-ego-list" style={{ marginBottom: 10 }}>
                  {(Object.keys(LENS_LABELS) as MilitaryRosterLens[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`tb-pop-item ${lens === k ? 'is-active' : ''}`}
                      onClick={() => {
                        setLens(k)
                        setOptionsOpen(false)
                      }}
                    >
                      <span>{LENS_LABELS[k]}</span>
                    </button>
                  ))}
                </div>

                <div className="tb-popover-kicker">Family Quadrant</div>
                <div className="tb-ego-list">
                  {(
                    [
                      'all',
                      'hicks-paternal',
                      'hicks-maternal',
                      'gerding-paternal',
                      'gerding-maternal',
                    ] as const
                  ).map((qk) => (
                    <button
                      key={qk}
                      type="button"
                      className={`tb-pop-item ${quadrant === qk ? 'is-active' : ''}`}
                      onClick={() => {
                        setQuadrant(qk)
                        setOptionsOpen(false)
                      }}
                    >
                      <span>{QUADRANT_LABELS[qk]}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>,
          topSlotEl
        )}

      <div className="bob-container">
        {/* ================================================================= */}
        {/* MUSEUM EDITORIAL MASTHEAD & MASTER SCOREBOARD                     */}
        {/* ================================================================= */}
        <header className="bob-masthead">
          <div className="bob-kicker">
            BAND OF BROTHERS (&amp; COUSINS) · COMPLETE MILITARY ARCHIVE ({BAND_OF_BROTHERS_SUMMARY_STATS.yearsSpan})
          </div>
          <h1 className="bob-title">
            Four Centuries Under Arms — Every Verified Soldier, Sailor, Airman, Marine &amp; Militiaman
          </h1>
          <p className="bob-deck">
            Applying our direct, brother, stepbrother, uncle, in-law, and cousin audit across all nine conflict eras from the <em>Mayflower</em>’s December 8, 1620 First Encounter on Cape Cod to Naval Base San Diego today — documenting <strong>{BAND_OF_BROTHERS_SUMMARY_STATS.totalDocumentedRelatives}+ wartime relatives</strong>, <strong>{BAND_OF_BROTHERS_SUMMARY_STATS.goldStarCount} Gold-Star fallen &amp; MIA</strong>, a <strong>54–0 Union sweep in the Civil War</strong>, and <strong>10 British Loyalist cousins in the Revolution &amp; War of 1812</strong>.
          </p>

          {/* 6-Tile Master Scoreboard */}
          <div className="bob-scoreboard">
            <button
              type="button"
              className={`bob-score-tile ${lens === 'all' ? 'is-selected' : ''}`}
              onClick={() => {
                setLens('all')
                setQuadrant('all')
                setEraFilter('all')
              }}
            >
              <span className="bob-score-num">184+</span>
              <span className="bob-score-label">Verified Wartime Kin</span>
              <span className="bob-score-sub">Across 9 Conflicts (1620–2026)</span>
            </button>

            <button
              type="button"
              className="bob-score-tile is-union"
              onClick={() => {
                setLens('all')
                handleJumpToEra('civil-war-1861')
              }}
            >
              <span className="bob-score-num">54 – 0</span>
              <span className="bob-score-label">Civil War Union Sweep</span>
              <span className="bob-score-sub">47 Immediate Kin + 7 2nd Cousins · 0 CSA</span>
            </button>

            <button
              type="button"
              className="bob-score-tile is-rev"
              onClick={() => {
                setLens('all')
                handleJumpToEra('rev-war-1775')
              }}
            >
              <span className="bob-score-num">22 – 0</span>
              <span className="bob-score-label">Direct Rev. War Patriots</span>
              <span className="bob-score-sub">+44 Patriot Kin vs. 10 British Loyalists</span>
            </button>

            <button
              type="button"
              className={`bob-score-tile is-gold ${lens === 'gold-star' ? 'is-selected' : ''}`}
              onClick={() => setLens((prev) => (prev === 'gold-star' ? 'all' : 'gold-star'))}
            >
              <span className="bob-score-num">★ 18</span>
              <span className="bob-score-label">Gold-Star Fallen &amp; MIA</span>
              <span className="bob-score-sub">Swansea 1675 → Pacific Oct. 17, 1945</span>
            </button>

            <button
              type="button"
              className={`bob-score-tile ${lens === 'pow-wounded' ? 'is-selected' : ''}`}
              onClick={() => setLens((prev) => (prev === 'pow-wounded' ? 'all' : 'pow-wounded'))}
            >
              <span className="bob-score-num">⛓ 14</span>
              <span className="bob-score-label">POWs &amp; Wounded in Action</span>
              <span className="bob-score-sub">Quebec · NYC · Shiloh · Andersonville · Vietnam</span>
            </button>

            <button
              type="button"
              className="bob-score-tile is-navy"
              onClick={() => onSelectPerson(priv(41))}
            >
              <span className="bob-score-num">⚓ San Diego</span>
              <span className="bob-score-label">Active Duty Today</span>
              <span className="bob-score-sub">Sailor {priv(46)} · U.S. Navy →</span>
            </button>
          </div>
        </header>

        {/* ================================================================= */}
        {/* CONFLICT JUMP BAR & INSTANT SEARCH                                */}
        {/* ================================================================= */}
        <nav className="bob-nav-strip" aria-label="Jump to conflict era">
          <div className="bob-era-pills">
            {MILITARY_CONFLICT_ERAS.map((era) => (
              <button
                key={era.id}
                type="button"
                className="bob-era-pill"
                onClick={() => handleJumpToEra(era.id)}
              >
                {era.shortPill}
              </button>
            ))}
          </div>

          <div className="bob-search-row">
            <div className="bob-search-box">
              <span aria-hidden="true" style={{ opacity: 0.58 }}>⌕</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by soldier, regiment, ship, battle, state, or prison (e.g. San Diego, Cochran, Andersonville, Loyalist)…"
                aria-label="Filter military roll"
              />
              {query && (
                <button
                  type="button"
                  className="bob-clear-inline"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="bob-filter-quick">
              <button
                type="button"
                className={`bob-quick-chip ${lens === 'gold-star' ? 'is-active is-gold' : ''}`}
                onClick={() => setLens((p) => (p === 'gold-star' ? 'all' : 'gold-star'))}
              >
                ★ Gold Star
              </button>
              <button
                type="button"
                className={`bob-quick-chip ${lens === 'loyalist' ? 'is-active is-loyalist' : ''}`}
                onClick={() => setLens((p) => (p === 'loyalist' ? 'all' : 'loyalist'))}
              >
                ♔ Crown Loyalists
              </button>
              {hasNonDefaultFilter && (
                <button
                  type="button"
                  className="bob-quick-chip is-reset"
                  onClick={() => {
                    setLens('all')
                    setQuadrant('all')
                    setEraFilter('all')
                    setQuery('')
                  }}
                >
                  Reset All ({visibleCardCount}) ✕
                </button>
              )}
            </div>
          </div>
        </nav>

        {/* ================================================================= */}
        {/* 9 CHRONOLOGICAL CONFLICT SECTIONS                                 */}
        {/* ================================================================= */}
        {filteredEras.length === 0 ? (
          <div className="bob-empty">
            <p>No service dossiers match the current filter.</p>
            <button
              type="button"
              className="bob-reset-btn"
              onClick={() => {
                setLens('all')
                setQuadrant('all')
                setEraFilter('all')
                setQuery('')
              }}
            >
              Show Complete 1620–2026 Roll of Honor
            </button>
          </div>
        ) : (
          filteredEras.map(({ era, members }) => (
            <section
              key={era.id}
              id={`bob-era-${era.id}`}
              className="bob-era-section"
            >
              {/* Era Hero Header Card */}
              <div
                className="bob-era-banner"
                style={{ borderTopColor: era.accentHex }}
              >
                <div className="bob-era-banner-text">
                  <div className="bob-era-meta">
                    <span
                      className="bob-era-years"
                      style={{ background: era.accentHex }}
                    >
                      {era.yearsLabel}
                    </span>
                    <span className="bob-era-count">
                      {members.length} Service {members.length === 1 ? 'Dossier' : 'Dossiers'} Shown
                    </span>
                  </div>
                  <h2 className="bob-era-title">{era.title}</h2>
                  <div className="bob-era-sub">{era.subtitle}</div>

                  <div
                    className="bob-allegiance-bar"
                    style={{ borderLeftColor: era.accentHex }}
                  >
                    ★ {era.allegianceHeadline}
                  </div>

                  {era.summaryParagraphs.map((para, idx) => (
                    <p key={idx} className="bob-era-para">
                      {para}
                    </p>
                  ))}
                </div>

                <figure className="bob-era-figure">
                  <button
                    type="button"
                    className="bob-era-img-btn"
                    onClick={() => onOpenDoc(era.heroDocId)}
                    title="Open full archival plate"
                  >
                    <img
                      src={era.heroImageUrl}
                      alt={era.title}
                      loading="lazy"
                    />
                  </button>
                  <figcaption className="bob-era-cap">
                    {era.heroCaption}
                    {isAiGeneratedVisual(era.heroImageUrl, era.heroDocId) && (
                      <span className="utv-ai-fineprint">
                        AI-generated historical illustration
                      </span>
                    )}
                  </figcaption>
                </figure>
              </div>

              {/* Soldier Dossier Grid */}
              <div className="bob-card-grid">
                {members.map((member) => {
                  const accent = resolveMemberAccent(member, era.accentHex)
                  const directNode = member.personId ? PEOPLE_MAP[member.personId] : undefined
                  const anchorNode = PEOPLE_MAP[member.anchorPersonId]
                  const hasSlaveholderMark = directNode
                    ? isDocumentedSlaveholder(directNode)
                    : false

                  return (
                    <article
                      key={member.id}
                      className={`bob-card ${
                        member.evidenceGrade === 'Provisional' ? 'is-provisional' : ''
                      } ${member.allegiance === 'loyalist' ? 'is-loyalist' : ''}`}
                      style={{ borderLeftColor: accent }}
                      onClick={() => handleCardClick(member)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          handleCardClick(member)
                        }
                      }}
                    >
                      {/* Top Badge Strip */}
                      <div className="bob-card-badges">
                        {member.distinctionBadge && (
                          <span
                            className={`bob-badge ${
                              member.distinctions?.includes('gold-star')
                                ? 'is-gold-star'
                                : member.distinctions?.includes('active-duty')
                                  ? 'is-active-duty'
                                  : 'is-pow-wounded'
                            }`}
                          >
                            {member.distinctionBadge}
                          </span>
                        )}
                        <span
                          className={`bob-badge ${
                            member.allegiance === 'loyalist'
                              ? 'is-loyalist-pill'
                              : member.allegiance === 'civil-support'
                                ? 'is-support-pill'
                                : 'is-american-pill'
                          }`}
                        >
                          {member.allegianceLabel}
                        </span>
                        <span className="bob-badge is-kin-pill">
                          {member.kinshipKind === 'direct'
                            ? 'Direct Line'
                            : member.kinshipKind === 'brother-uncle'
                              ? 'Brother / Uncle'
                              : member.kinshipKind === 'in-law'
                                ? 'Brother / Son-in-Law'
                                : 'Cousin'}
                        </span>
                        {member.evidenceGrade === 'Provisional' && (
                          <span
                            className="bob-badge is-prov-pill"
                            title="75%–94% archival confidence (Provisional)"
                          >
                            ? Provisional
                          </span>
                        )}
                        {hasSlaveholderMark && (
                          <span
                            className="tb-blackmark-pill"
                            title="Verified colonial/antebellum slaveholder in primary records"
                          >
                            ● Slaveholder
                          </span>
                        )}
                      </div>

                      {/* Avatar + Name + Rank + Unit */}
                      <div className="bob-card-head">
                        <img
                          src={resolveMemberThumb(member, liveAvatarByPersonId)}
                          alt=""
                          className="bob-card-avatar"
                          style={{ borderColor: accent }}
                          loading="lazy"
                        />
                        <div className="bob-card-head-meta">
                          <h3 className="bob-card-name">
                            {member.name}
                          </h3>
                          <div className="bob-card-rank">
                            <strong>{member.rank}</strong> · {member.years}
                          </div>
                          <div
                            className="bob-card-unit"
                            style={{ color: accent }}
                          >
                            {member.unit}
                          </div>
                        </div>
                      </div>

                      {/* Exact Kinship Line */}
                      <div className="bob-card-kinline">
                        <strong>Family Tie:</strong> {member.kinshipLabel}
                      </div>

                      {/* Full Detailed Service Narrative */}
                      <p className="bob-card-story">{member.story}</p>

                      {/* Primary Archival Proof + Action Link */}
                      <footer className="bob-card-foot">
                        <div className="bob-card-source">
                          <strong>Primary Record:</strong> {member.primarySource}
                        </div>
                        <div className="bob-card-cta">
                          {directNode ? (
                            <span>Open {directNode.name}’s Full Life Card →</span>
                          ) : (
                            <span>
                              Inspect Dossier · Linked via{' '}
                              {anchorNode?.name ?? member.anchorPersonId} →
                            </span>
                          )}
                        </div>
                      </footer>
                    </article>
                  )
                })}
              </div>
            </section>
          ))
        )}
      </div>

      {/* =================================================================== */}
      {/* COLLATERAL SOLDIER DOSSIER MODAL (For Brothers/Cousins Off-Fan)     */}
      {/* =================================================================== */}
      {dossierMember && (
        <div
          className="bob-modal-backdrop"
          onClick={() => setDossierMember(null)}
          role="dialog"
          aria-modal="true"
          aria-label={dossierMember.name}
        >
          <div
            className={`bob-modal is-${surface}`}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="bob-modal-head">
              <div className="bob-modal-kicker">
                MILITARY SERVICE DOSSIER · {dossierMember.serviceBranchOrState}
              </div>
              <button
                type="button"
                className="utv-icon-btn"
                onClick={() => setDossierMember(null)}
                aria-label="Close service dossier"
              >
                ✕
              </button>
            </header>

            <div className="bob-modal-body">
              <div className="bob-card-badges" style={{ marginBottom: 10 }}>
                {dossierMember.distinctionBadge && (
                  <span
                    className={`bob-badge ${
                      dossierMember.distinctions?.includes('gold-star')
                        ? 'is-gold-star'
                        : 'is-pow-wounded'
                    }`}
                  >
                    {dossierMember.distinctionBadge}
                  </span>
                )}
                <span
                  className={`bob-badge ${
                    dossierMember.allegiance === 'loyalist'
                      ? 'is-loyalist-pill'
                      : 'is-american-pill'
                  }`}
                >
                  {dossierMember.allegianceLabel}
                </span>
                <span className="bob-badge is-kin-pill">
                  {dossierMember.evidenceGrade}
                </span>
              </div>

              <div className="bob-card-head" style={{ marginBottom: 14 }}>
                <img
                  src={resolveMemberThumb(dossierMember, liveAvatarByPersonId)}
                  alt=""
                  className="bob-card-avatar"
                  style={{ width: 64, height: 64 }}
                />
                <div className="bob-card-head-meta">
                  <h2 className="bob-modal-title">{dossierMember.name}</h2>
                  <div className="bob-card-rank">
                    <strong>{dossierMember.rank}</strong> · {dossierMember.years}
                  </div>
                  <div className="bob-card-unit" style={{ marginTop: 3 }}>
                    {dossierMember.unit}
                  </div>
                </div>
              </div>

              <div className="bob-card-kinline" style={{ marginBottom: 12 }}>
                <strong>Exact Relationship to Tree:</strong> {dossierMember.kinshipLabel}
              </div>

              <p className="bob-modal-story">{dossierMember.story}</p>

              <div className="bob-modal-citation">
                <strong>Primary Archival Sources:</strong> {dossierMember.primarySource}
              </div>

              {(dossierMember.primaryDocId || dossierMember.secondaryDocId) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  {dossierMember.primaryDocId && (
                    <button
                      type="button"
                      className="bob-anchor-jump-btn"
                      onClick={() => {
                        const doc = dossierMember.primaryDocId!
                        setDossierMember(null)
                        onOpenDoc(doc)
                      }}
                    >
                      <span>📜 Inspect Original 1945 Navy Muster Roll Scan →</span>
                    </button>
                  )}
                  {dossierMember.secondaryDocId && (
                    <button
                      type="button"
                      className="bob-anchor-jump-btn"
                      onClick={() => {
                        const doc = dossierMember.secondaryDocId!
                        setDossierMember(null)
                        onOpenDoc(doc)
                      }}
                    >
                      <span>⚓ View Official U.S. Navy Ship Photograph →</span>
                    </button>
                  )}
                </div>
              )}

              {PEOPLE_MAP[dossierMember.anchorPersonId] && (
                <button
                  type="button"
                  className="bob-anchor-jump-btn"
                  onClick={() => {
                    const target = dossierMember.anchorPersonId
                    setDossierMember(null)
                    onSelectPerson(target)
                  }}
                >
                  <img
                    src={resolveMemberThumb(dossierMember, liveAvatarByPersonId)}
                    alt=""
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                  <span>
                    Open Linked Tree Relative:{' '}
                    <strong>{PEOPLE_MAP[dossierMember.anchorPersonId].name}</strong> →
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const BOB_CSS = `
.bob-root.is-paper {
  --bob-bg: #F6F2E9;
  --bob-card: #FCFBF7;
  --bob-card-alt: #F1ECE0;
  --bob-ink: #1A1815;
  --bob-muted: #5C554B;
  --bob-border: rgba(120, 106, 86, 0.24);
  --bob-accent: #8C3B2B;
}

.bob-root.is-dark {
  --bob-bg: #12110F;
  --bob-card: #1B1916;
  --bob-card-alt: #24211D;
  --bob-ink: #F3EFE6;
  --bob-muted: #B6AFA3;
  --bob-border: rgba(235, 214, 184, 0.16);
  --bob-accent: #D98A6C;
}

.bob-container {
  max-width: 1260px;
  margin: 0 auto;
  color: var(--bob-ink);
  font-family: 'Libre Franklin', -apple-system, BlinkMacSystemFont, sans-serif;
}

.bob-masthead {
  padding-bottom: 20px;
  border-bottom: 1px solid var(--bob-border);
  margin-bottom: 18px;
}

.bob-kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--bob-accent);
  margin-bottom: 8px;
}

.bob-title {
  font-family: 'Newsreader', Georgia, serif;
  font-size: clamp(26px, 3.3vw, 40px);
  line-height: 1.13;
  font-weight: 600;
  margin: 0 0 10px;
}

.bob-deck {
  font-family: 'Newsreader', Georgia, serif;
  font-size: clamp(15.5px, 1.45vw, 18.5px);
  line-height: 1.5;
  color: var(--bob-muted);
  max-width: 980px;
  margin: 0 0 18px;
}

.bob-scoreboard {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
}

@media (max-width: 1080px) {
  .bob-scoreboard {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .bob-scoreboard {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.bob-score-tile {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  padding: 12px 13px;
  border-radius: 12px;
  background: var(--bob-card);
  border: 1px solid var(--bob-border);
  color: inherit;
  cursor: pointer;
  transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
}

.bob-score-tile:hover {
  transform: translateY(-1px);
  border-color: var(--bob-accent);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}

.bob-score-tile.is-selected {
  border-color: var(--bob-accent);
  box-shadow: 0 0 0 2px rgba(180, 83, 52, 0.25);
}

.bob-score-tile.is-union {
  border-top: 3px solid #1F497D;
}

.bob-score-tile.is-rev {
  border-top: 3px solid #9E2F23;
}

.bob-score-tile.is-gold {
  border-top: 3px solid #B8860B;
}

.bob-score-tile.is-navy {
  border-top: 3px solid #1A5E63;
}

.bob-score-num {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 23px;
  font-weight: 700;
  line-height: 1.1;
  margin-bottom: 4px;
}

.bob-score-label {
  font-size: 12.2px;
  font-weight: 700;
  margin-bottom: 2px;
}

.bob-score-sub {
  font-size: 11px;
  line-height: 1.3;
  color: var(--bob-muted);
}

.bob-nav-strip {
  background: var(--bob-card);
  border: 1px solid var(--bob-border);
  border-radius: 14px;
  padding: 12px 14px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bob-era-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.bob-era-pill {
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--bob-border);
  background: var(--bob-card-alt);
  color: var(--bob-ink);
  font-size: 11.8px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease;
}

.bob-era-pill:hover {
  border-color: var(--bob-accent);
}

.bob-search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}

.bob-search-box {
  flex: 1;
  min-width: 240px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid var(--bob-border);
  background: var(--bob-card-alt);
}

.bob-search-box input {
  flex: 1;
  border: none;
  background: transparent;
  color: inherit;
  font-size: 13px;
  outline: none;
}

.bob-clear-inline {
  border: none;
  background: transparent;
  color: var(--bob-muted);
  cursor: pointer;
  font-size: 13px;
}

.bob-filter-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.bob-quick-chip {
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid var(--bob-border);
  background: transparent;
  color: var(--bob-ink);
  font-size: 11.8px;
  font-weight: 600;
  cursor: pointer;
}

.bob-quick-chip.is-active.is-gold {
  background: #8B6508;
  border-color: #8B6508;
  color: #FFF;
}

.bob-quick-chip.is-active.is-loyalist {
  background: #7A2848;
  border-color: #7A2848;
  color: #FFF;
}

.bob-quick-chip.is-reset {
  background: rgba(178, 58, 44, 0.14);
  border-color: rgba(178, 58, 44, 0.4);
}

.bob-era-section {
  margin-bottom: 38px;
  scroll-margin-top: 18px;
}

.bob-era-banner {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 20px;
  background: var(--bob-card);
  border: 1px solid var(--bob-border);
  border-top-width: 4px;
  border-radius: 16px;
  padding: 20px 22px;
  margin-bottom: 16px;
}

@media (max-width: 860px) {
  .bob-era-banner {
    grid-template-columns: 1fr;
  }
}

.bob-era-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.bob-era-years {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  color: #FFF;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.bob-era-count {
  font-size: 12px;
  font-weight: 600;
  color: var(--bob-muted);
}

.bob-era-title {
  font-family: 'Newsreader', Georgia, serif;
  font-size: clamp(21px, 2.2vw, 28px);
  line-height: 1.18;
  margin: 0 0 6px;
}

.bob-era-sub {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--bob-muted);
  margin-bottom: 11px;
}

.bob-allegiance-bar {
  border-left: 3px solid #1F497D;
  background: var(--bob-card-alt);
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 12.4px;
  font-weight: 700;
  margin-bottom: 11px;
}

.bob-era-para {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 15.4px;
  line-height: 1.56;
  margin: 0 0 9px;
}

.bob-era-figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.bob-era-img-btn {
  padding: 0;
  border: 1px solid var(--bob-border);
  border-radius: 11px;
  overflow: hidden;
  background: #000;
  cursor: zoom-in;
  max-height: 235px;
}

.bob-era-img-btn img {
  width: 100%;
  height: 235px;
  object-fit: cover;
  display: block;
}

.bob-era-cap {
  font-size: 11.4px;
  line-height: 1.4;
  color: var(--bob-muted);
  margin-top: 7px;
}

.bob-card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

@media (max-width: 880px) {
  .bob-card-grid {
    grid-template-columns: 1fr;
  }
}

.bob-card {
  background: var(--bob-card);
  border: 1px solid var(--bob-border);
  border-left-width: 4px;
  border-radius: 13px;
  padding: 15px 16px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease;
}

.bob-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.1);
}

.bob-card.is-provisional {
  border-style: dashed;
  border-left-style: solid;
}

.bob-card-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
}

.bob-badge {
  display: inline-flex;
  align-items: center;
  padding: 2.5px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.bob-badge.is-gold-star {
  background: #8B6508;
  color: #FFF;
}

.bob-badge.is-pow-wounded {
  background: #8E2C22;
  color: #FFF;
}

.bob-badge.is-active-duty {
  background: #146368;
  color: #FFF;
}

.bob-badge.is-american-pill {
  background: rgba(31, 73, 125, 0.14);
  color: #245694;
}

.bob-root.is-dark .bob-badge.is-american-pill {
  background: rgba(88, 145, 218, 0.2);
  color: #9CC5F8;
}

.bob-badge.is-loyalist-pill {
  background: rgba(122, 40, 72, 0.16);
  color: #8E2852;
}

.bob-root.is-dark .bob-badge.is-loyalist-pill {
  background: rgba(196, 86, 128, 0.24);
  color: #F2A8C4;
}

.bob-badge.is-support-pill {
  background: rgba(110, 96, 72, 0.16);
  color: var(--bob-muted);
}

.bob-badge.is-kin-pill {
  border: 1px solid var(--bob-border);
  color: var(--bob-muted);
}

.bob-badge.is-prov-pill {
  border: 1px dashed #B57C24;
  color: #B57C24;
}

.bob-card-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.bob-card-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--bob-border);
  flex-shrink: 0;
}

.bob-card-head-meta {
  flex: 1;
  min-width: 0;
}

.bob-card-name {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 18.5px;
  line-height: 1.2;
  font-weight: 600;
  margin: 0 0 2px;
}

.bob-card-rank {
  font-size: 12.2px;
  color: var(--bob-muted);
  margin-bottom: 2px;
}

.bob-card-unit {
  font-size: 12.2px;
  font-weight: 700;
  line-height: 1.32;
}

.bob-card-kinline {
  font-size: 12px;
  line-height: 1.38;
  padding: 6px 9px;
  border-radius: 7px;
  background: var(--bob-card-alt);
}

.bob-card-story {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 14.8px;
  line-height: 1.54;
  margin: 0;
  flex: 1;
}

.bob-card-foot {
  border-top: 1px solid var(--bob-border);
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.bob-card-source {
  font-size: 11.1px;
  line-height: 1.38;
  color: var(--bob-muted);
}

.bob-card-cta {
  font-size: 11.8px;
  font-weight: 700;
  color: var(--bob-accent);
}

.bob-empty {
  text-align: center;
  padding: 48px 20px;
  background: var(--bob-card);
  border: 1px solid var(--bob-border);
  border-radius: 14px;
}

.bob-reset-btn {
  margin-top: 10px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid var(--bob-accent);
  background: var(--bob-accent);
  color: #FFF;
  font-weight: 600;
  cursor: pointer;
}

.bob-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(10, 9, 8, 0.64);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.bob-modal {
  width: 100%;
  max-width: 640px;
  max-height: 88vh;
  overflow-y: auto;
  border-radius: 16px;
  background: var(--bob-card);
  color: var(--bob-ink);
  border: 1px solid var(--bob-border);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
}

.bob-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid var(--bob-border);
}

.bob-modal-kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--bob-accent);
}

.bob-modal-body {
  padding: 18px 20px 22px;
}

.bob-modal-title {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 24px;
  line-height: 1.18;
  margin: 0 0 4px;
}

.bob-modal-story {
  font-family: 'Newsreader', Georgia, serif;
  font-size: 16px;
  line-height: 1.6;
  margin: 0 0 14px;
}

.bob-modal-citation {
  font-size: 12.2px;
  line-height: 1.45;
  color: var(--bob-muted);
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--bob-card-alt);
  margin-bottom: 16px;
}

.bob-anchor-jump-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 11px 16px;
  border-radius: 11px;
  border: 1px solid var(--bob-accent);
  background: var(--bob-card-alt);
  color: var(--bob-ink);
  font-size: 13.5px;
  cursor: pointer;
}

.bob-anchor-jump-btn:hover {
  background: var(--bob-accent);
  color: #FFF;
}
`
