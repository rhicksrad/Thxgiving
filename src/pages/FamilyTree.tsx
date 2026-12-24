import { priv } from '../data/treePrivate'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ComponentType } from 'react'
import { useSearchParams } from 'react-router'
import '../styles/familyTree.css'
import { useAuth } from '../auth'
import { useSignedUrls } from '../lib/signedUrls'
import { getPersonVisual } from '../data/familyTreeDocs'
import { getPersonSurname, getSurnameHex } from '../data/familySurnameColors'
import { PEOPLE_MAP } from '../data/familyTreePeople'
import type { PlaceSearchSelection } from '../data/familyTreePlaces'
import { resolveLoggedInPersonId } from '../data/familyTreeStories'
import {
  ArchiveOmniSearchModal,
  TopbarOmniSearchTrigger,
} from '../components/ArchiveOmniSearch'
import { FanChartExplorer } from '../components/FanChartExplorer'
import { SiteMenu } from '../components/Layout'

const SUBVIEW_RELOAD_KEY = 'tg:tree-subview-reload'
const TREE_SURFACE_STORAGE_KEY = 'tg:tree-surface'

function readSavedSurface(): 'paper' | 'dark' {
  try {
    const saved = localStorage.getItem(TREE_SURFACE_STORAGE_KEY)
    if (saved === 'dark' || saved === 'paper') return saved
  } catch {
    /* private mode */
  }
  return 'paper'
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazyTreeView<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>
) {
  return lazy(async (): Promise<{ default: T }> => {
    try {
      const mod = await loader()
      try {
        sessionStorage.removeItem(SUBVIEW_RELOAD_KEY)
      } catch {
        /* ignore */
      }
      return mod
    } catch (err) {
      let alreadyReloaded = true
      try {
        alreadyReloaded = sessionStorage.getItem(SUBVIEW_RELOAD_KEY) === '1'
        sessionStorage.setItem(SUBVIEW_RELOAD_KEY, '1')
      } catch {
        /* ignore */
      }
      if (alreadyReloaded) throw err
      window.location.reload()
      return new Promise<never>(() => {})
    }
  })
}

const loadUnifiedViews = () => import('../components/UnifiedTreeViews')

const WarmArtifactsView = lazyTreeView(() =>
  loadUnifiedViews().then((m) => ({ default: m.WarmArtifactsView }))
)
const WarmTimelineView = lazyTreeView(() =>
  loadUnifiedViews().then((m) => ({ default: m.WarmTimelineView }))
)
const WarmPlacesAtlasView = lazyTreeView(() =>
  loadUnifiedViews().then((m) => ({ default: m.WarmPlacesAtlasView }))
)
const CohesiveSummaryView = lazyTreeView(() =>
  loadUnifiedViews().then((m) => ({ default: m.CohesiveSummaryView }))
)
const BandOfBrothersView = lazyTreeView(() => import('../components/BandOfBrothersView'))
const PersonSlideOverDrawer = lazyTreeView(() =>
  loadUnifiedViews().then((m) => ({ default: m.PersonSlideOverDrawer }))
)
const MuseumArtifactLightbox = lazyTreeView(() =>
  loadUnifiedViews().then((m) => ({ default: m.MuseumArtifactLightbox }))
)

type ActiveTab = 'tree' | 'artifacts' | 'timeline' | 'places' | 'military' | 'summary'

const DOCK_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'tree', label: 'Tree' },
  { id: 'artifacts', label: 'Artifacts' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'places', label: 'Places' },
  { id: 'military', label: 'Military' },
  { id: 'summary', label: 'Summary' },
]

const EGO_SWITCHER_IDS = [
  priv(17),
  priv(8),
  priv(19),
  priv(24),
  priv(21),
  priv(35),
  priv(29),
  priv(31),
  priv(33),
  priv(37),
  priv(39),
  priv(41),
  priv(43),
  'bob-hicks',
  'charles-hicks',
  'les-kimbrell',
  priv(2),
  priv(3),
  priv(12),
  priv(27),
]

export default function FamilyTree() {
  const { me, profiles } = useAuth()
  const [searchParams] = useSearchParams()

  const autoEgoId = useMemo(
    () => resolveLoggedInPersonId(me?.display_name),
    [me?.display_name]
  )

  const initialTabParam = searchParams.get('tab')
  const validInitialTab: ActiveTab =
    initialTabParam === 'tree' ||
    initialTabParam === 'artifacts' ||
    initialTabParam === 'timeline' ||
    initialTabParam === 'places' ||
    initialTabParam === 'military' ||
    initialTabParam === 'summary'
      ? initialTabParam
      : initialTabParam === 'service'
        ? 'military'
        : 'tree'
  const initialLangParam = searchParams.get('lang') === 'fa' ? 'fa' : 'en'

  const [activeTab, setActiveTab] = useState<ActiveTab>(validInitialTab)
  const [surface, setSurface] = useState<'paper' | 'dark'>(readSavedSurface)

  useEffect(() => {
    try {
      localStorage.setItem(TREE_SURFACE_STORAGE_KEY, surface)
    } catch {
      /* private mode */
    }
  }, [surface])

  const toggleSurface = useCallback(() => {
    setSurface((prev) => {
      const next = prev === 'paper' ? 'dark' : 'paper'
      try {
        localStorage.setItem(TREE_SURFACE_STORAGE_KEY, next)
      } catch {
        /* private mode */
      }
      return next
    })
  }, [])
  const [artifactsMode, setArtifactsMode] = useState<'gallery' | 'index'>('gallery')
  const [artifactsCat, setArtifactsCat] = useState<string>('all')
  const [artifactsQuery, setArtifactsQuery] = useState<string>('')
  const [timelineLens, setTimelineLens] = useState<'all' | 'wars' | 'crossed' | 'crises'>('all')
  const [topOptionsOpen, setTopOptionsOpen] = useState<boolean>(false)
  const [egoMenuOpen, setEgoMenuOpen] = useState<boolean>(false)
  const [searchOpen, setSearchOpen] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [focusedPlace, setFocusedPlace] = useState<PlaceSearchSelection | null>(null)
  const [egoPersonId, setEgoPersonId] = useState<string>(autoEgoId)
  const [hasManualEgo, setHasManualEgo] = useState<boolean>(false)
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(() => {
    const p = searchParams.get('person')
    return p && PEOPLE_MAP[p] ? p : null
  })
  const [lightboxDocId, setLightboxDocId] = useState<string | null>(() => searchParams.get('doc'))

  // Honor external deep-link changes (?tab=, ?person=, ?doc=) from shared PDF or messages
  useEffect(() => {
    const t = searchParams.get('tab')
    if (
      t === 'tree' ||
      t === 'artifacts' ||
      t === 'timeline' ||
      t === 'places' ||
      t === 'military' ||
      t === 'summary'
    ) {
      setActiveTab(t)
    } else if (t === 'service') {
      setActiveTab('military')
    }
    const p = searchParams.get('person')
    if (p && PEOPLE_MAP[p]) {
      setSelectedPersonId(p)
    }
    const d = searchParams.get('doc')
    if (d) {
      setLightboxDocId(d)
    }
  }, [searchParams])

  // Background prefetch UnifiedTreeViews (articles drawer, Leaflet atlas & summary) right after initial paint
  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadUnifiedViews().catch(() => {})
    }, 180)
    return () => window.clearTimeout(timer)
  }, [])

  // Global Cmd+K / Ctrl+K (or '/' outside text inputs) for instant search across people, places & documents
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
        return
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tgt = e.target as HTMLElement | null
        const tag = tgt?.tagName?.toLowerCase()
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tgt?.isContentEditable) {
          return
        }
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Auto-center on signed-in hicksfamily.app member unless manually switched
  useEffect(() => {
    if (!hasManualEgo && me?.display_name) {
      const matched = resolveLoggedInPersonId(me.display_name)
      setEgoPersonId(matched)
    }
  }, [me?.display_name, hasManualEgo])

  // Bind live uploaded hicksfamily.app profile avatars onto matching living family members
  const profileList = useMemo(() => Object.values(profiles ?? {}), [profiles])
  const avatarPaths = useMemo(
    () => profileList.map((p) => p.avatar_path).filter((x): x is string => Boolean(x)),
    [profileList]
  )
  const lookupSignedUrl = useSignedUrls(avatarPaths)

  const liveAvatarByPersonId = useMemo(() => {
    const out: Record<string, string> = {}
    for (const prof of profileList) {
      if (!prof.avatar_path || !prof.display_name) continue
      const url = lookupSignedUrl(prof.avatar_path)
      if (!url) continue
      const pid = resolveLoggedInPersonId(prof.display_name)
      const node = PEOPLE_MAP[pid]
      const norm = prof.display_name.trim().toLowerCase()
      if (
        node &&
        (node.name.toLowerCase() === norm ||
          node.loginAliases?.some(
            (al) =>
              norm === al.toLowerCase() ||
              (al.includes(' ') && norm.includes(al.toLowerCase()))
          ))
      ) {
        out[pid] = url
      }
    }
    return out
  }, [profileList, lookupSignedUrl])

  const egoPerson = PEOPLE_MAP[egoPersonId] ?? PEOPLE_MAP[priv(17)]

  const resolveAvatar = useCallback(
    (pid: string) => {
      const p = PEOPLE_MAP[pid]
      if (!p) return './docs/tree/purdue-university-arch.jpg'
      return (
        liveAvatarByPersonId[pid] ??
        getPersonVisual(p.id, p.branch, p.gen).imageUrl
      )
    },
    [liveAvatarByPersonId]
  )

  const handleChangeEgo = useCallback((nextEgoId: string) => {
    setHasManualEgo(true)
    setEgoPersonId(nextEgoId)
  }, [])

  const openPersonCard = useCallback((personId: string) => {
    if (!PEOPLE_MAP[personId]) return
    setSelectedPersonId(personId)
  }, [])

  return (
    <article
      className={`nyt-tree-root is-canvas-mode ${selectedPersonId ? 'has-person-drawer' : ''} ${
        lightboxDocId ? 'has-artifact-lightbox' : ''
      }`}
      onClick={() => {
        setEgoMenuOpen(false)
        setTopOptionsOpen(false)
      }}
    >
      {/* =================================================================== */}
      {/* UNIFIED SINGLE-ROW TREE TOP BAR (Replaces App Header + Floating HUD) */}
      {/* =================================================================== */}
      <header
        className={`topbar tree-topbar is-${surface}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tree-tb-row-main">
          {/* Left Cluster: Omni-Search Bar (People · Places · Documents) · Theme Toggle · Site Hamburger Menu */}
          <div className="tree-tb-left">
            <TopbarOmniSearchTrigger
              query={searchQuery}
              open={searchOpen}
              onOpen={() => setSearchOpen(true)}
              onClear={() => setSearchQuery('')}
            />

            <button
              type="button"
              className="tb-pill tb-icon-pill tree-tb-pill"
              onClick={toggleSurface}
              title={surface === 'paper' ? 'Switch to dark canvas' : 'Switch to warm paper canvas'}
              aria-label="Toggle canvas theme"
            >
              {surface === 'paper' ? '☾' : '☀'}
            </button>

            <SiteMenu align="left" />
          </div>

          {/* Center Cluster: Family Tree | Ego Switcher + Consistent Single "⚙ Options ▾" Slot Across All 5 Screens */}
          <div className="tree-tb-center">
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="tb-pill tb-brand-pill tree-tb-pill"
                onClick={() => {
                  setEgoMenuOpen((o) => !o)
                  setTopOptionsOpen(false)
                }}
                aria-expanded={egoMenuOpen}
              >
                <span className="tb-serif-title">
                  <span className="tb-hide-mobile">Family </span>Tree
                </span>
                <span className="tb-pill-divider" />
                <img
                  src={resolveAvatar(egoPerson.id)}
                  alt=""
                  className="tb-mini-avatar"
                />
                <span className="tb-ego-label">{egoPerson.name.split(' ')[0]}</span>
                <span className="tb-caret">▾</span>
              </button>

              {egoMenuOpen && (
                <div className="tb-popover tb-ego-popover">
                  <div className="tb-popover-kicker">Center Family Tree On</div>
                  <div className="tb-ego-list">
                    {EGO_SWITCHER_IDS.map((pid) => {
                      const p = PEOPLE_MAP[pid]
                      if (!p) return null
                      const active = p.id === egoPerson.id
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className={`tb-pop-item ${active ? 'is-active' : ''}`}
                          onClick={() => {
                            handleChangeEgo(p.id)
                            setEgoMenuOpen(false)
                            setActiveTab('tree')
                          }}
                        >
                          <img
                            src={resolveAvatar(p.id)}
                            alt=""
                            className="tb-mini-avatar"
                          />
                          <span style={{ flex: 1, textAlign: 'left' }}>{p.name}</span>
                          <span
                            className="tb-branch-dot"
                            style={{ background: getSurnameHex(getPersonSurname(p)) }}
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Portal slot used by Tree, Places & Summary for their single ⚙ Options ▾ dropdown */}
            <div id="tree-topbar-options-slot" className="tree-tb-slot" />

            {/* Artifacts single ⚙ Options ▾ dropdown (View mode, Category & Quick Filter) */}
            {activeTab === 'artifacts' && (
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className={`tb-pill tree-tb-pill ${topOptionsOpen ? 'is-open' : ''}`}
                  onClick={() => {
                    setTopOptionsOpen((o) => !o)
                    setEgoMenuOpen(false)
                  }}
                  aria-expanded={topOptionsOpen}
                >
                  <span>⚙ Options</span>
                  <span className="tb-caret">▾</span>
                </button>
                {topOptionsOpen && (
                  <div className="tb-popover" style={{ width: 290, padding: 10 }}>
                    <div className="tb-popover-kicker">Layout</div>
                    <div className="utv-psb-style-switch" style={{ marginBottom: 8 }}>
                      <button
                        type="button"
                        className={`utv-psb-style-btn ${artifactsMode === 'gallery' ? 'is-active' : ''}`}
                        onClick={() => setArtifactsMode('gallery')}
                      >
                        Gallery
                      </button>
                      <button
                        type="button"
                        className={`utv-psb-style-btn ${artifactsMode === 'index' ? 'is-active' : ''}`}
                        onClick={() => setArtifactsMode('index')}
                      >
                        Index Table
                      </button>
                    </div>

                    <div className="tb-popover-kicker">Quick Text Filter</div>
                    <input
                      type="search"
                      value={artifactsQuery}
                      onChange={(e) => setArtifactsQuery(e.target.value)}
                      placeholder="Filter manifests, parishes, censuses…"
                      style={{
                        width: '100%',
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid rgba(150,140,125,0.32)',
                        background: 'rgba(128,118,104,0.1)',
                        color: 'inherit',
                        fontSize: 12,
                        marginBottom: 8,
                      }}
                    />

                    <div className="tb-popover-kicker">Collection Filter</div>
                    <div className="tb-ego-list">
                      {[
                        { id: 'all', label: 'All Artifacts (Default)' },
                        { id: 'real-people', label: 'Real Family Photos' },
                        { id: 'originals', label: 'All Real Pictures' },
                        { id: 'scan', label: 'Scanned Pages & Photos' },
                        { id: 'summary', label: 'Summaries & Records to Find' },
                        { id: 'mayflower', label: 'Mayflower & Plymouth' },
                        { id: 'colonial', label: 'Colonial & Revolution' },
                        { id: 'herkimer', label: 'Cavan, NY & Heartland' },
                        { id: 'modern', label: 'Purdue, Lafayette & Missouri' },
                      ].map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          className={`tb-pop-item ${artifactsCat === c.id ? 'is-active' : ''}`}
                          onClick={() => {
                            setArtifactsCat(c.id)
                            setTopOptionsOpen(false)
                          }}
                        >
                          <span>{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Timeline single ⚙ Options ▾ dropdown (Replaces floating top-center lens bar) */}
            {activeTab === 'timeline' && (
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className={`tb-pill tree-tb-pill ${topOptionsOpen ? 'is-open' : ''}`}
                  onClick={() => {
                    setTopOptionsOpen((o) => !o)
                    setEgoMenuOpen(false)
                  }}
                  aria-expanded={topOptionsOpen}
                >
                  <span>
                    ⚙{' '}
                    {timelineLens === 'all'
                      ? 'Options'
                      : timelineLens === 'wars'
                        ? 'Soldiers'
                        : timelineLens === 'crossed'
                          ? 'Crossed Paths'
                          : 'Voyages'}
                  </span>
                  <span className="tb-caret">▾</span>
                </button>
                {topOptionsOpen && (
                  <div className="tb-popover" style={{ width: 235 }}>
                    <div className="tb-popover-kicker">Timeline Story Filter</div>
                    {[
                      { id: 'all' as const, label: 'All History (Default)' },
                      { id: 'wars' as const, label: 'Our Soldiers & Wars' },
                      { id: 'crossed' as const, label: 'Crossed Paths Before Marriage' },
                      { id: 'crises' as const, label: 'Famines, Epidemics & Voyages' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`tb-pop-item ${timelineLens === opt.id ? 'is-active' : ''}`}
                        onClick={() => {
                          setTimelineLens(opt.id)
                          setTopOptionsOpen(false)
                        }}
                      >
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Cluster: 5-Section Navigation (Tree · Artifacts · Timeline · Places · Summary) */}
          <nav
            className={`tree-tb-nav is-${surface}`}
            aria-label="Archive sections"
          >
            {DOCK_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`tb-dock-tab ${activeTab === item.id ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id)
                  setTopOptionsOpen(false)
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* =================================================================== */}
      {/* FULL-BLEED CANVAS STAGE BELOW UNIFIED TOP BAR                       */}
      {/* =================================================================== */}
      <div className="tree-canvas-stage">
        {activeTab === 'tree' ? (
          <FanChartExplorer
            egoPersonId={egoPersonId}
            loggedInName={me?.display_name}
            liveAvatarByPersonId={liveAvatarByPersonId}
            surface={surface}
            onToggleSurface={toggleSurface}
            onChangeEgoPerson={handleChangeEgo}
            onOpenPersonCard={openPersonCard}
            onOpenSearch={() => setSearchOpen(true)}
          />
        ) : (
          <div className={`tb-tree-shell is-${surface}`}>
            {/* Active Sub-View Content (Zero Floating Filter Bars!) */}
            <Suspense
              fallback={
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: "'Newsreader', Georgia, serif",
                    fontSize: 17,
                    opacity: 0.72,
                  }}
                >
                  Opening archive view…
                </div>
              }
            >
              {activeTab === 'artifacts' && (
                <WarmArtifactsView
                  surface={surface}
                  mode={artifactsMode}
                  catFilter={artifactsCat}
                  query={artifactsQuery}
                  onClearQuery={() => setArtifactsQuery('')}
                  onSelectPerson={openPersonCard}
                  onOpenDoc={setLightboxDocId}
                />
              )}

              {activeTab === 'timeline' && (
                <WarmTimelineView
                  surface={surface}
                  lens={timelineLens}
                  liveAvatarByPersonId={liveAvatarByPersonId}
                  onSelectPerson={openPersonCard}
                  onOpenDoc={setLightboxDocId}
                />
              )}

              {activeTab === 'places' && (
                <WarmPlacesAtlasView
                  surface={surface}
                  liveAvatarByPersonId={liveAvatarByPersonId}
                  focusedPlace={focusedPlace}
                  onClearFocusedPlace={() => setFocusedPlace(null)}
                  onSelectPerson={openPersonCard}
                  onOpenDoc={setLightboxDocId}
                />
              )}

              {activeTab === 'military' && (
                <BandOfBrothersView
                  surface={surface}
                  liveAvatarByPersonId={liveAvatarByPersonId}
                  onSelectPerson={openPersonCard}
                  onOpenDoc={setLightboxDocId}
                />
              )}

              {activeTab === 'summary' && (
                <CohesiveSummaryView
                  surface={surface}
                  initialLang={initialLangParam}
                  onSelectPerson={openPersonCard}
                  onOpenDoc={setLightboxDocId}
                />
              )}
            </Suspense>
          </div>
        )}
      </div>

      {/* Omni-Search Bar & Palette Across People, Places & Archival Documents (⌘K / Ctrl+K / /) */}
      <ArchiveOmniSearchModal
        open={searchOpen}
        query={searchQuery}
        egoPersonId={egoPersonId}
        liveAvatarByPersonId={liveAvatarByPersonId}
        onChangeQuery={setSearchQuery}
        onClose={() => setSearchOpen(false)}
        onSelectPerson={openPersonCard}
        onCenterEgo={(pid) => {
          handleChangeEgo(pid)
          setActiveTab('tree')
        }}
        onSelectPlace={(pl) => {
          setFocusedPlace(pl)
          setActiveTab('places')
        }}
        onOpenDoc={setLightboxDocId}
        onBrowseDocsInVault={(filterText) => {
          setArtifactsCat('all')
          setArtifactsQuery(filterText)
          setActiveTab('artifacts')
        }}
      />

      {/* Right-Side Slide-Over Person Drawer Card (Matches Screenshot 1 — Non-Blocking!) */}
      {selectedPersonId && (
        <Suspense
          fallback={
            <aside
              className={`utv-person-drawer is-${surface}`}
              role="dialog"
              aria-label="Loading ancestor article"
            >
              <header className="utv-drawer-header">
                <div style={{ fontFamily: "'Newsreader', Georgia, serif", fontSize: 19 }}>
                  {PEOPLE_MAP[selectedPersonId]?.name ?? 'Loading Life Story…'}
                </div>
                <button
                  type="button"
                  className="utv-icon-btn"
                  onClick={() => setSelectedPersonId(null)}
                  aria-label="Close card"
                >
                  ✕
                </button>
              </header>
              <div className="utv-drawer-body" style={{ padding: '24px 20px', opacity: 0.72 }}>
                Opening Life Story &amp; primary records…
              </div>
            </aside>
          }
        >
          <PersonSlideOverDrawer
            personId={selectedPersonId}
            egoPersonId={egoPersonId}
            surface={surface}
            liveAvatarByPersonId={liveAvatarByPersonId}
            onClose={() => setSelectedPersonId(null)}
            onSelectPerson={openPersonCard}
            onCenterTreeOn={(pid) => {
              handleChangeEgo(pid)
              setActiveTab('tree')
            }}
            onOpenDoc={setLightboxDocId}
          />
        </Suspense>
      )}

      {/* Fullscreen Dark Museum Artifact Lightbox (Matches Screenshot 3) */}
      {lightboxDocId && (
        <Suspense fallback={null}>
          <MuseumArtifactLightbox
            docId={lightboxDocId}
            onClose={() => setLightboxDocId(null)}
            onChangeDoc={setLightboxDocId}
            onSelectPerson={openPersonCard}
          />
        </Suspense>
      )}
    </article>
  )
}
