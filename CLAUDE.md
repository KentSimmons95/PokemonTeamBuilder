# CLAUDE.md

Standing instructions for working in this repo. Project history, stack
rationale, and the current "not yet decided" list live in
`ARCHITECTURE.md` — read that for context, this file is about *how* to work
here, not *what* has been decided.

## Session start checklist

At the start of any session that will touch code, verify state before doing
anything else:

```
npx pnpm install
npx pnpm -r run build && npx pnpm -r run typecheck && npx pnpm -r run test
```

- `pnpm` is not installed globally in this environment — always prefix with
  `npx`. Never use a bare `pnpm` command or `corepack enable`.
- Current baseline: 263 tests across `packages/schemas` (30),
  `packages/data` (40), `packages/rules-engine` (154), `apps/server` (39).

## Working style

- **Don't re-ask for stack/architecture signoff every session.** The stack
  is agreed (see `ARCHITECTURE.md` §2). Only raise it if you want to
  deviate from what's documented there — otherwise proceed.
- **Do ask before picking anything in ARCHITECTURE.md's "not yet decided"
  list** (currently §5 and §16) — don't default-pick an HTTP framework, AI
  provider/SDK, or state management library unprompted.
- When game data (stats, movesets, legality) can't be verified against a
  primary source, say so explicitly rather than filling in a
  plausible-looking number. Record the gap in `ARCHITECTURE.md` rather than
  silently resolving it.
- Keep things local-first (no hosted DB/auth) until there's a real reason
  to add one.
- Build incrementally with tests; don't attempt large speculative chunks of
  the app in one pass.
- After finishing a milestone, update `ARCHITECTURE.md` with what shipped
  and why, same as the existing §7/§8 entries.

## apps/mobile gotchas

These have already been hit and fixed once (see `ARCHITECTURE.md` §8) —
don't regress them:

- Relative imports inside `apps/mobile` must be extensionless (no `.js`
  suffix). Metro bundles source directly and does not do TypeScript's
  NodeNext `.js`-to-source rewrite that `packages/*` relies on.
- `apps/mobile/metro.config.js` adds `"wasm"` to `resolver.assetExts` —
  required for `expo-sqlite`'s web worker to bundle. Don't remove it.
- `tsc --noEmit` passing does **not** prove Metro can bundle `apps/mobile`.
  Verify with:
  1. `npx expo start --web`
  2. curl the HTML for the real bundle URL
     (`<script src="...entry.bundle...">`)
  3. curl that bundle; check for absence of `UnableToResolveError` and
     presence of expected symbol names.
  4. For anything using a Web Worker (e.g. `expo-sqlite`), separately check
     that worker's own bundle — it's lazily fetched and a clean main-bundle
     check won't catch worker-bundle failures.
- `expo start` **must** be run with `apps/mobile` as the actual process cwd,
  not the repo root. A shell's cwd persists across tool calls — if an
  earlier command in the same session did `cd <repo root> && ...`, that
  persists forward and silently misroots the next `expo start` call unless
  it `cd`s back itself. A misrooted server still serves *something* (expo
  CLI doesn't error), but Expo Router finds zero files under the
  nonexistent `<repo root>/app/`, so the bundle it serves is just the
  router shell with no screens in it at all — `UnableToResolveError` genuinely
  absent, but vacuously (nothing was resolved, not "everything resolved
  cleanly"). Tell: compare bundle size against a known-good run (~5.6-5.7MB
  for this app as of §21/§22; a misrooted one came back ~4.0MB) and confirm
  a definitely-always-loaded symbol (e.g. the root route's screen component
  name) is actually present before trusting a clean `UnableToResolveError`
  grep on its own.
- `expo-sqlite`: use the async API (`openDatabaseAsync`/`execAsync`/
  `runAsync`/`getAllAsync`) throughout, never the sync API — the web
  platform runs SQLite in a worker and the sync API assumes it's already
  loaded.
- A `Pressable` using `onPressIn`/`onPressOut` (e.g. a press-and-hold
  stepper) needs explicit `delayPressIn={0}` on web. `react-native-web`'s
  `Pressable` defaults `onPressIn` to a 50ms press-disambiguation delay
  (`DEFAULT_PRESS_DELAY_MS` in its `PressResponder.js`); a tap shorter than
  that — confirmed via Playwright with both `.click()` and a 30ms raw
  mouse-down/up — never fires `onPressIn` at all, silently dropping
  ordinary quick taps (only a sustained hold ≥~50ms registers). `react-
  native`'s generated types don't declare `delayPressIn` (only the web
  implementation reads it), so fix it by casting `Pressable` once per file
  (`ComponentType<ComponentProps<typeof Pressable> & { delayPressIn?:
  number }>`) rather than `as any`-ing each call site (see
  `StatAllocationGroup.tsx`, ARCHITECTURE.md §84).

## Known open caveats

Surface these when relevant — don't silently resolve them:

- Mega forms are seeded for 80 of 254 species (85 Mega forms total, 5
  species have two variants) - see ARCHITECTURE.md §18. All 85 now have a
  real Mega Stone item (§23) - the former "which stone maps to which
  variant" gap for the 5 two-variant species was resolved by parsing each
  stone's own effect text, which names its target explicitly.
- All 254 Regulation M-D-legal species are seeded (scraped from Serebii's
  Champions dex via `packages/data/scripts/scrapeChampionsDex.ts` +
  `mergeScrapedBatch.ts`; ARCHITECTURE.md §13). Each species' `Learnset` is
  its full listed Champions movepool, but egg-move sub-pages weren't
  scraped, so lists may still be non-exhaustive. Investigated further in
  ARCHITECTURE.md §30: this is blocked on Serebii's own Champions-dex
  content (its `egg.shtml` sub-page 404s site-wide, confirmed across 6
  species), not on scraping effort - nothing to scrape until they publish
  it.
- Species/Item Clause scope (6-roster vs 4-active) is defaulted to
  "roster", unconfirmed against a primary source.
- Teams only persist locally on-device; no cloud sync/auth, per plan.
- The Analysis screen's defensive matrix applies the chosen ability's
  modeled type-immunity/resistance/weakness effects (16 abilities so far,
  via `AbilitySchema`'s `effects` field) but no held-item modifier.
  Offensive coverage also applies each attacker's own ability where
  modeled (e.g. Scrappy's Ghost-immunity bypass, ARCHITECTURE.md §31), but
  most abilities still aren't modeled at all (stat-stage changes, weather-
  setting, redirection, and most Mega abilities remain unmodeled - add a
  mechanic only once a concrete ability needs it, verified against a
  primary source). The screen already notes this to the user.
- `packages/rules-engine/src/roleTags.ts` (ARCHITECTURE.md §81/§83) tags a
  hand-picked set of moves/abilities by role (speed control, setup,
  redirection, support, intimidate/speed-ramp/priority-support abilities,
  plus ~17 named real priority moves as of §83) - it's a curated lookup for
  generating reasoning text, not a simulated mechanic (the `Move` schema
  still has no `priority`/`target` field at all). Two different consumers
  now have two different scoring depths, and they should not be assumed to
  match: the `suggest_leads`/`analyze_team_synergy` AI tools still call the
  original `leadSuggestions.ts`/`teamSynergy.ts` (type-matchup multipliers
  only, no speed tiers/items/stat spreads - left untouched by §83). The
  `/team/[teamId]/leads` ("Battle Strategy") screen was rebuilt in §83 onto
  a new, separate `battleStrategy.ts` engine that *does* factor in real
  speed tiers (including a held item's speed stat-multiplier), items,
  damage-calc-backed offensive pressure against a real/representative
  opponent, and negative-interaction detection (conflicting weather,
  real ally-hitting spread moves, competing speed control) - still a
  transparent heuristic with first-pass, not-yet-tuned weights
  (`DEFAULT_SCORING_WEIGHTS`), never a win-probability claim.
