// Pick'em against the spread: every family member picks each Purdue football, Purdue men's basketball, Bears,
// Colts and Chiefs game. The Worker, not the browser, reads ESPN for the games, the lines and the finals, so
// nobody can hand it a friendlier line. A pick keeps the line it was made against; picks lock at kickoff;
// everyone else's picks stay hidden until then.
//
// ESPN (public, no key):
//   team schedule  /apis/site/v2/sports/<sport>/teams/<id>/schedule   games, kickoff, status and final scores
//   game summary   /apis/site/v2/sports/<sport>/summary?event=<id>    pickcenter[0].spread: the line, always from
//                  the home team's side (CHI -3 at home → -3; Purdue +4.5 at home → +4.5). NFL lines are up a week
//                  or more ahead; college lines often only a day or two before. The summary keeps the closing line.
import { fail, json } from './http.js'

const ESPN = 'https://site.api.espn.com/apis/site/v2/sports'
export const PICKEM_TEAMS = {
  fb: { sport: 'football/college-football', id: '2509' },
  bb: { sport: 'basketball/mens-college-basketball', id: '2509' },
  bears: { sport: 'football/nfl', id: '3' },
  colts: { sport: 'football/nfl', id: '11' },
  chiefs: { sport: 'football/nfl', id: '12' },
}
const SCHEDULE_EVERY_MS = 30 * 60_000 // schedules and finals, for every team
const LIVE_EVERY_MS = 2 * 60_000      // scores, for teams with a game on right now
const LIVE_SPAN_MS = 8 * 3600_000     // a game that started this long ago and isn't final yet still counts as on
const LINE_EVERY_MS = 20 * 60_000     // lines, for games coming up
const LINE_WINDOW_MS = 10 * 86400_000 // only ask for lines this close to the game

const now = () => new Date().toISOString()

async function espn(path) {
  const res = await fetch(`${ESPN}/${path}`, { cf: { cacheTtl: 300 }, headers: { accept: 'application/json' } })
  if (!res.ok) throw new Error(`ESPN ${res.status}`)
  return res.json()
}

const nameOf = (c) => c?.team?.shortDisplayName || c?.team?.displayName || c?.team?.name || 'TBD'
const scoreOf = (c) => {
  const s = c?.score
  const v = typeof s === 'object' && s !== null ? s.value ?? s.displayValue : s
  const n = Number(v)
  return v === undefined || v === null || v === '' || Number.isNaN(n) ? null : n
}

/** A team's logo from ESPN: the one drawn for dark backgrounds if the feed has it, else ESPN's standard address for it. */
function logoOf(sport, c) {
  const t = c?.team
  if (!t) return null
  const logos = Array.isArray(t.logos) ? t.logos : []
  const dark = logos.find((l) => Array.isArray(l?.rel) && l.rel.includes('dark') && !l.rel.includes('scoreboard'))?.href
  if (dark || t.logo || logos[0]?.href) return dark || t.logo || logos[0].href
  if (sport.endsWith('/nfl')) return t.abbreviation ? `https://a.espncdn.com/i/teamlogos/nfl/500/${String(t.abbreviation).toLowerCase()}.png` : null
  return t.id ? `https://a.espncdn.com/i/teamlogos/ncaa/500/${t.id}.png` : null
}

/**
 * A home line from one of ESPN's odds entries (scoreboard/schedule `competitions[0].odds[]` or the core odds
 * list). `spread` is normally from the home side already; the favorite flags settle it when they're present.
 */
function homeLineOf(o) {
  const n = Number(o?.spread)
  if (!o || o.spread === null || o.spread === '' || !Number.isFinite(n)) return null
  const a = Math.abs(n)
  if (o.homeTeamOdds?.favorite === true) return -a
  if (o.awayTeamOdds?.favorite === true) return a
  return n
}
const firstLine = (list) => { for (const o of Array.isArray(list) ? list : []) { const l = homeLineOf(o); if (l != null) return l } return null }

/** College lines are often missing from the game summary; ESPN's core odds list usually has them. */
async function coreLine(team, id) {
  const [sport, league] = PICKEM_TEAMS[team].sport.split('/')
  const res = await fetch(`https://sports.core.api.espn.com/v2/sports/${sport}/leagues/${league}/events/${id}/competitions/${id}/odds`,
    { cf: { cacheTtl: 300 }, headers: { accept: 'application/json' } })
  if (!res.ok) return null
  return firstLine((await res.json())?.items)
}

/** One schedule event as a row (no line: that comes from the summary). */
function gameRow(team, e) {
  const comp = e.competitions?.[0] ?? {}
  const home = comp.competitors?.find((c) => c.homeAway === 'home')
  const away = comp.competitors?.find((c) => c.homeAway === 'away')
  const type = comp.status?.type ?? e.status?.type ?? {}
  const status = type.completed ? 'final' : type.state === 'in' ? 'in' : type.name === 'STATUS_POSTPONED' || type.name === 'STATUS_CANCELED' ? 'off' : 'pre'
  return {
    id: String(e.id), team, starts_at: new Date(e.date).toISOString(),
    home: nameOf(home), away: nameOf(away),
    home_abbr: home?.team?.abbreviation ?? null, away_abbr: away?.team?.abbreviation ?? null,
    status, home_score: status === 'pre' ? null : scoreOf(home), away_score: status === 'pre' ? null : scoreOf(away),
    line: firstLine(comp.odds),
    detail: status === 'in' ? (type.shortDetail || type.detail || null) : null,
    home_logo: logoOf(PICKEM_TEAMS[team].sport, home), away_logo: logoOf(PICKEM_TEAMS[team].sport, away),
  }
}

/** Teams with a game on right now (started, not final yet). */
async function liveTeams(DB) {
  const t = Date.now()
  const rows = (await DB.prepare(`select distinct team from pickem_games
      where status in ('pre', 'in') and starts_at <= ? and starts_at > ?`)
    .bind(new Date(t).toISOString(), new Date(t - LIVE_SPAN_MS).toISOString()).all()).results
  return rows.map((r) => r.team)
}

async function stamp(DB, key) {
  await DB.prepare('insert into pickem_meta (key, value) values (?, ?) on conflict (key) do update set value = excluded.value').bind(key, now()).run()
}
async function staleSince(DB, key, ms) {
  const meta = await DB.prepare('select value from pickem_meta where key = ?').bind(key).first()
  return !meta || Date.now() - Date.parse(meta.value) > ms
}

/** Reads these teams' schedules from ESPN and stores games, scores (live and final) and status. */
async function syncSchedules(DB, teams) {
  for (const team of teams) {
    const t = PICKEM_TEAMS[team]
    for (const seasontype of [2, 3]) {
      let data
      try { data = await espn(`${t.sport}/teams/${t.id}/schedule?seasontype=${seasontype}`) } catch (e) { console.error('pickem schedule', team, e); continue }
      const rows = (data.events ?? []).map((e) => gameRow(team, e))
      if (!rows.length) continue
      await DB.batch(rows.map((r) => DB.prepare(`insert into pickem_games
          (id, team, starts_at, home, away, home_abbr, away_abbr, status, home_score, away_score, checked_at)
          values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        on conflict (id) do update set starts_at = excluded.starts_at, home = excluded.home, away = excluded.away,
          home_abbr = excluded.home_abbr, away_abbr = excluded.away_abbr, status = excluded.status,
          home_score = coalesce(excluded.home_score, pickem_games.home_score),
          away_score = coalesce(excluded.away_score, pickem_games.away_score), checked_at = excluded.checked_at`)
        .bind(r.id, r.team, r.starts_at, r.home, r.away, r.home_abbr, r.away_abbr, r.status, r.home_score, r.away_score, now())))
      await DB.batch([
        ...rows.map((r) => DB.prepare(`insert into pickem_logos (game_id, home_logo, away_logo) values (?, ?, ?)
          on conflict (game_id) do update set home_logo = excluded.home_logo, away_logo = excluded.away_logo`)
          .bind(r.id, r.home_logo, r.away_logo)),
        ...rows.filter((r) => r.status === 'pre' && r.line != null).map((r) => DB.prepare(`update pickem_games
          set home_line = ?, line_at = ? where id = ? and home_line is null`).bind(r.line, now(), r.id)),
        ...rows.filter((r) => r.status !== 'pre').map((r) => DB.prepare(`insert into pickem_live (game_id, detail, updated_at) values (?, ?, ?)
          on conflict (game_id) do update set detail = excluded.detail, updated_at = excluded.updated_at`)
          .bind(r.id, r.detail, now())),
      ])
    }
  }
}

/**
 * Just the scores of games on right now, when they're more than a couple of minutes old: a few small ESPN
 * calls, quick enough to wait for before answering. Returns whether it looked.
 */
export async function syncLive(env) {
  const DB = env.DB
  const teams = await liveTeams(DB)
  if (!teams.length || !(await staleSince(DB, 'live_at', LIVE_EVERY_MS))) return false
  await stamp(DB, 'live_at')
  await syncSchedules(DB, teams)
  return true
}

/** Brings the games, lines and finals up to date, at most every so often. Safe to call on every request. */
export async function syncPickem(env) {
  const DB = env.DB
  if (await staleSince(DB, 'schedules_at', SCHEDULE_EVERY_MS)) {
    await stamp(DB, 'schedules_at')
    await stamp(DB, 'live_at')
    await syncSchedules(DB, Object.keys(PICKEM_TEAMS))
  } else {
    await syncLive(env)
  }
  // Lines for what's coming up (and the closing line for anything that started without one on file).
  const soon = new Date(Date.now() + LINE_WINDOW_MS).toISOString()
  const since = new Date(Date.now() - LINE_EVERY_MS).toISOString()
  const need = (await DB.prepare(`select id, team from pickem_games
      where starts_at <= ? and status <> 'off' and (line_checked_at is null or line_checked_at < ?)
        and (status = 'pre' or home_line is null) and starts_at > ?
      order by starts_at limit 6`)
    .bind(soon, since, new Date(Date.now() - 3 * 86400_000).toISOString()).all()).results
  for (const g of need) {
    let line = null
    let stats = null
    try {
      const s = await espn(`${PICKEM_TEAMS[g.team].sport}/summary?event=${g.id}`)
      const pc = (s.pickcenter ?? []).find((p) => typeof p.spread === 'number') ?? null
      line = pc ? pc.spread : null
      // College games: the summary often has no pickcenter, so try its odds list, then ESPN's core odds.
      if (line == null) line = firstLine(s.header?.competitions?.[0]?.odds) ?? firstLine(s.odds)
      if (line == null) line = await coreLine(g.team, g.id).catch(() => null)
      stats = statsOf(s)
    } catch (e) {
      console.error('pickem summary', g.id, e)
      await DB.prepare('update pickem_games set line_checked_at = ? where id = ?').bind(now(), g.id).run()
      continue
    }
    // The matchup facts ride along on the same summary. A value ESPN stops sending (the win chance and
    // recent form disappear once a game is over) keeps the last one on file.
    if (stats) {
      await DB.prepare(`insert into pickem_stats (game_id, home_record, away_record, home_split, away_split, home_form, away_form,
          home_chance, away_chance, checked_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        on conflict (game_id) do update set
          home_record = coalesce(excluded.home_record, pickem_stats.home_record),
          away_record = coalesce(excluded.away_record, pickem_stats.away_record),
          home_split = coalesce(excluded.home_split, pickem_stats.home_split),
          away_split = coalesce(excluded.away_split, pickem_stats.away_split),
          home_form = coalesce(excluded.home_form, pickem_stats.home_form),
          away_form = coalesce(excluded.away_form, pickem_stats.away_form),
          home_chance = coalesce(excluded.home_chance, pickem_stats.home_chance),
          away_chance = coalesce(excluded.away_chance, pickem_stats.away_chance),
          checked_at = excluded.checked_at`)
        .bind(g.id, stats.home_record, stats.away_record, stats.home_split, stats.away_split, stats.home_form, stats.away_form,
          stats.home_chance, stats.away_chance, now()).run()
    }
    // Once a game has started its line no longer moves here: picks already carry their own.
    await DB.prepare(`update pickem_games set line_checked_at = ?,
        home_line = case when status = 'pre' or home_line is null then coalesce(?, home_line) else home_line end,
        line_at = case when ? is not null and (status = 'pre' or home_line is null) then ? else line_at end
      where id = ?`).bind(now(), line, line, now(), g.id).run()
  }
}

/**
 * The matchup facts the summary reliably carries, checked against NFL, college football and college basketball:
 *   header.competitions[0].competitors[].record[]  type 'total' (8-3), and 'home' for the home side / 'road' for the away
 *   lastFiveGames[].events[].gameResult            W / L / T, most recent first: before the game only
 *   predictor.homeTeam/awayTeam.gameProjection     ESPN's win chance in percent: before the game only
 * Not used: againstTheSpread (its records come back empty for every sport) and season series (not in the summary).
 */
function statsOf(s) {
  const comps = s?.header?.competitions?.[0]?.competitors ?? []
  const side = (h) => comps.find((c) => c.homeAway === h)
  const rec = (c, type) => {
    const r = (c?.record ?? []).find((x) => x?.type === type)?.summary
    return typeof r === 'string' && /^\d+-\d+(-\d+)?$/.test(r) ? r : null
  }
  const form = (h) => {
    const id = side(h)?.team?.id
    const l5 = (s?.lastFiveGames ?? []).find((x) => x?.team?.id === id)
    const r = (l5?.events ?? []).map((e) => e?.gameResult).filter((x) => x === 'W' || x === 'L' || x === 'T').join('')
    return r.length ? r.slice(0, 5) : null
  }
  const pct = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= 100 ? Math.round(n * 10) / 10 : null }
  const out = {
    home_record: rec(side('home'), 'total'), away_record: rec(side('away'), 'total'),
    home_split: rec(side('home'), 'home'), away_split: rec(side('away'), 'road'),
    home_form: form('home'), away_form: form('away'),
    home_chance: pct(s?.predictor?.homeTeam?.gameProjection), away_chance: pct(s?.predictor?.awayTeam?.gameProjection),
  }
  return Object.values(out).some((v) => v != null) ? out : null
}

/** Did the home side cover a frozen home line? 1 = home, -1 = away, 0 = push. */
export function cover(homeScore, awayScore, homeLine) {
  const m = homeScore - awayScore + homeLine
  return m > 0 ? 1 : m < 0 ? -1 : 0
}

/** The season a game belongs to: football and basketball both run August through July. */
const seasonOf = (iso) => { const d = new Date(iso); return d.getUTCMonth() >= 7 ? d.getUTCFullYear() : d.getUTCFullYear() - 1 }

/** Everything the page needs: this stretch's games, your picks, others' picks once locked, and the standings. */
async function board(env, uid, url) {
  const DB = env.DB
  const season = Number(url.searchParams.get('season')) || seasonOf(now())
  const from = new Date(Date.UTC(season, 7, 1)).toISOString(), to = new Date(Date.UTC(season + 1, 7, 1)).toISOString()
  const games = (await DB.prepare(`select g.*, l.home_logo, l.away_logo,
        st.home_record, st.away_record, st.home_split, st.away_split, st.home_form, st.away_form, st.home_chance, st.away_chance,
        lv.detail
      from pickem_games g left join pickem_logos l on l.game_id = g.id left join pickem_stats st on st.game_id = g.id
        left join pickem_live lv on lv.game_id = g.id
      where g.starts_at >= ? and g.starts_at < ? and g.status <> 'off' order by g.starts_at`)
    .bind(from, to).all()).results
  const ids = games.map((g) => g.id)
  const picks = ids.length
    ? (await DB.prepare(`select p.* from pickem_picks p join pickem_games g on g.id = p.game_id
        where g.starts_at >= ? and g.starts_at < ?`).bind(from, to).all()).results
    : []
  const t = now()
  const out = games.map((g) => {
    const locked = g.starts_at <= t || g.status !== 'pre'
    const mine = picks.find((p) => p.game_id === g.id && p.user_id === uid) ?? null
    const all = picks.filter((p) => p.game_id === g.id)
    const graded = (p) => (g.status === 'final' && g.home_score != null && g.away_score != null
      ? (() => { const c = cover(g.home_score, g.away_score, p.line); return c === 0 ? 'push' : (c === 1) === (p.side === 'home') ? 'win' : 'loss' })()
      : null)
    return {
      ...g, locked,
      mine: mine && { side: mine.side, line: mine.line, picked_at: mine.picked_at, result: graded(mine) },
      count: all.length,
      // Everyone else's picks only once nobody can change theirs.
      picks: locked ? all.map((p) => ({ user_id: p.user_id, side: p.side, line: p.line, result: graded(p) })) : [],
    }
  })
  // Standings: wins, losses and pushes on finished games, from each pick's own line.
  const table = {}
  for (const g of out) for (const p of (g.locked ? g.picks : [])) {
    if (!p.result) continue
    const r = (table[p.user_id] ??= { user_id: p.user_id, win: 0, loss: 0, push: 0 })
    r[p.result]++
  }
  const standings = Object.values(table).sort((a, b) =>
    (b.win + b.push / 2) / Math.max(1, b.win + b.loss + b.push) - (a.win + a.push / 2) / Math.max(1, a.win + a.loss + a.push) ||
    b.win - a.win || a.loss - b.loss)
  return { season, now: t, games: out, standings }
}

async function pick(req, env, uid, gameId) {
  let side
  try { side = (await req.json())?.side } catch { fail('Bad request') }
  const DB = env.DB
  const g = await DB.prepare('select * from pickem_games where id = ?').bind(gameId).first()
  if (!g) fail('That game is gone', 404)
  if (g.starts_at <= now() || g.status !== 'pre') fail('Picks for that game are locked', 409)
  if (side === null) {
    await DB.prepare('delete from pickem_picks where game_id = ? and user_id = ?').bind(gameId, uid).run()
    return json({ ok: true })
  }
  if (side !== 'home' && side !== 'away') fail('Pick a side')
  if (g.home_line == null) fail('The line isn\'t posted yet', 409)
  // The line as it stands right now is the one this pick is graded against.
  await DB.prepare(`insert into pickem_picks (game_id, user_id, side, line, picked_at) values (?, ?, ?, ?, ?)
    on conflict (game_id, user_id) do update set side = excluded.side, line = excluded.line, picked_at = excluded.picked_at`)
    .bind(gameId, uid, side, g.home_line, now()).run()
  return json({ side, line: g.home_line })
}

/** Routes under /pickem (already signed in and on the family list). */
export async function routePickem(req, env, ctx, uid, parts, url) {
  const m = req.method
  if (m === 'GET' && parts.length === 1) {
    // Bring things up to date. The first visit waits for it; after that it runs in the background.
    const any = await env.DB.prepare('select 1 from pickem_games limit 1').first()
    // While a game is on, its score is fetched before answering so the page shows it as it stands.
    if (any) {
      await syncLive(env).catch((e) => console.error('pickem live', e))
      ctx.waitUntil(syncPickem(env).catch((e) => console.error('pickem sync', e)))
    } else await syncPickem(env).catch((e) => console.error('pickem sync', e))
    return json(await board(env, uid, url))
  }
  if (m === 'PUT' && parts.length === 3 && parts[2] === 'pick') return pick(req, env, uid, parts[1])
  fail('Not found', 404)
}
