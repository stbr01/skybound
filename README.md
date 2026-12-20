# Skybound · V1.25.0

German-language browser platformer with Clara and Theresa. Eleven stages, three bosses,
33 stars, 11 mana chests and timed replays. No runtime framework, external asset
downloads, accounts or backend are required.

## Run and build

Open `index.html` to try the source. For persistence and deployment testing, use a
stable HTTP(S) origin. The release build uses Node.js 22; no npm install is needed.

```sh
node --test tests/game.test.mjs
node build.mjs
```

The build reads the version badge in `index.html`, combines the local scripts in
source order, syntax-checks the result and writes `dist/`. The directory is reserved
for generated files. When upgrading from a pre-1.22.1 checkout, move the old
`dist/` aside if it contains individual JS files. The build rejects unexpected
files rather than silently publishing them.

The V1.25.0 upload contains exactly `index.html`, `skybound-V1.25.0.js` and
`_headers` at the archive root. Do not upload the parent project's separate
`dist/`, reference photos or preview recordings. See `RELEASE.md` for player notes.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Left / right arrows | ◀ / ▶ |
| Jump, wall jump, double jump (level 6) | Up; hold to jump higher | ↑ |
| Cast (level 2) / switch (level 3) | Right Ctrl / down | Element / ⇄ |
| Dash (level 8) | Shift | » |
| Pause and help | Esc → Anleitung | Ⅱ → Anleitung |
| Music | M | Music icon |

Use **Ziele** for difficulty, objectives, achievements and replay challenges.
**Zeitlauf** can record a ghost after completing a stage. Turning off the ghost
disables both recording and playback. **Ohne Magie** disables spells for that run.

## Equipment

Choose **Ausrüstung** from the menu or map. Select a slot, preview a piece,
then choose **Anlegen** for just that slot or **Set anlegen** for the entire
collection. The five clothing slots are cosmetic. The separate amulet slot
keeps its passive bonus and uses stardust for upgrades.

Two collections are free, six unlock from campaign records and two are sold
piece by piece. Coins are computed per heroine from first clears (8), unique
stars (2) and unique chests (4), less purchases. All 50 items are attainable
without repeat farming. Older outfit saves apply to all five slots.

## Daily play limit

Both heroines and all gameplay modes share **20 minutes per local calendar
day**. Play counts even when standing still, but menus, help, level-up screens
and pauses do not. At expiry the current attempt ends, leaving the last gate
save intact. The game returns to the menu at local midnight.

The counter (`skybound.v1.playtime`) is scoped to one browser profile and
origin. It is separate from campaign saves and is synchronized across tabs.
If the timer cannot be stored, gameplay is blocked. This is a local reminder
and limit, not tamper-proof parental control. It does not span browser
profiles or devices, and depends on site data and the local calendar.

## Storage

- Campaigns are committed at the stage gate. Flags are respawn points for the
  current attempt, not permanent saves. A new game replaces that heroine's
  campaign only after completing the first stage.
- Campaigns, settings and optional time-trial paths live in browser localStorage.
  Progress is separate for Clara and Theresa. No cloud sync or user telemetry is
  implemented by the game. Hosting providers may keep their own access logs.
- Keep the same scheme, domain and port across releases. A local file, preview
  deployment and production domain do not share saves. Clearing site data removes
  progress; private browsing and storage restrictions can prevent persistence.
- Release builds keep the `skybound.v1.Clara` and `skybound.v1.Theresa` keys.
  Do not test resets or migrations in a player's real browser profile.

## Browser release checks

The optional smoke suite uses Playwright 1.66.0 and an installed Chrome browser.
After building, in a disposable checkout:

```sh
npm install --no-save --no-package-lock playwright@1.66.0
npx playwright install firefox webkit
node tests/release.cjs
```

The suite serves the build on a loopback port with the release headers. It uses
isolated browser contexts to check keyboard and touch input, the guide, pause,
save/reload, V1.22 migration, stage rendering, menus, and the Web Audio or silent
fallback path. It prints local headless timing observations, not end-user benchmarks.
Playwright WebKit is not a substitute for testing Safari on a physical iPhone.

## Publish

For Cloudflare Pages, use this repository root, Node 22, build command
`node build.mjs`, output directory `dist`. Alternatively upload **the contents**
of `dist/`, with `index.html`, the versioned JS bundle and `_headers` at the
site root. Other static hosts may need the equivalent headers configured manually.
Do not enable additional script injection or HTML rewriting without retesting.

Before announcing the beta:

1. Check the actual HTTPS URL in a test profile. Confirm the badge, no missing
   files, no script policy errors, and correct caching after a reload.
2. On physical iPhone/Safari and Android/Chrome, check portrait and landscape,
   held movement plus jump, rotation, pause/resume, sound and a boss fight.
3. Finish stage one and reload on the same origin. Check that both heroines'
   saves stay separate. Check a previous deployment's save if one exists.
4. Keep a known-good prior deployment for rollback. Restore the complete static
   deployment together; do not clear player storage. Test older-code save
   compatibility in a separate profile before rolling back.
