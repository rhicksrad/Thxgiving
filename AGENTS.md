# Rules for anyone (or any AI) working on this repo

This repo is public. The site is live, and every push to `main` deploys it.

## Before you start
- Run `git fetch origin` and `git log -3 origin/main`. The history of `main` was rewritten on Dec 24, 2026. If your copy has commits that `origin/main` doesn't, stop and ask. Don't merge or push them.
- Never force-push. If a push is rejected, fetch and look at why.

## Private details
- Nothing about a living relative goes in this repo: no names, birthdays, photos, workplaces, schools, addresses or military postings. That includes commit messages and `privFix` pairs.
- The code says `priv(n)` (`src/data/treePrivate.ts`). The words live in the database and are only sent to signed-in family.

## Family tree
- Tabs answer a question: Who (family and wars), What (things), When (timeline), Where (map).
- Say only what a source says. Mark what isn't proven, and never call a drawn card a scan.
- The wars are in `src/data/familyWars.ts`, one entry per person, with an honest `check`.
- Design: plain and warm. No dashboard tiles, badges, scores or counts for show.

## Check your work
`npm run build` must pass before you push.
