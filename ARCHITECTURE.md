# Architecture

Status: MVP stack agreed 2026-12-07. Monorepo scaffolded; typed models,
seed-data fixture and regulation/stat validation implemented and tested.
First `apps/mobile` UI milestone (team list, team detail, Pokémon editor)
implemented the same day, with SQLite persistence. Analysis screen
(defensive type matrix, offensive coverage, speed tiers) and real,
Champions-sourced learnsets both added 2026-12-07; learnsets then
regenerated the same day via a build-time scraper covering 19 species'
full movepools (314 moves, 38 abilities) in place of the original
hand-curated 6-species subset. A minimal ability-effects data model
(type-immunity only, covering Levitate/Flash Fire) then made the Analysis
screen's defensive matrix partially ability-aware. The scraper was then
run against the full ~254-species Reg M-D dex (up from 19), fixing three
real parser bugs surfaced by that run along the way (520 moves, 208
abilities; 56 tests still passing: 11 schemas, 16 data, 29 rules-engine).
That same growth silently broke new-team creation (every new team got
one member per fixture species instead of a fixed roster) - fixed the
same day; five further feature ideas were also scoped into a backlog
(§15) without being built yet.
Source of requirements: `Pokemon_Champions_App_Project_Brief.txt`.

## 1. Product scope (MVP)

A mobile-first, offline-capable Pokémon Champions team builder (Regulation M-D,
doubles) with manual team editing, a deterministic rules/analysis engine, and
a conversational AI assistant that proposes reviewable, validated team edits.
Personal use first; public release is a separate later decision gated on
trademark/data-licensing review (see §6).

## 2. Stack decision

| Layer | Choice | Why |
|---|---|---|
| Mobile | React Native + Expo + TypeScript | Best combination of UI/chart quality, mature offline-SQLite tooling, and AI-SDK ecosystem of the options compared; ships Android now with a real iOS path later via EAS cloud builds (no Mac required), without committing to it yet. |
| iOS timing | Deferred, not urgent | Android-only MVP confirmed with the user. No native-iOS-only code paths to avoid blocking a later iOS build. |
| Backend | Node + TypeScript | Lets the rules engine be written once and shared, unmodified, between the offline on-device app and the backend's AI tool-calling layer. A C# backend would require a second implementation of the same rules and risk drift between client and server verification. |
| Offline storage | SQLite via `expo-sqlite` | JSI-backed, fully supported in Expo's managed workflow. `op-sqlite` is a documented drop-in upgrade if profiling later shows a need for it — not chosen now because there is no evidence of that need yet. |
| AI provider integration | Deferred choice, abstracted behind a provider-agnostic TypeScript interface (e.g. Vercel AI SDK) | Brief requires "keep provider integration replaceable" and "never embed a provider API key in a distributed mobile client" — the backend is the only thing that talks to a model provider. |
| Hosted database | None for MVP | Brief explicitly treats auth/hosted DB as optional until cloud sync or multi-user is required. All data is on-device SQLite plus versioned bundled/static seed data; the backend holds no persistent state. |
| Auth | None for MVP | Same reasoning as above. |
| Hosting (when needed) | Azure Container Apps or Azure Functions for the backend; EAS Build/Submit for the mobile app | Matches the user's existing Azure/.NET-adjacent operational experience; decoupled from the backend's implementation language. |
| CI | GitHub Actions (not yet configured) | Per brief's architecture candidates. |

### Options considered and rejected for now

- **.NET MAUI + C#** — maximizes skill reuse, but 2026 community reports
  flagged real Android-target stability regressions this year (workarounds
  needed, specific .NET version pinning). Revisit if MAUI stabilizes and C#
  skill-reuse becomes a higher priority than it is today.
- **Flutter + Dart** — a legitimate peer to React Native on UI quality and
  offline tooling, but offers no skill-transfer advantage over React Native
  for this user and the brief explicitly asked not to default to it.
- **Native Android (Kotlin + Jetpack Compose + Room)** — the strongest
  single-platform option and the easiest new language for a C# developer;
  was the "simpler alternative" recommendation. Not chosen because the user
  wants a cross-platform path (even if iOS isn't urgent) without a rewrite.
- **Kotlin Multiplatform + Compose Multiplatform** — a credible modern
  option (Compose Multiplatform for iOS reached stable 1.8 in May 2025, with
  production users), but smaller ecosystem/community than React Native,
  which matters more for a solo developer's support surface.
- **PWA** — rejected: cannot meet the brief's explicit "offline SQLite
  storage" requirement without hacks (IndexedDB/OPFS workarounds), and has a
  lower ceiling on native UI feel for a competitive-player-facing app.
- **ASP.NET Core backend** — rejected in favor of Node/TS specifically
  because of the rules-engine code-sharing argument above, not because of
  any deficiency in ASP.NET Core itself.

## 3. Cross-cutting principle: AI recommends, rules engine verifies

The AI assistant never writes directly to a saved team. It calls typed tools
(`GetTeam`, `GetLegalMoves`, `CalculateDamage`, `ValidateTeam`,
`ProposeTeamChanges`, ...) that are thin wrappers around
`@pokemon-champions/rules-engine` and `@pokemon-champions/data`, returns a
diff with rationale/assumptions/sources, and only applies it after the same
deterministic validation re-runs and the user approves. This is enforceable
specifically because the rules engine is a single TypeScript package with no
UI or network dependency, usable identically offline on-device and inside
the backend's tool-calling loop.

## 4. Repository structure

```
/apps
  /mobile        React Native (Expo) app — UI, on-device SQLite, offline rules engine use
  /server        Node/TS backend — AI tool-calling handlers, secrets, rate limits (no persistent state in MVP)
/packages
  /schemas       Zod schemas = typed models (Species, PokemonForm, Team, Regulation, ...) — single source of truth
  /rules-engine  Pure TS: legality, stat calculation, type chart, speed/damage calc — no UI, no network
  /data          Versioned, source-attributed seed data (species/moves/abilities/regulations) + typed loaders
```

Package manager: pnpm workspaces (`pnpm-workspace.yaml`). Turborepo was
deliberately skipped for now — revisit only if build times become a real
problem at this scale, since adding it costs nothing to defer.

`.npmrc` sets `node-linker=hoisted`: a documented, pragmatic fix for
Metro's module resolution inside a pnpm workspace. The trade-off is losing
some of pnpm's strict dependency isolation; acceptable for a solo-developer
monorepo of this size.

## 5. Not yet decided (explicitly deferred, not forgotten)

- HTTP/tool-calling framework for `apps/server` (Fastify/Hono/tRPC/etc.) —
  the placeholder entrypoint uses plain `node:http` on purpose so this isn't
  accidentally locked in.
- AI model provider and SDK.
- State management library for the mobile app.
- Whether the backend exposes a typed REST contract (OpenAPI) or something
  like tRPC — moot while both ends are TypeScript, but affects how strict
  the request/response contract is.

## 6. Data source / licensing notes (checked before committing to architecture)

- **PokeAPI**: BSD-3 code license; no hard rate limit, but a fair-use
  caching policy. Pokémon names/trademarks remain Nintendo IP regardless of
  API terms — a gate to revisit before any public release, not an MVP
  blocker for personal use.
- **Pokémon Showdown**: server is MIT; client is AGPLv3. Only the
  server-side mechanics/data are candidates for reuse — the AGPLv3 client UI
  code must not be vendored into this project.
- **smogon/damage-calc**: confirmed MIT — safe to port/adapt the calculation
  engine logic directly.
- **Pikalytics**: has public AI-oriented endpoints and asks for attribution
  ("According to Pikalytics…"); no published rate-limit or commercial-use
  terms found — contact them directly before relying on it at any real
  volume.
- **Official Champions site / Limitless VGC**: no public API; treat as
  manually curated sources with provenance tracking (source URL, retrieval
  date, effective version), per the brief's data-model requirements.

## 7. Data foundation (implemented)

`packages/schemas` defines the typed models (Species, PokemonForm, Team,
Regulation, StatAllocation, etc.) as Zod schemas, each carrying
`SourceProvenance` (source URL, retrieval date, `verified` flag, notes).

`packages/data` seeds six Regulation M-D species (Heatran, Garchomp, Latias,
Latios, Dondozo, Tatsugiri — base forms only), their abilities/items/moves,
a small set of Stat Alignments, and the Regulation M-D record itself.
**Mega forms are deliberately not seeded yet**: this session could only find
partial, aggregator-sourced stat deltas for Mega Heatran (missing HP/Speed),
which isn't enough to ship as verified data per the brief's "never
fabricate" rule. The Mega mechanism is still fully modeled in the schema and
exercised by synthetic (clearly-labeled, non-real) fixtures in the
rules-engine tests instead.

`packages/rules-engine` implements:

- `calculateStats` — the confirmed level-50 formula (fixed level 50, perfect
  31 IVs, Stat Points 0-32 per stat capped at 66 total, ±10% Stat Alignment
  multiplier on every stat except HP), verified against hand-computed
  worked examples in tests.
- `validateStatAllocation` — enforces the 66-point total cap.
- `validateTeam` — roster size, Species Clause, Item Clause, per-member move
  duplicate check, learnset membership (see §11), regulation eligibility
  (warns rather than silently passing when eligibility data is missing),
  and an informational note when more roster members are Mega-capable than
  the regulation's per-battle Mega limit allows.

Known open verification item, flagged rather than silently assumed: whether
Species/Item Clause scope to the full 6-member roster or only the 4 Pokemon
brought into a given battle — sources disagreed; defaulted to "roster" (see
`packages/data/src/fixtures/provenanceSources.ts`).

## 8. Mobile UI milestone (implemented)

`apps/mobile` now has its first real screens, navigated via **Expo Router**
(file-based routing — chosen over React Navigation because it scales
cleanly to the brief's other eventual screens as flat route files, and is
Expo's current idiomatic default):

- `app/index.tsx` — team list, with a per-team validity badge computed live
  from `validateTeam`.
- `app/team/[teamId]/index.tsx` — team detail: rename/duplicate/delete,
  the full validation issue list, and the 6 roster rows.
- `app/team/[teamId]/member/[memberIndex].tsx` — Pokémon editor:
  form/ability/item/stat-alignment pickers, stat-point steppers with live
  66-point-cap validation, 4 move-slot pickers, and computed stats via
  `calculateStats`. Plain React Native components throughout (no UI
  library) to avoid an unprompted dependency choice.

State is a React Context (`src/state/teamsContext.tsx`) backed by
**SQLite** (`expo-sqlite`), fulfilling the storage layer this doc already
named but hadn't wired up. Schema: one `teams` table, one JSON blob per
team (`src/state/storage.ts`), each row re-validated against `TeamSchema`
on load — chosen over normalized relational tables because there's no
query requirement yet that would justify the extra migration complexity.
Writes are fire-and-forget from the UI's perspective (persisted
asynchronously after each state update) so the mutator API stays
synchronous for screens to call directly.

Two Metro-specific build issues surfaced and were fixed (web-platform
testing only; neither affects the Android target):

- Relative imports inside `apps/mobile` must be extensionless. Unlike
  `packages/*`/`apps/server`, which use TypeScript's NodeNext `.js`-suffix
  convention because `tsc` compiles them first, Metro bundles
  `apps/mobile`'s `.tsx`/`.ts` source directly and does not do that
  `.js`→`.ts` rewrite.
- `apps/mobile/metro.config.js` adds `"wasm"` to `resolver.assetExts`.
  `expo-sqlite`'s web worker imports its wa-sqlite WASM binary directly;
  without this, that worker bundle fails silently (a separate, lazily-
  fetched bundle — invisible to a check of the main app bundle), the
  worker never signals ready, and any SQLite call hangs forever rather
  than throwing. A load-timeout + retry-button fallback was also added to
  `TeamsProvider`/the team list screen as a safety net for this class of
  failure generally.

## 9. Analysis screen milestone (implemented)

`apps/mobile/app/team/[teamId]/analysis.tsx` (routed via a header "Analysis"
button on the team detail screen) adds a defensive type matrix, offensive
coverage list, and speed tiers, per the brief's roadmap phase 3.

New deterministic logic lives in `packages/rules-engine`, following
`teamValidation.ts`'s existing pattern (pure functions + a caller-supplied
context of `Record<string, T>` lookup maps, no dependency on
`packages/data`):

- `typeEffectiveness.ts` — `getEffectiveness(attackingType, defendingTypes,
  chart)`, multiplying across a 1-2-type defender.
- `teamAnalysis.ts` — `analyzeTeamDefense` (per-member effectiveness by
  attacking type), `analyzeTeamOffense` (per-defending-type best multiplier
  the team's current moves achieve, and which member/move achieves it),
  and `rankTeamSpeed` (reuses the existing `calculateStats`, with
  `trickRoom`/`tailwind` toggles).

The 18x18 type chart itself is a new `packages/data` fixture
(`TYPE_CHART` in `typeChart.ts`) rather than living in `rules-engine`,
matching the rest of `packages/data`'s "versioned, source-attributed seed
data" role. Checked this session for Champions-era deviations from the
standard Gen 6+ (post-Fairy) chart: direct fetch of chartdex.org (a
Champions-specific type-matchup reference confirming the standard 18-type
matrix), corroborated by search results citing champsdex.com, game8.co and
pokebase.app, with no type-matchup changes found anywhere. No official
`champions.pokemon.com` page publishing the raw chart was located, so this
is corroborated-but-not-primary-sourced — see `TYPE_CHART_SOURCE` in
`provenanceSources.ts`.

**Deliberate scope cuts, flagged rather than silently resolved:**

- **Raw type chart, plus Levitate/Flash Fire-style type immunities only —
  no other ability/item modifiers.** The brief itself distinguishes "raw
  type charts from actual ability-dependent matchups"; this originally
  shipped the former only. §12 added a minimal `AbilityEffectSchema`
  (`type-immunity` is its only variant so far) and wired it into the
  defensive matrix, but every other ability/item mechanic (stat stages,
  weather, redirection, etc.) is still unmodeled; the mobile screen's
  caveat text reflects this partial state, same as the existing
  Mega-forms caveat.
- **No damage ranges.** Explicitly a "later" item per the brief's
  deterministic-analysis section and roadmap phase 6 (damage engine).
- **Offensive coverage is evaluated per single defending type** (18 cases),
  not every dual-type combination (171 cases) — the same simplification
  Smogon-style coverage tools use, and the only way to keep the mobile UI
  readable.
- **Speed tiers include Tailwind (×2) and Trick Room (reverse order)**
  toggles only — both are static and explicitly named in the brief's
  first-phase speed-comparison scope. Weather/priority/in-battle stat
  boosts are excluded as battle-state concepts; battle simulation is
  already a separate "later feature" in the brief.
- Terastalization (an in-battle type-override mechanic confirmed to exist
  in Champions per the research above) is out of scope for this static,
  roster-level chart.

## 10. Real learnsets, first pass (superseded by §11)

Moves were previously a flat, unfiltered 12-move list with no per-species
restriction (the gap §7/§9 both flagged). This added a `Learnset` entity
(per the brief's own suggested data model) that restricts each seeded
form to the moves it can actually learn in Champions, enforced in both
`validateTeam` and the Pokémon editor's move picker.

`packages/schemas/src/learnset.ts` adds `LearnsetSchema = { formId,
moveIds, provenance }`, one record per form (same keying convention as
`RegulationEligibility`) — this shape is unchanged by §11's rework below.

This first pass hand-curated a 6-8-move subset per species (12 → 20 total
moves), cross-checking `serebii.net/pokedex-champions/<species>/` against
`champdex.com/dex/<species>/`. This surfaced and fixed **two real errors
in the previously-seeded example data**: Dondozo does not learn Scald in
Champions (replaced with Liquidation), and Tatsugiri does not learn
Stealth Rock (replaced with Taunt) — both confirmed by independently
re-fetching the page directly, not just trusting a research-agent report.
`validateTeam` gained a `learnsetsByFormId` context field and a
`move-not-in-learnset` error-severity issue here, which §11 reuses
unchanged.

## 11. Full-movepool learnsets via a scraper, 20-species batch (superseded by §13)

§10's hand-curated subset undersold what was actually available: once
Champions-specific data was confirmed real and fetchable, there was no
remaining "never fabricate" reason to keep trimming each species' list by
hand. This pass replaced the curated subset with each seeded species'
**complete** listed Champions movepool, sourced by an actual build-time
scraper rather than more manual research.

**Why a scraper, not an API**: PokeAPI only reflects mainline-game data,
not Champions-specific learnsets (confirmed by checking) — the only
Champions-specific sources (Serebii's dedicated `pokedex-champions`
section, champdex.com) are plain web pages, not APIs. Checked both sites'
`robots.txt` before writing anything (neither disallows the relevant
paths) and confirmed this is personal, non-commercial use, consistent
with the brief's own "investigate licensing risks" instruction.

`packages/data/scripts/scrapeChampionsDex.ts` (dev-time only — excluded
from `tsconfig.json`'s `include`, never bundled into the app) fetches
Serebii's Champions dex page per species, sequentially with a polite delay
and an identifying User-Agent, and parses it with plain regex rather than
a DOM library (`cheerio`'s transitive dependency `htmlparser2` reproducibly
failed to install under this project's pnpm hoisted-linker setup on
Windows — a tooling incompatibility, not a code issue). The page structure
was verified via direct raw-HTML fetch before writing any parsing logic,
and the parser was sanity-checked offline against a saved copy before
spending any live requests.

`packages/data/scripts/mergeScrapedBatch.ts` (also dev-time only) turns
reviewed scraper output into `src/fixtures/{species,pokemonForms,
abilities,moves,learnsets}.ts`, regenerating them from the scraped batch
rather than hand-transcribing hundreds of records. A new
`scrapedChampionsDexSource()` provenance helper (replacing the old
`learnsetSource()`) marks this data `verified: true` but single-source
(Serebii only — not cross-corroborated against champdex the way §10's
smaller subset was).

**Scope, per an explicit staged rollout**: Regulation M-D allows ~254
species (confirmed via Serebii's own species-picker dropdown, cross-
validated two ways), not a short list — far more than "small validated
fixture" territory in one pass. This run covered a 20-species batch (the
original 6 + 14 common, clearly-non-restricted species; Amoonguss 404'd
and was skipped). **The remaining ~234 species were a tracked backlog
item, completed in §13**, deliberately not attempted in this pass.

**Findings from the scrape, not previously known**:
- Heatran's ability list was previously incomplete (missing Flame Body;
  only Flash Fire was seeded) — now fixed.
- Champions appears to have **reworked the PP pool system**, the same way
  it reworked EVs→Stat Points and Natures→Stat Alignments. Several moves'
  PP differs from mainline values (Protect is 8 PP, not 10; Earthquake/
  Earth Power/Flash Cannon are 12, not 10) while type/power/accuracy/
  category matched mainline exactly everywhere checked. Only the moves
  covered by this 20-species batch have Champions-verified PP; the rest
  of any future full-dex data should be assumed mainline-sourced until
  re-scraped.
- Indeedee's male/female forms have different abilities, which Serebii
  lists together on one page; this project's schema has no gender-form
  concept, so its ability list is a deduplicated union rather than two
  forms — a known simplification, not a claimed-precise model.
- Current fixture scale: 19 species, 314 unique moves, 38 unique
  abilities (up from 6/20/5).

## 12. Ability-effects data model, first pass (implemented)

Of §12's original four candidates, this one was picked: a minimal
ability-effects data model so the Analysis screen's defensive type matrix
can apply the two type-immunity abilities already present in the seeded
data (Flash Fire on Heatran, Levitate on Latias/Latios), rather than
treating every ability as a no-op.

**Scope, deliberately narrow**: `packages/schemas/src/ability.ts` adds
`AbilityEffectSchema`, a discriminated union with exactly one variant so
far — `{ kind: "type-immunity", type: PokemonType }` — modeling full
damage immunity to one attacking type. `AbilitySchema` gains an
`effects: AbilityEffect[]` field (defaulted to `[]`). An empty array means
"not modeled yet," not "verified to have no effect" (documented inline) —
of the 38 seeded abilities, only `levitate` (Ground) and `flash-fire`
(Fire) have a populated `effects` array; the other 36 (Intimidate,
Prankster, Storm Drain's redirect-and-boost, etc.) are mechanically real
but simply not modeled, since nothing in this app's current scope needs
them yet. No new ability mechanic was added speculatively — Storm Drain
was checked and confirmed to redirect/boost rather than block damage, so
it correctly has no type-immunity effect.

**Verification**: checked this session, the same way `TYPE_CHART_SOURCE`
checked the type chart itself, for a Champions-specific change to either
ability's base immunity mechanic. Found none — Champions' own
ability-changes list (per pokemondb's pokebase citing Bulbapedia, and
pokechamp.io's per-ability pages) only documents Flash Fire's immunity now
persisting through Mega Evolution, not a change to the immunity itself.
No official `champions.pokemon.com` ability-text page was found, so (like
the type chart) this is corroborated-but-not-primary-sourced — see
`ABILITY_EFFECT_SOURCE` in `provenanceSources.ts`.

`packages/rules-engine/src/typeEffectiveness.ts`'s `getEffectiveness` takes
an optional `defenderAbility` parameter; a matching `type-immunity` effect
overrides the chart multiplier to 0 outright, matching how Flash Fire/
Levitate actually work in-game (immunity regardless of the defender's own
typing). `teamAnalysis.ts`'s `TeamAnalysisContext` gained `abilitiesById`,
and `analyzeTeamDefense` looks up each member's chosen `abilityId` (not
just their form) and passes it through. `apps/mobile`'s Analysis screen
caveat text was updated to describe this (partial) ability-awareness
instead of claiming none exists. 56 tests passing (11 schemas, 16 data,
29 rules-engine, up from 48) — new coverage includes Heatran losing its
2x Fire weakness and Latias/Latios losing their Ground weakness, with a
control case (Garchomp's Rough Skin) confirming an unrelated ability
doesn't accidentally suppress its real 4x Ice weakness. Verified beyond
`tsc`: fetched the actual Metro bundle via `expo start --web` and
confirmed no `UnableToResolveError` and presence of the new symbols
(`analyzeTeamDefense`, `ABILITIES_BY_ID`, `type-immunity`), plus a direct
check of `expo-sqlite`'s separately-bundled web worker per this repo's
known gotcha.

## 13. Full ~254-species Reg M-D scrape (implemented)

§11's tracked backlog item: the 20-species batch replaced with the full
Reg M-D legal dex, giving every seeded species its real Champions base
stats, types, abilities, and movepool rather than a small subset. Fixture
scale went from 19/20 species, 314 moves, 38 abilities to **254 species,
520 unique moves, 208 unique abilities** (254/254 scraped successfully;
`amoonguss` remains deliberately absent - confirmed to 404 on this dex
both in the original batch and by its absence from the dex's own species
index).

**Getting the species list**: no file in this repo recorded the actual
~254 slugs despite §11 citing that count, so this pass re-derived it
directly rather than trusting memory - regex-extracted every
`pokedex-champions/<slug>/` link from Serebii's dex index page
(`https://www.serebii.net/pokedex-champions/`), the same way the scraper
itself parses individual species pages. That produced exactly 254 after
excluding 18 type-filter pages, a stray `stat/` sorting path, and fixing
two slugs that need their literal apostrophe URL-encoded
(`farfetch'd`/`sirfetch'd` - confirmed by a direct 404 without it, 200
with it) despite `slugify()` stripping apostrophes from scraped *names*.
Several low-evolution species (Bulbasaur, Sprigatito, Flabébé, ...) are
genuinely absent from the index itself - not a scraping gap, just species
this mode doesn't make usable. The exact list now lives in
`scrapeChampionsDex.ts`'s `SPECIES_SLUGS`, so this doesn't need
re-deriving next time.

**Three real parser bugs found and fixed, not just more species run
through the old code** - each confirmed by direct re-fetch before and
after the fix, not assumed from the species count alone:

- **Floette** has no `<a name="stats">`/`<a name="standardlevel">`
  anchors at all - its one real stats/moves block sits directly between
  "general" and "mega" instead (its page uses the Mega-comparison
  template because it has a Mega Evolution in Champions, confirmed via
  a `<a name="mega">` section reading "Mega Floette"). Fixed with a
  fallback slice when those anchors are absent.
- **Multi-form species' Type cell** (confirmed on Persian, Tauros,
  Arcanine, Decidueye, Slowbro, and more - regional variants, Paldean
  breeds, Hisuian forms) nests a row-per-form table instead of a flat
  image list, and relying on the image's `class="typeimg"` attribute to
  find the right one turned out unreliable - Serebii applies that class
  inconsistently even within one page (Arcanine's own Fire-type image
  lacks it while its Hisuian Rock-type image has it), which silently
  produced wrong single types for at least 10 species before this was
  caught (e.g. Arcanine as pure Rock instead of Fire, Typhlosion as pure
  Ghost instead of Fire, Tauros as Fire/Water instead of Normal). Fixed
  by scoping to the first complete `<td class="cen">...</td></tr>` after
  the Type header - a non-greedy match that naturally stops at the first
  form's own row closing tag for nested tables, and at the whole cell for
  flat ones, verified directly against every case named above.
- **Multi-form species' Abilities line** concatenates every form's
  abilities into one string (confirmed on 15+ species - Persian:
  "Limber - Technician - Unnerve (Persian) - Fur Coat - Technician -
  Rattled (Alola Form)"; Lycanroc has 3 groups). The parenthetical label
  marking each group's end is inconsistent (sometimes the species' own
  name, sometimes a form name even for the first group), but every group
  reliably ends with a literal `<i></i>` tag except when there's only one
  group - fixed by truncating at the first occurrence of that tag. This
  also fixed a **real bug already present in the previously-committed
  19-species fixture**: Indeedee's abilities wrongly included "Own Tempo"
  (the Female-only ability) alongside the Male form's three - caught by
  re-deriving from scratch rather than assuming the old subset was clean.

All three fixes are general (keyed off page structure, not a per-species
list), so they apply automatically to any future re-scrape, not just this
one. Verified before merging: every species has non-empty
stats/types/moves/abilities, no duplicate `speciesId`s, no ability-id
pointing to two different names, no move-id with inconsistent
type/power/accuracy/PP/category across species, and spot-checked six
well-known species' stats (Garchomp, Charizard, Dragonite, Metagross,
Gengar, Snorlax) against known values - all exact matches. 56 tests still
pass (11 schemas, 16 data, 29 rules-engine - unchanged, since these are
fixture-scale generic checks, not per-species assertions), and the actual
Metro bundle was re-verified per the standing `apps/mobile` process (fresh
`expo start --web` fetch, no `UnableToResolveError`, new species names
present in the bundle).

`scripts/mergeScrapedBatch.ts` also gained a `KNOWN_ABILITY_EFFECTS`
lookup so this full regeneration didn't silently wipe out §12's
Levitate/Flash Fire `effects` data (every other scraped ability still
regenerates with `effects: []`, as before) - confirmed present in the
regenerated `abilities.ts` after merging.

## 14. New-team/delete bug fix (resolved)

`apps/mobile/src/state/seedData.ts`'s `buildDefaultMembers()` mapped over
`FORMS` (`POKEMON_FORM_FIXTURE`) to build a new team's starting roster.
This was only ever correct by coincidence: back when the fixture had
exactly 6 species, "one member per fixture entry" and "one member per
roster slot" were the same thing. §13's scrape grew the fixture to 254
species without anyone revisiting this function, so every newly-created
team silently got 254 members instead of `DEFAULT_REGULATION.rosterSize`
(6) - reported by the user as "making a new team auto-adds all 200+
Pokémon."

The reported "delete team is broken" turned out to be a downstream
symptom of the same bug, not a separate defect: `validateTeam` (species/
item clause maps, per-member learnset checks) and the team-list/detail
screens' rendering all run once per member on every relevant render, so
a 254-member team made the UI janky enough that delete taps could get
dropped. Code review of both delete call sites (`apps/mobile/app/
index.tsx`, `apps/mobile/app/team/[teamId]/index.tsx` → `TeamsContext
.deleteTeam` → `storage.ts`'s parameterized `DELETE FROM teams WHERE id
= ?`) found no actual logic defect - fixing the root cause should resolve
this too, but hasn't been re-confirmed by the user clicking through it
themselves yet (see verification note below).

Fix: `buildDefaultMembers()` now builds exactly `rosterSize` members from
the 6 curated demo species (`DEMO_MEMBER_OVERRIDES`'s keys), falling back
to arbitrary `FORMS` entries only if a future regulation ever needs a
larger roster than there are curated demo picks for.

**Verification**: confirmed directly (not just by inspection) that
`createTeam()` now produces exactly 6 members, via a throwaway `tsx`
script run against the real function (removed after use) - this project
has no browser-automation tooling installed (no Playwright/chromium-cli
in this Windows sandbox, and none was ever part of this repo's verified
`apps/mobile` process), so this is a direct test of the actual reported
logic bug rather than a full UI click-through. Also re-confirmed the
standing bundle check (fresh `expo start --web`, no `UnableToResolveError`,
the fixed function present in the bundle). The delete flow itself was
verified by code reading only, per the reasoning above - flag to the user
if it's still misbehaving after this fix, since that would point to a
real separate defect worth a follow-up session.

## 15. Planned features backlog (scoped from user ideas, not yet built)

Five feature ideas proposed by the user, cross-checked against this doc
and the brief, with scope clarified via follow-up questions before
writing anything down:

1. **Damage calculator (manual only, no AI yet)** — pick any saved team
   member (full build) as attacker and either another team member or a
   fully manual build as defender; compute a min-max damage range and
   %HP. Needs a new damage-range engine in `rules-engine` (STAB, the
   existing `TYPE_CHART`, crit range, the existing `AbilityEffect`
   type-immunity model, manual weather/terrain/Tailwind-style toggles
   rather than derived board state, matching the existing Speed Tiers
   screen's toggle pattern). "Compare vs common meta threats" (pre-fill
   the defender from §16 item 3's data) is part of this feature but
   depends on that data existing first. AI assistance explicitly
   deferred - this is a pure form-fill-and-compute screen.
2. **Visual type matchup for the current team** — already shipped as the
   Analysis screen's defensive matrix (§9). No new work unless the user
   asks for something the existing screen doesn't do.
3. **Current meta Pokémon (Pikalytics-style)** — a new, manually-curated
   (not live-scraped) `MetaSnapshot`-shaped fixture: per-species usage
   rank, common item/ability/move/EV-spread combos, sample size, format,
   date, source - same `SourceProvenance` pattern as the rest of
   `packages/data`. Refreshed by hand on whatever cadence the user wants,
   not a scheduled job. New **Competitive meta** screen (named in the
   brief) listing current builds, every entry visibly dated/sourced per
   the brief's "never present ratings as measured win probabilities"
   rule. Feeds items 1 and 4.
4. **Full Pokédex with Mega's and common sets** — new searchable/
   filterable screen over all 254 seeded species plus a detail view
   (stats, learnset, abilities, type effectiveness via the existing
   `getEffectiveness`/`TYPE_CHART`) - buildable now since the underlying
   data already exists. Mega's slot in as a form toggle once verified
   Mega stat deltas exist (still blocked, longstanding caveat). Common
   sets slot in once item 3 exists. Explicitly build the base screen now
   and backfill both once their dependencies land, rather than waiting.
5. **Guided EV-spread deduction from a damage description** — lowest
   priority, explicitly deferred until after the AI assistant (Phase 4)
   exists, since it's inherently conversational: a chat-driven tool that
   takes battle observations (move used, %HP dealt, known field
   conditions), asks clarifying follow-ups for ambiguous modifiers, and
   back-solves item 1's damage formula across the EV/item search space -
   likely ranked against item 3's meta data rather than just enumerating
   every mathematically-possible spread. Hard dependency on both item 1
   and the AI assistant.

Items 1, 3, and 4 have no blocking dependencies on each other and can be
built in any order; 3 makes 1 and 4 richer once it exists but doesn't
gate them. Item 5 is gated on item 1 and Phase 4. Item 2 needs nothing
further.

## 16. Immediate next step

Not yet agreed — candidates now include §15's items 1/3/4 (no new
architectural decisions needed for any of them) alongside the
longer-standing backlog: Mega forms (once verified stats exist), team
import/export (brief-required JSON + copy/paste text with explicit
EV-to-Stat-Point conversion, the one unfinished Phase 2 item), scraping
Serebii's separate "Egg Moves" sub-pages (learnsets are still movepool-
only, per §11), extending the §12 ability-effects model further, or
starting the AI assistant / §15 item 5 (requires picking an HTTP
framework for `apps/server` and an AI provider/SDK first, both still
deliberately undecided per §5 - lowest priority per the user's own
stated preference for local-first work).
