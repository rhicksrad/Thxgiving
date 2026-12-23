import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ComponentType } from 'react'
import { useSearchParams } from 'react-router'
import '../styles/familyTree.css'
import { useAuth } from '../auth'
import { useSignedUrls } from '../lib/signedUrls'
import { getPersonVisual } from '../data/familyTreeDocs'
import { getPersonSurname, getSurnameHex } from '../data/familySurnameColors'
import { PEOPLE_MAP } from '../data/familyTreePeople'
import { resolveLoggedInPersonId } from '../data/familyTreeStories'
import {
  CommandSearchModal,
  FanChartExplorer,
} from '../components/FanChartExplorer'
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
const PersonSlideOverDrawer = lazyTreeView(() =>
  loadUnifiedViews().then((m) => ({ default: m.PersonSlideOverDrawer }))
)
const MuseumArtifactLightbox = lazyTreeView(() =>
  loadUnifiedViews().then((m) => ({ default: m.MuseumArtifactLightbox }))
)

type ActiveTab = 'tree' | 'artifacts' | 'timeline' | 'places' | 'summary'

const DOCK_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'tree', label: 'Tree' },
  { id: 'artifacts', label: 'Artifacts' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'places', label: 'Places' },
  { id: 'summary', label: 'Summary' },
]

const EGO_SWITCHER_IDS = [
  'ryan-hicks',
  'sarah-kimbrell',
  'kelly-gerding',
  'ryan-gerding',
  'kevin-hicks',
  'cindy-hicks',
  'jack-gerding',
  'kyle-gerding',
  'nick-gerding',
  'avery-hicks',
  'carson-hicks',
  'xavier-hicks',
  'maddie-hicks',
  'bob-hicks',
  'charles-hicks',
  'les-kimbrell',
  'bill-hicks',
  'john-c-hicks',
  'mike-gerding',
  'linda-gerding',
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
    initialTabParam === 'summary'
      ? initialTabParam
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
  const [timelineLens, setTimelineLens] = useState<'all' | 'wars' | 'crossed' | 'crises'>('all')
  const [egoMenuOpen, setEgoMenuOpen] = useState<boolean>(false)
  const [searchOpen, setSearchOpen] = useState<boolean>(false)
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
      t === 'summary'
    ) {
      setActiveTab(t)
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

  // Global Cmd+K / Ctrl+K shortcut for instant search across relatives, towns, wars & manifests
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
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

  const egoPerson = PEOPLE_MAP[egoPersonId] ?? PEOPLE_MAP['ryan-hicks']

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
      onClick={() => setEgoMenuOpen(false)}
    >
      {/* =================================================================== */}
      {/* UNIFIED SINGLE-ROW TREE TOP BAR (Replaces App Header + Floating HUD) */}
      {/* =================================================================== */}
      <header
        className={`topbar tree-topbar is-${surface}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tree-tb-row-main">
          {/* Left Cluster: Search ⌘K · Theme Toggle · Site Hamburger Menu */}
          <div className="tree-tb-left">
            <button
              type="button"
              className="tb-pill tb-search-pill tree-tb-pill"
              onClick={() => setSearchOpen(true)}
              title="Search all relatives and archival records (Ctrl+K / ⌘K)"
              aria-label="Search relatives and records"
            >
              <span aria-hidden="true">⌕</span>
              <span className="tb-hide-mobile">Search</span>
              <kbd className="tb-kbd tb-hide-mobile">⌘K</kbd>
            </button>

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

          {/* Center-Left Cluster: Family Tree | Ego Switcher (+ Gallery|Index on Artifacts) */}
          <div className="tree-tb-center">
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="tb-pill tb-brand-pill tree-tb-pill"
                onClick={() => setEgoMenuOpen((o) => !o)}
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

            {activeTab === 'artifacts' && (
              <div className={`utv-seg-pill tree-tb-subseg is-${surface}`}>
                <button
                  type="button"
                  className={`tb-dock-tab ${artifactsMode === 'gallery' ? 'is-active' : ''}`}
                  onClick={() => setArtifactsMode('gallery')}
                >
                  Gallery
                </button>
                <button
                  type="button"
                  className={`tb-dock-tab ${artifactsMode === 'index' ? 'is-active' : ''}`}
                  onClick={() => setArtifactsMode('index')}
                >
                  Index
                </button>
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
                onClick={() => setActiveTab(item.id)}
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
            {/* Compact Lens Filter Pill on Timeline Only */}
            {activeTab === 'timeline' && (
              <div className="utv-float-tc">
                <div className={`utv-seg-pill is-${surface}`}>
                  <button
                    type="button"
                    className={`tb-dock-tab ${timelineLens === 'all' ? 'is-active' : ''}`}
                    onClick={() => setTimelineLens('all')}
                  >
                    All<span className="tb-hide-mobile"> History</span>
                  </button>
                  <button
                    type="button"
                    className={`tb-dock-tab ${timelineLens === 'wars' ? 'is-active' : ''}`}
                    onClick={() => setTimelineLens('wars')}
                  >
                    <span className="tb-hide-mobile">Our </span>Soldiers
                  </button>
                  <button
                    type="button"
                    className={`tb-dock-tab ${timelineLens === 'crossed' ? 'is-active' : ''}`}
                    onClick={() => setTimelineLens('crossed')}
                  >
                    Crossed Paths
                  </button>
                  <button
                    type="button"
                    className={`tb-dock-tab ${timelineLens === 'crises' ? 'is-active' : ''}`}
                    onClick={() => setTimelineLens('crises')}
                  >
                    <span className="tb-hide-mobile">Famines &amp; </span>Voyages
                  </button>
                </div>
              </div>
            )}

            {/* Active Sub-View Content */}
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

      {/* Spotlight Command Search (⌘K / Ctrl+K) */}
      <CommandSearchModal
        open={searchOpen}
        egoPersonId={egoPersonId}
        onClose={() => setSearchOpen(false)}
        onSelectPerson={openPersonCard}
        onCenterEgo={(pid) => {
          handleChangeEgo(pid)
          setActiveTab('tree')
        }}
        onOpenDoc={setLightboxDocId}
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
