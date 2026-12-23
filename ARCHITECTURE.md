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
(§15) without being built yet. The Pokémon editor's pickers were then
reworked (§16): species selection is now a searchable dropdown separate
from form selection, moves are a dropdown grouped by type, and stat
points gained a slider alongside fine ±1 steppers. A follow-up pass (§17)
hid the Form picker when a species has only one form, replaced the
placeholder Stat Alignment names with real, verified Champions nature
data shown as a 5x5 grid, color-coded the move picker by type, and added
a per-move info card. Mega Evolution forms were then implemented (§18):
the full dex was re-scraped for Mega data, surfacing both a real stat
source (closing the long-standing §7 gap) and two more real parser bugs
(multi-variant species like Raichu X/Y, and Tatsugiri's cosmetic-form
duplicate Mega sections) - 85 Mega forms across 80 species, 75 with a
real Mega Stone item, are now seeded (254 species, 520 moves, 223
abilities; 56 tests still passing). Sprite/image licensing was then
researched (§6) and, on the user's confirmation, acted on: PokeAPI/sprites
(CC0 repo) sprites for all 254 species and all 85 Mega forms were
downloaded and wired into the Pokédex list/detail screens (§21). Move
category badges were then added (§22), followed by a full item re-seed
(§23): 173 items scraped from Serebii's Champions items page with real
effect text, which also resolved the long-standing Mega-Stone-to-variant
mapping gap - all 85 Mega forms now have exactly one Mega Stone item.
A Claude-backed AI assistant backend (`apps/server`, Fastify + direct
Anthropic SDK, four read-only tools) was then added, followed by held-item/
stat-stage modeling in the damage calculator (§32). The user's own
consolidated functional specification was then reviewed against all of the
above (§41), producing a gap analysis and an 8-phase roadmap (A-H); Phases
A and B (navigation shell, richer team cards, a graphical speed chart, a
Mechanics Reference screen, and wiring existing meta data into the Pokédex
and Calculator) were then built the same session (§42).
Source of requirements: `Pokemon_Champions_App_Project_Brief.txt`, extended
by `Pokemon_Champions_App_Functional_Specification.pdf` (§41).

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

- HTTP framework, AI provider, and SDK shape for `apps/server` are all now
  decided (Fastify + `fastify-type-provider-zod`; Anthropic/Claude via
  direct `@anthropic-ai/sdk`, no abstraction layer) — see §40.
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
- **Sprite/image licensing** (researched, no art seeded yet): three
  candidate sources were checked.
  - **PokeAPI/sprites GitHub repo** (`github.com/PokeAPI/sprites`, the
    asset host behind the API — mirrors veekun data, Bulbapedia-sourced
    sprites, and Smogon's community-contributed Gen 8-9 B&W-style sprites):
    `LICENCE.txt` CC0-dedicates the *repository* (the compilation/structure
    of files), but opens with "All image contents within are Copyright The
    Pokémon Company" — the CC0 waiver covers the repo maintainers'
    contribution, not the underlying artwork; The Pokémon Company's claim
    is unaffected. This is the de facto standard sprite source for fan
    tools (Pokémon Showdown, countless Discord bots) precisely because
    reuse is low-friction for non-commercial fan projects, but it does not
    clear the underlying Nintendo/Game Freak/TPC artwork copyright — same
    gate as §1/§6's existing "personal use now, public release needs a
    trademark/licensing pass" stance, not a new blocker for an offline
    personal app.
  - **Bulbapedia / Bulbagarden Archives**: images are explicitly tagged
    and tracked as fair-use, non-free content. Their own copyright policy
    states fair-use images' "redistribution and modification may be
    limited, if permitted at all" and that reusers must independently
    satisfy the fair-use doctrine themselves — Bulbapedia claims no
    license to grant. Not a source to vendor/bundle images from.
  - **Serebii.net** (already this project's data source for the
    Champions species/move/item scrape, §13): its terms of use state
    "No site content, information, translations, news, images or
    otherwise may be reposted to any website without express permission
    from the staff" — images are explicitly, unambiguously off-limits to
    repost without asking first. This is stricter than the stance this
    project has taken on Serebii's *text* data (scraped with provenance
    tracking under the same personal-use/not-yet-public framing as
    PokeAPI above); the two aren't equivalent and shouldn't be treated as
    one policy.
  - **Recommendation**: use PokeAPI/sprites as the art source when sprite
    seeding starts — it's the only one of the three without an explicit
    no-reposting term, and it's the ecosystem default for exactly this
    reason. Still revisit before any public/commercial release, alongside
    the rest of §6.

## 7. Data foundation (implemented)

`packages/schemas` defines the typed models (Species, PokemonForm, Team,
Regulation, StatAllocation, etc.) as Zod schemas, each carrying
`SourceProvenance` (source URL, retrieval date, `verified` flag, notes).

`packages/data` seeds six Regulation M-D species (Heatran, Garchomp, Latias,
Latios, Dondozo, Tatsugiri — base forms only), their abilities/items/moves,
a small set of Stat Alignments, and the Regulation M-D record itself.
**Mega forms were not seeded yet as of this session**: this session could
only find partial, aggregator-sourced stat deltas for Mega Heatran (missing
HP/Speed), which isn't enough to ship as verified data per the brief's
"never fabricate" rule. Superseded by §18: a later session found that
Serebii's own per-species Champions page had the real data all along,
seeding 85 Mega forms across 80 species. The Mega mechanism is still fully
modeled in the schema and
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
   the defender from item 3's data below) is part of this feature but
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

## 16. Pokémon editor picker rework (implemented)

Three user-requested UX changes to `apps/mobile/app/team/[teamId]/member/
[memberIndex].tsx`, independent of the §15/§18 backlog:

1. **Species and form are now separate pickers.** The old single "Species /
   Form" `ChipRow` let any tap swap the member to a completely different
   species with no warning. It's now a "Species" dropdown (searchable,
   all 254 species) plus a separate "Form" dropdown scoped to
   `FORMS_BY_SPECIES_ID[speciesId]` (a new `lookups.ts` grouping, base
   form(s) before Mega). Changing species resets `abilityId` (to the new
   form's first ability) and `moveIds` (to the new form's first learnset
   move) - stat allocation, item, and stat alignment carry over since
   they aren't species-specific. Changing form within the same species
   only resets the ability if the current one isn't valid for the new
   form; moves are left alone (existing `move-not-in-learnset` validation
   catches anything that becomes invalid, same pattern as elsewhere).
   Since every species currently has exactly one form (Mega forms still
   not seeded, per the standing caveat), the Form dropdown is a no-op
   today but is already shaped correctly for when Mega forms land.
2. **Moves are a dropdown grouped by type**, not a horizontal `ChipRow`.
   Groups are ordered via the existing `ALL_POKEMON_TYPES` order
   (`packages/schemas`), matching Champions' own move-list ordering.
3. **Stat points gained a slider per stat** (new dependency:
   `@react-native-community/slider`, confirmed with the user before
   adding since this app had deliberately avoided any UI library until
   now per §8) for quickly jumping to a high value, alongside the
   existing ± buttons - whose step changed from 4 to 1 for fine,
   single-point adjustment. Neither the slider nor the buttons enforce
   the 66-point total cap directly; the existing live total readout
   (red when over) still flags overage, same as before this change.

New shared component: `apps/mobile/src/components/Dropdown.tsx` - a
modal-backed select with an optional search box and optional grouped
sections (used by moves; species picking uses it unsearched-by-group,
flat). `ChipRow` is kept for Ability/Held Item/Stat Alignment, whose
option counts stay small enough that horizontal chips are still fine.

**Verified**: `pnpm -r build/typecheck/test` (56 tests, unchanged) all
green. Metro bundle re-checked per the standing `apps/mobile` process -
fresh `expo start --web`, main bundle fetched directly and confirmed
`UnableToResolveError`-free with the new symbols present
(`FORMS_BY_SPECIES_ID`, `MOVE_TYPE_GROUP_ORDER`, the slider package), and
`expo-sqlite`'s separately-bundled web worker fetched and checked too
(its URL isn't static - found by searching the main bundle for its
dynamic `Worker` reference rather than guessing a path). Not verified via
an actual browser click-through (no browser-automation tool in this
sandbox, same limitation noted in §14) - flag to the user if any of the
three pickers misbehave in practice.

**Incidental fix, not part of the ask**: four stale `expo start --web`
processes from earlier sessions (ports 8098-8101) were left running and
held file-watcher locks on `node_modules`, causing `pnpm add` to fail
with `EPERM`/`ENOENT` rename errors. Killed after confirming with the
user, which unblocked the slider install - worth remembering if a future
session hits the same pnpm install flakiness on Windows.

## 17. Pokémon editor refinements (implemented)

Follow-up feedback on §16's rework, addressed in the same area:

1. **Form picker now hides itself** when the selected species has only one
   form (true for all 254 today) instead of always rendering a dropdown
   with nothing meaningful to pick. `formsForSpecies` is computed once and
   reused for both the conditional render and the dropdown's options.
2. **Stat Alignment now uses real Champions nature data, shown as a 5x5
   grid** instead of the placeholder-named `ChipRow` from §8/§16. Checked
   this session (see `STAT_ALIGNMENT_SOURCE` in `provenanceSources.ts`):
   two independent Champions-specific sources (thegamer.com, and
   pikammo.fr - whose own page is literally titled "All 25 natures")
   confirm Champions kept the mainline 25 nature names and +10%/-10% stat
   pairs unchanged, just renamed to "Stat Alignment." A third source
   (champsdex.com) claims a trimmed 21-alignment system instead - flagged
   as a conflicting, uncorroborated outlier rather than silently dropped,
   since it conflicts with another source's own page title. Went with the
   standard 25-nature table on that basis. `STAT_ALIGNMENT_FIXTURE` was
   rewritten with real ids/names (`adamant`, `modest`, `jolly`, ...,
   `hardy`/`docile`/`serious`/`bashful`/`quirky` neutral); the new
   `apps/mobile/src/components/NatureGrid.tsx` renders the standard
   5-stat x 5-stat layout (rows = stat increased, columns = stat
   decreased, diagonal = the 5 neutrals) - that diagonal placement isn't
   recoverable from the schema alone (every neutral alignment has
   `increasedStat`/`decreasedStat` both null), so it's a fixed lookup
   table matching the long-established mainline nature-grid layout.
   Default seed-data alignment changed from the old placeholder id
   `"neutral"` to `"hardy"`; one rules-engine test
   (`teamAnalysis.test.ts`) hardcoded the same old id against the real
   fixture and was updated to match - the other two tests using
   `"neutral"` build their own synthetic alignment objects and don't
   touch the real fixture, so they were unaffected.
3. **Moves are now color-coded by type.** New `apps/mobile/src/constants/
   typeColors.ts` (the standard Bulbapedia/Serebii type-color palette -
   a visual convenience, not game data, so no provenance tracking). The
   `Dropdown` component gained an optional `getAccentColor` prop: a small
   colored swatch next to each move row, the selected move's swatch on
   the trigger itself, and the type group headers tinted to match.
4. **Move detail via an info-card modal.** User chose this over three
   other sketched options (always-visible stat line, expandable row,
   in-picker detail panel) after reviewing previews of each. `Dropdown`
   gained a generic `trailingAccessory` slot (rendered beside the trigger,
   outside the picker modal) and the new `apps/mobile/src/components/
   MoveInfoButton.tsx` renders a small (i) button - shown only once a
   move is selected - that opens a type-colored card with power/accuracy/
   PP/category. **Scope note**: the `Move` schema has no effect-
   description text field (only type/category/power/accuracy/pp), so
   status moves like Protect or Tailwind show their numeric fields but no
   "what it does" text - adding that would mean scraping real per-move
   effect text, a separate data-gap task, not a UI change.

**Verified**: `pnpm -r typecheck/test` green (56 tests - one pre-existing
test updated per point 2 above, not newly broken), and the standing
`apps/mobile` Metro-bundle check (fresh `expo start --web`, main bundle
fetched directly, `UnableToResolveError`-free, new symbols confirmed
present: `NatureGrid`, `TYPE_COLORS`, `MoveInfoButton`,
`trailingAccessory`). Not click-tested in a real browser (same standing
limitation as §14/§16).

## 18. Mega Evolution forms (implemented)

The long-standing §7 blocker ("no verifiable stat deltas found") turned out
to be stale: that session's search apparently never checked Serebii's own
per-species Champions dex pages, which do carry a structured Mega section
(confirmed by direct fetch of Mega Heatran/Mega Latias before committing to
this). Re-scraped all 254 species with `scrapeChampionsDex.ts` extended to
also parse that section, producing **80 species with a Mega form (85 Mega
forms total, up from 0)**.

**Why 85, not 80**: 5 species have *two* Mega variants, not one - Raichu
(X/Y), Charizard (X/Y), Garchomp (plain/"Z"), Absol (plain/"Z"), Lucario
(plain/"Z"). Discovered by accident: the first implementation sliced each
Mega section as "the `<a name="mega">` anchor to end of page," which
silently concatenated two back-to-back variants for these 5 species into
one blob, keeping only whichever variant's fields a non-global regex
happened to match first (confirmed by checking anchor counts directly -
2 for Raichu/Absol/Charizard/Garchomp/Lucario, 1 for everything else).
Fixed by slicing anchor-to-next-anchor instead, and reading the variant
label (X/Y/Z, where present) from the `<h3>` heading rather than the "Name"
table cell, which is identical across variants ("Mega Raichu" both times)
and so can't disambiguate them.

**Second real bug found the same way**: Tatsugiri's page repeats the
*identical* Mega section 3 times - once per its 3 purely-cosmetic
Curly/Droopy/Stretchy forms, not 3 real variants. Fixed by deduplicating
on the `<h3>` heading text itself: a genuine second variant always has a
different heading (the X/Y/Z suffix), a cosmetic repeat has the exact same
one. Both bugs were caught by spot-checking known multi-form species
*before* running the full 254-species batch, the same "verify against a
small sample first" discipline §13 used - re-running against raw saved
HTML offline, with no live requests, until each case parsed cleanly.

**Data model**: no schema changes needed - `PokemonForm.isMega`/
`baseFormId` already existed (§7) and were simply populated. Each Mega
form is its own `PokemonForm` record (e.g. `heatran-mega`, `garchomp-mega`
+ `garchomp-mega-z`) with `baseFormId` pointing at that species' `-base`
form, scraped stats/types/ability, and a `Learnset` entry reusing the base
form's moveIds (Mega Evolution doesn't grant or remove moves - it happens
mid-battle from whatever the Pokémon already knows).

**Mega Stone items**: `packages/data/src/fixtures/items.ts` gained 75 new
items (`isMegaStone: true`, `megaFormId` pointing at the right `PokemonForm`
id), one per species with exactly one Mega form - real stone names
(Heatranite, Garchompite, Latiasite, ...) checked against Serebii's
Champions items page (`serebii.net/pokemonchampions/items.shtml`, 81
entries) plus search corroboration for the 4 newest Reg M-D Megas
(Heatranite/Latiasite/Latiosite/Tatsugirinite), not present on that items
page yet. **Deliberately left uncovered**: the 5 species with two Mega
variants - the items page lists two stone names for each (e.g.
"Garchompite"/"Garchompite Z") but never says which stone maps to which
variant, and nothing else checked this session resolved that, so rather
than guess, no stone item exists for those 5 yet. This doesn't block using
their Mega forms in the mobile editor, which selects a form directly
rather than via a held item.

**Verified**: `pnpm -r build/typecheck/test` green (56 tests, unchanged -
these are fixture-scale generic checks per §13, not per-species
assertions), every `megaFormId` in the new item entries checked to resolve
to a real form id, the §12 ability-effects data (Levitate/Flash Fire)
confirmed to have survived the abilities.ts regeneration unchanged, and
the standing Metro-bundle check (fresh `expo start --web`, main bundle
fetched directly, `UnableToResolveError`-free, new data confirmed present:
`heatran-mega`, `Mega Heatran`, `Water Compaction`, `Heatranite`). Not
click-tested in a real browser (same standing limitation as §14/§16/§17).

## 19. Type color-coding, stat-display regression fix, and blank roster slots (implemented)

Three more user-requested items, addressed together in one session:

**Type color-coding.** New `apps/mobile/src/components/TypeBadge.tsx`
(`TypeBadgeRow`) renders a form's 1-2 types as colored pills, reusing the
existing `TYPE_COLORS` palette (§17) rather than inventing a second one. Wired
into the editor (a visible badge row under the Species/Form pickers, plus
`getAccentColor` swatches on both those dropdowns) and the team detail
screen's roster rows. Deliberately **not** added to the Analysis screen's
defensive matrix - that screen already has its own intentional color language
(multiplier-based: 4x/2x/immune/etc.), and overlaying type-identity colors on
top of effectiveness colors would make it harder to read, not easier.

**Stat-display regression, root-caused and fixed.** §17 renamed Stat
Alignment ids from the placeholder `"neutral"` to real nature ids (`hardy`,
`adamant`, ...), but didn't migrate already-persisted teams. Any team created
before that session still carried `statAlignmentId: "neutral"` in SQLite -
an id no longer in the fixture, so every lookup silently resolved to
`undefined` and the editor's computed-stat readout (`apps/mobile/.../member/
[memberIndex].tsx`) went blank with no error, matching the user's report of
"only seeing stat points, not computed stats." `TeamSchema` has no enum check
on that field, so nothing ever threw. Fixed in `apps/mobile/src/state/
storage.ts`'s `loadTeams()`: any non-null `statAlignmentId` that doesn't
resolve in `STAT_ALIGNMENTS_BY_ID` is migrated to `"hardy"` and re-persisted,
once, at load time - rather than patching every read site (editor, speed
tiers, team list) separately. Verified directly with a throwaway `tsx` script
(removed after use, same pattern as §14) before relying on it.

**Blank roster slots ("remove a Pokemon").** There was no way to remove a
single Pokemon from a team before this - only whole-team deletion existed
(§14). Roster size is this app's own fixed scope (`regulation.rosterSize ===
6`, enforced by `roster-size-mismatch`), so true deletion was never going to
be legal; checked with the user, who confirmed "reset the slot to blank"
over "swap in a default species."

- `TeamMemberSchema` (`packages/schemas/src/team.ts`): `formId`, `abilityId`,
  and `statAlignmentId` are now nullable, and `moveIds` no longer has a
  `.min(1)` floor - a fully blank member is `{ formId: null, itemId: null,
  abilityId: null, statAlignmentId: null, moveIds: [] }` (statAllocation
  stays the existing all-zero shape, already valid). `itemId` was already
  nullable for "no item held" before this - the others now follow the same
  pattern rather than inventing a separate "empty member" type/union, so
  every existing `TeamMember`-shaped object elsewhere in the codebase needed
  only null-guards, not a structural rewrite.
- `validateTeam` (`packages/rules-engine/src/teamValidation.ts`): a null
  `formId` now produces a dedicated `incomplete-member` error (distinct from
  `unknown-form`, which still means "has an id, but it's not a real one") and
  skips the rest of that member's per-member checks - it still counts toward
  `roster-size-mismatch` (same array slot, not a removed entry). Also added
  a `no-moves` error for the now-newly-possible case of a filled member with
  zero moves, which `.min(1)` used to make structurally impossible.
- `analyzeTeamDefense`/`analyzeTeamOffense`/`rankTeamSpeed`
  (`packages/rules-engine/src/teamAnalysis.ts`) already degraded gracefully
  for a form/alignment that fails to resolve (neutral effectiveness, speed 0)
  from the existing "unknown form id" handling - only needed null-guards at
  the lookup sites to satisfy TypeScript once the id fields became nullable,
  no logic rewrite.
- `apps/mobile/src/state/seedData.ts` gained `createBlankMember()`. The team
  detail screen (`app/team/[teamId]/index.tsx`) renders a dashed "Empty slot"
  row in place of a blank member and a "Remove" button (with an `Alert`
  confirmation, same pattern as team deletion) on filled rows that calls
  `updateMember(..., () => createBlankMember())`. The editor screen
  (`.../member/[memberIndex].tsx`) now branches early on `!member.formId`
  into a species-only picker view; selecting a species fills in
  `abilityId`/`moveIds` the same way changing species already did, plus a
  `statAlignmentId` default (`"hardy"`) since a blank slot's was null.

**Verified**: `pnpm -r build/typecheck/test` green - 61 tests, up from 56 (5
new: a schemas acceptance test for a fully-blank member, two `validateTeam`
tests for `incomplete-member`/`no-moves`, two `teamAnalysis` tests for a
blank slot defaulting to neutral effectiveness/zero speed rather than
throwing). Standing `apps/mobile` Metro-bundle check (fresh `expo start
--web`, main bundle fetched directly, `UnableToResolveError`-free, new
symbols confirmed present: `TypeBadgeRow`, `createBlankMember`,
`handleRemoveMember`, `incomplete-member`, `"Empty slot"`). Not click-tested
in a real browser (same standing limitation as §14/§16/§17/§18).

## 20. Full Pokédex screen (implemented)

§15 item 4, picked as the next feature to build: a searchable/filterable
screen over all 254 seeded species plus a per-species detail view, built
entirely from data that already exists (no new scraping needed).

- `apps/mobile/app/pokedex/index.tsx` - species list sorted by `dexNumber`
  (not the alphabetical `SPECIES` export `lookups.ts` already had, which
  is tuned for the editor's searchable species picker instead), with a
  name search box and a type filter (`ChipRow` over `ALL_POKEMON_TYPES`,
  reusing the existing allowNone/"All" pattern rather than building new
  filter UI). Each row shows dex number, name, and `TypeBadgeRow` (§19).
- `apps/mobile/app/pokedex/[speciesId].tsx` - detail view: a `ChipRow` form
  toggle when a species has a Mega form (closed by §18 - this is the first
  screen to actually use that data for something other than the team
  editor), base stats as proportional bars, abilities, a type-effectiveness
  list, and the full learnset grouped by type (same color-coding as the
  editor's move picker). Type effectiveness is deliberately **typing-only,
  no ability modifier** here - unlike the Analysis screen, which has one
  specific member's chosen ability to apply, a Pokédex entry has no single
  "the" ability to pick among a form's 1-3 options, so showing the raw
  chart and labeling it as such avoids implying a specific ability's
  immunity applies when it may not be the one in play.
- Both routes registered in `app/_layout.tsx`; reached via a new "Pokédex"
  button on the team list screen (`app/index.tsx`).

No new rules-engine or schema changes - this screen is a new UI consumer of
existing exports (`getEffectiveness`, `TYPE_CHART`, the `lookups.ts`
`FORMS_BY_SPECIES_ID`/`LEARNSETS_BY_FORM_ID`/etc. maps), so the 61-test
baseline from §19 is unchanged.

**Explicitly deferred, per §15 item 4's own scope note**: "common sets" per
species (depends on the meta-usage snapshot, §15 item 3, which doesn't exist
yet) - the detail screen has no section for it yet, to backfill once that
data exists rather than stub it out now.

**Verified**: `pnpm -r build/typecheck/test` green (61 tests, unchanged).
Standing `apps/mobile` Metro-bundle check (fresh `expo start --web`, main
bundle fetched directly, `UnableToResolveError`-free, new symbols confirmed
present: `PokedexListScreen`, `PokedexDetailScreen`,
`SPECIES_BY_DEX_NUMBER`). Not click-tested in a real browser (same standing
limitation as §14/§16/§17/§18/§19).

## 21. Sprite seeding (implemented)

§6's sprite-licensing research picked PokeAPI/sprites as the art source
(CC0 repo; user confirmed this is fine for a personal, not-widely-
distributed project). `apps/mobile/scripts/downloadSprites.ts` (dev-time
only, `npx pnpm --filter @pokemon-champions/mobile run download:sprites`)
downloads sprites into `apps/mobile/assets/sprites/` and regenerates
`src/constants/sprites.ts`:

- **Base species** (254/254 hit): small list-icon + large official-artwork
  PNG, both keyed by national dex number directly against the PokeAPI/
  sprites repo - no API call needed.
- **Mega forms** (85/85 hit, 0 misses): official-artwork resolved by
  querying `pokeapi.co/api/v2/pokemon/{form.id}` live (e.g. `absol-mega`,
  `raichu-mega-x`). Two species (Meowstic, Tatsugiri) don't resolve this
  way - PokeAPI namespaces their Mega art under a cosmetic *variety* name
  instead (`meowstic-male-mega`, `tatsugiri-curly-mega`), not the bare
  species name. The script falls back to the species' default-variety name
  from `pokeapi.co/api/v2/pokemon-species/{id}` before giving up. Initial
  assumption going in was that the 5 known two-Mega-variant species (§18)
  would be the likely misses (guessed as Champions-exclusive new content
  PokeAPI's mainline-only data wouldn't have) - that assumption was wrong;
  the real misses were these two unrelated cosmetic-variety cases, found
  and fixed by checking PokeAPI directly rather than asserting the guess in
  the UI/docs. **No actual gap exists today** (every seeded Mega form has
  real art), but the UI still has a fallback path (render the base
  species' artwork) for if a future-added Mega form genuinely isn't on
  PokeAPI, since §18 confirms some of this project's Mega content is
  Champions-exclusive and PokeAPI only tracks mainline games.
- Metro's bundler needs static, literally-written `require()` calls - it
  cannot resolve `require(pathVariable)` - so the generated
  `src/constants/sprites.ts` writes one explicit `require()` line per
  downloaded file (three maps: `SPECIES_ICON_SPRITES`,
  `SPECIES_ARTWORK_SPRITES`, `MEGA_FORM_ARTWORK_SPRITES`), rather than the
  app computing a path at runtime.
- Wired into the two existing Pokédex screens (§20) only, as the first
  increment: a small icon per row in the list, and large artwork on the
  detail screen that switches with the form `ChipRow` already there. Team
  list/detail and the Pokémon editor are unwired - `FEATURES.md` carries
  that as a separate, not-yet-started follow-up rather than bundling it in.
- `apps/mobile/assets/sprites/` is ~46MB, committed to the repo (the
  "bundle locally" option the user picked over fetching sprite URLs at
  runtime, to keep the app working with no network - consistent with its
  "offline-capable" product goal, §1).

**Verified**: `pnpm -r build/typecheck/test` green (61 tests, unchanged -
no schema/rules-engine changes). Standing `apps/mobile` Metro-bundle check
(fresh `expo start --web`, main bundle fetched directly,
`UnableToResolveError`-free, new symbols confirmed present:
`SPECIES_ICON_SPRITES`, `SPECIES_ARTWORK_SPRITES`,
`MEGA_FORM_ARTWORK_SPRITES`). Not click-tested in a real browser (same
standing limitation as §14/§16/§17/§18/§19/§20).

## 22. Move category badges (implemented)

User asked to confirm their understanding - moves have both a **type**
(Fire, Water, ...) and a separate **category** (Physical/Special/Status) -
and pointed out category had no visual treatment yet (only type did, via
`TYPE_COLORS`/`TypeBadgeRow`). Confirmed correct: `Move.category` already
existed in the schema but was only ever rendered as plain text.

Unlike sprites (§6/§21), category icons aren't Nintendo artwork - they're
generic UI iconography, so no licensing research was needed, just a design
choice: a small colored pill (`CategoryBadge`, new
`apps/mobile/src/constants/moveCategoryColors.ts` for the
color/abbreviation lookup - "PHY"/"SPC"/"STA" - same "visual convenience,
not game data" framing as `TYPE_COLORS`).

- `Dropdown` (the generic picker used for species/form/move/ability)
  gained an optional `renderBadge` prop, rendered after the existing
  `getAccentColor` swatch in both the trigger and each option row - kept
  separate from `getAccentColor` since an option can have both a type
  color *and* a differently-colored category badge as independent
  properties, not one overriding the other.
- Wired into: the editor's move `Dropdown` (`renderBadge`), the move
  info-card modal (`MoveInfoButton` - title row now shows name + badge,
  subtitle simplified to just the type since category moved to the badge),
  and the Pokédex detail screen's learnset rows (next to the existing type
  swatch).

**Verified**: `pnpm -r build/typecheck/test` green (61 tests, unchanged).
Standing `apps/mobile` Metro-bundle check - this run surfaced a false
negative in the check method itself, not in the app: the dev server had
inherited a stray `cd <repo root>` from an unrelated prior command in the
same shell session, so `expo start` ran rooted at the repo root instead of
`apps/mobile`. Expo Router then found zero routes under the (nonexistent)
`<repo root>/app/`, so the bundle it served was just the router shell with
no screens - genuinely `UnableToResolveError`-free, but only because
nothing app-specific was in it to fail. Caught by noticing the bundle size
was ~4.0MB instead of the expected ~5.6-5.7MB and that even the
always-loaded root screen's symbol was missing; re-ran with `apps/mobile`
as the confirmed cwd and got a clean bundle with `CategoryBadge`,
`MOVE_CATEGORY_COLORS`, and `MOVE_CATEGORY_ABBREVIATIONS` all present.
Documented as a standing gotcha in `CLAUDE.md` so this doesn't silently
pass next time. Not click-tested in a real browser (same standing
limitation as §14/§16/§17/§18/§19/§20/§21).

## 23. Full item list + effects, and the Mega-Stone-mapping decision resolved (implemented)

`FEATURES.md`'s "Full item list + effects" backlog item: previously only 5
generic hold items (hand-picked) + 75 Mega Stones (80 Mega-capable species
minus the 5 ambiguous two-variant ones, §18) were seeded, with no effect
text on any of them.

`packages/data/scripts/scrapeChampionsItems.ts` fetches Serebii's single
Champions items page and parses its three battle-relevant
`<table class="dextable">` sections (Hold Items: 64, Mega Stone: 81,
Berries: 28 - 173 total; the page's fourth section, Miscellaneous Items,
is tickets/coupons with no in-battle held-item effect and was deliberately
not seeded). `ItemSchema` gained `effectText: string` and `isBerry:
boolean` fields (alongside the existing `isMegaStone`/`megaFormId`).
`mergeScrapedItems.ts` fully regenerates `items.ts` from the reviewed
scrape, same "full replace" pattern as the species/move scraper.

**This also resolved the `FEATURES.md` "Mega-Stone-to-variant mapping"
decision item**, previously blocked ("no source found yet states which
stone maps to which variant"): each Mega Stone's own effect text names its
target explicitly - plain `"...to Mega Evolve."` for single-variant
species, or `"...to Mega Evolve into Mega <Name>."` for the 5
two-variant species (Absol, Charizard, Garchomp, Lucario, Raichu). The
merge script parses this directly and matches it against
`PokemonForm.name` - not a guess, the game's own item text disambiguates
it. One exception found and handled explicitly: Floettite's text names
"Eternal Flower Floette" (a real, well-known cosmetic/lore variant name
for the same species, no separate dex entry) rather than plain "Floette" -
a documented one-entry alias, not a silent pattern mismatch.

**Result: 85/85 Mega forms now have exactly one Mega Stone item** (closing
the §18 gap from 75/80). Four of those 85 (Heatranite, Latiasite,
Latiosite, Tatsugirinite) are carried forward from the previous
search-corroborated sourcing rather than this scrape - re-checked directly
and confirmed still absent from the items page as of this session, same
gap noted in §7/§18. Their effect text is inferred from this item type's
otherwise 100%-consistent phrasing pattern rather than independently
observed, flagged via a separate `SUPPLEMENTAL_SOURCE` provenance
(`verified: false`) rather than folded into the directly-scraped
`ITEMS_SOURCE`.

Two new fixture tests lock this in: every `Item.megaFormId` (when set)
references a real `PokemonForm`, and every Mega form has *exactly* one
Mega Stone item.

`apps/mobile`'s held-item picker (the Pokémon editor) was upgraded from
`ChipRow` (a horizontal chip scroll, fine at 5-80 items but unusable at
173) to `Dropdown` - the same widget already used for species/form/move -
grouped by Hold Item / Mega Stone / Berry, with the selected item's effect
text shown via `Dropdown`'s existing `note` prop. The Ability picker
nearby intentionally stays `ChipRow`: it's scoped to a form's own 1-3
abilities, genuinely a short list.

**Verified**: `pnpm -r build/typecheck/test` green (63 tests: +2 from the
new fixture tests above). Standing `apps/mobile` Metro-bundle check (fresh
`expo start --web`, `apps/mobile` confirmed as cwd this time per §22's
gotcha, main bundle fetched directly, `UnableToResolveError`-free, new
symbols confirmed present: `ITEMS_BY_ID`, `isMegaStone`, `isBerry`). Not
click-tested in a real browser (same standing limitation as
§14/§16/§17/§18/§19/§20/§21/§22).

## 24. Move effect text (implemented)

`FEATURES.md`'s "Move effect text" backlog item: `MoveSchema` had no
effect-description field, so the editor's move info-card (§17) showed only
numeric fields (power/accuracy/PP) - a status move like Leech Seed or
Curse showed nothing about what it actually does.

`packages/data/scripts/scrapeChampionsMoves.ts` fetches Serebii's single
"Useable Moves" page (serebii.net/pokemonchampions/moves.shtml), which
lists all usable moves in one table with an effect-text column, and parses
522 rows (after decoding inline `<br />` tags in multi-case effect text
like Curse's Ghost/non-Ghost split and Weather Ball's per-weather list).
Unlike the items/species scrapers, `mergeScrapedMoves.ts` does **not**
replace `MOVE_FIXTURE` wholesale - it only adds `effectText` to each
existing entry, matched by exact move name, leaving the
already-scraped-and-verified id/type/category/power/accuracy/pp/provenance
(§11/§13) untouched. All 520 `MOVE_FIXTURE` moves matched by name with no
gaps.

**One scrape-convention call**: Serebii's table leaves a move's effect
cell blank when it has no effect beyond dealing damage (spot-checked
against 30 such moves - Accelerock, Pound, Hydro Pump, Quick Attack, etc. -
all genuinely plain-damage moves). Backfilled with a literal
`"No additional effect beyond dealing damage."` string rather than
inventing per-move text. Struggle (whose real recoil effect this
convention would get wrong) isn't a concern: it's the automatic no-PP
fallback move, never a selectable learnset move, so it was never in
`MOVE_FIXTURE` to begin with.

`apps/mobile`'s `MoveInfoButton` now renders `move.effectText` below the
existing power/accuracy/PP rows.

**Verified**: `pnpm -r build/typecheck/test` green (63 tests, unchanged -
no new fixture-shape test was needed since the existing
`MoveSchema.parse` sanity check already covers the new required field).
`apps/mobile` typecheck green. Standing Metro-bundle check (fresh
`expo start --web`, `apps/mobile` confirmed as cwd, main bundle fetched
directly: 5.76MB - within the known-good ~5.6-5.7MB range -
`UnableToResolveError`-free, `effectText`/`MoveInfoButton` symbols
present). **Also click-tested in a real browser this time** (Playwright +
headless Chromium, installed for this check): navigated My Teams ->
Example Team -> Heatran -> move info button on Flash Cannon, confirmed
the modal renders "Has a 10% chance of lowering the target's Sp. Def stat
by 1 stage." - first session to close the "not click-tested" gap noted in
§14/§16 through §23.

## 25. App theme, sprites in team list/editor, and extended ability-effects (implemented)

Three `FEATURES.md` backlog items shipped together this session.

**App theme.** `apps/mobile/src/constants/theme.ts` is now the single
source of truth for UI chrome color (`colors`), spacing (`spacing`), and
corner radius (`radius`) - every screen and shared component that
previously hardcoded its own hex literals now imports from it, including
the dominant `#1976d2` blue accent used for every primary button/selected
state/link, now a Poké-Ball-red brand color ("Red/White - Victory Road").
Kept as a plain static object, not a React context/provider: nothing today
needs runtime theme switching, and a future switcher only has to turn this
one export into a context-provided value rather than hunt down scattered
hex codes. `TYPE_COLORS` (typeColors.ts) and `MOVE_CATEGORY_COLORS`
(moveCategoryColors.ts) were deliberately left untouched - they're
Pokémon-type/move-category data visualizations (the standard Bulbapedia/
Serebii fan-tooling convention), not app chrome. A new `effectivenessColors`
palette in the same file consolidates what were previously two
independently-hardcoded "weak/resist/immune" color sets (the Pokédex
detail screen's single-column effectiveness list, and the Analysis
screen's defensive matrix) into one shared source. The Android adaptive
icon's background color was also changed from Expo's default light blue to
white to match, since that needed no new image assets.

**Sprites in team list/editor.** The team detail screen's roster rows now
show each member's species icon (reusing `SPECIES_ICON_SPRITES`, same as
the Pokédex list). The editor's Species and Form `Dropdown`s show a small
icon per option via a new `getIcon` prop (mirroring the existing
`getAccentColor`/`renderBadge` props), and the editor now shows a header
artwork image for the currently-selected form (`MEGA_FORM_ARTWORK_SPRITES`
falling back to `SPECIES_ARTWORK_SPRITES`, the same fallback logic the
Pokédex detail screen already used). No new sprite data was needed - this
is the §21 `sprites.ts` maps, just newly consumed in two more places.

**Extended ability-effects model.** `AbilityEffectSchema` (only
`type-immunity` since §12) gained three more discriminated-union kinds:
`type-resistance`/`type-weakness-multiplier` (a flat multiplier against
one attacking type) and `resist-super-effective` (a flat multiplier
applied only when the raw chart result is already >=2x, e.g. Filter/Solid
Rock - the one kind not tied to a specific type). `getEffectiveness`
(rules-engine) applies immunity first (short-circuits to 0), then any
type-resistance/type-weakness-multiplier for the attacking type, then
resist-super-effective if the result so far is >=2x.

14 abilities now carry effects, on top of Levitate/Flash Fire: the
absorb/redirect immunity family (Volt Absorb, Water Absorb, Storm Drain,
Lightning Rod, Sap Sipper, Earth Eater, Motor Drive - full immunity,
mirroring Levitate), Dry Skin (Water immunity + 1.25x Fire weakness - the
one ability needing two effect entries), four flat-resistance abilities
(Heatproof/Water Bubble halving Fire, Thick Fat halving both Fire and Ice,
Purifying Salt halving Ghost), and Filter/Solid Rock. All are
long-established mainline mechanics, but - same discipline as Levitate/
Flash Fire in §12 - each was checked against Champions' own documented
ability-changes list (re-fetched the same pokemondb pokebase page plus a
second, newer pokebase.app balance-patch page) for a Champions-specific
deviation rather than assumed unchanged: none of these 14 appear on that
list (Healer/Unseen Fist/Run Away/Flash Fire/Stalwart only). Purifying
Salt and Earth Eater (newer, Gen 9 abilities) were individually
corroborated rather than assumed from memory alone. New provenance:
`ABILITY_EFFECT_SOURCE_EXTENDED` (the original `ABILITY_EFFECT_SOURCE`
stays attached to Levitate/Flash Fire specifically). `mergeScrapedBatch.ts`'s
`KNOWN_ABILITY_EFFECTS` table (which re-applies hand-modeled ability
effects across a full species re-scrape) was updated to cover all 16, not
just the original 2.

The Analysis screen's standing caveat text and `MemberDefensiveProfile`'s
doc comment (previously "currently only Levitate/Flash Fire are modeled")
were updated to reflect the broader model; held-item modifiers are still
entirely unapplied, and offensive coverage still uses the raw type chart
only (attacker-side ability overrides like Scrappy remain unmodeled - the
existing `getEffectiveness` signature only ever took a *defender* ability).

**Verified**: `pnpm -r build/typecheck/test` green (66 tests: +3 new
`typeEffectiveness` tests covering `type-resistance`,
`type-weakness-multiplier`, and `resist-super-effective`). `apps/mobile`
typecheck green. Standing Metro-bundle check (fresh `expo start --web`,
cwd confirmed, 5.78MB bundle, `UnableToResolveError`-free, new theme/
effect-kind symbols present). Click-tested in a real browser (Playwright +
headless Chromium, continuing from §24's setup): My Teams (red "New Team"
button, warm-stone rows) -> Example Team (sprite icons in every roster
row) -> Heatran's editor (artwork header, sprite icons in both Species and
Form dropdown triggers, red selected nature cell and ability chip) ->
opened the Species dropdown (sprite icon + type-color swatch per option)
-> Analysis screen (Heatran's Flash Fire immunity still renders correctly
post-refactor) -> Pokédex list (red "All" type-filter chip). No console
errors across the whole walkthrough.

## 26. Damage calculator (implemented)

`FEATURES.md`'s "Damage calculator" backlog item (§15 item 1) - a manual-
only (no AI) min-max damage range + %HP tool.

`packages/rules-engine/src/damageCalculator.ts` adds `calculateDamage(move,
attacker, defender, typeChart, options)`. It's deliberately decoupled from
`StatAllocation`/`StatAlignment`/base-stats: `attacker`/`defender` are a
`DamageCombatant` shape (`types`, optional `ability`, already-computed
`stats` - i.e. the output of `calculateStats`), so the module's own job is
narrowly "given two statted combatants and a move, compute damage," the
same abstraction level as `typeEffectiveness.ts`. It applies, in order:
immunity short-circuit (reuses `getEffectiveness`, so every ability effect
from §25 - type-immunity/resistance/weakness/resist-super-effective - is
already included for free), STAB (1.5x), the standard Level-50 damage
formula, a critical-hit toggle (1.5x), and manual Weather (`sun`/`rain`/
`sand`/`snow`) and Terrain (`electric`/`grass`/`psychic`/`misty`) toggles -
matching the brief's "manual weather/terrain/Tailwind-style toggles"
scope note, i.e. the same lightweight toggle-button UX the Analysis
screen's Trick Room/Tailwind toggles already established, not that
Tailwind itself affects damage (it doesn't - only mentioned as the UI
pattern to copy). Weather/terrain modifiers cover: Sun/Rain boosting or
nerfing Fire/Water move power; Sandstorm/Snow boosting a Rock/Ice
defender's relevant defense stat by 1.5x; Electric/Grassy/Psychic Terrain
boosting a *grounded* attacker's matching-type move by 1.3x; Misty Terrain
halving Dragon-type damage against a *grounded* defender. "Grounded" is
Flying-type or Levitate-specifically (not the broader Earth-Eater-style
Ground-type-immunity effect - confirmed via Bulbapedia that Earth Eater,
unlike Levitate, doesn't exempt its holder from Spikes/terrain/other
grounded-only effects, so it's deliberately not treated as "ungrounded"
here). One flagged simplification: modifiers are combined into one
multiplier and floored once at the end, rather than floored after each
individual stage the way the exact cartridge algorithm does - can differ
from a bit-for-bit-accurate calculator by about 1 HP in rare cases, noted
both in code and on-screen rather than silently approximated.

New Calculator screen (`app/team/[teamId]/calculator.tsx`, linked from a
new header button next to Analysis/Duplicate/Delete on the team detail
screen): pick an **attacker** from the current team's own built members
(species/form + one of that member's *actual equipped* moves, not its
full learnset - deliberately "use the real build," matching the brief's
"full build" wording) and a **defender**, either another team member or a
**fully manual build** (Species/Form/Ability `Dropdown`s, a `ChipRow`
ability picker, the existing `NatureGrid`, and a compact +/- stat-point
stepper reusing the editor's styling conventions but without Slider, held
item, or moves - a defender only needs types/ability/stats to be hit).
Deliberately not sharing a component with the Pokémon editor's own build
form: the editor's version is bound to a persisted `TeamMember` via
`updateMember`, this one is ephemeral local `useState` with a different
(no-item, no-moves) shape - the overlap was judged too small and the
state-binding too different to justify a shared abstraction over just
duplicating the handful of pickers involved.

**Verified**: `pnpm -r build/typecheck/test` green (74 tests: +8 new
`damageCalculator` rules-engine tests, each hand-computed and cross-
checked via a scratch Node script before being hardcoded, covering STAB,
crit stacking, Sun's power boost, Sandstorm's Rock-type Sp. Def boost, the
raw chart multiplier with no ability modifier, an immunity short-circuit,
and the damage-floor-of-1 rule). `apps/mobile` typecheck green. Standing
Metro-bundle check (fresh `expo start --web`, cwd confirmed, 5.81MB
bundle, `UnableToResolveError`-free, `DamageCalculatorScreen`/
`calculateDamage` symbols present). Click-tested in a real browser
(Playwright + headless Chromium): opened the Calculator from Example
Team, confirmed the Heatran-vs-Garchomp default (Flash Cannon, 66-78
damage, 36.1%-42.6% HP, "Steel-type: 1x (neutral)") renders correctly out
of the box; switched the defender to a manual Blastoise build and
confirmed the Steel-resists-Water matchup computed correctly (28-33,
0.5x resisted); toggled Critical Hit and confirmed the result updated
(42-49, exactly 1.5x the non-crit range). No console errors.

## 27. "Species" → "Pokemon" identifier rename (implemented)

Earlier sessions used "Species" as the model name for a dex entry (the
record grouping a Pokemon's base + Mega forms), reserving "Pokemon" for
chat/UI wording only (see the user-memory note on this - chat terminology
changed first, codebase identifiers deliberately left alone pending a
later decision). This session extended that to the identifiers
themselves, since "Species" read as confusing/incorrect model-naming
once code and conversation diverged on the same concept:

- `packages/schemas`: `species.ts` → `pokemon.ts`, `SpeciesSchema` →
  `PokemonSchema`, `Species` → `Pokemon`; `PokemonForm.speciesId` →
  `PokemonForm.pokemonId`.
- `packages/data`: `fixtures/species.ts` → `fixtures/pokemon.ts`,
  `SPECIES_FIXTURE` → `POKEMON_FIXTURE`; `pokemonForms.ts`'s 340
  `speciesId` field occurrences → `pokemonId`; the two scrape/merge
  scripts (`scrapeChampionsDex.ts`, `mergeScrapedBatch.ts`,
  `mergeScrapedItems.ts`) updated to emit/consume the new names so a
  future re-scrape doesn't regress the rename.
- `packages/rules-engine`: `teamValidation.ts`'s internal grouping
  (`membersBySpecies` → `membersByPokemon`, etc.) renamed to match the FK
  field.
- `apps/mobile`: `pokedex/[speciesId].tsx` → `pokedex/[pokemonId].tsx`
  (and the matching `_layout.tsx` route registration);
  `SPECIES_ICON_SPRITES`/`SPECIES_ARTWORK_SPRITES` → `POKEMON_ICON_SPRITES`/
  `POKEMON_ARTWORK_SPRITES` (`sprites.ts` and its generator,
  `downloadSprites.ts`); `lookups.ts`'s `SPECIES`/`SPECIES_BY_ID`/
  `FORMS_BY_SPECIES_ID` → `POKEMON`/`POKEMON_BY_ID`/`FORMS_BY_POKEMON_ID`;
  every screen consuming these (pokedex list/detail, team detail, member
  editor, damage calculator) updated to match, including user-visible
  "Species" labels/placeholders → "Pokémon".
- `apps/server`: updated its one consumer (`SPECIES_FIXTURE` import and
  the `loadedSpeciesCount` field it exposes) to match.

Deliberately NOT renamed: "Species Clause" (the `species-clause` issue
code, its message text, and `Regulation.speciesClauseScope`) - this is
the actual competitive-Pokemon rule name (parallel to "Item Clause"),
not an internal naming choice, so renaming it would be a domain error
rather than a consistency fix. `teamValidation.ts` still reports a
"Species Clause" violation; it just does so by grouping on the
renamed `pokemonId` field now.

Verified: `pnpm -r run build && typecheck && test` all green (74 tests,
same as before - this was a pure rename, no behavior change) plus an
`expo start --web` bundle check (bundle ~5.8MB, in the known-good range
per §21/§22's baseline; zero `UnableToResolveError`; confirmed
`PokedexDetailScreen` and the renamed `pokemonId`/`POKEMON_FIXTURE`
symbols present in the served bundle) since this touched a dynamic route
filename and several screens' imports, not just types.

## 28. Item icons (implemented)

Seeded icon art for all 177 items (`ITEM_FIXTURE`: hold items, Mega
Stones, berries) the same way §21 seeded Pokemon sprites: a new
`apps/mobile/scripts/downloadItemSprites.ts` downloads PNGs from the same
PokeAPI/sprites CC0 repo (`sprites/items/<slug>.png`) into
`assets/sprites/items/`, then regenerates `src/constants/itemSprites.ts`
(`ITEM_ICON_SPRITES`, same AUTO-GENERATED require()-per-file pattern
`sprites.ts` uses, for the same Metro static-require reason).

Icon slugs matched this project's item ids directly for 176/177 items,
including every Champions-only multi-variant Mega Stone id
(`absolite-z`, `garchompite-z`, `lucarionite-z`, `raichunite-x`,
`raichunite-y`) - that repo already carries Champions-specific stone
art, so no fallback-to-base-stone logic was needed (confirmed by probing
all 177 ids directly before writing the script, not assumed from the
Mega-form-art experience in §21, which did need a fallback). The one
exception: "Leek" (id `leek`, Farfetch'd/Sirfetch'd's item) is sprited
under this repo's older US localization name "Stick" - one explicit,
confirmed alias (`ITEM_SLUG_ALIASES`), not a guess. Result: 177/177
items got an icon, zero real gaps.

Wired into the one screen with an item picker: the member editor's "Held
Item" `Dropdown` now passes `getIcon`, same prop other pickers (Species/
Form/move) already use. Deliberately NOT added to the team-detail list's
one-line member-meta text (`"<item> · <alignment> · N moves"`) - that's
a plain `Text` row, not an icon-row layout, and restructuring it was out
of scope for "add item icons."

Verified: `pnpm -r run typecheck` clean, plus an `expo start --web`
bundle check (zero `UnableToResolveError`, confirmed `ITEM_ICON_SPRITES`
and a sample icon key present in the served bundle).

## 29. Auto-enable Mega form on matching stone (implemented)

Closed the `FEATURES.md` item: equipping a Pokémon's own Mega Stone as
held item in the member editor (`apps/mobile/app/team/[teamId]/member/
[memberIndex].tsx`) now auto-switches `formId` to that stone's
`megaFormId`, and reverts back to the base form if the stone is later
unequipped or swapped for something else. No schema changes needed - the
`Item.megaFormId` link (§18) and `PokemonForm.baseFormId` (§7) already
carried everything required; this was purely editor-screen logic.

**Matching rule**: on Held Item select, if the chosen item is a Mega
Stone whose `megaFormId` resolves to a `PokemonForm` sharing the current
`pokemonId`, switch to that form (this also correctly handles the 5
two-variant Mega species, §18/§23 - picking either of a species' two
stones switches to the matching variant, not just "any Mega"). Ability is
kept if still valid for the new form, else reset to its first ability -
same convention the existing Form dropdown's `onSelect` already used.
Conversely, if the form in play is a Mega form and the newly-selected
item is not that exact form's own stone (including "None"), the editor
reverts to `baseFormId` the same way, rather than leaving a Mega form
with no stone equipped.

**Picker affordance**: the Held Item `Dropdown` now passes a
`renderBadge` that shows a green "This Pokémon's Stone" pill next to the
one Mega Stone (if any) matching the current Pokémon, reusing the same
`renderBadge` slot the move picker's `CategoryBadge` already uses - no
`Dropdown` component changes needed.

**Verified**: `pnpm -r run build/typecheck/test` green (74 tests,
unchanged). Click-tested end-to-end in headless Chromium (Playwright,
installed into a scratchpad against the system's already-cached
Chromium binary rather than the repo - no new committed dependency):
opened a new team's pre-seeded Heatran, confirmed the "This Pokémon's
Stone" badge next to Heatranite, selected it and confirmed Form/Ability/
artwork all flipped to Mega Heatran / Water Compaction, then cleared the
item and confirmed all three reverted to base Heatran / Flash Fire. The
click-test recipe (including a gotcha where react-native-web leaves
closed Dropdown modals' option rows in the DOM, off-screen, which can
make a naive "click by option text" script hit a stale node) is now
captured in `apps/mobile/.claude/skills/verify/SKILL.md` for reuse.

## 30. Egg-move scraping investigated - blocked on the source (unresolved)

Attempted to close the `FEATURES.md` egg-move gap (§11/§13: learnsets are
movepool-only, Serebii's separate per-species Egg Moves sub-pages
weren't scraped). Before writing a scraper, fetched the actual pages
directly to confirm the page structure the same way §13's dex scrape did
- and found there is currently nothing to scrape.

Every Champions dex species page (`serebii.net/pokedex-champions/
<slug>/`) carries a nav tab `<a href="egg.shtml">Egg Moves</a>`, but that
`egg.shtml` sub-page returns HTTP 404 site-wide. Checked 6 species
directly: Heatran (a No-Eggs-group legendary, so a 404 there is
expected) plus 5 definitely-breedable species - Garchomp, Charizard,
Gardevoir, Tyranitar, Dragapult - all 404 identically. The Champions
page also has no inline Egg Moves section/anchor at all (unlike
Standard Moves, which is both linked via tab *and* inlined under `<a
name="standardlevel">`). Cross-checked against the mainline SV dex
(`pokedex-sv/garchomp/`) for the same species as a sanity check on the
scraping approach itself: there, `egg.shtml` returns 200 **and** the
main page separately inlines a real Egg Moves table under `<a
name="eggmoves">` - confirming the technique is sound and the gap is on
Serebii's Champions-dex content, not a wrong URL or parsing approach on
this project's side. The Champions hub (`/pokemonchampions/`) and dex
index (`/pokedex-champions/`) pages were also checked for any
alternative egg-move resource; neither links to one.

**Deliberately not done**: pulling egg moves from the mainline SV dex
and treating them as this project's Champions egg-move data. Champions
already has its own documented rule deltas from mainline (e.g. §13's PP
differences), so there's no verified basis that egg-move legality
carries over unchanged - doing so would be exactly the "fill in a
plausible-looking number without a primary source" the project's
working style rules out. Recorded here instead, per that same rule,
rather than silently resolved or silently dropped.

**Current status**: blocked on Serebii publishing this data for the
Champions dex, not on scraping effort - revisit by re-checking whether
`egg.shtml` 404s are still happening next time this item comes up.
Learnsets remain movepool-only as documented since §13.

## 31. Extend ability-effects model: Scrappy and Sand Force (implemented)

Partially closed the `FEATURES.md` "extend ability-effects model further"
item - picked two concrete, verifiable abilities out of that item's
example list (Mega abilities, attacker-side overrides, non-type
mechanics) rather than attempting all of it at once, same incremental
approach as §12/§25's earlier ability-effects work. Chosen specifically
because both are genuinely seeded Mega abilities in this project's own
dex (Mega Lopunny = Scrappy, Mega Steelix = Sand Force) and both fit the
existing `AbilityEffect`/`getEffectiveness`/`calculateDamage` plumbing
without requiring a stateful battle engine - unlike stat-stage changes,
auto-weather-setting (Drought/Drizzle/Sand Stream/Snow Warning), or
redirection, which remain unmodeled for the reason already stated in
`AbilityEffectSchema`'s own comment (no concrete need + no battle-state
model to hang them on yet). Water Compaction (also named in that
backlog bullet) was checked and turned out not to fit either: it's a
post-hit stat-stage change (raises Defense after being hit by a Water
move), not a type-chart or damage-formula mechanic, so it's left with
empty `effects` like every other unmodeled ability.

**Data model**: two new `AbilityEffect` kinds, both attacker-side (the
first attacker-side kinds added - everything from §12/§25 was defender-
side only):
- `ignore-type-immunity` (`attackingTypes: PokemonType[]`) - moves of
  these types hit the type chart's own hard-coded 0x immunities as if
  neutral instead. Deliberately scoped to the raw chart only, not an
  ability-granted immunity (Flash Fire, Levitate, ...) - that's a
  different mechanic (Mold Breaker's job), not requested here and not
  modeled.
- `weather-move-power-boost` (`weather`, `moveTypes: PokemonType[]`,
  `multiplier`) - moves of these types get a flat power multiplier while
  the named weather is active.

**Verified against a primary source** (not assumed from memory): fetched
Serebii's AbilityDex directly (`serebii.net/abilitydex/scrappy.shtml` and
`.../sandforce.shtml`) - Scrappy: "Allows the Pokemon to hit Ghost-type
Pokemon with Normal-type and Fighting-type moves" (also blocks
Intimidate, not modeled - no stat-stage mechanic exists here at all);
Sand Force: "Ground-type, Rock-type & Steel-type moves have their power
increased by 30% in a Sandstorm" (also blocks Sandstorm's own chip
damage, not modeled - no HP-over-time/field-damage mechanic exists
either). Neither ability appears on Champions' own documented ability-
changes list (§25's `ABILITY_EFFECT_SOURCE_EXTENDED` source: Healer/
Unseen Fist/Run Away/Flash Fire/Stalwart only), so the mainline mechanic
is assumed to carry over unchanged - same reasoning §25 used for its 14
abilities. New `ABILITY_EFFECT_SOURCE_ATTACKER` provenance entry in
`provenanceSources.ts` records this.

**Rules-engine wiring**: `getEffectiveness` gained an `attackerAbility`
parameter - per defending type, a chart entry of exactly 0 is treated as
1 instead when the attacker's ability covers that attacking type,
*before* the existing defender-ability checks run (so Scrappy still
correctly fails to bypass an actual ability-granted immunity, verified
by test). `calculateDamage` now passes `attacker.ability` through to
that call (previously only `defender.ability` was used - attacker's own
ability was otherwise only consulted for the existing Levitate-grounded
check) and applies `weather-move-power-boost` as an extra power-stage
multiplier alongside the existing weather/terrain ones.
`analyzeTeamOffense` (the Analysis screen's offensive-coverage table)
now also looks up and passes each move's own user's ability, so Scrappy
correctly shows Ghost-type coverage there too - previously that function
never consulted ability data at all. `analyzeTeamDefense` is unchanged
(a defending member's hypothetical incoming-attacker ability isn't
knowable in the abstract).

**Fixture data**: `scrappy`/`sand-force` entries in `abilities.ts` gained
real `effects` (previously `[]` like every unmodeled ability) and the
new provenance; `KNOWN_ABILITY_EFFECTS` in `mergeScrapedBatch.ts` gained
both so a future full-dex re-scrape doesn't regress them, same pattern
§25 established for the other 16.

**UI**: Calculator screen's caveat text and Analysis screen's caveat text
both updated to describe what's now modeled instead of claiming Scrappy
specifically is unmodeled (the Calculator's caveat previously named it
by name as a gap).

**Verified**: `pnpm -r run build/typecheck/test` green, 80 tests (up from
74 - 3 new `typeEffectiveness` cases, 3 new `damageCalculator` cases; the
existing generic `ABILITY_FIXTURE.forEach(... AbilitySchema.parse ...)`
fixture test in `packages/data` already covers the two new effect shapes
without a dedicated new test, same as every previous ability-effects
addition). Also click-tested end-to-end in headless Chromium against the
real Calculator screen, since the actual damage math changed (not just
copy): edited a roster member to Lopunny, confirmed base Lopunny's
Facade shows "Immune" / 0 damage against a Gengar defender, then
switched the same member's Form to Mega Lopunny (ability auto-switches
to Scrappy per §29) and confirmed the *same* matchup flips to "1×
(neutral)" / 79-93 damage with no other change. Separately, built a Mega
Steelix with Iron Head and confirmed its damage against Garchomp rises
from 58-69 with no weather to 75-88 with Sandstorm toggled on - the
expected ~1.3x Sand Force boost (floor-rounding accounts for the
non-exact ratio).

## 32. Damage calculator: held items + stat stages

Closed the two highest-value gaps versus a Showdown-style damage calc
(user asked "what would it take to match Showdown's calculator?" then
picked these two to start): held-item power/stat modifiers, and
in-battle stat-stage boosts (+2 Atk from a setup move, etc.) - both
previously named in the Calculator's own caveat as unmodeled.

**Schema**: new `ItemEffectSchema` discriminated union in
`packages/schemas/src/item.ts`, same spirit/provenance convention as
§25/§31's `AbilityEffectSchema` ("empty `effects` means not modeled yet,
not verified to have no effect"): `stat-multiplier` (Choice Band/Specs/
Scarf, Assault Vest), `move-type-power-boost` (the ~18 type-boosting
items - Charcoal, Black Belt, etc.), `move-category-power-boost`
(Muscle Band, Wise Glasses), `all-moves-power-boost` (Life Orb, recoil
not modeled - no post-hit state here), and `super-effective-power-boost`
(Expert Belt). `ItemSchema` gained `effects` the same way `AbilitySchema`
already had it.

**Fixture data**: all 177 entries in `items.ts` needed an explicit
`effects` field (now required on the inferred `Item` type, same as
`Ability.effects`) - bulk-scripted to `[]`, then 26 items got real
arrays, each derived directly from that item's own already-scraped
`effectText` with no new sourcing needed (e.g. Black Belt's "Boosts the
power of the holder's Fighting-type moves by 20%" -> `{ kind:
"move-type-power-boost", moveTypes: ["fighting"], multiplier: 1.2 }`).
Left unmodeled on purpose: `light-ball` (species-gated to Pikachu - no
such concept in the schema), single-use consumables (Gems, Berries,
Weakness Policy, seeds), and `metronome` (streak-dependent scaling) -
all need a battle-state or species-gating concept this single-hit
calculator doesn't have.

**Rules-engine wiring** (`damageCalculator.ts`): added the real in-game
stat-stage table (`stage >= 0 ? [2+stage, 2] : [2, 2-stage]`, clamped to
±6) applied via integer floor division before any item stat multiplier,
matching cartridge order; `itemStatMultiplier`/`itemPowerMultiplier`/
`itemSuperEffectiveMultiplier` helpers mirror the existing
`abilityWeatherPowerMultiplier` shape. `DamageCombatant` gained `item?`
and `statStages?` (typed to just `attack`/`defense`/`specialAttack`/
`specialDefense` - HP/Speed stages don't feed this formula, so they're
excluded the same way the ability-effects work stays scoped to what's
needed). Extended the file's existing simplification comment with two
more disclosed (not hidden) gaps: a crit here doesn't ignore stat-stage
changes unfavorable to the attacker (the real in-game crit rule), and
item/stage effects floor in the same single-combined-multiplier
simplification already disclosed for weather/terrain/STAB/type/crit.

**UI** (`calculator.tsx`): attacker already had `itemId` on its member
record (used since §29's Mega-stone auto-switch) so no new attacker-item
UI was needed, just threading it through; manual-build defender gained
a Held Item `Dropdown` (same pattern as the member editor's). Both sides
gained ± stage steppers (Atk/SpA on the attacker, Def/SpDef on the
defender) reusing the existing stat-point stepper's visual style,
clamped to -6..+6 instead of 0..32. No Mega-stone auto-switch wired into
the manual item picker - that logic already lives in the member editor,
and the manual defender's Form dropdown already lets the user pick a
Mega form directly, so duplicating it here would be redundant. Caveat
text rewritten to describe what's now modeled and list the newer set of
gaps (auto-weather abilities, redirection, most Mega abilities, status
conditions, screens, spread-move reduction, Tera/Z-moves, species-gated/
single-use items, crit-stage nuance).

**Verified**: `pnpm -r run build/typecheck/test` green, 95 tests (up
from 80 - 3 new `ItemSchema` cases in `packages/schemas`, 12 new
`damageCalculator` cases including a hand-computed check that a stat
stage and an item multiplier floor as two separate stages rather than
one combined fraction, e.g. Attack 101 at +1 stage with Choice Band
gives 226 not 227). Also click-tested end-to-end in headless Chromium:
confirmed the fixture team's Garchomp (already holding Choice Band)
hits for 408-480 against Heatran, that bumping its Atk stage to +2 raises
that to 810-954, and that giving a manual Abomasnow defender an Assault
Vest cuts Latios's Choice-Specs-boosted special damage from 158-186
down to 105-124 - all three isolating a different piece of the new wiring
(attacker item, stat stage, defender item) against the real screen.

## 33. Calculator: standalone screen + navigation entry points

Two gaps surfaced right after §32 shipped: the Calculator was only
reachable from the team detail screen, and only usable against a team's
own roster. Fixed both without duplicating the "manual build" UI a
second time.

**Extraction** (no behavior change to the existing team-scoped screen -
verified by re-running §32's exact click-test numbers post-refactor:
Garchomp/Choice Band vs Heatran still 408-480, +2 Atk stage still
810-954): pulled five pieces out of `team/[teamId]/calculator.tsx` into
`apps/mobile/src/components/` (flat, matching the existing convention) -
`ManualPokemonFields` (the Pokémon/Form/Ability/Held Item/Stat
Alignment/Stat Points block, now `value`/`onChange`-driven over a single
`ManualPokemonBuild` object instead of five separate `useState` calls),
`StatStageControls` (the stage-stepper pair plus `ATTACKER_STAGE_FIELDS`/
`DEFENDER_STAGE_FIELDS`), `FieldConditionsCard`, `DamageResultCard`, and
`CalculatorCaveat`. The team-scoped screen's own state collapsed from 5
`manual*` fields + 4 stage numbers down to one `manualBuild` object and
two `Partial<Record<DamageRelevantStatKey, number>>` objects.

**New screen**: `apps/mobile/app/calculator.tsx`, registered in
`_layout.tsx` as a top-level `calculator` route (no `teamId`). Both
Attacker and Defender are always `ManualPokemonFields` builds - there's
no roster to toggle to, so the team-scoped screen's "Another team
member" vs. "Manual build" source chip doesn't apply here. The attacker
side additionally needs a Move picker that a from-scratch build doesn't
get for free (no `member.moveIds` to read): filters `MOVES` by the
selected form's `LEARNSETS_BY_FORM_ID` entry, same pattern the Pokémon
editor already uses for its own move slots
(`member/[memberIndex].tsx:129-130`), and resets to that learnset's first
move whenever the attacker's form changes.

**Navigation**: home screen (`app/index.tsx`) gained a second button next
to Pokédex - `Calculator` -> `/calculator`. The Pokémon editor
(`member/[memberIndex].tsx`) gained an "Open Calculator" button at the
top of both its empty-slot and filled-slot layouts, linking to that
team's existing `/team/[teamId]/calculator` - a plain nav shortcut, not a
deep link that pre-selects the Pokémon being edited as the attacker (the
team-scoped calculator's attacker picker already lists every roster
member with moves, same as before).

**Verified**: `pnpm -r run build/typecheck/test` green, same 95 tests (no
rules-engine/schema changes in this task). Click-tested end-to-end in
headless Chromium: the team-scoped screen's regression numbers above,
the home screen's new Calculator button landing on `/calculator`, a
from-scratch Dragapult (Acrobatics) vs. a from-scratch Dondozo on the
standalone screen producing a real 22-27 damage result, and the Pokémon
editor's "Open Calculator" button landing on
`/team/example-team-1/calculator`.

## 34. Immediate next step

The flat, up-to-date backlog now lives in `FEATURES.md` at the repo root
(added in §28's session, status-tagged, user-editable) rather than being
re-listed and re-synced here on every change - this doc stays the "what
shipped and why" record. See `FEATURES.md` for the current punch list:
team import/export, the guided EV-spread deduction tool, and the still-
open decisions (AI assistant SDK shape / `apps/server` HTTP framework -
provider itself is now decided, per below - Species/Item Clause scope,
and egg-move scraping, blocked per §30). The meta-usage snapshot shipped
in §35, a ladder-usage companion snapshot in §36, daily/weekly
auto-refresh in §37, a ladder-size bump + Pikalytics-sourced tournament
usage/full-teams in §38, and a further ability-/item-effects extension
(auto-weather, Mega abilities, species-gated/consumable items) in §39 -
still unmodeled after §39: move redirection and most other Mega
abilities (both explicitly scoped out, see §39), status conditions,
screens, spread-move reduction, and Tera/Z-moves.

**Parked, not forgotten**: per-team-member full builds (exact move/item/
ability/nature, not just aggregate %) for every published team in the
tracked tournament - possible in principle (Limitless's own per-player
teamlist pages have this, same source §35's original hand-sample used),
but not pursued yet because (a) it's Limitless-only - Pikalytics' API
doesn't expose per-team-member detail, only aggregate stats + bare
rosters, confirmed directly; (b) Limitless has no CORS header, so unlike
everything else in §35-§38 this could only ever be a dev-time periodic
pull, never an in-app auto-refresh; (c) it'd mean one HTTP request per
published team (50-152 for the currently-tracked tournament) just for
one refresh. User explicitly deferred this ("not right now") rather than
declining it outright - revisit if a future session wants per-team
build detail in the Full Teams view.

One decision landed this session: the AI provider is **OpenAI/ChatGPT**
(user's explicit choice), resolving half of §5's "AI model provider and
SDK" bullet. That choice was later revisited and replaced - see §40, which
also resolves the remaining SDK-shape and HTTP-framework decisions and
ships the first `apps/server` foundation.

## 35. Meta-usage snapshot + Competitive Meta screen (implemented)

§15 item 3, picked up after the user chose a source. ARCHITECTURE.md §6
already flagged that Pikalytics has no published rate-limit/commercial-
use terms ("contact them directly before relying on it at any real
volume"), so the user was asked and picked **Limitless VGC tournament
results** instead - no API, but a clean licensing footing (published
standings/team-list pages, same manual-curation-with-provenance framing
as the rest of `packages/data`).

**Data**: new `MetaSnapshotSchema` (`packages/schemas/src/metaSnapshot.ts`)
- a top-level snapshot (`format`, `sampleSize`, `generatedAt`,
`provenance`) holding per-`PokemonForm` entries, each an array of
observed `MetaSnapshotBuild`s (item/ability/nature/4 moves) tagged with
which sampled team(s) ran that exact build (`seenIn`). Usage rank is
deliberately not stored - it's derived from `sampleAppearances` at render
time so it can't drift from the data it's computed from. EV spreads are
deliberately absent entirely (not even an optional field): neither
sampled source published them, and this project doesn't add a field for
data it can't verify.

**Fixture** (`packages/data/src/fixtures/metaSnapshot.ts`,
`CURRENT_META_SNAPSHOT`): hand-sampled from two completed
Limitless-hosted tournaments' public standings + per-player team-list
pages, fetched directly rather than taken from an aggregator's prose
summary - "Beans VGC! #7 M-D" (117 entrants, top 4 sampled) and "Tartan
Takedown 46 - [Champions - Reg M-D]" (47 entrants, top 4 sampled), 8
teams total, 26 distinct `PokemonForm` entries. Every Pokemon/item/
ability/move name was cross-checked against this project's own
(independently Serebii-sourced) fixtures before being mapped to an id -
a new `fixtures.test.ts` case (`"every meta snapshot entry/build
references ids that exist"`) asserts every single one of those ~130
cross-references resolves, which also serves as a correctness check on
the hand-typed fixture itself. Two sampled teams held Hisuian Arcanine /
Alolan Ninetales - this project's dex has no distinct regional-form
entries, so those two team slots were dropped from the sample rather
than silently mapped to the wrong (base-form) Pokemon. Note: holding a
Pokemon's own Mega Stone (e.g. qwertzu7002's Heatran/Heatranite) was
mapped to the `-mega` form per this project's own §29 auto-switch
mechanic, not the base form the player's team page literally lists it
under.

**Screen**: new `/meta` (list, ranked by `sampleAppearances` desc, icon +
type badges + "N/8 sampled" count) and `/meta/[pokemonFormId]` (detail:
artwork, every observed build's item/ability/nature/moves + which
sampled team(s) ran it, and the full source/methodology note) in
`apps/mobile`, reachable from a new home-screen "Meta" button alongside
the existing Pokédex/Calculator ones. Both screens show the sample size
and source inline (never framed as a win-rate/usage-percentage stat),
per the brief's "never present ratings as measured win probabilities"
rule - this is a small, dated, hand-curated sample, not a comprehensive
usage statistic, and is captioned as such on both screens.

**Verified**: `pnpm -r run build/typecheck/test` green (97 tests, up from
95 - the one new referential-integrity test). Click-tested end-to-end in
headless Chromium: home screen's new Meta button, the ranked list
(Sneasler 5/8 top, through to the eighteen 1/8 entries), and Sneasler's
detail page rendering all 5 observed builds with correct item/ability/
nature/move names and source attribution.

## 36. Ladder (ranked-queue) usage snapshot (implemented)

Follow-up to §35, picked up once the user said their own focus is ladder-
climbing rather than tournaments, but wanted tournament data to stay
available too. §35's tournament sample's core limitation: "N/8 sampled
teams" only measures what wins a top-cut, not what's actually played -
and there was no ladder-scale source identified yet. Researched this
session and found **championsbattledata.com**, a fan-made site/API
rebuilt daily from Pokemon Champions ranked-ladder snapshots (VGC Doubles
+ Singles, per-Pokemon move/item/ability/nature/Stat-Point/teammate usage
shares). Checked its actual terms directly (license.html, /api-rules/,
not just its homepage copy) before using it: personal/competitive-
analysis use is unrestricted; commercial use is permitted with
attribution; reselling the API/data as a standalone product is not
permitted; reasonable caching is fine; no fixed rate limit but no
license to hammer it either - better-documented footing than Pikalytics
(§6's existing "no published terms, contact them directly" flag).

**Schema** (`packages/schemas/src/ladderUsageSnapshot.ts`): a new,
deliberately distinct shape from §35's `MetaSnapshot` - ladder data is
*conditional percentage distributions* per category (e.g. "of teams
running Rillaboom, 98.6% gave it Grassy Glide"), not discrete per-team
builds, so it doesn't fit MetaSnapshotBuild's fixed-4-moves shape.
`LadderUsageEntry` is keyed by `pokemonId` (species), not `PokemonForm`
id - the source's held-item breakdown already shows how often a
species' own Mega Stone was held (usually a minority share), which is a
more honest signal than forcing every entry into a binary base/Mega
split the source doesn't actually assert. `usageRank` comes directly
from the source's own ranking order - there is no raw battle-count
exposed to derive a count-based rank from. Every category has its own
array of `{ id, percent }` shares except `statPointsUsage` (adds the
actual 6-stat point allocation alongside its share - genuinely new data
this project didn't have anywhere before, since §35's tournament sources
published no stat spreads at all) and `teammatePokemonIds` (ranked, but
the source publishes no percentage for teammates).

**Pipeline** (two-phase, same deliberate split as `scrapeChampionsDex.ts`/
`mergeScrapedBatch.ts` - automated parsing can misread a response the
same way manual transcription can misread a page): `scripts/
fetchLadderUsage.ts` pulls the top 40 ranked Doubles Pokemon (VGC is
always Doubles) for the "Current" season from the API and writes raw
JSON to `scripts/output/` for review; `scripts/mergeLadderUsage.ts` then
cross-references every Pokemon/move/item/ability/nature name against
this project's own existing fixtures (not a re-derived slug - this
project's ids don't always follow a mechanical `slugify(name)` rule,
e.g. "Dragon's Maw" → `dragons-maw`) and writes the generated fixture.
37/40 Pokemon mapped cleanly; the 3 drops were exactly the expected kind
- Ninetales-Alola, Indeedee-F, Floette-Eternal - regional/gender-form
variants this project's dex doesn't model as distinct from their base
species, same policy as §35's Hisuian Arcanine/Alolan Ninetales gap. One
item row (Adrenaline Orb, not yet in `ITEM_FIXTURE`) was dropped
independently of its Pokemon. A new `fixtures.test.ts` case asserts
every id across all 37 entries resolves against the real fixtures.

**Screens**: restructured `/meta` into a tab pair - `/meta` is now the
Ladder list (default, matching the user's own stated priority) +
`/meta/[pokemonId]` detail (percentage bars per category, Stat Point
spreads, teammates, source link); the previous tournament screens moved
to `/meta/tournaments` + `/meta/tournaments/[pokemonFormId]` unchanged
in content. Both list screens carry a Ladder/Tournaments tab toggle.
License-required attribution ("Pokemon Champions Battle Data") appears
as a tappable source link on both the ladder list footer and detail
screen.

**Verified**: `pnpm -r run build/typecheck/test` green (99 tests, up
from 97). Click-tested end-to-end in headless Chromium: the ladder list
(Rillaboom #1 at 80.2% Assault Vest through Incineroar #11), Rillaboom's
detail page rendering all 6 usage sections (moves/items/abilities/
natures/Stat Point spreads/teammates) with correct percentages, and the
Ladder ⇄ Tournaments tab toggle in both directions.

## 37. Daily auto-refresh + last-updated indicator for ladder usage (implemented)

Follow-up to §36: the user wanted a visible "last updated" indicator and
a daily auto-refresh on launch (pull fresh ladder data once per new
calendar day, skip entirely if already refreshed today) rather than the
purely manual `pnpm run fetch:ladder-usage`/`merge:ladder-usage` cycle.
This is the app's **first runtime network dependency** - everything else
(sprites, all other fixtures) is bundled and fully offline, per the
project's local-first stance (§1/§6). Deliberately scoped to the ladder
snapshot only - the tournament snapshot (§35) has no live source to pull
from; it stays a manually-curated, hand-refreshed fixture.

**Shared fetch/mapping logic** (`packages/data/src/ladderUsageLive.ts`,
new): `fetchRawLadderUsageData()` and `buildLadderUsageSnapshotFromRaw()`
extracted out of §36's dev-only scripts into `packages/data/src` proper
(no `node:fs`/`node:path` - this file ships to `apps/mobile`, not just
`scripts/`) so the *exact same* mapping logic that produced the committed
fixture also runs at runtime - one implementation instead of a second
copy that could quietly drift. `scripts/fetchLadderUsage.ts` and
`scripts/mergeLadderUsage.ts` were rewritten to call into this shared
module (verified to still produce an identical 37/40 mapping after the
refactor); a new `ladderUsageLive.test.ts` (5 cases) covers the mapping
function directly, since it's now live production logic exercised on
user devices, not just a one-off dev tool.

**Persistence** (`apps/mobile/src/state/storage.ts`): a new
`ladder_usage_cache` single-row table (`id` fixed to 1 via `CHECK`)
alongside the existing `teams` table in the same SQLite DB/`execAsync`
DDL block - `snapshot_json` (the validated `LadderUsageSnapshot`,
JSON-serialized) + `refreshed_at` (a local-calendar-day `YYYY-MM-DD`
string). `loadCachedLadderUsage`/`saveCachedLadderUsage` added, same
async-only API as the existing team rows (`getFirstAsync`/`runAsync` -
see CLAUDE.md's expo-sqlite gotcha).

**`LadderUsageProvider`** (`apps/mobile/src/state/ladderUsageContext.tsx`,
new, mirrors `teamsContext.tsx`'s shape): on mount, loads any cached
snapshot (falling back to the bundled `CURRENT_LADDER_USAGE_SNAPSHOT`
fixture if none exists yet), then compares the effective last-updated
date against today's *device-local* calendar day (not UTC, not "24 hours
elapsed" - a fixed `todayLocalDateString()` helper). If today's date is
later, it kicks off `fetchRawLadderUsageData` +
`buildLadderUsageSnapshotFromRaw` in the background (non-blocking - the
UI shows existing cached/bundled data immediately and swaps in the fresh
result once it resolves) and persists the result with today's date on
success. On any failure (offline, API error, zero mappable entries), it
leaves the existing snapshot and last-updated date untouched entirely -
a failed attempt is retried on the *next* launch rather than being
wrongly marked "done for today." Exposes `{ snapshot, lastUpdatedAt,
isRefreshing, refreshError }` via `useLadderUsage()`; wired into
`app/_layout.tsx` alongside the existing `TeamsProvider`.

**UI**: both `/meta` (ladder list) and `/meta/[pokemonId]` (detail) now
read from `useLadderUsage()` instead of the static fixture import
directly, and show "last updated `<date>`" (plus a small inline spinner
on the list screen while a background refresh is in flight - never a
blocking spinner, since cached/bundled data is already on screen).

**Verified**: `pnpm -r run build/typecheck/test` green (104 tests, up
from 99 - the 5 new `ladderUsageLive.test.ts` cases). Click-tested the
full daily-refresh cycle end-to-end in headless Chromium against the
real championsbattledata.com API: (1) temporarily back-dated the bundled
fixture's `generatedAt` to simulate a stale "yesterday" state - confirmed
a real background fetch triggered, completed, and updated both the
on-screen date and the underlying data with no console errors; (2) a
same-session full reload of `/meta` afterward loaded instantly from the
SQLite cache with **zero** new network requests; (3) after restoring the
fixture to today's actual date (by re-running `merge:ladder-usage` off
the already-fetched raw JSON, not a hand-edit), a fresh launch also made
zero network requests, confirming the "already refreshed today, skip
entirely" path.

## 38. Ladder pagination + tournament usage/full-teams via Pikalytics (implemented)

Two follow-up requests after §37: (1) bump `LADDER_TOP_N` from 40 to 100
with the list screen paginated (50 per page, Prev/Next) rather than one
long scroll; (2) bring the Tournament section up to the same kind of
functionality as Ladder - real usage %, auto-refresh, and (new) full
real team rosters, not just a small hand-sampled set.

**Ladder bump**: `LADDER_TOP_N` is now 100 (`packages/data/src/
ladderUsageLive.ts`) - 88/100 Pokemon mapped (12 drops, all the same
regional/gender/cosmetic-form kind as before: Basculegion-F, Tatsugiri-
Droopy/Stretchy, Arcanine-Hisui, etc.). `/meta`'s list screen now paginates
(`PAGE_SIZE = 50`, Prev/Next buttons showing "X-Y of Z") instead of one
long `FlatList`.

**Investigated before building Option A (weekly Limitless scraping at
runtime)**: confirmed via a direct CORS preflight check that
`play.limitlesstcg.com` sends no `Access-Control-Allow-Origin` header -
the web build would be flatly blocked from fetching it client-side.
Native builds aren't subject to browser CORS, but would still mean
shipping fragile HTML-regex parsing (the kind `scrapeChampionsDex.ts`
needed real page-structure review to get right) onto every user's
device with no review step, hitting arbitrary live tournament pages
weekly. Not pursued.

**Option B instead, at the user's explicit direction despite the open
licensing flag**: **Pikalytics**, which turns out to aggregate
Limitless's own tournament team sheets into clean, well-structured "/ai/"
markdown endpoints - confirmed this is the *same* underlying data as
§35's hand-sampled `CURRENT_META_SNAPSHOT`, just pre-aggregated by
Pikalytics instead of hand-collected. One tournament-level fetch
returns: real overall usage % per Pokemon (an actual team-inclusion
rate - "60.7% of all 117 teams ran Rillaboom" - unlike the ladder
source's conditional-only %), a full published-teams table (every
player, record, and their complete roster), and per-Pokemon move/
ability/item/**teammate** percentages (teammate % is something the
ladder source doesn't even publish). The one real gap: no nature or
Stat Point spread data at all from this source - left unmodeled rather
than guessed, same as every other sourcing gap this project tracks.
Pikalytics' terms are unchanged from §6's original flag (still nothing
published on rate limits or commercial use) - used anyway here because
the user explicitly chose to proceed knowing that, not because the
ambiguity was newly resolved.

**Schema** (`packages/schemas/src/tournamentUsageSnapshot.ts`):
`TournamentUsageSnapshot` holds `entries` (per-Pokemon aggregate -
`usagePercent`, move/item/ability/teammate shares, reusing
`LadderUsageShareSchema`) plus a new `publishedTeams` array
(`TournamentTeamSchema`: player, record, and an ordered list of mapped
`pokemonIds`) - the first place in this project's data model that
represents a real individual team roster as actually submitted, rather
than an aggregate or a hand-picked sample. `entries[].pokemonId` can be
either a species id or a Mega `PokemonForm` id (Pikalytics names Megas
as a suffix - "Golisopod-Mega", "Raichu-Mega-Y" - which this project's
own form ids already encode the same way, just checked against the real
fixture rather than re-derived); `resolvePokemonOrFormDisplay`
(`apps/mobile/src/state/lookups.ts`) resolves either shape uniformly for
display.

**Pipeline** (`packages/data/src/tournamentUsageLive.ts`, mirroring
§37's `ladderUsageLive.ts` shape exactly - fetch raw + build snapshot,
both runtime-safe, shared between dev scripts and the app):
`fetchTournamentIndex()` + `pickCurrentTournament()` picks the largest
completed (non-"In progress") tournament from Pikalytics' own newest-
first index; `fetchRawTournamentUsageData()` pulls that tournament's
Quick Info, ranked-Pokemon table, and full Published Teams table, then
one additional request per ranked Pokemon (move/ability/item/teammate
detail) - narrow, confirmed-structure markdown-table/bullet-list
parsing (`extractSection`/`extractTableRows`/`extractBulletPercents`),
not a general markdown parser. `scripts/fetchTournamentUsage.ts` +
`scripts/mergeTournamentUsage.ts` produce the committed fixture the same
two-phase reviewed way as every other scraped/pulled dataset in this
project. First real pull: "[$80] Donuts Grand Championship Qualifier #1"
(152 players, auto-selected as the largest completed entry on the
index), 47/50 Pokemon mapped (3 drops, same kind as ladder's), 50 full
published team rosters.

**Runtime**: same architecture as §37's `LadderUsageProvider`, new
`TournamentUsageProvider` (`apps/mobile/src/state/
tournamentUsageContext.tsx`) and a `tournament_usage_cache` SQLite table
- but refreshed **weekly** (7 elapsed days, not a calendar-day boundary)
rather than daily, matching how much less often tournaments actually
complete versus the continuously-updating ladder.

**Screens**: `/meta/tournaments` now has a second-level "By Pokémon" /
"Full Teams" toggle alongside the existing Ladder/Tournaments tab row -
By Pokémon mirrors the Ladder list (ranked, real usage %); Full Teams
shows every published team as a card (player, record, tappable Pokemon
chips navigating to that Pokemon's own detail page).
`/meta/tournaments/[pokemonId]` (renamed from `[pokemonFormId]` since
tournament entries can be keyed either way) shows moves/items/
abilities/teammates as percentage bars, same visual style as the Ladder
detail screen, with the nature/Stat-Point gap simply absent rather than
faked.

**Verified**: `pnpm -r run build/typecheck/test` green (115 tests, up
from 104 - 9 new `tournamentUsageLive.test.ts` cases covering the Mega-
suffix name mapper, tournament-selection logic, and drop/keep behavior).
Click-tested end-to-end in headless Chromium against the real
championsbattledata.com and Pikalytics APIs: Ladder pagination ("1-50 of
88" ⇄ "51-88 of 88" with correct Prev/Next disabling), the Tournaments
By-Pokémon list (real 70.395% Rillaboom usage), Full Teams view
rendering real player rosters with working chip-to-detail navigation,
and a Rillaboom tournament-detail page showing all 4 usage sections
including real teammate percentages. Also re-ran the same stale-fixture-
then-live-refresh check as §37, this time against the weekly gate:
back-dated the bundled tournament fixture 19 days, confirmed a real
background refresh fired and updated the UI with no errors, then
restored the fixture via `merge:tournament-usage` off the real fetched
data (not a hand-edit).

## 39. Extend ability- and item-effects model: auto-weather, Mega abilities, species-gated/consumable items (implemented)

Picked up both of `FEATURES.md`'s remaining "extend further" backlog
items in one session, at the user's explicit full scope (offered a
cheaper Huge Power/Pure Power-only option for the Mega-ability slice;
user chose to also do Tough Claws and the Aerilate family).

**Investigated, turned out not to be a bug**: before touching anything,
checked whether Lightning Rod/Storm Drain's existing `type-immunity`
modeling (§25) was wrong, since neither ability blocks damage by *just*
redirecting+boosting in old generations. Directly fetched Bulbapedia's
per-ability pages: both abilities gained a full type-immunity in
addition to the redirect+boost as of Gen IV (Storm Drain)/Gen V+
(Lightning Rod) - the existing fixture was already correct. Left as-is;
redirection itself remains unmodeled (genuinely a doubles-only
targeting mechanic this single-defender calculator can't represent).

**New `AbilityEffect` kinds** (`packages/schemas/src/ability.ts`):
`auto-weather` (names the weather a switch-in would set - Drought/sun,
Drizzle/rain, Sand Stream/sand, Snow Warning/snow; UI-advisory only,
since there's no turn-counter to actually apply/expire weather),
`stat-multiplier` (mirrors the item kind of the same name; Huge Power/
Pure Power: Attack x2), `contact-move-power-boost` (Tough Claws: x1.3,
gated on the new `Move.makesContact`), `normal-type-override`
(Aerilate/Pixilate/Refrigerate: Normal moves become Flying/Fairy/Ice and
get x1.2 power - Galvanize skipped, no species in this 254-Pokémon
Champions dex carries it). All 11 fetched directly from Serebii's
AbilityDex (new `ABILITY_EFFECT_SOURCE_MEGA`), cross-checked against the
same pokemondb Champions ability-changes list used for §25/§31 - none
of the 11 appear on it, so the mainline mechanic/values carry over
unchanged.

**`Move.makesContact`** (`packages/schemas/src/move.ts`): required
boolean, needed for Tough Claws. Populated for all 520 moves via a new
one-off script (`packages/data/scripts/addMoveContactFlag.ts`): default
by category (Physical -> contact, Special/Status -> no contact), with
two exception lists sourced from Bulbapedia's "Contact" article (which
confirms Champions keeps the same mechanic/terminology) - 83 Physical
moves that don't make contact (Earthquake, Explosion, Rock Slide, etc.)
and 7 Special moves that do (Petal Dance, Draining Kiss, Electro Drift,
etc.), both Bulbapedia's own stated exhaustive lists, not a curated
subset. Spot-checked 6 of these against Serebii's Champions-specific
per-move AttackDex "Physical Contact" field (a real primary source,
confirmed to exist and to match Bulbapedia in every case checked), not
assumed from memory alone. Because `mergeScrapedBatch.ts`'s full-rescrape
path doesn't know about either `effectText` or `makesContact`, both
scripts' header comments now cross-reference the required re-run order
(`merge:scraped-batch` -> `merge:scraped-moves` -> `add:move-contact-
flag`), and `mergeScrapedMoves.ts`'s own output template was fixed to
also preserve `makesContact` (it would otherwise silently drop it again
on a re-run, a latent bug caught before it could ship).

**New `ItemEffect` kind + `Item.requiresPokemonId`**
(`packages/schemas/src/item.ts`): `type-resist-berry` (type + multiplier
+ a `requiresSuperEffective` flag) for the 18 type-resist Berries -
Occa, Passho, etc. all gate on an already-super-effective hit, but
**Chilan Berry doesn't**: its own effect text halves *any* Normal-type
hit unconditionally, which makes sense since Normal is never
super-effective against anything on the standard chart (a
supereffective-only gate would make it a silent no-op) - caught by
reading each berry's actual effect text rather than assuming they're
all identical. `requiresPokemonId` (nullable, defaults to `null`)
restricts an item's effects to one specific `PokemonForm.pokemonId`
(Light Ball: `"pikachu"`); all 177 existing `ITEM_FIXTURE` entries
needed the field added explicitly (zod's `.default()` only fills gaps
at `.parse()` time, not in the fixture's own TS literal types - same
lesson `effects`/`megaFormId` already taught, re-learned here with a
scripted bulk-insert rather than 176 manual edits). Gems (Normal Gem
only - no other Gem is seeded) needed no new kind at all: a single-hit
calculator doesn't distinguish "single-use" from "permanent," so the
existing `move-type-power-boost` kind already covers it exactly.
Weakness Policy and Metronome stay unmodeled as fixture `effects` on
purpose - Weakness Policy changes stats on the *next* hit (the
existing manual Stat Stages input already lets a user simulate that by
hand) and Metronome's boost depends on turn history, handled as a
Calculator-screen UI control instead (see below), not fixture data.

**Rules-engine wiring** (`damageCalculator.ts`): `DamageCombatant`
gained an optional `pokemonId` (threaded from `PokemonForm.pokemonId` in
both Calculator screens) so `activeItem()` can resolve
`requiresPokemonId` gating before any item effect is read. `calculateDamage`
now computes an `effectiveMoveType` up front (`abilityTypeOverride`
against the attacker's ability) and uses it everywhere `move.type`
previously was - type effectiveness, STAB, weather/terrain multipliers,
item type-matching - so Aerilate's Normal->Flying conversion correctly
flips a would-be Ghost-immunity into a neutral hit, not just a power
number. New exported `getAutoWeather(ability)` is a pure, UI-only
helper (not applied inside `calculateDamage` itself - weather stays a
manual, explicit toggle). New `DamageCalculatorOptions.metronomeBoostMultiplier`
(default 1) is the same kind of manual, stateless-calculator-friendly
escape hatch as the existing weather/terrain/crit options.

**UI** (`apps/mobile/app/team/[teamId]/calculator.tsx` **and**
`apps/mobile/app/calculator.tsx` - there are two separate Calculator
screens, team-scoped and standalone, that duplicate most of their
logic; the first implementation pass only updated the team-scoped one,
caught via the click-test below and fixed in both): `FieldConditionsCard`
gained an optional `weatherSuggestion` prop - when the attacker or
defender's ability has an `auto-weather` effect and the current Weather
toggle doesn't already match, a small "`<Ability>` would set this on
switch-in - tap to apply" hint appears below the Weather chip row,
applying on tap rather than silently auto-mutating state (keeping the
calculator's existing "manual-only" framing honest). A new "Metronome:
times used in a row" `ChipRow` (1st through 6th+, computing the
matching 0%-100% boost) appears only when the attacker's item is
Metronome. `CalculatorCaveat.tsx`'s text was rewritten to move every
newly-modeled mechanic out of the "not yet" list and keep the genuinely
still-unmodeled ones (redirection, most other Mega abilities, status
conditions, screens, Weakness Policy's follow-up stat change, spread-
move reduction, Tera/Z-moves, the crit/stat-stage interaction nuance).

**Verified**: `pnpm -r run build/typecheck/test` green (135 tests, up
from 115 - 9 new `schemas.test.ts` cases covering every new effect kind
plus `makesContact`/`requiresPokemonId`, 11 new `damageCalculator.test.ts`
cases covering every new mechanic including the Chilan Berry
unconditional-gate distinction). `apps/mobile` typecheck green. Metro
bundle check (fresh `expo start --web`, cwd confirmed, alternate port
since a stale process already held 8081): 6.55MB, `UnableToResolveError`-
free, all new symbols present (`DamageCalculatorScreen`,
`metronomeBoostMultiplier`/`requiresPokemonId`/`makesContact`, the new
Mega ability names, the weather-suggestion copy) - note the bundle is
meaningfully larger than §25's "~5.6-5.7MB" baseline simply because
several feature-sized sessions (Calculator, items, Mega stones,
Competitive Meta) have shipped since that number was recorded, not a
regression. Click-tested end-to-end in headless Chromium against the
real standalone Calculator screen: built Azumarill with Huge Power and
Play Rough, got 85-100 damage against Snorlax; switched only the
ability to Thick Fat and got 43-51 - confirms the ~2x Attack multiplier
actually reaches the damage formula, not just the schema. Separately
built Mega Charizard Y, confirmed the "Drought would set this on
switch-in" hint appeared and tapping it switched the Weather toggle to
Sun. Confirmed the Metronome selector appears when Metronome is
equipped. Zero browser console errors across every interaction.

## 40. AI assistant foundations: provider switched to Claude, `apps/server` built out (implemented)

§34 recorded the AI provider as OpenAI/ChatGPT. This session the user
reconsidered and switched it to **Anthropic/Claude** (the user already
holds API credits on another project) - the brief's own requirement is
just "keep provider integration replaceable," not a specific vendor, and
nothing provider-specific had been built yet, so the swap cost nothing.
The two decisions §34 left open are now resolved too:

- **HTTP framework**: Fastify, using `fastify-type-provider-zod` so route
  request/response validation reuses `@pokemon-champions/schemas`'
  existing Zod schemas directly instead of hand-written JSON Schema. Note
  the *scoped* `@fastify/type-provider-zod` package requires Zod v4 and
  was the wrong pick - this repo is on Zod v3 (`packages/schemas`), so the
  unscoped `fastify-type-provider-zod@4.0.2` (last major still declaring
  `zod: ^3.14.2` as a peer) is what's actually installed. Don't blind-
  upgrade this package without also upgrading `zod` repo-wide.
- **AI SDK shape**: direct `@anthropic-ai/sdk`, no Vercel-AI-SDK-style
  abstraction layer - the user's own call, on the reasoning that
  `apps/server` is the only thing that will ever talk to a provider, so a
  swap later touches one module either way.

**What shipped**: `apps/server`'s placeholder `src/index.ts` is now a real
Fastify app (`src/app.ts`) with two routes - `GET /health` (same
sanity-check payload the placeholder returned) and `POST /api/chat`
(`{ team, message }` in, `{ reply, toolCalls }` out). The AI half of the
brief's "AI recommends, rules engine verifies" model is wired via a
hand-written tool-use loop (`src/ai/agent.ts`) against the plain Messages
API, not the SDK's beta `betaZodTool`/`toolRunner` helper - that helper's
types are written against Zod v4's internal shape and fail to compile
against this repo's Zod v3 (`ZodType<any, ZodTypeDef, any>` is missing
properties the helper expects), even though `@anthropic-ai/sdk`'s own
peerDependencies claim `zod: ^3.25.0 || ^4.0.0` support. The manual loop
sidesteps this entirely: each tool's Zod input schema is converted to
plain JSON Schema once via `zod-to-json-schema` for the `tools` param, so
no Zod type ever crosses into the SDK's own type system. Revisit the beta
helper if a future SDK release fixes the Zod v3 typing.

Four tools are exposed, each a thin wrapper over an already-tested
rules-engine/data function so the model is grounded in real data instead
of its own training-time Pokemon knowledge (which predates and may
disagree with this project's Regulation M-D dex):

- `validate_team` - wraps `validateTeam`.
- `analyze_team` - wraps `analyzeTeamDefense`/`analyzeTeamOffense`/
  `rankTeamSpeed` (with optional Trick Room/Tailwind).
- `search_pokedex` - name search over `POKEMON_FIXTURE`, returning each
  match's real forms/types/base stats/ability ids.
- `get_learnset` - a form's full Regulation M-D learnset by id, so the
  model never has to guess which moves are legal for a given Pokemon.

Deliberately out of scope for this pass (next steps, not gaps left
silently): a `calculate_damage` tool (needs computed stats, i.e. threading
stat allocation/alignment into the tool input - more involved than the
other four); multi-turn conversation memory (`/api/chat` is single-turn
today - the client resends the team each call but there's no persisted
message history across calls, since there's no mobile chat UI yet to
need it); and the mobile app's own chat screen/network client (nothing in
`apps/mobile` calls this endpoint yet).

**Testing**: 13 new tests in `apps/server` (lookups indexing, each tool's
pure handler against real fixture data reusing the same known-good
6-member legal team `teamValidation.test.ts` already builds, and Fastify
route wiring via `app.inject()` - `/health`, and `/api/chat`'s request
validation on bad bodies). The tool-use loop itself needs a live
`ANTHROPIC_API_KEY` and isn't covered by this offline suite. Manually
verified instead: `npx tsx src/index.ts` with no key set exits 1 with a
clear message pointing at `.env.example`; with a (fake, well-formed) key
set it boots and `GET /health` returns `loadedPokemonCount: 254` -
confirms the server actually resolves and serves from the shared
packages, same proof-of-life bar the original placeholder set for itself.
Did not exercise `/api/chat` end-to-end against the real API (needs the
user's own key) - that's the user's own next manual step once a key is in
`apps/server/.env`.

Lower-priority encountered-but-unrelated issue, fixed in passing: `pnpm
install`/`pnpm add` in this environment repeatedly failed with Windows
`EPERM` rename errors inside `node_modules/metro-*` subpackages. Root
cause was several orphaned `node.exe` processes (leftover `expo start`
dev servers from earlier sessions, per §8/§21's own cwd gotchas) holding
file handles open under those paths; killing them let the install
complete cleanly. If this recurs, check for lingering `node` processes
before assuming a registry/network issue.

## 41. Functional-spec review and roadmap (implemented: the review; roadmap execution in §42)

The user supplied a consolidated product spec (`Pokemon_Champions_App_
Functional_Specification.pdf`, dated 10 December 2026) describing intended
functionality, visual direction, and technical asks across five primary
destinations: My Teams, Pokédex, Damage Calculator, AI Assistant, Meta
Analysis. The PDF's own first line asks to treat it as direction, not a
one-shot build list, matching this project's existing incremental style.
Reviewed against the live code (not just prior ARCHITECTURE.md entries) -
`packages/schemas`/`rules-engine`/`data`, `apps/mobile`'s screens, and
`apps/server`'s AI agent - before writing any gap analysis.

**Read method note**: the PDF-page-image renderer (`pdftoppm`) isn't
installed in this environment; the spec's text content was extracted
directly via `pdftotext -layout` instead (available at
`/mingw64/bin/pdftotext`), which is complete for every bullet/heading but
does not carry the embedded mockup images - consistent with the PDF's own
"illustrative, not exact layouts" framing, so this doesn't lose anything
load-bearing.

**Headline finding**: most of the spec's "new" functionality is presentation
over data that already exists (type chart, ability/item effects, meta
snapshots, learnsets) rather than new engines - the main net-new pieces are
(a) a persistent-tab/responsive nav shell, (b) wiring the already-built
Meta screens' data into Pokédex/Calculator, (c) an AI-to-mobile bridge for
the already-built read-only agent tools, and (d) version history + an
AI write/propose-edit tool, which is the one piece requiring a real schema
migration (team storage is currently one mutable JSON blob per team,
`apps/mobile/src/state/storage.ts` - no version/parent/diff concept exists).
Battle records/notes and a formal data-update/audit pipeline are also
entirely new, lower-priority pieces. Full gap table and reuse-opportunity
list were presented to the user in-chat rather than duplicated here
verbatim; this entry records the resulting decisions.

**Flagged for a decision before building** (not resolved by this review,
per the standing "ask before big architecture changes" rule):
- Where `apps/server` runs for phone/real testing (LAN IP vs. an actual
  Azure deployment, still undecided per §2's hosting row) and how
  `ANTHROPIC_API_KEY` reaches it - blocks Phase C.
- The version-history/diff schema shape (an immutable-version log replacing
  the current single-blob-per-team storage) - blocks Phase D, the first
  AI-write-capable phase.
- Whether damage-roll distributions/KO% and residual (Leftovers/berry/
  recoil) damage are worth the lightweight battle-state concept they'd
  need, given this project has deliberately avoided one so far (Phase F).

**Roadmap agreed with the user** (phases A/B built immediately, see §42;
later phases unordered-within-phase but sequenced A→H where C blocks D
blocks E):

- **A - Navigation + presentation**: real 5-destination nav (bottom tabs on
  mobile, sidebar on desktop, one shared layout component - no framework
  change), richer My Teams cards, a graphical sprite-labeled speed-tier
  chart (replacing/augmenting the Analysis screen's current list-style
  speed tiers), and a new searchable Mechanics Reference screen sourced
  from existing `AbilityEffectSchema`/`ItemEffectSchema`/`TYPE_CHART` data.
- **B - Cross-linking existing data**: wire `MetaSnapshot`/
  `LadderUsageSnapshot`/`TournamentUsageSnapshot` into Pokédex detail
  ("common builds") and the Calculator (defender presets); Pokédex action
  shortcuts (add to team / open calculator); Pokédex sort/filter by base
  stat/total/Speed/usage and ability/eligibility/Mega-availability.
- **C - AI assistant, mobile-integrated, read-only first**: a real mobile
  AI screen calling the four existing read-only tools, proving out
  network/hosting/error-handling before any write capability.
- **D - Version history + AI propose-edit**, built together since a
  reviewable AI diff requires something to diff against.
- **E - Battle records + notes**, including an AI notes-review tool
  (reuses C/D's plumbing).
- **F - Calculator depth**: roll distributions/KO%, dual HP-bar
  visualization, residual damage - gated on the battle-state scoping
  decision above.
- **G - Data pipeline hardening**: formalize the existing dev-time scrapers
  into a detect→diff→report→apply workflow plus a manually-triggered
  accuracy audit (per the spec's own "developer/admin can manually
  trigger" wording) - no scheduler, consistent with this project's
  standing bias against infrastructure the backlog doesn't yet need.
- **H - Responsive desktop layout**, and revisiting the §6
  trademark/licensing gate before any distribution beyond personal use.

**Also surfaced, not yet acted on**: the test-count baseline cited in
`CLAUDE.md` (80 tests) was stale - re-running `pnpm -r build/typecheck/test`
this session found 148 passing (24 schemas, 38 data, 73 rules-engine, 13
server; the server package and its tests weren't part of the original 80-
test count at all, and `packages/data` gained live-usage-fetch test suites
since). `CLAUDE.md`'s baseline note was corrected to match in the same
session this entry was written.

## 42. Roadmap Phases A/B (implemented)

§41's first two phases, built in the same session, all UI/presentation
work over data that already existed - no schema or rules-engine changes.

**Phase A - navigation + presentation:**

- **5-destination nav shell**: `apps/mobile/src/components/AppShell.tsx`,
  a plain wrapper component (not an Expo Router Tabs group - see the
  user-confirmed choice below) rendered by the 5 top-level screens only
  (`index.tsx`, `pokedex/index.tsx`, `calculator.tsx`, `meta/index.tsx`,
  `meta/tournaments/index.tsx`, and the new `assistant.tsx`). Below a
  768px width: a fixed bottom tab bar. At/above it: a left sidebar. Every
  nested route (`team/[teamId]/...`, `pokedex/[pokemonId]`,
  `meta/[pokemonId]`, ...) is untouched - still a full-screen stack push
  with no tab bar, same as before this session. Asked the user to choose
  between this and a full `(tabs)` group restructure before building
  either, per the "ask before big nav/architecture changes" rule -
  the lightweight wrapper was the explicit pick, to keep the diff small
  and reversible. Root `_layout.tsx` gained a `SafeAreaProvider` wrap
  (the dependency already existed, just unused) so the bottom bar/sidebar
  can pad around the status bar/home indicator correctly; every
  AppShell-wrapped screen's native Stack header was turned off in favor
  of AppShell's own title strip, so no information was lost.
- **AI Assistant placeholder** (`app/assistant.tsx`): the 5th destination
  exists and is honest about not being built yet (Phase C, gated on a
  hosting decision per §41) rather than omitted or silently linked to
  something unfinished.
- **Richer My Teams cards** (`src/components/TeamCard.tsx`): a 6-slot
  sprite strip (dashed outline for a blank slot), regulation/format line,
  `Team.tags` rendered as pills (reused as a stand-in for "archetype" -
  no new schema field), and the existing `validateTeam` "mega-availability"
  info issue surfaced directly rather than recomputed. "Short description"
  from the spec is deliberately not shown - that's the AI-generated team
  description (Phase C/D), not something to fabricate here.
- **Graphical speed-tier chart** (`src/components/SpeedTierChart.tsx`):
  replaces the Analysis screen's plain ranked list with a sprite-labeled
  horizontal bar chart, bars sized relative to the fastest member in the
  list, with a "TIE" badge for equal-Speed neighbors. Doesn't yet compare
  against meta-opponent benchmarks (needs the ladder/tournament wiring,
  which Phase B only did for Pokédex/Calculator, not this screen).
- **Mechanics Reference screen** (`app/mechanics.tsx` +
  `src/state/mechanicsReference.ts`), linked from the Calculator and
  Analysis screens ("Mechanics reference →"). Searchable/filterable by
  the spec's own named categories. Each fact is tagged with one of three
  confidence tiers, shown as a colored badge, rather than presenting
  everything as equally certain:
  - **modeled** - computed live from this app's own fixtures (e.g. "28 of
    223 abilities have a modeled battle effect," "46 of 177 items...") -
    zero new research, just surfacing what already exists.
  - **corroborated** - a mainline mechanic resting on a real prior check
    already in this codebase (TYPE_CHART_SOURCE for type/status rules,
    ABILITY_EFFECT_SOURCE_EXTENDED's changelist for Unaware) but not
    independently re-verified this session.
  - **unverified** - named in the spec (Grass/powder immunity, Haze,
    spread-damage reduction, redirection, priority/turn-order), no
    Champions-specific source checked this session - recorded as a gap,
    same discipline as §30's egg-move gap, not silently asserted.

**Phase B - cross-linking existing data:**

- **Pokédex detail "common builds"** (`src/components/
  CommonBuildsCard.tsx`): pulls the already-fetched/cached ladder and
  tournament snapshots for the current Pokémon (top 3 moves/items/
  abilities by share, dated and source-labeled, linking to the full
  `/meta/[pokemonId]` entry) - renders nothing for a Pokémon with no
  usage entry in either source, rather than a misleading placeholder.
- **Calculator meta presets**: the standalone Calculator
  (`app/calculator.tsx`) gained a "Load popular build" dropdown on both
  Attacker and Defender, grouped by Ladder/Tournament, top 20 by rank per
  source. A ladder preset fills ability/item/Stat Alignment/Stat Points
  from that Pokémon's top-share usage data (the ladder source is the only
  one publishing a nature/Stat Point breakdown); a tournament preset fills
  ability/item only (defaults to `hardy`/all-zero points, since that
  source publishes no spread data at all - not guessed).
- **Pokédex action shortcuts**: "Add to Team" (a team picker that fills
  the first blank roster slot using the same fill convention the editor's
  own species picker already uses, then navigates to that member's
  editor) and "Open Calculator" (navigates with a `presetPokemonId` route
  param; the Calculator reads it once via lazy `useState` initializers to
  seed the Attacker build/move, falling back to the screen's existing dev
  default otherwise).
- **Pokédex sort/filter extensions**: sort by dex number (default), base
  stat total, Speed, or ladder usage rank (unranked Pokémon sort after
  ranked ones); a Mega-availability filter chip. An eligibility filter
  (also named in the spec) was deliberately not added - every seeded
  Pokémon is already Reg M-D legal by construction (§13), so it would be
  a non-functional no-op filter over this dataset.

**Verified**: `pnpm -r build/typecheck/test` green, 148 tests unchanged
(pure UI/presentation work, no schema or rules-engine changes). Standing
`apps/mobile` Metro-bundle check (fresh `expo start --web`, `apps/mobile`
confirmed as cwd, 6.6MB bundle, zero `UnableToResolveError`, every new
symbol - `AppShell`, `TeamCard`, `SpeedTierChart`,
`MechanicsReferenceScreen`, `CommonBuildsCard`,
`AssistantPlaceholderScreen` - confirmed present alongside the pre-existing
always-loaded screens, ruling out a misrooted-shell false negative). Not
click-tested in a real browser this session (same standing limitation as
most entries since §14, except §24-§26/§29's Playwright sessions).

## 43. Root cause found for the recurring "delete doesn't work" report (resolved)

The user reported "I still can't delete a team" after §42's My Teams card
rework. §14 had investigated a similarly-worded report once before and
only ever "verified by code reading" (its own words) - never an actual
click-test of the confirm step - and concluded no logic defect existed.
That earlier conclusion was wrong, or at least incomplete.

**Root cause, found this time by actually click-testing it** (Playwright,
the cached-Chromium recipe `apps/mobile/.claude/skills/verify/SKILL.md`
already documents): `node_modules/react-native-web/src/exports/Alert/
index.js` is a deliberate no-op -`class Alert { static alert() {} }`.
Every `Alert.alert(...)` call in this app - team delete (`app/index.tsx`,
`app/team/[teamId]/index.tsx`), roster-member remove
(`team/[teamId]/index.tsx`), and the Pokédex "team is full" notice
(`pokedex/[pokemonId].tsx`) - silently did nothing on the web build:
confirmed via a Playwright `page.on("dialog", ...)` listener that never
fired, no console error, no navigation, nothing. Since this project's
*entire* verification history has been web-only (every prior session's
"click-tested in headless Chromium" note, and Android was never tested
until §41 gave install instructions - still not confirmed done), this bug
has been live and silently breaking every destructive-action confirmation
since whichever session first used `Alert.alert` (§14/§19), and simply
never surfaced because no click-test ever drove the confirm step
specifically - every prior Playwright session exercised other flows
(pickers, calculator, Mega auto-switch, ...), not this one. On an actual
Android device this bug would **not** reproduce (native `Alert.alert`
works there) - this was purely a web-build gap, but web is the only
platform this project has ever actually verified against, so it mattered.

**Fix**: new `apps/mobile/src/state/confirm.ts` -
`confirmDestructiveAction(title, message, confirmLabel, onConfirm)` and
`showAlert(title, message)`, both branching on `Platform.OS === "web"` to
use `window.confirm`/`window.alert` there and the real `Alert.alert` on
native. All four call sites switched to these helpers instead of calling
`Alert.alert` directly.

**Verified**: re-ran the Playwright delete-flow test after the fix -
`window.confirm`'s dialog event now fires with the expected message,
accepting it actually removes the team from both the rendered list and
(via the existing `deleteTeam` → `deleteTeamRow` path) SQLite; a fresh
reload no longer shows the deleted team. `pnpm -r build/typecheck/test`
green, 148 tests unchanged (no schema/rules-engine/test-relevant change -
this is UI-layer only). Only the three destructive-confirm call sites and
the one info-alert call site were touched; nothing else in the app calls
`Alert.alert`.

**Not yet done**: an actual on-device Android click-test, to confirm the
native `Alert.alert` path (never exercised by this project, since §41's
install instructions haven't been confirmed followed yet) behaves as
expected too - low risk since that path is just the original, previously-
reviewed `Alert.alert` call shape, untouched by this fix other than being
moved behind a `Platform.OS` branch.

## 44. Roadmap Phase C: AI assistant, mobile-integrated, read-only first (implemented)

§41's hosting blocker resolved as a POC, not a final answer: **Cloudflare
Tunnel quick-tunnel mode in front of a locally-run `apps/server` process**,
chosen over Fly.io/Azure Container Apps for a first pass because it needed
zero code changes to the already-working Fastify app and zero cloud
signup - `cloudflared tunnel --url http://localhost:3000` gives a public
HTTPS URL in seconds. Tradeoff accepted knowingly: the URL is random and
changes every time that `cloudflared` process restarts, and the server
is only reachable while both the local dev process and the tunnel are
running - not a real always-on deployment. Migrating to Fly.io/Azure/a
named tunnel later needs no app-code changes, just a new URL, since
Tunnel sits entirely outside the app.

**Built:**

- `apps/mobile/app/assistant.tsx`: replaces the §42 placeholder with a
  real chat screen - a "Discussing" team picker (reusing `Dropdown`,
  defaulting to the first saved team, since `POST /api/chat` discusses
  one team at a time), a message list, and a text input + Send button
  with loading/error states. Tool-call transparency: each assistant
  reply shows a small "Used: validate_team, ..." note under it rather
  than hiding which tools ran.
- `apps/mobile/src/state/assistantClient.ts`: `sendAssistantMessage(team,
  message)`, a thin `fetch` wrapper (AbortController + 60s timeout,
  matching `packages/data`'s live-usage-fetch convention) around
  `POST {BACKEND_URL}/api/chat`.
- `apps/mobile/src/constants/backendConfig.ts` (gitignored - see below):
  `BACKEND_URL` and `ASSISTANT_SHARED_SECRET`, the two values that need
  updating by hand each dev session until a longer-lived hosting choice
  replaces the quick tunnel. A committed `backendConfig.example.ts`
  template documents the shape.

**Two real bugs found by actually click-testing through the tunnel, not
just by code review (same discipline as §43):**

- **No CORS on `apps/server`**: the web build's `fetch` was silently
  blocked by the browser's CORS preflight check (`No
  'Access-Control-Allow-Origin' header`) - would have broken the feature
  for anyone testing via `expo start --web`, this project's only verified
  platform so far, while working fine on native (no browser-enforced CORS
  there). Fixed with `@fastify/cors` (`origin: true` - a single-developer
  POC tunnel with no cookie/credential auth to protect, so there's no
  fixed origin list worth allowlisting against).
- **Secret pushed to a public repo almost shipped**: `backendConfig.ts`
  originally held its values as plain committed source. Before pushing,
  checked `github.com/KentSimmons95/PokemonTeamBuilder` directly and
  confirmed it's public - meaning the shared secret below would have been
  readable by anyone, no app-bundle decompiling needed, immediately
  defeating its own purpose. Fixed by gitignoring `backendConfig.ts` and
  committing `backendConfig.example.ts` instead, the same split already
  used for `apps/server/.env`/`.env.example`.

**Added after the fact, since the open endpoint was now proven reachable
from a real client**: a shared-secret gate on `POST /api/chat` -
`ASSISTANT_SHARED_SECRET`, required at `apps/server` startup (same
required-env-var pattern as `ANTHROPIC_API_KEY`), checked via a Fastify
`onRequest` hook as `Authorization: Bearer <secret>`, scoped to only
`/api/chat` (`/health` stays open). Explicitly not real user
authentication - no accounts, nothing per-user - just raising the bar
above "anyone who has the public tunnel URL," since the Claude API usage
it gates is a single developer's own credits. 4 new tests cover missing
header, wrong token, correct token reaching validation, and `/health`
staying ungated.

**Verified**: `pnpm -r build/typecheck/test` green, 152 tests (148 + 4
new auth tests). Click-tested end-to-end through the real tunnel via the
project's Playwright recipe (`apps/mobile/.claude/skills/verify/
SKILL.md`) - both the CORS failure and its fix, and the auth gate's 401/
200 behavior, were caught this way rather than by code reading alone.

**Not yet done**: markdown in assistant replies (`**bold**`, bullet
lists) renders as literal asterisks in the chat bubble (plain `Text`,
no Markdown renderer) - cosmetic, not blocking. Only one saved team
existed during testing, so the "Discussing" dropdown's team-switching
behavior itself wasn't exercised. Phase D (version history + AI
propose-edit) still needs its own schema design conversation before
building, per §41 - team storage is still one mutable JSON blob per
team.

## 45. Phase C polish: Markdown rendering, multi-team test, first real on-device Android click-test (implemented)

Closed out the three items §44 left open, same session.

**Markdown rendering**: `apps/mobile/src/components/MarkdownText.tsx` -
deliberately not a general Markdown library (matches this app's "no UI
library" convention), just `**bold**` spans and `-`/`1.` list lines,
since that's all the assistant's replies actually use. Wired into
`assistant.tsx`'s message bubble in place of a plain `Text`.

**Multi-team dropdown**: verified, not just assumed, by actually creating
a second team via Playwright, renaming it, switching the "Discussing"
dropdown to it, and asking the assistant to name the currently-selected
team - the reply correctly identified the newly-selected team, not stale
data from the first one, confirming the right `Team` object is sent per
selection.

**First real on-device Android click-test since this project began**
(every prior session's verification, including §44's, was `expo start
--web` + headless Chromium - this is the gap §41/§43 kept flagging and
never closed). An Android emulator (`Medium_Phone`, already configured on
this machine) failed to boot - "Android Emulator hypervisor driver is not
installed," a Windows Hypervisor Platform / WHPX gap, not a project bug -
so this used the user's actual physical phone instead, connected over USB
with `adb`. cloudflared and `apps/server` both already running from §44;
Metro started fresh in native mode (`npx expo start`, no `--web`), paired
to the device via `adb reverse tcp:8081 tcp:8081` plus a direct
`am start -a android.intent.action.VIEW -d exp://127.0.0.1:8081` intent -
launched straight into Expo Go without a QR scan.

Getting taps to land on the right element took real debugging, worth
recording since it'll recur: this app's custom `Pressable`-based
components (the `AppShell` tab bar, in particular) report `bounds="[0,0]
[0,0]"` to Android's accessibility tree (`uiautomator dump`), unlike
plain native views (Expo's own dev-menu buttons, this app's `TextInput`/
`EditText`, a native `Alert.alert` dialog's buttons) which report real
pixel bounds - a Fabric/custom-component accessibility gap, not something
to fix here, just something to route around. The reliable method that
emerged: toggle the dev menu's "Element Inspector," tap near a suspected
target, and read the on-screen measurement overlay (reported in dp -
multiply by the device's density scale, 3x at 480dpi on the test device,
to get real pixel coordinates) - this caught a tap that would otherwise
have silently landed on the screen's main `ScrollView` instead of the tab
bar, off by hundreds of pixels from a plausible-looking visual estimate.

**Verified on real hardware** (screenshots captured via `adb exec-out
screencap`, not simulated): the AI Assistant screen's full chat flow over
the actual Cloudflare tunnel - typed a question via `adb shell input
text`, got a real Claude reply in ~20s referencing the actual team data,
Markdown rendering correctly (bold, bullets) on native, not just web.
Separately, §43's native `Alert.alert` delete-confirmation path - never
exercised on real hardware before now - renders as a proper native
Android `AlertDialog` ("Delete team?" / CANCEL / DELETE) and both buttons
work (cancelled rather than actually deleting, to preserve the test
team). This closes the "native Alert.alert path unverified" gap §43
explicitly left open.

**Verified**: `pnpm -r build/typecheck/test` green, 152 tests unchanged
(UI-only changes, no schema/rules-engine/test-relevant code touched).

## 46. Fix: "+ New Team" produced a copy of Example Team, not a blank roster (resolved)

User-reported, caught by actually using the app rather than code review:
every new team came out with the exact same 6-member demo roster
(Heatran/Garchomp/Latias/Latios/Dondozo/Tatsugiri, full items/moves) as
the seeded "Example Team" - noticed independently during §45's multi-team
dropdown test too (the second test team had an identical roster), but not
flagged as a bug at the time.

**Root cause**: `apps/mobile/src/state/seedData.ts`'s `createTeam(name)` -
used by both `createSeedTeam()` (the real, intentional demo team) and
`addTeam()`'s "+ New Team" flow - built its roster via the same
`buildDefaultMembers()` (now `buildDemoMembers()`) demo-species function
either way. A blank-slot concept already existed and was already used
elsewhere (`createBlankMember()`, used when a user taps "Remove" on a
roster member) - it just wasn't wired into team creation itself.

**Fix**: split the two call sites. `createSeedTeam()` keeps
`buildDemoMembers()` (unchanged - the onboarding example should still be
populated). `createTeam(name)` now builds `DEFAULT_REGULATION.rosterSize`
blank members via `createBlankMember()` instead.

**Verified**: `pnpm -r build/typecheck/test` green, 152 tests unchanged
(seedData.ts has no dedicated test file - apps/mobile has no vitest
suite at all, consistent with its existing Playwright-click-test-only
convention). Click-tested directly: created a new team via Playwright,
confirmed all 6 roster slots render "Empty slot - tap to add a Pokémon"
rather than the demo roster.

## 47. Fix: AI Assistant chat cleared on every tab switch (resolved)

User-reported. Root cause: `app/assistant.tsx` held `messages`/`input`/
`selectedTeamId` in local `useState`. `AppShell` (§42) navigates via
`router.push`, a real Expo Router route push, not a hidden-tab switch
(deliberately not a Tabs group, to keep that diff small) - so switching
away from the Assistant tab fully unmounts the screen, and switching back
remounts it fresh, discarding all local state.

**Fix**: new `apps/mobile/src/state/assistantContext.tsx` -
`AssistantProvider`/`useAssistant()`, same pattern as the existing
`TeamsProvider`/`LadderUsageProvider`/`TournamentUsageProvider`. Wired
into `app/_layout.tsx` above the `Stack`, so it survives screen mounts/
unmounts the same way those do. `assistant.tsx` now just consumes
`useAssistant()` instead of local `useState` - `sendMessage()` (the
fetch-and-append logic) moved into the provider too, not just the state.

**Verified**: `pnpm -r build/typecheck/test` green, 152 tests unchanged.
Click-tested end-to-end: sent a message on the Assistant tab, got a real
reply, switched to Pokédex, switched back - the full conversation
(question + reply + its "Used: validate_team" note) was still there,
confirmed both in the DOM text dump and a screenshot.

**Incidental finding while re-verifying this**: the Cloudflare quick
tunnel from §44/§45 (`alerts-fabrics-duties-feedback.trycloudflare.com`)
had died server-side ("Unauthorized: Tunnel not found") after sitting
idle - quick tunnels aren't meant to be long-lived, consistent with the
POC caveat already on record. Restarted `cloudflared`, got a new URL
(`heated-proposals-appear-environment.trycloudflare.com`), updated the
gitignored `backendConfig.ts` locally. Nothing to fix in the app itself;
this is exactly the "URL needs updating by hand each dev session" cost
§44 already named as the accepted tradeoff of the quick-tunnel POC.

## 48. Roadmap Phase D: version history + AI propose-edit (implemented)

Design agreed with the user before writing any code, per the "ask before
architecture" rule - two decisions shape everything below:

1. **Only AI-accepted edits create a version.** Manual UI edits (the
   existing team editor) are completely untouched - no versioning, same
   behavior as before this phase. Version history is a narrow feature
   scoped to the AI assistant, not general undo for the app.
2. **Propose-then-approve, never direct-write.** The assistant can never
   touch a saved team on its own - it returns a reviewable diff; nothing
   is applied until the user explicitly taps Accept in the chat UI. A
   related edge case settled at the same time: reverting to an older
   version from the history screen is a **silent restore** - it does not
   itself create a new version entry.

**Data model** (`packages/schemas`):
- `TeamVersion` (new): `id`, `teamId`, `parentVersionId` (null for the
  first), a full `snapshot: Team`, a one-line `summary`, `createdAt`.
  Stores complete snapshots rather than computed diffs - these blobs are
  small, and it avoids needing a patch-apply algorithm just to
  reconstruct history; "what changed" is computed on the fly for display
  by comparing two snapshots' members arrays (`apps/mobile/src/state/
  teamMemberDiff.ts`'s `diffTeamMember`).
- `ProposedTeamEdit` (new, shared between server and mobile): `summary` +
  `changes: { memberIndex, newMember }[]` - whole-member replacements by
  index, not field-level patches. Simpler to validate against the
  existing `TeamMemberSchema` and simpler to diff for display than a
  partial-patch format.

**New agent tool**, `propose_team_edit` (`apps/server/src/tools/
proposeTeamEdit.ts`): takes the current team + a proposed set of member
replacements, and returns them unchanged alongside a re-run of
`validate_team` against the *hypothetical* resulting team (so the model's
own reply can flag new issues before the user accepts). Never saves
anything - apps/server stays fully stateless, consistent with this
project's local-first model. `AGENT_TOOLS' handlers are called with the
model's raw tool-call input, never through `inputSchema.parse()` (true of
all 4 prior tools too - see `agent.ts`'s `executeTool`), so the bounds/
duplicate-memberIndex checks live in the handler itself, not a
`.superRefine`, so they actually run. `SYSTEM_PROMPT` updated to tell the
model to call this tool for concrete roster-change requests rather than
just describing the change in prose.

**Mobile UI**:
- `ProposedEditCard` (`src/components/`): renders a proposal's summary and
  a per-slot field diff (Pokémon/Item/Ability/Stat Alignment/Moves/Stat
  Points), with Accept/Reject buttons - diffs against the team's *current
  live state* each render, not a snapshot frozen at proposal time.
- `assistantContext.tsx` extended: each assistant reply's
  `propose_team_edit` tool calls are parsed (`ProposedTeamEditSchema`,
  since it's still model output, not blindly trusted) into
  `pending`/`accepted`/`rejected` proposals attached to that chat message.
- Accept (`app/assistant.tsx`'s `handleAcceptEdit`): applies each change
  via `TeamsContext`'s existing `updateMember`, then writes one new
  `TeamVersion` (`parentVersionId` = the team's most recent existing
  version, or null) via a new `saveTeamVersion`/`loadTeamVersions` pair in
  `storage.ts` (new `team_versions` SQLite table). Reject is a pure no-op.
- New `TeamsContext` method, `restoreTeamFromSnapshot` - overwrites a
  team's full roster from a `TeamVersion` snapshot. Deliberately *not*
  wired through anything that creates a new version (the silent-restore
  decision above).
- New screen, `app/team/[teamId]/versions.tsx` ("History" button added to
  the team editor's header row, which also needed `flexWrap` added to fit
  a 5th button) - lists accepted edits newest-first, each with a "Revert
  to this version" action gated behind the existing
  `confirmDestructiveAction` dialog.

**Verified**: `pnpm -r build/typecheck/test` green, 159 tests (152 + 3
schema tests + 4 server tool tests for `propose_team_edit`). Click-tested
the full loop end-to-end through the real tunnel, in one continuous
Playwright session (a `test-script-only` gotcha surfaced along the way:
each separate `chromium.launch()` call gets its own isolated storage, so
checking persistence across two separate script invocations looks like a
"the data didn't save" bug that isn't real - the fix was running the
whole flow in one script, not a product fix): asked the assistant for a
concrete item change, got a reviewable diff card, accepted it, confirmed
the live team editor actually changed *and* a version was recorded;
repeated for a second edit, then reverted to the older version from the
history screen and confirmed both that the team correctly reverted *and*
that the revert created no third history entry - exactly the agreed
silent-restore behavior, not just assumed from reading the code.

**Not yet done**: the only roster conflicts shown to the user are
whatever `validate_team` already models (Species/Item Clause, move
legality, stat budget, Mega limit) - during testing, proposing "Assault
Vest" onto Heatran while Dondozo already held one correctly tripped the
existing Item Clause check in the team editor's own display, but whether
the assistant's prose reply calls this out *before* the user accepts
(vs. the editor just flagging it after) depends on the model choosing to
read and mention `resultingValidation` - not separately enforced. Battle
records/notes (Phase E) and Calculator depth (Phase F) remain unbuilt.

## 49. Roadmap Phase E: battle records + notes (implemented)

Two design decisions agreed with the user before writing any code, per the
"ask before architecture" rule (same pattern as §48):

1. **Every tap creates a record.** A quick +1 Win/Loss/Draw tap creates a
   `BattleRecord` with `notes` omitted; a "detailed" entry is the same
   record with notes filled in afterward. There's no separate running
   tally counter to keep in sync with an entry list - win rate, totals,
   and streaks are always derived on the fly from the record list
   (`summarizeBattleRecords`), one source of truth.
2. **Each record is tagged to the team's current version.** `BattleRecord.
   versionId` is nullable (a team with no AI-accepted edits yet has no
   `TeamVersion` to tag against) but otherwise always set to whichever
   version was most recently accepted at the time the battle was logged -
   matches the spec's "performance by version" and version-history's own
   "retain... associated battle records" line.

**Data model** (`packages/schemas/src/battleRecord.ts`, new): `BattleRecord`
- `id`, `teamId`, `versionId` (nullable), `result` (`win`/`loss`/`draw`),
  `notes` (optional freeform string - deliberately one field rather than the
  spec's six named categories - opposing roster/archetype, own bring-four,
  leads, difficult matchups, reasons for result, unexpected interactions/
  improvements - structuring that many narrowly-scoped fields would force a
  multi-box form on every quick tap, contradicting the spec's own "allow
  quick recording without required detail"; the notes field's placeholder
  text lists the categories as a prompt instead), `createdAt`.

**Pure aggregation** (`packages/rules-engine/src/battleStats.ts`, new):
`summarizeBattleRecords(records)` - total/wins/losses/draws, `winRate`
(wins / (wins+losses), draws excluded from both sides - matches the spec's
own worked example, 18W/10L -> 64.3%), and `currentStreak` (longest run of
one result at the most recent end, chronology-sorted internally so caller
order doesn't matter).

**New read-only agent tool**, `review_battle_notes` (`apps/server/src/
tools/reviewBattleNotes.ts`): takes the battle records already in context
(same pattern as `validate_team`/`analyze_team` taking `team` even though
it's already in the prompt) and returns `summarizeBattleRecords`'s overall
totals plus a per-version breakdown plus every note verbatim. Deterministic
aggregation only, matching "AI recommends, rules engine verifies" - finding
*patterns* across the free-text notes is left to the model's own reasoning
over what this returns, with a `SYSTEM_PROMPT` addition telling it to flag
small sample sizes rather than overinterpreting them (the spec's own
"distinguish evidence from speculation" line), since that judgment call
isn't something a pure function can enforce. `runAgentTurn` gained a
`battleRecords` parameter folded into the same context string as the team
JSON; `POST /api/chat`'s body schema gained a `battleRecords` field
(defaults to `[]`, so existing callers/tests are unaffected).

**Mobile storage**: new `battle_records` SQLite table + `loadBattleRecords`/
`saveBattleRecord`/`deleteBattleRecord`, following `team_versions`' exact
pattern (schema-validated on read, warn-and-skip a row that fails rather
than crash the whole load).

**Mobile UI**: new `app/team/[teamId]/battles.tsx` ("Battles" header button
added next to "History", which already had `flexWrap` from §48) - a
summary card (win rate, streak, three tally groups each with its own +/-),
and a newest-first record list with an inline notes `TextInput` per row
(saved `onBlur`, matching the team-name-edit pattern already used
elsewhere) and a per-row delete for outright corrections. The "-" button
under each tally removes that result's most recently logged record (not a
blind decrement) and is gated behind `confirmDestructiveAction`, consistent
with every other destructive action in this app. `versions.tsx` also gained
a small per-version `{wins}W-{losses}L-{draws}D · {winRate}% win rate`
badge, computed the same way, directly answering the spec's "retain...
associated battle records" per version. The AI Assistant screen now loads
the selected team's battle records immediately before each send and
includes them in the request body.

**Bug found by the click-test itself, not by reading the code**: the tally
header's plural label was built by blindly appending "s" to the singular
result label ("Loss" + "s" = "Losss"). Fixed with a dedicated plural-label
map rather than string concatenation. Also found and fixed in the same
pass: the new `battles` route had no entry in `_layout.tsx`'s `Stack.Screen`
list, so its header showed the raw file-based route path
("team/[teamId]/battles") instead of a real title - every other screen in
this app registers one explicitly; this one was missed. Both caught via the
`apps/mobile:verify` Playwright recipe, not code review.

**Verified**: `pnpm -r build/typecheck/test` green, 171 tests (159 + 3
schema tests + 5 rules-engine tests + 4 server tool/app tests). Click-tested
the Battle Log screen end-to-end in one continuous Playwright session (per
this project's storage-isolation gotcha): logged 2 wins + 1 loss, confirmed
66.7% win rate; added a note, navigated away and back (client-side, not a
hard reload - Expo Router's web dev server doesn't support a direct
deep-link refresh at a nested route, a dev-server characteristic unrelated
to this feature) and confirmed the note round-tripped through SQLite, not
just React state; used "-" to undo the loss, confirmed the confirmation
dialog fired and the tally/streak updated (100% win rate, "2 wins" streak);
deleted a record outright and confirmed it disappeared. The AI
`review_battle_notes` path itself was verified only via `tools.test.ts`'s
unit tests this session, not a live end-to-end chat call - the
Cloudflare-tunnel POC infrastructure from §44/§47 was stale/dead at this
session's start (confirmed: leftover `apps/server`/`expo start`/
`cloudflared` processes from the prior session were still running and had
to be killed before `pnpm install` could even complete - see the session-
start note below) and restarting it wasn't needed to verify this phase's
actual net-new surface, the local Battle Log screen.

**Incidental, session-start**: `pnpm install` failed repeatedly with
`ERR_PNPM_ENOENT` on a `metro-config_tmp_NNNNN` path. Root cause: a prior
session's `pnpm install` was interrupted, leaving dozens of stray
`*_tmp_<pid>` junction directories scattered through `node_modules` (pnpm's
atomic-rename naming scheme on Windows) plus several leftover dev processes
(`apps/server` dev, two `expo start` instances, `cloudflared`) still running
and holding file locks on top of that. Fixed by stopping the stale
processes and doing a clean `rm -rf node_modules && pnpm install` rather
than hunting down each stray directory individually - not a code bug, but
worth recording since it'll look identical to a real corruption next time.

## 50. Phase E follow-up: live `review_battle_notes` verified end-to-end on real hardware (resolved)

Closes the one gap §49 explicitly left open: the AI `review_battle_notes`
path had only been verified via `tools.test.ts` unit coverage, not a real
chat message. Done this session on the same physical Android phone as
§45, USB-connected.

**Avoided the Cloudflare tunnel entirely instead of waiting out its rate
limit.** `adb reverse tcp:3000 tcp:3000` (alongside the existing `tcp:8081`
reverse already needed for Metro) forwards the phone's own loopback to the
PC's locally-running `apps/server` over the same USB link - no tunnel, no
LAN Wi-Fi requirement, no per-IP rate limit to hit. `apps/mobile/src/
constants/backendConfig.ts` (gitignored) was pointed at `http://
127.0.0.1:3000` for the session. This also works unmodified for web/
Playwright testing on the same machine (`127.0.0.1` resolves locally
either way), so it may be worth adopting as the default dev-session value
in place of the tunnel URL - raised with the user, not yet decided.

**Created real on-device battle data to test against**: the physical
device's on-device SQLite had never had Phase E exercised against it
(§49's click-test ran via web/Playwright, a separate browser-storage
instance) - logged 2 wins + 1 loss with a real note via the Battle Log
screen, confirmed the note round-tripped through SQLite via client-side
back/forward navigation (same pattern as §49), then asked the AI Assistant
"What patterns do you see in my battle notes for this team so far?". The
reply cited the exact ground-truth numbers (3 games, 66.7%, 1-game losing
streak), quoted the loss note verbatim, explicitly flagged the 3-game
sample as too small to call a pattern, and the UI's "Used: review_battle_notes"
tag confirmed the tool actually fired - matching the tool's designed
behavior exactly (§49's "distinguish evidence from speculation" system-
prompt addition).

**New UI-automation gotcha, generalizes §45's tab-bar note**: this app's
custom-`Pressable`-based touch targets' bad `uiautomator`-reported bounds
aren't unique to the `AppShell` tab bar - the AI Assistant screen's
"Discussing" team-picker also uses one, and blind coordinate taps (even
carefully scaled by the screenshot/device pixel ratio) repeatedly landed
on the wrong element or the modal scrim. §45's suggested fix (toggle the
dev menu's Element Inspector, tap, read the overlay) didn't work this
session - no overlay ever appeared on-screen, including with a held touch.
What actually worked: `adb shell uiautomator dump` to pull the live
accessibility tree, which - unlike the tab bar specifically - reported
real non-`[0,0]` pixel bounds for this modal's rows; tapping the dumped
bounds' center landed correctly every time. Try `uiautomator dump` first
next time, before Element Inspector. Separately, when the destination
screen is known ahead of time, deep-linking straight to its route (`adb
shell am start -a android.intent.action.VIEW -d
exp://127.0.0.1:8081/--/assistant`) sidesteps tapping the tab bar at all.

**Verified**: no code changes this entry, so no new `pnpm -r build/
typecheck/test` run - baseline reconfirmed green at session start (171
tests unchanged).

## 51. Roadmap Phase F: Calculator roll distributions/KO% (implemented, scoped stateless)

§49's Phase F item was gated on a never-made call: whether roll
distributions/KO% and residual damage (Leftovers/hazards/weather chip/
recoil) were worth adding a battle-state concept this project has
deliberately avoided everywhere else. Surfaced to the user per CLAUDE.md's
"ask before architecture" rule before writing any code; **decided: stateless
only, residual damage deferred** - KO% is single-hit roll math only (matching
how Pokémon Showdown's own damage calc scopes this, not a turn simulator).

**`packages/rules-engine`**: `damageCalculator.ts`'s `calculateDamage` was
refactored to share a new private `calculateRawDamage` helper with a new
exported `getDamageRolls` (returns all 16 discrete 0.85-1.00 random-factor
rolls, not just the min/max endpoints `calculateDamage` already returned -
refactor is behavior-preserving, confirmed by the pre-existing 34 tests
passing unchanged). New `koChance.ts` takes a roll array + defender max HP
and computes a Showdown-style KO breakdown via distribution convolution
(iteratively convolving the 16-roll distribution per additional hit, capped
at `maxHits` default 4, stopping early once a hit count reaches 100%) -
`calculateKOChances` returns per-hit-count percentages plus a
`guaranteedAt`/`summary` convenience. +10 tests (4 `getDamageRolls`, 6
`calculateKOChances`); baseline now 181 (was 171).

**`apps/mobile`**: both calculator routes (`app/calculator.tsx`,
`app/team/[teamId]/calculator.tsx`) now also call `getRolls` (new wrapper in
`src/state/damageCalculator.ts`) and `calculateKOChances`, passed into
`DamageResultCard` alongside the existing `DamageResult`. The card renders a
KO breakdown line (e.g. "0% chance to OHKO · 0% chance to 2HKO · Guaranteed
3HKO") and a new `src/components/HpBar.tsx`. HpBar went through one design
iteration from user feedback after an in-browser look: the initial version
paired a "Before" (always-full) bar with an "After" bar; the user asked to
drop the "Before" bar as redundant and instead print the two remaining-HP%
numbers directly above the bar (worst-case left, best-case right) for an
at-a-glance read - implemented as-is, single bar, no "Before" row.
`CalculatorCaveat.tsx` gained one sentence flagging that KO% excludes
residual damage, cross-referencing this entry.

**Verified**: `pnpm -r build/typecheck/test` green (181 tests). UI verified
live via `apps/mobile/.claude/skills/verify`'s Playwright recipe against
`npx expo start --web` - both calculator routes show the damage range, KO
breakdown, and HP bar correctly; a status-move selection degrades
gracefully (both sections correctly absent, no crash). Chromium wasn't
actually cached at the version `apps/mobile:verify`'s doc expected (CLI
reported 1.66.0, binary cache only held rev 1255/matching ~1.63); `npx
playwright install chromium` re-downloaded the matching rev 1259 pair
(~440MB) without issue - worth knowing the cached-version shortcut can go
stale, not a blocker when it does.

**Found, not fixed (pre-existing, unrelated to this change)**: on the
team-context calculator route, the attacker/defender Dropdowns always show
placeholder "Select…" on initial load even though `membersWithMoves[0]`
should auto-populate per `useState(() => membersWithMoves[0]?.index ?? null)`
- team member data loads asynchronously after that initial state read, and
nothing resyncs it once the data arrives. Cosmetic only (the dropdowns do
contain the real options once manually opened), but means that screen's own
intended zero-click default experience silently doesn't work. Not
addressed this session - flagged for a future pass.

## 52. Calculator: screens, spread-move reduction, burn's damage halving, exact crit rule

Follow-up to §51 the same session: asked which of the Calculator's
remaining unmodeled mechanics were actually hard, having just scoped KO%
to stateless-only. Answer split cleanly into three buckets - pure stateless
formula additions (cheap), ongoing case-by-case ability work (Mega
abilities, not attempted here), and genuinely blocked items needing the
same battle-state concept §51 deferred (weather/status residual damage,
Weakness Policy's auto-trigger). Implemented the first bucket's four items.
Also surfaced in that discussion: Z-moves are a Gen 7-only mechanic and
don't exist in this project's Gen 9 Regulation M-D format at all - dropped
from the Calculator's caveat text rather than left as a phantom unmodeled
item.

**`packages/rules-engine`**: `damageCalculator.ts` gained four
`DamageCalculatorOptions` fields - `screens` (`"none"|"reflect"|
"light-screen"|"aurora-veil"`, mutually exclusive - a real defending side
can't have more than one up at once), `isSpreadMove`, `isAttackerBurned` -
plus no new option for the crit-rule fix (it changes existing stat-stage
handling, not a new input). Screens use the doubles-format 2732/4096
multiplier (≈0.667), not the singles-format 0.5x most calculators default
to, matching this project's Regulation M-D doubles format (§9); critical
hits ignore screens entirely, per the real mechanic. Spread-move reduction
is a flat 0.75x power cut. Burn halves physical damage only (Guts'
exception isn't modeled - no `AbilityEffectSchema` kind exists for it).
The exact crit rule now clamps stat stages before applying them: a crit
uses `Math.max(0, attackerStage)` and `Math.min(0, defenderStage)` -
ignoring stage changes unfavorable to the attacker while still honoring
ones that favor them (a boosted attacker Attack, or an already-lowered
defender Defense, both still apply normally under a crit). +11 tests
(screens × crit interaction, spread, burn-by-category, and all four
crit/stat-stage interaction cases); baseline now 192 (was 181).

**`apps/mobile`**: `FieldConditionsCard.tsx` gained a "Screens (defender's
side)" `ChipRow` and two new boolean toggles ("Spread move (hit 2+
targets)", "Attacker burned") alongside the existing Critical hit toggle -
both calculator routes thread the new state through to `getDamage`/
`getRolls` via a shared `damageOptions` object (replacing the inline
options literal duplicated at each call site). `CalculatorCaveat.tsx`
updated: moved these four out of "still unmodeled" into a new sentence
describing them as manual toggles, and dropped Z-moves from the unmodeled
list per the Gen 9 finding above.

**Verified**: `pnpm -r build/typecheck/test` green (192 tests). UI
click-tested live against the already-running `expo start --web` session -
baseline (85-100 damage) → Reflect alone (56-67) → + Spread move (42-50) →
+ Burned (21-25), each toggle visibly compounding the reduction, KO
breakdown and remaining-HP% updating correctly at each step, zero console
errors. Confirmed the Screens `ChipRow` is select-one-of-four (clicking an
already-selected chip again doesn't deselect it - matches the existing
Weather/Terrain `ChipRow`s' behavior exactly, not a new inconsistency);
return to baseline requires clicking its own "None" option, which was
confirmed to restore the exact original 85-100 result.

## 53. Roadmap Phase G (started): dex pipeline formalized into detect/diff/report/apply

§41's Phase G asked to formalize the existing dev-time scrapers into a
detect -> diff -> report -> apply workflow plus a manually-triggered
accuracy audit. Scoped with the user before writing code (two decisions,
both the recommended option): pilot the new workflow on the dex pipeline
only (Pokemon/forms/abilities/moves/learnsets - the biggest and highest-
risk one, whose own comments already flagged blind-overwrite risk and
manual ability-effect re-patching); leave items/ladder-usage/tournament-
usage on their existing blind-overwrite scrape+merge scripts for now,
noted below as the follow-up. The "accuracy audit" is just the new
detect+diff+report chain stopped before apply - no separate audit script
exists or is needed.

**What existed before this entry**: `scrapeChampionsDex.ts` (detect -
fetches the live dex, writes `scripts/output/scraped-batch.json`) and
`mergeScrapedBatch.ts` (apply - regenerates
`pokemon/pokemonForms/abilities/moves/learnsets.ts` from that file)
already existed, but nothing sat between them - `mergeScrapedBatch.ts`
fully replaces all 5 fixture files unconditionally, with no visibility
into what actually changed since the last commit before doing so.

**New**: `packages/data/scripts/diffDexScrape.ts` (diff + report). Reads
the same `scraped-batch.json` detect already produces, compares it
field-by-field against the currently-committed fixtures (species
added/removed/changed - dexNumber, types, baseStats, ability set, base-
form learnset moveset, and per-Mega-form types/baseStats/ability set;
global move added/removed/changed - type/category/power/accuracy/pp;
global ability added/renamed), and writes a human-readable Markdown
report to `scripts/output/dex-diff-report.md` (also printed to stdout).
Read-only: never touches `src/fixtures/` or the scrape output itself.
Deliberately excludes `AbilityEffect` mechanics and `Move.effectText`/
`makesContact` from the diff - those are hand-modeled/hand-reapplied
post-scrape (`KNOWN_ABILITY_EFFECTS` in `mergeScrapedBatch.ts`, plus the
separate `merge:scraped-moves`/`add:move-contact-flag` steps), not
sourced from this scrape at all, so diffing them would just be noise.
"Removed species/moves" is only meaningful for a full-dex scrape batch
(today's default) - the report says so explicitly.

New `package.json` scripts: `diff:dex-scrape` (runs the above against the
existing scrape output) and `audit:dex-accuracy` (chains
`scrape:champions-dex` -> `diff:dex-scrape` - this chain *is* the spec's
manually-triggered accuracy audit). `scrapeChampionsDex.ts` and
`mergeScrapedBatch.ts` each gained a one-line comment naming their place
in the 4-stage pipeline, pointing at `diffDexScrape.ts` for the stage(s)
they don't implement themselves.

**Verified**: ran a real live `scrape:champions-dex` (254/254 species,
confirms Serebii's Champions dex hasn't changed since the last commit),
then `diff:dex-scrape` against it - clean 0/0/0/0/0/0/0/0 report,
confirming no false positives against real data. To confirm true
positives too, temporarily hand-edited one committed stat
(`pokemonForms.ts`'s Abomasnow base-form attack, 92 -> 97) and reran the
diff: it correctly reported exactly one changed species with
`baseStats: attack 97 -> 92` (committed-before -> scraped-after, the
right direction), then the edit was reverted and a final rerun confirmed
a clean report again. `pnpm -r build/typecheck/test` still green (192
tests, unchanged - this work only touches dev-time scripts excluded from
the package's own `tsconfig.json` "include", same as the scripts it sits
alongside).

**Not done this session (follow-up)**: items/ladder-usage/tournament-
usage still use their original blind-overwrite scrape+merge scripts, not
yet migrated to this pattern. `diffDexScrape.ts`'s comparison logic isn't
factored into a reusable generic diff engine - if/when the other three
pipelines get migrated, decide then whether to extract one or let each
pipeline keep its own (the fixture shapes differ enough - e.g. items have
no per-form split - that forcing a shared engine prematurely could cost
more than it saves). Migrated in §54, same session as this entry - that
decision landed on "let each pipeline keep its own," not a shared engine.

## 54. Roadmap Phase G (finished): items/moves/ladder/tournament pipelines migrated

Follow-up to §53 the same session - migrated the remaining three
pipelines to the same detect -> diff -> report -> apply shape, closing
out Phase G. Each got its own diff script rather than a shared engine
(the deferred decision from §53): the four fixture shapes differ enough
(items have no per-form split; moves-effect-text only ever touches one
field matched by name; ladder/tournament usage are nested per-category
percentage structures) that a forced-common engine would have cost more
to generalize than it saved.

**New**: `diffItemsScrape.ts` (items pipeline) diffs scraped vs. committed
`ITEM_FIXTURE` on name/effectText/section, same field-exclusion reasoning
as the dex diff (`ItemEffect` is hand-modeled, excluded); mirrors
`mergeScrapedItems.ts`'s own `MANUAL_SUPPLEMENT` skip-list
(Heatranite/Latiasite/Latiosite/Tatsugirinite) so those 4 known-absent-
from-the-page Mega Stones don't show up as spuriously "removed" every
run. `diffMovesEffectText.ts` (moves-effect-text pipeline) diffs only the
one field this pipeline touches, and specifically promotes "a
`MOVE_FIXTURE` entry with no name match in the scrape" to its own flagged
section - that's not a content diff, it's the exact condition
`mergeScrapedMoves.ts` already hard-throws on, so the report surfaces it
before a human runs the real apply step to find out the hard way.

`diffLadderUsage.ts` and `diffTournamentUsage.ts` (ladder/tournament
usage pipelines) deliberately do NOT diff field-by-field like the other
three - both fixtures are intentionally-stale bundled baselines with
their own live daily/weekly on-device refresh (§37/§38), so every
individual usage percentage differing between pulls is the expected
normal case, not a signal; diffing them would be pure noise on every
single run. Instead both report structurally: season/tournament-name
change, entry/player/team count deltas, newly-ranked and dropped-from-
ranking Pokemon lists, and Pokemon dropped during name-mapping (the
existing regional/gender-form gap, §36). A different tournamentName
specifically is flagged as the *expected* outcome whenever a bigger
tournament completes (`pickCurrentTournament`'s own selection rule), not
treated as a regression.

New `package.json` scripts, one triplet per pipeline following §53's
naming: `diff:items-scrape`/`audit:items-accuracy`,
`diff:moves-effect-text`/`audit:moves-accuracy`,
`diff:ladder-usage`/`audit:ladder-accuracy`,
`diff:tournament-usage`/`audit:tournament-accuracy`. Each pipeline's
detect/apply scripts (`scrapeChampionsItems/Moves.ts`,
`mergeScrapedItems/Moves.ts`, `fetchLadderUsage.ts`/`mergeLadderUsage.ts`,
`fetchTournamentUsage.ts`/`mergeTournamentUsage.ts`) gained the same one-
line stage-pointer comment the dex pipeline's scripts got in §53.

**Verified**: all four new scripts typecheck clean (`tsc --noEmit` run
manually against each, same as §53 - `scripts/` is excluded from the
package's own `tsconfig.json` "include", so this isn't covered by
`pnpm -r run typecheck`). Ran each against its existing cached scrape/
fetch output: items (173 scraped + 4 known-supplemental = 177 committed,
clean 0/0/0 diff), moves-effect-text (522 scraped vs 520 committed, 0
unmatched/0 changed, 2 scraped-but-unused - informational only), ladder
usage (88/88 entries, season/#1-most-used both unchanged, 0 structural
drift), tournament usage (same tournament, 152/152 players, 47/47
ranked, 0 structural drift) - all clean, as expected since nothing in
the committed fixtures has changed since they were sourced. Confirmed
true-positive detection too (not just a script that always reports
clean): temporarily edited committed Leftovers `effectText` (1/16 ->
1/8), reran `diff:items-scrape`, got back exactly the one expected
changed-item line, then reverted and reran to confirm a clean report
again - same temporarily-edit-revert-reverify method §53 used for the
dex diff's Abomasnow test. `pnpm -r build/typecheck/test` still green
(192 tests, unchanged - all of this session's work is dev-time scripts
outside that pipeline's scope).

Phase G is now complete per the original roadmap item (§41): every
scrape pipeline has a diff/report step ahead of its apply step, and
`audit:*-accuracy` across all four is the spec's manually-triggered
accuracy audit - still no scheduler, per the roadmap's explicit bias
against infrastructure the backlog doesn't need.

## 55. Roadmap Phase H: responsive desktop layout for nested/detail routes

§41/§42's Phase A built a responsive nav shell (`AppShell.tsx`: bottom
tabs below 768px, left sidebar at/above it) but deliberately scoped it to
only the 5 primary destinations - every nested/detail route (team sub-
screens, Pokedex/Meta detail pages, the Calculator's team-context route)
stayed a plain full-screen stack push with zero width-conditional logic
at all, confirmed unchanged by a fresh survey this session (grepped for
`useWindowDimensions`/`Dimensions.get`/`768`/`Platform.OS`/`AppShell`
imports across every route file - 10 hits, all empty).

Surfaced two real design forks before writing code, both resolved by the
user: (1) keep these routes' existing back-arrow stack-push navigation
exactly as-is rather than also wrapping them in `AppShell`'s sidebar -
two navigation affordances at once (sidebar + back arrow) would be a
bigger nav-model change than a layout phase warrants; (2) treat all 10
flagged routes with a shared baseline fix, then spend extra polish on
the worst 2-3 offenders rather than doing a deep rebuild of all 10.

**New**: `apps/mobile/src/components/ResponsiveScreen.tsx` - a no-op
passthrough below `AppShell.tsx`'s now-exported `DESKTOP_BREAKPOINT`
(768), and a centered `maxWidth`-capped box at/above it. Deliberately a
lighter-weight sibling to `AppShell`, not a reuse of it - these routes
keep their native stack-push header exactly as before; only the screen
body gets capped/centered. Applied to all 10 flagged routes (`team/
[teamId]/index.tsx`, `analysis.tsx`, `battles.tsx`, `versions.tsx`,
`calculator.tsx`, `member/[memberIndex].tsx`; `pokedex/[pokemonId].tsx`;
`meta/[pokemonId].tsx`; `meta/tournaments/[pokemonId].tsx`;
`mechanics.tsx`), each with its own `maxWidth` (720-900, picked per
screen's actual content - e.g. 880 for `analysis.tsx` so its 18-column
type matrix fits without the inner horizontal scroll it already has).

**Polish tier** (the 2-3 worst offenders, beyond just width-capping):
`member/[memberIndex].tsx`'s 6 stat-point sliders reflow into a 2-column
grid (`isDesktop && styles.statBlockDesktop`, `width: "48%"`) instead of
one long stacked column; `meta/[pokemonId].tsx` and `meta/tournaments/
[pokemonId].tsx`'s 4 usage-breakdown sections (Moves/Items/Abilities/
Natures or Teammates) reflow into a 2x2 grid the same way. Both use the
same `width >= DESKTOP_BREAKPOINT` check as `AppShell` itself, imported
directly rather than duplicating the constant a third time.

**Verified**: `pnpm -r build/typecheck/test` green (192 tests,
unchanged - this is all `apps/mobile` UI). Live-verified via
`apps/mobile:verify`'s Playwright recipe against `npx expo start --web`:
desktop (1280x800) confirmed capped/centered content with the expected
margins on every one of the 10 routes (pixel math matched each file's
chosen `maxWidth` almost exactly), the member editor's 2x3 stat grid,
and both Meta pages' 2x2 usage grid; mobile (390x844) confirmed every
route renders pixel-equivalent to its pre-change single-column full-
width layout (the no-op case); a 767-vs-768px boundary probe showed no
jarring jump right at the threshold; zero console errors across ~15
page loads. Also confirmed two pre-existing, unrelated-to-this-session
rough edges noticed along the way (not fixed, not regressions): the
team-context Calculator's known "Select…" placeholder bug (§51) is
still present, and `UsageRow`'s fixed-width percent column wraps 3-
decimal tournament percentages (e.g. "36.842%") onto two lines at both
mobile and desktop widths - neither is new, both predate this session's
`ResponsiveScreen` wrapper.

**Not done this session**: the §41 roadmap line also named revisiting
the §6 trademark/licensing gate before any distribution beyond personal
use - the user scoped this session to the layout work only; that gate
is still open.

## 56. Mechanics Reference content pass: real game knowledge over app-feature restatement

The user flagged a real problem with `src/state/mechanicsReference.ts`'s
content, citing the old `modeled-megas` entry ("85 Mega Stones, each
mapped to exactly one Mega form... equipping auto-switches form/stats/
ability") as the example: a reference screen meant to teach the *game*
shouldn't be restating what this *app's own UI* does, since that has
zero standalone value once you're not looking at the app. Also asked
for two specific pieces of real content: a move priority bracket list
(not just "this isn't modeled"), and how critical hits interact with
stat boosts/drops.

**Removed**: `modeled-megas` (the flagged entry) and rewrote
`modeled-damage-modifiers` (renamed `modifier-stacking-order`), which
had the identical problem - it named `calculateDamage (packages/rules-
engine)` and described code call order, not game knowledge, despite
superficially being about a real mechanic (modifier stacking). Left
`modeled-abilities`/`modeled-items` alone - judgment call, flagged to
the user rather than silently also pruning them, since they at least
name real abilities/items (Levitate, Choice items, ...) rather than
being pure app-trivia like the Mega Stone entry.

**Added**, each checked against a primary/semi-primary source this
session rather than asserted from training-data memory (standing
discipline, CLAUDE.md):
- A full move priority bracket list (+5 down to -7, ~45 moves) - cross-
  verified against two independent reference sites (an initial fetch
  was missing the entire +1 bracket, the most commonly-used one in
  doubles - caught by cross-checking a second source rather than
  trusting the first), then checked against Regulation M-D's own
  documented 7-move changelist (pokemon-zone.com / gamewith.ai), which
  doesn't touch priority - tier "corroborated" on that basis, same
  methodology this file already used for the Fire/burn and Electric/
  paralysis status-immunity entries.
- Expanded the existing Grass/powder-immunity entry with the full move
  list (Spore, Sleep Powder, Stun Spore, Poison Powder, Cotton Spore,
  Rage Powder) plus the Overcoat/Safety Goggles cross-reference,
  upgraded from "unverified" to "corroborated" - same changelist check
  found it unmentioned as altered.
- A new crit-vs-stat-stages entry explaining the real rule this app's
  own Damage Calculator already implements (§52): a crit ignores stat
  changes working against the attacker (a lowered attacking stat, a
  raised defending stat) but still applies ones favoring it, and also
  bypasses screens entirely - tier "modeled" since it's literally what
  `calculateDamage` computes, verified by reading that code directly
  rather than assumed.
- Replaced the removed Mega Stone entry with an actual Mega-Evolution
  battle rule: a team may Mega Evolve only one Pokémon per battle -
  confirmed via champteams.gg's Regulation M-D rules page, flagged as
  single-sourced (not independently cross-corroborated against a second
  site, unlike the priority/powder entries above).

**Verified**: `pnpm -r build/typecheck/test` green (192 tests,
unchanged). Live-verified via `apps/mobile:verify`'s Playwright recipe
against the already-running `expo start --web` session - searched
"priority"/"mega"/"crit"/"powder" on the Mechanics Reference screen,
confirmed each new/changed entry renders correctly (the priority
list's `\n`-separated brackets render as actual line breaks, not a
run-on paragraph), confirmed the old Mega Stone entry no longer
appears anywhere, and confirmed the tier badges show the expected
"Corroborated"/"Modeled in this app" labels. Zero console errors.

## 57. UI batch: Pokédex filters, type icons, Calculator fixes, Nature grid, Mechanics Reference nav/pruning (implemented)

Seven items from a single user request, each independently scoped and
verified. §56's deferred judgment call on `modeled-abilities`/
`modeled-items` is resolved here too, by the user's own stated rule
("if it is not a direct battle mechanic in-game then prune it").

**Pokédex filters** (`app/pokedex/index.tsx`): the three `ChipRow`
sections (Type: 18 options, Mega availability, Sort by: 4 options) -
each a horizontal scroll-of-chips - are now three `Dropdown` buttons in
one row (`styles.filterRow`, `flexDirection: "row"`, each item
`flex: 1`). The Type dropdown also gained `getAccentColor`/`getIcon`
(color swatch + type icon per option, see below).

**Type color-coding**: audited every screen that displays a type
(`TYPE_COLORS` usages) - already color-coded everywhere except one
apparent gap, `MoveInfoButton`'s subtitle. On inspection that "gap"
is actually fine as-is: the subtitle text sits on the card header's
own `TYPE_COLORS`-tinted background, so the type identity is already
conveyed by color; no change made.

**Type icons** (new): sourced from `github.com/partywhale/pokemon-
type-icons` - confirmed MIT-licensed (read the LICENSE/README
directly, no attribution required) via `gh`/`WebFetch`, 18 SVGs
matching this project's type ids exactly, modeled on the BDSP/Legends
Arceus/Scarlet-Violet in-game icon style. Rather than add a runtime
SVG-rendering dependency (this app renders every other icon as a
static `Image` require(), no SVG library in use anywhere), a new
dev-only script (`apps/mobile/scripts/downloadTypeIcons.ts`, mirrors
`downloadItemSprites.ts`'s pattern) downloads each SVG and rasterizes
it to a 48×48 PNG via a new `sharp` devDependency, then generates
`src/constants/typeIcons.ts` (`TYPE_ICON_SPRITES`, same static-
require()-per-entry shape as `ITEM_ICON_SPRITES`/`POKEMON_ICON_SPRITES`,
for Metro's bundler). Wired into `TypeBadgeRow` (icon + color pill
together) and into every `Dropdown` that already showed a type via
`getAccentColor` alone (move pickers in both Calculators and the
Editor, the Pokédex Type filter) - species/form pickers were left
alone since their icon slot is already occupied by the Pokémon's own
sprite.

**Calculator move list reordering**: both Calculators' move pickers
were flat-alphabetical (`MOVE_FIXTURE`'s own order); the Editor's
picker was already grouped by type (Normal-first, via
`ALL_POKEMON_TYPES`). Extracted that grouping into a new shared
constant, `src/constants/moveTypeOrder.ts` (`MOVE_TYPE_GROUP_ORDER`),
used by all three move pickers (Editor, standalone Calculator, and the
new manual-attacker picker below) instead of only the Editor computing
it locally. No egg-move section was found anywhere in the UI during
this - the "egg moves at the bottom" the user described was most
likely just the alphabetically-last moves in the old flat sort,
not a real separate section (confirmed: no code path builds one).

**Calculator attacker selection bug, found and fixed**: the team-
scoped Calculator (`app/team/[teamId]/calculator.tsx`) let the
*defender* toggle between "another team member" and "manual build"
(any of the 254 species, searchable), but the *attacker* was hard-
restricted to the current team's own members with moves set - no
manual option at all. This is almost certainly what the user hit
("can't find Regigigas") if their team didn't already include it.
Added a matching `attackerMode` team/manual toggle, a
`manualAttackerBuild` state + `handleManualAttackerChange` (mirrors
the standalone Calculator's move-reset-on-species-change logic), and a
manual-mode move dropdown sourced from the chosen form's own learnset
(grouped by type per above). Also relaxed the screen's old all-or-
nothing guard (`membersWithMoves.length === 0` blocked the *entire*
screen, including the defender's always-available manual mode) -
`attackerMode` now defaults to `"manual"` when the team has no
moveset-complete members yet, instead of showing an empty picker.
Live-verified (Playwright): switched the attacker to manual, searched
"Regigigas", confirmed it resolves (it was already present in
`POKEMON_FIXTURE` and `ManualPokemonFields`' own species dropdown was
never actually restricted - the bug was specifically the team-scoped
screen's missing toggle, not the species data or search logic).

**Calculator stat allocation parity**: `ManualPokemonFields` (shared
by both Calculators) only had ± stepper buttons per stat; the Editor
additionally had a `Slider` and a computed-final-stat readout
(`calculateStats`). Ported both into `ManualPokemonFields` directly,
so both Calculators get them for free - no screen-specific duplication
needed since it's already the one shared component.

**Nature grid stat order** (`src/components/NatureGrid.tsx`): the
grid's per-axis stat order (Atk/Def/Spe/SpA/SpD) was implemented
against the generic, long-established mainline nature-grid convention
(§17), never against a screenshot of the actual Champions UI
specifically for axis orientation/order. A first pass, based on an
abstract multiple-choice answer, incorrectly transposed the row/column
*meaning* (swapped to rows=decreased/columns=increased) while leaving
the stat order unchanged - wrong on both counts, caught immediately
when the user gave a precise concrete description of the real grid
(top axis columns all "down", vertical axis rows all "up", ordered
Atk/Def/SpAtk/SpDef/Speed with Speed last). Corrected to: rows =
increased (matching the *original*, pre-this-session code - only the
stat order was ever actually wrong), columns = decreased, axis order
Atk/Def/SpA/SpD/Spe. `GRID_IDS` was rebuilt by hand against the real
25-nature stat-pair table for this corrected order (not mechanically
transposed from the wrong version) and spot-checked against several
well-known nature identities (Adamant = +Atk/-SpA, Modest = +SpA/-Atk,
Jolly = +Spe/-SpA, ...) before shipping. Lesson for next time: when a
multiple-choice clarifying question is itself a guess at the shape of
the problem, a wrong "yes" to it can be worse than not asking -
asking for (or waiting for) a concrete, literal description of the
real UI would have gotten this right on the first pass.

**Mechanics Reference nav + pruning**: added as a 6th `AppShell`
destination (`/mechanics`, tab bar / sidebar) instead of being
reachable only via two in-context text links (Calculator, Analysis
screen - both left in place, now redundant-but-harmless shortcuts).
`mechanics.tsx` now wraps in `AppShell` instead of bare
`ResponsiveScreen`, matching the other 5 primary screens' convention.
Separately, resolved §56's deferred question: pruned `modeled-
abilities`/`modeled-items` (pure app-coverage-percentage trivia, no
game knowledge) plus two more of the same kind found during this pass
(`stat-stages-manual`, `priority-unmodeled` - the latter fully
redundant with the real `priority-brackets` entry anyway). Reframed
rather than pruned the several entries that buried a real mechanic
under "this app doesn't model X yet" framing (weather/terrain power
boosts, the modifier-stacking-order and crit-vs-stages rules, the
doubles roster-scope rule, spread-move damage reduction, redirection)
- each now leads with the actual game mechanic as its title, with any
honest "not modeled here" caveat kept as a secondary note rather than
deleted outright, preserving the file's standing "flag what's
unverified" discipline. Net: 21 entries → 17, all genuine battle
mechanics.

**Verified**: `pnpm -r build/typecheck/test` green, 192 tests
unchanged (no test coverage touches any of these screens directly).
Full `apps/mobile:verify` Playwright pass against a real `expo start
--web` session: Pokédex filters confirmed on one row with working
Type-dropdown search/select; Mechanics confirmed reachable via the tab
bar and loading the right route; standalone Calculator's move dropdown
confirmed grouped with a "Normal" header; `ManualPokemonFields`
sliders and computed-stat text (`sliderCount: 12`, one pair per stat
across attacker+defender) confirmed present; team-scoped Calculator's
Source toggle confirmed on both Attacker and Defender, and the
Regigigas manual-search repro confirmed fixed end-to-end; the Nature
grid confirmed rendering all 25 alignments with the new "Rows lower a
stat 10%, columns raise a stat 10%" caption and no crash. Zero console
errors throughout. Screenshots additionally eyeballed (not just DOM
assertions): type icons render as real glyphs next to move names and
Pokédex type badges, not broken-image placeholders.

**Deferred, not forgotten** (raised in the same conversation, out of
scope for this batch by explicit agreement):
- A true "AI generates a whole team from scratch" capability. The
  existing assistant (§48) can only propose edits to an *existing*
  team's slots via `propose_team_edit`, which replaces members by
  index and has no hard limit on how many slots one proposal can
  touch - so a from-scratch 6-slot build is architecturally reachable
  without new backend plumbing, but has never been tested and needs
  its own prompt/testing pass, not a bolt-on to this batch.
- Moving `apps/server` off the §44 Cloudflare quick-tunnel onto a real
  always-on host (Azure Container Apps/Functions, per §2's tentative
  hosting row) so the AI assistant works from a phone without the
  dev PC running. Billable/infra work, deliberately scoped separately.

## 58. "Elemental Pokédex" visual redesign started: My Teams pilot (implemented)

A design brief (`UI_Design/Elemental_Pokedex_UI_Design_Guide.pdf` +
`Elemental_Pokedex_Header_Artwork.zip`, both user-supplied, not committed)
specifies a dark navy/violet "Elemental Pokédex" visual redesign: neutral
charcoal/navy surfaces, type-tinted cards, illustrated scenic headers with
a Pokémon portrait overlay per screen, and a shared component system
(ScreenHeader, Button, StatusBadge, EmptyState, etc.), applied screen by
screen. Per the brief's own instruction and this repo's "build
incrementally" rule, the first pass piloted the full treatment on **My
Teams only**, with one piece of shared foundation (the bottom nav/sidebar)
applied app-wide immediately.

**Why My Teams only, not a global token swap**: `src/constants/theme.ts`
(the existing light "Red/White, Victory Road" palette) is imported by all
31 component/screen files - every background/text color in the app
already traces back to it or to the type/move/effectiveness domain
palettes (verified: zero hardcoded hex literals anywhere else). Swapping
its values in place would have re-skinned all 6 top-level screens and
every nested route at once, including several Text styles that rely on
React Native's implicit black default color (no explicit `color:` set,
e.g. `team/[teamId]/analysis.tsx`'s `sectionTitle`/`cellText`) - those
would have gone invisible against a dark background. Rather than audit
every screen's text-color coverage in one pass, the new palette lives in
a parallel module, `src/constants/elementalTheme.ts`, imported only by
new/migrated code. `theme.ts` is untouched and still backs the other 5
screens' content exactly as before.

**What's shared/global now**: `AppShell.tsx`'s tab bar (mobile) and
sidebar (desktop) - the nav chrome itself, not the screens it wraps - now
render in the dark elemental palette with a small custom icon per
destination (`NavIcon.tsx`, one glyph per tab: overlapping circles for
Teams, a Poké Ball silhouette for Pokédex, a 2x2 grid for Calculator, a
sparkle for AI Assistant, ascending bars for Meta, equal-height pillars
for Mechanics). `AppShell` also gained an optional `header` prop so a
migrated screen can swap the plain text title row for its own illustrated
`ScreenHeader`; unset, the other 5 screens keep their existing plain title
exactly as before. Net visual result until the remaining screens are
migrated: a dark nav dock under light content - an intentional interim
state, not a bug.

**What's new for My Teams specifically**: `ScreenHeader.tsx` (illustrated
banner: the `teams-sunset` scene + existing Charizard official-artwork
asset layered on the right + a scrim + live title text, never baked into
the image), `Button.tsx` and `EmptyState.tsx` primitives, and
`OverflowMenu.tsx` (a small anchored action sheet - replaces `TeamCard`'s
old inline "Delete" text link with a "⋯" trigger per the brief's "move
destructive actions into a labelled overflow menu" direction; the actual
confirm-before-delete flow in `app/index.tsx` is unchanged). `TeamCard`'s
6-slot roster strip is now type-tinted: each filled slot's background
blends the member's primary type color into the navy background at low
opacity (`elementalTheme.ts`'s `muteWithNavy` helper) rather than a flat
neutral fill, per the brief's "derive muted surfaces by blending with
navy, not opaque bright fills" rule. `ValidityBadge` (used only by
`TeamCard`) was recolored to the new success/warning/danger tokens, with
dark text on these lighter semantic fills for contrast (the old palette's
darker semantic colors read fine with white text; these lighter ones
don't).

**Known gap, not silently resolved**: the brief calls for Inter/Manrope
type, a real `expo-linear-gradient` scrim, and a vector icon set
(`@expo/vector-icons`). None are installed - every `pnpm add`/`pnpm
install` attempt in this environment (~25 attempts) failed mid-link with
`EPERM`/`ENOENT` renaming files under `node_modules`, most often (but not
exclusively) metro-related or native-module packages, even after the user
added Windows Defender exclusions for both the repo folder and
`E:\.pnpm-store`. `apps/mobile/package.json`/`pnpm-lock.yaml` were left
exactly as they were before this investigation (reverted via `git
checkout`) rather than merged half-installed. Until the install blocker is
resolved, `ScreenHeader`'s scrim is approximated with seven adjacent
(non-overlapping - overlapping bands were tried first and produced a
visible seam) semi-transparent views stepping from 0.82 to 0.06 opacity,
and all new text uses the system font. Both are isolated behind their
current component APIs (`ScreenHeader`'s props, `NavIcon`'s `destination`+
`color`) so swapping in the real libraries later won't require touching
call sites.

**Verified**: `pnpm -r build/typecheck/test` green, 192 tests unchanged
(no test coverage touches presentation). Full `apps/mobile:verify`
Playwright pass against a real `expo start --web` session: bundle fetch
clean (no `UnableToResolveError`, all new symbols present), My Teams
screenshot-checked on mobile viewport (header art + scrim + Charizard
overlay + type-tinted roster + overflow menu all rendering correctly,
zero console errors) and desktop viewport (sidebar with icons, full-width
header crop), the overflow menu's "Delete team" action sheet opens on tap,
and the Pokédex screen confirmed still rendering its original light
content under the new dark nav bar with no regression.

## 59. Elemental Pokédex redesign: remaining 5 screens migrated (implemented)

Finished rolling out §58's redesign to the other 5 top-level screens
(Pokédex, Calculator, AI Assistant, Meta - both its Ladder and Tournaments
views - and Mechanics): each now gets its own illustrated `ScreenHeader`
(forest/Venusaur, lake/Azumarill, moonlit forest/Gengar, amber arena/
Lucario, turquoise ruins/Metagross) and the screen's own container/card/
text styling migrated to `elementalColors`, following the same "screen-
owned markup migrates, deeply-shared sub-components don't" rule §58
established for My Teams.

**A real bug found during verification, not just a style nit**: `Dropdown`
and `ChipRow`'s own label/note text uses `colors.textPrimary` (a dark color
meant for a light background) with no background of their own - fine when
embedded in a light screen, but on Pokédex's migrated filter row ("Type"/
"Mega"/"Sort by" sit directly on the new dark background with no card
underneath) the labels rendered nearly invisible. Confirmed via a zoomed
screenshot before fixing. Fix: both components gained an opt-in `theme?:
"light" | "dark"` prop (default `"light"`, so every other call site -
team editor, both calculators, etc. - is pixel-identical to before) with a
small `darkStyles` override sheet; wired `theme="dark"` at the 5 call
sites that sit directly on a migrated dark background (Pokédex's 3 filter
Dropdowns, Assistant's team-picker Dropdown, Mechanics' category ChipRow).

**Calculator needed a different split than planned**: the original plan
was "migrate the screen's own card wrapper, leave shared sub-components
alone," but `ManualPokemonFields`/`StatStageControls` render several
labels with no explicit text color at all (relying on the parent card
being light for the browser/RN default black to read correctly) - so
making the *card* dark while those children stayed "unmigrated" would have
made their text invisible too, not just inconsistent. Reverted the
Calculator's card/cardTitle styling to the original light `theme.ts`
tokens (confirmed by checking `ManualPokemonFields.tsx`'s `statLabel`/
`statButtonText` and `StatStageControls.tsx` before deciding) - only the
page shell, background, and new `ScreenHeader` are dark. Net look is
"dark shell, light content cards," same pattern already used for
`FieldConditionsCard`/`DamageResultCard` (self-contained light cards that
were always going to float on a dark background regardless, since they're
shared with the out-of-scope team-scoped calculator). Screenshot-confirmed
this reads as intentional, not broken.

**Also fixed**: `mechanics` was the one top-level route in `_layout.tsx`
missing `headerShown: false` (pre-existing inconsistency - the other 5
already had it), which produced a redundant native white header bar
stacked directly above the new illustrated banner. Added it.

**Known, accepted cosmetic gaps** (not fixed, not hidden):
- `Dropdown`'s trigger pill and `Chip`'s unselected/selected fills are
  still the old light theme's colors even in `theme="dark"` mode (only
  the surrounding label/sheet text was fixed) - reads as a light pill
  floating on a dark page rather than a fully dark control. Revisit once
  this is worth its own pass.
- `Chip`'s selected state uses `colors.primary` (the old app's Pokéball
  red, `#CC1E2C`) regardless of surrounding theme, since `Chip.tsx` is
  shared with light-theme screens too - visibly clashes with the new
  violet primary on Mechanics' category filter and would need its own
  `theme` prop to fix without touching unmigrated screens.
- Calculator's `ChipRow`/`Dropdown` instances (Load popular build, Move,
  Metronome) are intentionally left on `theme="light"` per the card revert
  above - correct, not a bug, but means Calculator is visually the least
  "fully redone" of the 6 screens.

**Verified**: `pnpm -r build/typecheck/test` green, 192 tests unchanged.
Full `apps/mobile:verify` Playwright pass: bundle fetch clean, zero
console errors across all 6 screens (My Teams, Pokédex, Calculator,
Assistant, Meta ladder, Meta tournaments, Mechanics). Screenshot-verified
each one individually, including a before/after of the Dropdown-label fix
and the Mechanics double-header fix.

## 60. Elemental Pokédex redesign: all 9 nested/detail routes migrated (implemented)

Finished the redesign on every remaining screen: `pokedex/[pokemonId]`,
`team/[teamId]/{index,member/[memberIndex],analysis,calculator,versions,
battles}`, and `meta/{[pokemonId],tournaments/[pokemonId]}`. After this,
every route in the app is on the Elemental Pokédex theme - no screen is
left on the old light palette except the shared sub-components that
deliberately keep their own light card (see §59's Calculator note; same
pattern applies to its team-scoped twin here).

**Two things made global now that weren't before**: `ResponsiveScreen`'s
background (used *only* by these 9 routes, confirmed by grep before
changing it) and a `screenOptions` default on the root `Stack` in
`_layout.tsx` giving every native back-header a dark `headerStyle`/
`headerTintColor` - these routes keep their native back arrow (unlike the
6 primary tabs, which hide it via `headerShown: false` and use `AppShell`
instead), so the native header needed restyling too or it would read as
a light bar dropped onto dark content, the same class of bug the
Mechanics double-header was in §59.

**More colorless-Text bugs found and fixed, same root cause as the
Dropdown bug in §59**: `pokedex/[pokemonId].tsx` (`statLabel`,
`abilityText`, `effectivenessType`, `moveName` all had no `color` at
all) and `team/[teamId]/analysis.tsx` (`sectionTitle`, `labelCellText`,
`cellText` - the exact file §58 used as a hypothetical example of what
*could* break, now actually fixed). `analysis.tsx`'s `coverageMultiplier`
needed a conditional text color, not just a static one: `cellStyle()`'s
"neutral" (1×) background is the page background itself (dark), but every
*other* multiplier's background is a light `effectivenessColors` pastel -
the one case where a single multiplier value needs light text and every
other case needs dark text on the same style. Added a small
`cellTextColor()` helper rather than hardcoding one or the other.

**`NatureGrid` and `SpeedTierChart` were fully converted (not given a
`theme` prop)**, unlike `Dropdown`/`ChipRow`: both have exactly one call
site in the whole app (`member/[memberIndex].tsx` and `analysis.tsx`
respectively, confirmed by grep), and that one call site is in this
migration batch - so there's no remaining light-theme consumer to
preserve, making a straight swap correct rather than leaving dead
"light" styling behind.

**Pokémon Editor** (`member/[memberIndex].tsx`) has the densest
concentration of shared form components sitting directly on the page (5
`Dropdown`s, 1 `ChipRow`, 1 `NatureGrid`, no enclosing card) - all 5
Dropdowns and the ChipRow got `theme="dark"`; `MoveInfoButton` needed
nothing, since its info popover renders its own fully self-contained
light card (own background, own text colors) regardless of the page
behind it, matching the existing `CommonBuildsCard`/`DamageResultCard`/
`FieldConditionsCard` pattern already established in §58/§59.

**Pre-existing, not introduced here**: `meta/[pokemonId]` and
`meta/tournaments/[pokemonId]` have no `Stack.Screen` entry in
`_layout.tsx`, so their native header shows the raw route path
("meta/[pokemonId]") instead of a friendly title - confirmed this predates
this session's changes, not fixed (out of scope for a visual-theme pass).

**Verified**: `pnpm -r build/typecheck/test` green, 192 tests unchanged.
Full `apps/mobile:verify` Playwright pass against a real `expo start
--web` session, navigating with real IDs (not just loading each route
cold): My Teams → Example Team → Analysis/team-Calculator/Versions/
Battles, Example Team → member 0 (Pokémon Editor, scrolled through both
halves), `pokedex/venusaur` (scrolled through the learnset too), and both
`meta/rillaboom` detail pages. Zero console errors across every one.
Screenshot-confirmed the analysis matrix's dark-text-on-pastel and
light-text-on-neutral cells both render correctly, and the Pokémon
Editor's Dropdown/ChipRow/NatureGrid labels are all legible where they
would have gone invisible without the `theme="dark"` wiring.

## 61. Elemental Pokédex redesign: closed the three remaining cosmetic/nav gaps (implemented)

Closed the last three items §59/§60 logged as known gaps.

**`Dropdown`'s trigger pill turned out already fixed**: re-checking
`Dropdown.tsx` found `darkStyles.trigger` (raisedSurface background,
`elementalColors.border` outline) already wired up and applied whenever
`theme="dark"` - it was added in the same §59 commit that *also* logged it
as a known gap in that commit's own write-up, a stale note that never got
corrected. Verified via screenshot (Pokémon Editor's Pokémon/Form/Ability-
unused/Held Item Dropdowns) that the trigger already renders dark, not
light. No code change needed here - just correcting the record.

**`Chip.tsx` did need the fix**: it had zero theme awareness (no prop at
all), unlike `Dropdown`/`ChipRow`. Gave it the same opt-in `theme?: "light"
| "dark"` prop (default `"light"`), with a `darkStyles` sheet: unselected
fill now `elementalColors.raisedSurface` with a `border` outline (matching
`Dropdown`'s trigger treatment) instead of `colors.surface`, and selected
fill now `elementalColors.primary` (violet) instead of the old brand red
`colors.primary`. `ChipRow` forwards its own already-existing `theme` prop
down to each `Chip` it renders (both the `allowNone` chip and the mapped
options) - no new call-site changes needed since `ChipRow`'s 2 dark call
sites (Mechanics' category filter, Pokémon Editor's Ability row) already
had `theme="dark"` set from the §59/§60 work; Calculator's `ChipRow`
instances stay on `theme="light"` untouched, per the existing Calculator
light-card decision. Screenshot-confirmed: Mechanics' "All" category chip
and the Pokémon Editor's selected ability chip are now violet on a dark
pill, not red-on-white.

**Meta detail native titles**: added `Stack.Screen` entries for
`meta/[pokemonId]` ("Ladder Usage") and `meta/tournaments/[pokemonId]`
("Tournament Usage") to `_layout.tsx` - previously missing, so both showed
their raw route path as the native header title. Screenshot-confirmed
against `meta/rillaboom` and `meta/tournaments/rillaboom`.

**Verified**: `pnpm -r build/typecheck/test` green, 192 tests unchanged.
Full `apps/mobile:verify` Playwright pass against a real `expo start --web`
session: bundle fetch clean (no `UnableToResolveError`, `Ladder Usage`/
`Tournament Usage` strings present), zero console errors across Mechanics,
the Pokémon Editor (Example Team → member 0), and both meta detail pages.

## 62. Team import/export (implemented)

The one remaining Phase 2 item from the original brief: JSON + copy/paste
plain-text team export/import. Scoped as "paste-and-parse," not a live
fetch from an external site - most team-sharing sources (Pokémon Showdown,
Pikalytics' own "Export" button, Victory Road, forum/Discord posts) all
read/write the same de facto standard Showdown text format, and several
(Limitless, per §34/§38) have no CORS header anyway, so an in-app live
fetch was never viable. The user pastes whatever text they already have;
the app parses it locally.

**New `packages/rules-engine` modules** (pure, UI-free, following the
existing "pass fixtures in as parameters" convention `teamValidation.ts`
already established rather than importing `@pokemon-champions/data`
directly):
- `teamTextFormat.ts` - `parseShowdownTeamText`/`serializeTeamToShowdownText`
  (tolerant line-based parser: unresolvable species/ability/item/move/Stat
  Alignment names are left unset and reported as a warning string, never
  guessed, same "don't silently resolve a gap" rule as the rest of this
  app) plus `convertEvsToStatPoints`/`convertStatPointsToEvs`.
- `teamJsonFormat.ts` - trivial `JSON.stringify`/`TeamSchema.safeParse`
  wrappers with clear error messages instead of throwing.

**The EV-to-Stat-Point conversion is a documented judgment call, not a
verified fact**: Champions has no official EV support of its own to check
a conversion against (there's no primary source, unlike every other game
mechanic this project has sourced) - `championsbattledata.com`, the one
real Champions-specific data source this project already uses (§36),
publishes Stat Points directly, confirming community tools use Champions'
own notation already and sidestepping the need for a conversion on same-
game sources. The conversion only matters for cross-game-format pastes
(mainline tools' 0-252 EV scale vs. Champions' 0-32/66-total Stat Points).
Implementation: scale each stat proportionally (`ev/252*32`, rounded,
capped at 32), then if the total exceeds 66, repeatedly shave one point
off whatever stat currently holds the most until it fits the budget.
Recorded here rather than asked about mid-session since it's editable
after import (the Pokémon Editor's existing stat slider) and reversible,
not a locked-in architectural choice.

**Name matching** required one real wrinkle: Showdown writes Mega forms as
a suffix (`Absol-Mega`, `Charizard-Mega-Y`) while this project's own
fixture names them with a `Mega` prefix instead (`Mega Absol`, matching the
two-variant naming §18/§23 already established, e.g. `Mega Absol Z`). A
small regex reorders `X-Mega(-Y)?` to `Mega X (Y)` before matching;
everything else is a plain case-insensitive, hyphen-to-space normalized
compare. Regional forms (Alolan/Galarian/etc.) aren't special-cased - none
are seeded in this Reg M-D dex, so there's nothing to verify a convention
against yet; an unmatched name just produces a warning like any other gap.

**Mobile wiring**: new `/import-team` screen (paste box, auto-detects JSON
vs. Showdown text by trying `importTeamFromJson` first and only treating a
`{`/`[`-leading paste as a JSON error, preview list of resolved Pokémon +
warnings, "Add to My Teams" creates the team via a new `importTeam`
context method and jumps straight into its editor so gaps can be fixed
inline) and a new `TeamCard` overflow-menu action, "Export team"
(`/team/[teamId]/export`: a `Chip`-toggled Showdown-text/JSON view in a
selectable `Text` block, with a web-only "Copy to Clipboard" button via
`navigator.clipboard` - native platforms get a "press and hold to select"
hint instead rather than adding a new Clipboard dependency, given the
ongoing `node_modules` install blocker, [[project_pnpm_install_windows_blocker]]).
Both new nested routes got `Stack.Screen` title entries in `_layout.tsx`.

**Verified**: `pnpm -r build/typecheck/test` green (204 tests, +12 new:
`teamTextFormat.test.ts`, `teamJsonFormat.test.ts`). Full `apps/mobile:verify`
Playwright pass against a real `expo start --web` session: pasted a
3-Pokémon sample (one fully valid, one Mega-suffix-named, one entirely
fake) and confirmed the preview correctly resolved 2/6 slots, renamed
`Absol-Mega` to `Mega Absol`, and surfaced 4 distinct warnings for the
unresolvable move/species/item without crashing; imported the team and
confirmed it appeared in My Teams; exported it back out in both formats
and confirmed the Stat Points round-tripped to sensible EV values (e.g. a
32-point stat exported as 252, a 1-point stat as 8); re-pasted the
exported JSON into Import and confirmed a clean, warning-free 2/6
re-resolution (pure id passthrough, no name-matching needed). Zero
console errors throughout.

## 63. UI cohesion pass: real gradients/icons, softer badges, dark Calculator, contextual menus (implemented)

A 10-item visual feedback list from the user, tackled in one pass since
most items are shared-component fixes that cascade to every screen rather
than independent per-screen work. Also resolved the install blocker that
had been blocking real gradients/icons since §58: a PC reboot cleared
whatever was locking files during `pnpm add` (Defender or similar) -
`expo-linear-gradient` and `@expo/vector-icons` installed cleanly in 7.7s
on the first retry, no `EPERM`/`ENOENT`. See
[[project_pnpm_install_windows_blocker]] - worth trying a reboot first in
any future session that hits this again, before the heavier mitigations
that memory already documents.

**Real gradients + shorter, subtler headers**: `ScreenHeader.tsx`'s
7-band stacked-opacity scrim approximation is gone, replaced by two real
`expo-linear-gradient` layers (horizontal title-legibility fade,
vertical bottom fade) plus a flat dimming overlay on the artwork itself.
`HEADER_HEIGHT` dropped from 136 to 92 and the Pokémon overlay shrank
(0.95× → 0.78× header height, 80% opacity) so the banner reads as
chrome with a hint of theming rather than the focal point of the screen.

**Real nav icons + shorter labels**: `NavIcon.tsx`'s hand-drawn `View`
shapes are replaced by `@expo/vector-icons` glyphs (`Ionicons` for
five destinations, `MaterialCommunityIcons`'s dedicated `pokeball` glyph
for Pokédex - a good fit for the app's subject matter). `AppShell.tsx`'s
two longest labels shortened ("My Teams" → "Teams", "AI Assistant" →
"Assistant"); the other four were already short enough.

**Softer type badges**: `TypeBadgeRow` now uses `muteWithNavy`-tinted
backgrounds (the same navy-blend helper `TeamCard`'s roster strip already
used) with the type's own saturated color as the text/icon tint, instead
of an opaque bright fill with white text. No theme prop needed - every
call site sits on a dark background after this session's Calculator
conversion (below), confirmed by grep before changing it.

**Calculator: full dark theme**, closing the one deliberate "light card on
dark shell" exception from §58/§59. `ManualPokemonFields.tsx`,
`StatStageControls.tsx`, `FieldConditionsCard.tsx`, `DamageResultCard.tsx`,
`HpBar.tsx`, and `CalculatorCaveat.tsx` were all fully converted to
`elementalColors` (not given a `theme` prop) - all six are exclusively
used by the two Calculator screens (standalone + team-scoped), confirmed
by grep, so there's no remaining light-theme consumer to preserve, same
precedent as `NatureGrid`/`SpeedTierChart` in §60. Every `Dropdown`/
`ChipRow` instance on both Calculator screens gained `theme="dark"`.

**`CalculatorCaveat` collapsed into summary + expandable detail**: was one
~250-word always-visible paragraph; now a one-line summary with a
tap-to-expand "Show details" link. The full original text is unchanged
and still reachable, just not forced onto the screen by default - matches
this repo's "surface caveats, don't drop them" rule while addressing the
"large blocks of explanatory text" feedback.

**Destructive actions moved into contextual menus**: `team/[teamId]/index.tsx`
had an always-visible filled red "Delete" header button and a filled red
"Remove" pill on every roster row. Both now live behind an `OverflowMenu`
trigger (same component `TeamCard`'s "Delete team"/export actions already
use) - the header's menu holds Duplicate+Delete, each roster row's holds
Remove. Also added an "Export" button to the header action row while already
restructuring it, since the route already existed (`team/[teamId]/export`,
§62) and this was the one team-detail entry point that didn't surface it yet.

**Fixed dark search placeholder contrast**: `mechanics.tsx` and
`pokedex/index.tsx`'s search `TextInput`s had no `placeholderTextColor`,
so the placeholder fell back to a default that read as near-invisible on
their dark `raisedSurface` background - same bug class as the Dropdown
contrast fix in §59. Added `elementalColors.textMuted`.

**Softer card borders / clearer surface hierarchy**: `elementalColors.border`
itself moved from `#303A52` to `#283044` (closer to the surface tones it
divides, reads as a quiet seam rather than a hard outline) - a single
shared-token change that affects every bordered element app-wide. The
three most visually "repeated" card lists (Mechanics' fact cards, team
roster rows, My Teams' `TeamCard`s) additionally dropped their border
entirely, relying on the background/surface shade difference alone -
`memberRowEmpty`'s dashed border stayed (it signals "tap to add," a
functional affordance, not decorative repetition).

**Tightened spacing rhythm**: `Dropdown`/`ChipRow`/`NatureGrid`/
`ManualPokemonFields`/`StatStageControls`'s shared `section` wrapper
(gap between one labeled form field and the next) dropped from
`marginBottom: 16` to `12` uniformly - cascades to every form in the app
(Pokémon Editor, both Calculators, Mechanics/Pokédex filter rows) from
five shared-component edits rather than auditing each screen individually.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged
(no test coverage touches presentation). Full `apps/mobile:verify`
Playwright pass against a real `expo start --web` session: bundle fetch
clean (no `UnableToResolveError`, `LinearGradient`/`pokeball`/`OverflowMenu`
symbols present, byte size grew as expected with the two new
dependencies), zero console errors across My Teams, Pokédex, Calculator,
Mechanics, and team detail. Screenshot-confirmed: real gradient headers at
the new shorter height, softened type badges across Pokédex/team
detail/Calculator, the fully-dark Calculator (Stat Alignment grid, Field
Conditions, Result card, HP bar all legible), the roster/header overflow
menus opening with no red buttons left anywhere, and the Calculator
caveat's collapse/expand both states.

## 64. "Elemental Night" redesign: palette, type badges, Inter font (implemented)

User supplied a fresh, more detailed redesign brief ("Elemental Night")
with 5 global-design-system subsystems: colour palette, type badges,
typography/font, illustrated headers, bottom navigation. Scoped down to
the 3 self-contained ones (no layout/structure changes) for this pass -
headers and bottom nav are deferred, since both require restructuring
existing components rather than just swapping token values.

**Palette**: `elementalColors` in `elementalTheme.ts` replaced wholesale
with the brief's hex values (`#0B101A` background, `#141C29` surface,
`#1D2736` input surface/raisedSurface, `#2B3748` border, `#A78BFA`
lavender primary, `#67C9DC` cyan accent, `#6DD6A5`/`#E9C46A`/`#F08080`
success/warning/danger). `onPrimary` changed from white to the app
background color - lavender is a light-mid accent (~0.34 relative
luminance), and dark text on it clears WCAG AA (~7:1) where white
wouldn't (~2.7:1), unlike the old darker/more-saturated violet primary.
`primaryPressed`/`primarySoft`/`successSoft`/`dangerSoft` are now derived
via a shared `blend()` helper instead of hand-picked hex literals.

**Retired the light/dark theme split now that every screen is dark**:
`Dropdown`/`ChipRow`/`Chip`'s `theme="light"|"dark"` prop (and their
duplicate `darkStyles` objects) existed only because some screens were
still unmigrated at the time (§58's note: "once every screen has been
migrated... this module can replace theme.ts outright"). Confirmed via
grep that literally every call site already passed `theme="dark"` - so
the prop and the light styles were dead weight. Removed both, along with
every `theme="dark"` call-site argument (two dozen+ across app/*.tsx).
`CategoryBadge`/`MoveInfoButton`/`ProposedEditCard`/`CommonBuildsCard`
were the last 4 components still importing the old light `colors` from
theme.ts (rendered as light cards on dark screens - a real, if minor,
visual bug) - migrated to `elementalColors`. Found and fixed one latent
bug in the process: `CategoryBadge`/`MoveInfoButton` were about to reuse
the new `onPrimary` (tuned for text-on-lavender) for text sitting on
saturated move-type/category colors (TYPE_COLORS, MOVE_CATEGORY_COLORS) -
used `elementalColors.text` there instead, since those fills aren't the
primary brand color. `theme.ts`'s now-fully-unused light `colors` export
was deleted; `spacing`/`radius`/`effectivenessColors` (still live) stay.

**Type badges**: `TypeBadgeRow` gained a `borderWidth: 1` with a
slightly-stronger `muteWithNavy` tint than the background fill, per the
brief's "subtle matching border where appropriate" - previously
border-less since §63's softening pass.

**Inter font**: installed `@expo-google-fonts/inter` + `expo-font`
(first `pnpm add` attempt hit the Windows EPERM/ENOENT blocker from
[[project_pnpm_install_windows_blocker]] again - this time traced to a
leftover `expo start` process from a prior session still watching
`node_modules`, not Defender; killing it let the install succeed
immediately on retry, a new root-cause variant worth remembering
alongside the reboot fix). `app/_layout.tsx` loads 4 weights
(400/500/600/700) via `useFonts`, gating render on a blank navy frame
until ready. `elementalTheme.ts` exports `fontFamily` (weight name ->
font-family string) and `elementalType` now carries real `fontFamily`
entries alongside `fontWeight` (kept as a pre-load fallback cue) - added
a `pokemonName` token (16sp/semibold) per the brief's type scale, and
changed `pageHeading`/`sectionHeading` from bold to semibold to match the
brief's explicit "semibold" spec (previously bold, per the original
Elemental Pokédex doc). Each `@expo-google-fonts` weight is its own
distinct font-family name - RN/RNW don't synthesize weights for custom
fonts the way they do system fonts - so every `fontWeight: "600"/"700"`
style literal across the app needed a matching `fontFamily` entry, not
just the token object (which only 1 of ~40 files actually consumed).
Wired through all of `src/components` and all 16 `app/*.tsx` screens
with a `fontWeight` style, cascading from shared components
(`Button`/`AppShell`/`Dropdown`/`ChipRow`/`Chip`/`TypeBadgeRow` etc, same
precedent as §63's shared-component cascade) out to each screen's own
ad hoc heading/label styles.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged.
Real `expo start --web` + Playwright pass (`apps/mobile/.claude/skills/
verify`): bundle fetch clean (no `UnableToResolveError`; `Inter_400Regular`/
`Inter_600SemiBold`/the new palette hex values/real screen symbols all
present; 7.17MB, up from ~5.6-5.7MB as expected with the two new font/
font-loader dependencies), zero console errors across My Teams, Pokédex
(list + detail), Calculator (incl. field-conditions toggles, caveat
expand, result card), Mechanics, and Meta. `getComputedStyle` on live
text nodes confirmed real `Inter_400Regular`/`Inter_600SemiBold`/
`Inter_700Bold` font-families, not a silent fallback to system font.
Screenshot-confirmed: lavender primary across buttons/selected
states/accents, softened bordered type badges, the fully-dark Pokédex
detail (common builds card, category-badged learnset, stat bars),
Calculator's toggle/result states, and the OverflowMenu/danger-red
("Delete team") still reading correctly against the new palette.

**Deferred** (not part of this pass - both need component/layout
restructuring, not just token swaps): illustrated-header redesign
(shrink to 100-120dp, continuous gradient fade, right-aligned artwork)
and bottom-nav redesign (Lucide-family icons, short labels, lavender
selected-tab background). The brief's `Teams`/`Dex`/`Calc`/`AI`/`Meta`/
`Rules` labels and Lucide icon family are also unapplied - `AppShell`
still uses `@expo/vector-icons` (Ionicons + MaterialCommunityIcons,
installed in §63) and the fuller
`Teams`/`Pokédex`/`Calculator`/`Assistant`/`Meta`/`Mechanics` labels.

## 65. "Elemental Night" redesign: illustrated headers + bottom nav (implemented)

Closed the 2 items §64 deferred - both needed component/layout changes,
not just token swaps.

**Illustrated headers** (`ScreenHeader.tsx`): the old flat `HEADER_HEIGHT
= 92` never added `insets.top`, so on devices with a tall status bar the
actual band visible below it was shorter than the brief's "~100-120dp
excluding the safe area" spec. Replaced with `CONTENT_HEIGHT = 112` plus
`insets.top` (via `useSafeAreaInsets`, already a dependency) for the
root's total height - the art/gradients still bleed under the status bar
(cover the full height, no hard seam at `y=insets.top`), while the
bottom-anchored title and Pokémon-overlay sizing are driven off
`CONTENT_HEIGHT` alone, since that's the portion actually read as
"header". Fixed the hard clip at the banner's bottom edge (art cut off
mid-opacity against the flat screen background below it, reading as a
visible band): the vertical fade gradient's final stop is now the
literal `elementalColors.background` hex (fully opaque), not a
translucent navy capped at 0.55, so the pixel row at the header's bottom
edge matches the screen content below exactly. Reordered layers so the
Pokémon overlay paints *after* both gradients (previously before) - with
the fade gradient now reaching full opacity, drawing the character
underneath it would have dissolved its lower half into the background;
drawing it on top keeps the artwork crisp regardless of the landscape's
fade. Added a `MAX_WIDTH = 900` inner wrapper (same pattern as
`ResponsiveScreen`'s content cap, same number as the widest existing
`maxWidth` user, the member editor) so the background art's cover-crop
doesn't stretch across an arbitrarily wide desktop column - confirmed via
`getBoundingClientRect` at a 1440px viewport that the banner centers at
exactly 900px wide rather than filling the full ~1220px content column.
Title placement (`left: spacing.lg, bottom: spacing.sm`, same text style)
was already identical across all 6 call sites before this pass - verified
unchanged, not re-templated. The native `Stack.Screen` back-header in
`app/_layout.tsx` (secondary/detail routes) was left as-is: it's already
a single-line compact bar via `headerStyle`/`headerTintColor`, nothing
illustrated to shrink.

**Bottom navigation** (`AppShell.tsx`/`NavIcon.tsx`): short labels
`Teams`/`Dex`/`Calc`/`AI`/`Meta`/`Rules` now in `DESTINATIONS` - these are
nav-bar-only labels, unrelated to each screen's own `ScreenHeader` title
text ("My Teams", "AI Assistant", etc.), which is unchanged. Selected-tab
state on the mobile tab bar now gets the same `elementalColors.primarySoft`
pill background the desktop sidebar already used for its active item
(`tabItemActive` style, `radius.md` corners, `marginHorizontal: 3` so
adjacent pills don't touch) - previously only the icon/label tint
changed, no background.

Icon family: user confirmed Feather (already in `@expo/vector-icons`, no
new dependency) over installing `lucide-react-native` for this pass -
closest available substitute (thin-stroke line icons, a shared visual
ancestor of Lucide); revisit swapping to real Lucide later if wanted.
Mapped: teams→`users`, calculator→`grid` (no literal calculator glyph in
Feather's set), assistant→`cpu`, meta→`trending-up` (same glyph as
before), mechanics→`book-open`. `MaterialCommunityIcons`'s `pokeball` is
kept as the one deliberate exception (as before) - no generic icon family,
Lucide included, ships an app-specific Pokéball glyph.

**Android nav bar theming**: installed `expo-navigation-bar@~58.0.4` (via
`npx pnpm add`, not `expo install`, which shells out to a bare `pnpm` not
on PATH per the root CLAUDE.md note - needed the version expo's installer
would have picked, found from its own failed-attempt log line). This SDK's
version of the package dropped `setBackgroundColorAsync`/
`setButtonStyleAsync` entirely - Android now forces edge-to-edge (the nav
bar is always transparent, app content draws behind it), so the only
remaining knob is icon/button style. Wired `NavigationBar.setStyle("light")`
in `app/_layout.tsx` behind a `Platform.OS === "android"` guard, plus the
equivalent `expo-navigation-bar` config-plugin entry in `app.json` (managed
workflow, no checked-in `android/` dir, so the plugin is what sets the
native default before JS runs). Unverifiable this pass - no Android
device/emulator in the loop, and `expo start --web` can't render it at
all; confirmed only that the web bundle still resolves cleanly with the
new dependency present.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged
(presentation-only change, no test surface). Real `expo start --web` +
Playwright pass (`apps/mobile/.claude/skills/verify`): bundle fetch clean
(no `UnableToResolveError`, expected symbols present, 7.15MB vs. §64's
7.17MB baseline - in the same ballpark, confirming a correctly-rooted
server rather than the ~4.0MB misrooted-server tell). Zero console/page
errors across all 6 top-level screens at both a 420px mobile viewport and
a 1440px desktop viewport (12 screenshots total). Screenshot-confirmed:
continuous (non-banded) header gradient with a seamless bottom fade into
the app background on all 6 headers, crisp Pokémon artwork un-dimmed by
the fade, short nav labels with no truncation, consistent icon sizing,
lavender active-tab pill on both the mobile tab bar and desktop sidebar,
and - via `getBoundingClientRect` - the desktop header capped and centered
at exactly 900px regardless of viewport width.

## 66. UI_UX_Redesign.txt shared-component pass, phase 1: extraction-only (implemented)

User supplied `UI_UX_Redesign.txt`, the full "Elemental Night" brief -
§2 (global design system) was already fully shipped (§64/§65); what's
left is §3-§10 (eight per-screen redesigns) and §11 (shared component
library), sequenced by §12's own priority list, which puts shared
components before any per-screen work. User chose "shared components
first" when asked.

Scoped this pass to §11's other explicit instruction - "audit existing
reusable components before creating new ones" - which turned up several
components already duplicated near-verbatim across 2-3 call sites. Built
5 new `src/components/` files, each extracted from a real existing
duplicate and immediately swapped into its call site(s), rather than
building composite components (`PokemonHeroCard`, `PokemonListCard`,
`TeamRosterCard`, `RankingCard`, `ExpandableCard`, `SearchField`,
`IconButton`) that have zero current consumers and would be unverifiable
until their host screen's dedicated redesign phase (§3/§4/§6/§9/§10) -
those stay explicitly deferred, named here so a later pass doesn't
rediscover the gap.

**`PokemonPortrait.tsx`**: extracted from `TeamCard.tsx`'s inline sprite-
in-a-type-tinted-box pattern (`muteWithNavy(TYPE_COLORS[type])`
background). `size: "sm"|"md"|"lg"` - only "sm" (40px, `TeamCard`'s
existing size) has a real consumer today; md/lg are sized for later
phases' larger portraits (§3/§6) but cheap to parameterize now.

**`StatusBadge.tsx`**: icon + label, semantic color
(success/warning/danger/neutral), using the same muted/bordered
treatment as `TypeBadgeRow` (`muteWithNavy`-blended background,
tint-colored text/icon) rather than an opaque bright fill. Feather icons
(`check`/`alert-triangle`/`x-circle`/`info`), matching the nav-icon
family chosen in §65. Generalizes two previously separate ad hoc
patterns: `ValidityBadge.tsx`'s 3-state pill (refactored to render
`StatusBadge` internally, same 3 external states/text, no consumer prop
changes) and `mechanics.tsx`'s inline `TIER_COLOR`/`TIER_LABEL` badge
(swapped directly). This happens to satisfy §3's "replace the large
green Valid badge with a smaller status indicator containing a check
icon" and §10's "smaller, muted status indicators" bullets as a side
effect of the extraction, not the driving reason.

**`SegmentedControl.tsx`**: generic `{ options, selectedId, onSelect }`,
with a `variant: "primary"|"subtle"` to preserve two genuinely different
existing visual treatments rather than force one (that choice belongs to
Meta's own redesign pass, §9, not this extraction). Deduplicated
**three** near-identical 2-option toggle rows: `meta/index.tsx`'s
Ladder/Tournaments nav-tab row, `meta/tournaments/index.tsx`'s own copy
of the same row, and that file's inner "By Pokémon / Teams" `viewMode`
toggle.

**`StatAllocationGroup.tsx`**: unifies the entire "Stat Points" block -
header with total/`MAX_TOTAL_STAT_POINTS`, 6 rows each with
label/-/value/+/computed-value/slider, plus an `isDesktop` 2-column grid
variant - that was duplicated near-verbatim between
`ManualPokemonFields.tsx` (Calculator) and the Pokémon Editor screen
(`team/[teamId]/member/[memberIndex].tsx`, the only one of the two with
the desktop grid before this pass). Props: `statAllocation`, `computed:
ComputedStats | null`, `onChange(key, value)` (component now owns the
0-32 clamp previously duplicated at both call sites), `isDesktop?`. Both
call sites' `adjustStat`/`setStat` pairs collapsed into one `setStat`
each matching the shared `onChange` shape.

**`SectionCard.tsx`**: titled card wrapper (`title` optional - some
sections, like `StatAllocationGroup`, already render their own header
and only need the card chrome). Applied to the Pokémon Editor's Stat
Points (no title, `StatAllocationGroup` supplies its own) and Moves
(`title="Moves"`) sections - visual-only, adds card background/radius
around what was previously just a label with no chrome. Calculator's own
section grouping left alone this pass (out of scope - no bare/unwrapped
sections there to extract).

**Deferred** (named explicitly so a later pass doesn't re-audit from
scratch): `PokemonHeroCard`, `PokemonListCard`, `TeamRosterCard`,
`RankingCard`, `ExpandableCard`, `SearchField`, `IconButton` - all get
built during their host screen's dedicated redesign pass, in the brief's
own §12 order (My Teams/Team Details next, then Calculator+Editor, then
Pokédex, then Meta/Mechanics, then AI Assistant).

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged
(pure extraction/refactor, no new behavior). Real `expo start --web` +
Playwright pass: bundle fetch clean (0 `UnableToResolveError`, 7.15MB,
consistent with §65's baseline), zero console/page errors across My
Teams, Mechanics, both Meta screens (all 3 `SegmentedControl` instances
exercised by clicking through Ladder→Tournaments→Full-Teams-view→back-
to-Ladder), the Calculator (`StatAllocationGroup` - clicked the HP `+`
button 3× and confirmed the total/slider/computed-stat value all updated
correctly: `0/66`→`3/66`, HP computed `175`→`178`), and the Pokémon
Editor at both a 420px mobile viewport (single-column stat rows inside
the new `SectionCard` chrome) and a 1440px desktop viewport (confirmed
the `isDesktop` 2-column stat grid still renders correctly inside the
card). Screenshot-confirmed the `StatusBadge` swap reads correctly on
both consumers: My Teams' "Valid" pill and Mechanics' tier pills are now
small, muted, icon-bearing badges instead of opaque bright fills.

## 67. UI_UX_Redesign.txt §3 My Teams + §4 Team Details (implemented)

Per §12's priority order, the next piece after §66's extraction pass - the
brief's own smallest, most self-contained screen pairing, and the first
phase needing a real composite component (`TeamRosterCard`) rather than
just token/extraction work.

**My Teams (`TeamCard.tsx`/`app/index.tsx`)**: portraits went `size="sm"`
(40px) → `size="md"` (64px). Math check before shipping it: 6 `md`
portraits + 5 gaps = 424px, which overflows every mobile phone's card
content width (~319-372px after page margins + card padding) - `sm` was
sized to fit exactly, `md` alone would have silently clipped the roster
strip on every phone. Fix: added `flexWrap: "wrap"` to `spriteRow`, so it
degrades to 2 rows (4+2) on narrow screens while staying single-row on
desktop (`index.tsx` uses `AppShell` directly, no `ResponsiveScreen` cap,
so the sidebar-adjacent desktop column has plenty of width). Import
Team/New Team changed from a stacked column to a side-by-side row (each
wrapped in a `flex: 1` View) per the brief's "compact, consistent action
area" ask - labels/variants/handlers unchanged.

**Team Details (`app/team/[teamId]/index.tsx`)**: traced the brief's
"generic Team heading followed by a second team name" complaint to
`app/_layout.tsx`'s native `Stack.Screen options={{ title: "Team" }}` for
this route - `headerShown` defaulted true, so the native back-header
rendered "Team" right above the in-page editable name `TextInput`. Fixed
by setting `headerShown: false` for this one route and building a custom
in-page header (first nested/detail route to do this - every other
back-navigable detail route still uses the native single-line header per
§65, since none of them needed a structural redesign): a top row with a
manual back button (`chevron-left`, `router.back()`), the editable name
`TextInput` as the single prominent title, and an `OverflowMenu` now
holding `Duplicate team`/`Export team`/`Delete team` (Export relocated
here from its old standalone header button - it's a secondary action, not
one of the brief's 4 toolbar tools); a supporting-info row (regulation ·
format · filled/total member count · `ValidityBadge`); and a 4-button
icon+label toolbar (Analysis/Calculator/History/Battles, Feather icons,
equal `flex: 1` width) replacing the old 5 ad hoc header `Pressable`s -
pure regroup of the same existing routes, no new ones. Toolbar buttons
stayed local `Pressable`s in the screen file rather than an extracted
`IconButton` - §66 only calls for building a deferred composite once its
host screen needs it, and this screen's one real composite ask is the
roster row.

**`TeamRosterCard.tsx`** (new, `src/components/`): §66's first deferred
composite built for real. Same internal-lookup convention `TeamCard.tsx`
already uses - resolves `FORMS_BY_ID`/`ITEMS_BY_ID`/
`STAT_ALIGNMENTS_BY_ID`/`POKEMON_ICON_SPRITES` itself from a raw
`TeamMember` prop rather than pushing that onto the screen's `renderItem`.
Filled slot: portrait (`size="md"`) on the left, then name + per-row
`OverflowMenu` ("Remove from team", destructive) on one row, `TypeBadgeRow`
on its own row below the name (previously squeezed inline next to it), the
existing item/alignment/move-count meta line, and a trailing
`chevron-right`. Empty slot keeps the old dashed-border "tap to add"
treatment, just moved into this component. No border on the filled card
(same precedent as §63's three border-dropped repeated card lists, team
roster rows being one of them). `handleRemoveMember` simplified to take
just an index and resolve the form name itself, since callers no longer
need to resolve `form` first to build the confirmation message.

**Bug caught during verification, not in the original plan**: the
header's `OverflowMenu` trigger was rendering ~41px past the viewport's
right edge on a 390px-wide screen - clipped off-screen entirely, so
Duplicate/Export/Delete were unreachable on mobile. Root cause: the name
`TextInput` had `flex: 1` but no `minWidth: 0`. react-native-web's
underlying `<input>` keeps a content-based min-width floor by default (the
standard CSS flexbox "flex items don't shrink below min-content unless
told to" gotcha) and refused to shrink to share the row with its
`OverflowMenu` sibling, so the row's total content width (back button +
gap + input's floor width + gap + menu) exceeded the 358px available and
simply overflowed right instead of being squeezed. Fixed by adding
`minWidth: 0` alongside the existing `flex: 1`. Caught only because
verification drove the actual rendered page and measured element
`boundingBox()`s rather than just checking the bundle compiled and the
screen rendered without console errors - a purely visual screenshot
review at this element's small size could plausibly have missed it too,
since the 3-dot trigger is tiny and the clip happened to land just past
the visible card edge rather than mid-card.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged
(visual/structural change only; `handleRemoveMember`'s signature change
isn't covered by existing tests either way). Real `expo start --web` +
Playwright pass (`apps/mobile/.claude/skills/verify`): bundle fetch clean
(0 `UnableToResolveError`, `TeamRosterCard`/`TeamDetailScreen`/
`ToolbarButton` symbols present, 7.16MB consistent with the §63-§66
baseline). Exercised end-to-end at a 390px mobile viewport: My Teams'
portraits wrap 4+2 without clipping, Import/New Team sit side-by-side;
Team Details shows one team name with no native "Team" header above it,
the header overflow menu (post-fix) exposes all 3 actions at the correct
on-screen position, the Calculator toolbar button navigates to
`/team/example-team-1/calculator` and `router.back()` returns correctly,
clicking a roster row (Heatran) opens `/team/example-team-1/member/0` and
back-navigates correctly, and removing Tatsugiri via its row's overflow
menu fired the expected `window.confirm` text, cleared the slot to
"Empty slot — tap to add a Pokémon", dropped the count to 5/6, and
surfaced the existing "Roster slot 6 is empty" validation issue. Also
confirmed at a 1440px desktop viewport: My Teams stays single-row for all
6 portraits, Team Details' header/toolbar/roster cards render correctly
inside `ResponsiveScreen`'s 720px cap. Zero unexpected console/page errors
throughout.

**Minor finding, not a regression from this pass**: on Team Details, a
`[aria-label="More actions"]` query surfaces one extra `OverflowMenu`
trigger instance with a null `boundingBox()` (detached/not laid out)
alongside the real ones - consistent with expo-router web keeping the
previous screen's tree around during a client-side route transition
rather than fully unmounting it. `TeamCard`'s own `OverflowMenu` predates
this session; not investigated further since it isn't visible or
interactable, but worth knowing if a future session sees inflated
element counts in a similar query.

## 68. UI_UX_Redesign.txt §5 Pokémon Editor + §7 Calculator (implemented)

Per §12's priority order, item 5 - "Redesign Calculator and Pokémon Editor
together," since the brief deliberately has them share one hero-card
component and visual language. Presentation/structure only, per the
brief's own instruction: no change to validation, calculation logic, stat
limits, or the 66-point allocation system.

**`PokemonHeroCard.tsx`** (new, `src/components/`): §66's remaining
deferred composite, built for real. Gradient header band (own fixed
132dp height, independent of `ScreenHeader`'s 112dp chrome band - this is
a focal visual element, not navigation chrome) blending the primary type's
color through a softer secondary-type stop down to `elementalColors.surface`,
using the same `muteWithNavy`/blend helpers `elementalTheme.ts` already
exported. Artwork is centered (not right-aligned) specifically to avoid
the flex-shrink bug class §67 caught (a `flex: 1` sibling without
`minWidth: 0`) - centering sidesteps that risk entirely rather than
re-litigating it per call site. An optional `onOpenCalculator` prop
renders an absolutely-positioned icon-only button (Feather `grid`, 36px
visual + 8px `hitSlop`) in the gradient's top-right corner - `position:
absolute`, not a flex sibling, same reasoning. `children` renders below
the gradient in the card's normal surface-colored body - each caller's
existing Pokémon/Form `Dropdown` JSX and handlers move in unchanged; the
hero card owns only layout/visuals, not selection logic (move-slot
resets, team mutation, and mega-stone item side effects differ too much
between the Editor and the Calculator's manual-build path to merge).
`name: null` renders a neutral empty-slot placeholder state (no artwork,
no type badges, muted "Pick a Pokémon" text) instead of a type-colored
gradient.

**Pokémon Editor** (`team/[teamId]/member/[memberIndex].tsx`): both the
empty-slot and filled-slot branches now use one `PokemonHeroCard` in
place of the old standalone artwork `<Image>` + Pokémon `Dropdown` +
`TypeBadgeRow` + Form `Dropdown` + the separate "Open Calculator" row -
the calculator action moved into the hero card's corner button. New
`<SectionCard title="Build">` wraps Ability/Held Item/Stat Alignment,
grouping it apart from Moves/Stats per the brief's Identity/Build/
Moves/Stats split (Moves/Stats sections already existed from §66).

**`ManualPokemonFields.tsx`** (shared by both Calculator screens' manual
mode): the same hero-card + Build-section restructuring, applied in
parallel rather than merged with the Editor - matching how §66/§67 shared
presentational primitives without merging business logic across screens
with genuinely different surrounding concerns.

**`StatAllocationGroup.tsx`** (brief's "Stat allocation" bullets,
presentation only): header row gained a **Remaining** figure
(`MAX_TOTAL_STAT_POINTS - statTotal`) and a thin horizontal progress bar
(same track/fill language as `HpBar.tsx`). Two new optional props,
`increasedStat`/`decreasedStat` (`BoostableStatKey | null`), surface the
active Stat Alignment's nature boost/hinder - a Feather `chevron-up`
(success) or `chevron-down` (danger) next to the matching stat's label.
This is data `NatureGrid` already let the user pick but never reflected
anywhere else; both call sites (Editor, `ManualPokemonFields`) already had
the `alignment` object in scope, so wiring it through was a 2-line add at
each. Numeric total/value/computed `Text`s gained `fontVariant:
["tabular-nums"]` per the brief's explicit column-alignment ask.

**`StatStageControls.tsx`** (battle stat-stage rows, presentation only):
applied the same directional-indicator treatment here too, since these
rows are the other place "increased/decreased stats" appear in the
Calculator - a flat, uncolored `+1`/`-2` before this pass. Now a Feather
`arrow-up`(success)/`arrow-down`(danger) plus a matching value-text tint
when `value !== 0`.

**`DamageResultCard.tsx`** (brief's "Damage results" bullets, presentation
only): percentage ranges, the horizontal `HpBar`, and color-coded
effectiveness already existed and are unchanged. Added the one missing
bullet - expandable detail - by surfacing `KOChanceResult.summary` (a
field the component computed and imported but never actually rendered)
as the default one-line headline, with a `CalculatorCaveat`-style
expand/collapse toggle revealing the fuller existing
`formatKOBreakdown()` string on demand.

**Both Calculator screens** (`app/calculator.tsx`,
`app/team/[teamId]/calculator.tsx`): added the same `isDesktop` check the
Editor already used (`useWindowDimensions` + `DESKTOP_BREAKPOINT`) plus a
mobile-only `SegmentedControl` (Attacker/Defender) toggling which pane is
mounted; both panes render side-by-side (`flexDirection: "row"`, each
`flex: 1`) above `DESKTOP_BREAKPOINT`, no `SegmentedControl` shown. The
old ad hoc bordered `View` wrappers became `SectionCard title="Attacker"/
"Defender"` (dropping the manual border, same "repeated card list"
precedent as §63). The team-scoped screen's "team" source mode (picking
an existing roster member - previously a bare `Dropdown` with no artwork)
now also wraps in `PokemonHeroCard`, showing the selected member's real
form/artwork/types/dex number; its "manual" mode already gets a hero card
for free since `ManualPokemonFields` renders one internally.

**Pre-existing bug surfaced, not introduced, not fixed this pass**: on a
cold/direct load of `team/[teamId]/calculator.tsx` (a fresh deep link or
a full page reload), the attacker/defender roster-member selection stays
unresolved - `attackerIndex`/`defenderIndex`/`attackerMode`'s `useState`
initializers compute against `team` before the async persistence layer
has resolved on that very first render, and because a lazy `useState`
initializer only ever runs once, the state never recomputes once real
data arrives a moment later. Confirmed via Playwright: a `page.goto`
straight to the calculator route (or a full `page.reload()`) leaves the
Pokémon picker Dropdown on `"Select…"`/no selection; navigating there via
an in-app link from a screen that already loaded team data (e.g. Team
Details' Calculator toolbar button) resolves correctly every time,
isolating the race to the very first mount rather than anything in this
pass's diff (no `useState` initializer or data-loading code was touched
here - only existing JSX moved into new wrapper components). This
pass's `PokemonHeroCard` made the symptom far more visible - a
prominent empty hero card instead of a quiet unselected dropdown row -
which is how it was caught, but it is not new. Left unfixed since fixing
it means touching state/effect wiring, out of scope for a presentation-
only pass; flagged here per this repo's "surface caveats, don't silently
resolve" rule rather than fixed in passing.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged
(presentation/structural only). Real `expo start --web` + Playwright pass:
clean bundle fetch (0 `UnableToResolveError`, `PokemonHeroCard`/
`SegmentedControl`/`StatAllocationGroup` symbols present, 7.17MB -
consistent with the §64-§67 ~7.1-7.2MB baseline, not the ~4.0MB
misrooted-server tell). Exercised at both a 390px mobile viewport and a
1440px desktop viewport: the Editor's hero card (Heatran, #485, Fire/
Steel gradient) with its corner calculator button confirmed fully
in-viewport via `boundingBox()` and confirmed it navigates to
`/team/example-team-1/calculator` and back; all 6 roster slots checked
programmatically for correct form-dropdown presence/absence (5 multi-form,
1 single-form skips it, matching the brief); Stat Points header's
remaining count updated live (`66 left` → `63 left` after 3 `+` clicks);
selecting "Adamant" surfaced the up/down chevrons on the Attack/Sp. Atk
rows (screenshot-confirmed). Both Calculator screens: `SegmentedControl`
toggled Attacker/Defender on mobile without losing already-entered field
state (Azumarill/Snorlax's manual builds both persisted across switches);
desktop showed both panes side-by-side with no segmented control;
`DamageResultCard`'s "Guaranteed 3HKO ... Show details" expanded to the
full per-hit breakdown and collapsed back (screenshot-confirmed); a Def
stage nudged to `+1` showed the green up-arrow (screenshot-confirmed).
Team-scoped Calculator's "team" mode hero card confirmed showing
Heatran/Garchomp with real artwork/dex numbers once warmed via in-app
navigation (see bug note above for the cold-load caveat); switching its
attacker source to "Manual build" correctly fell back to
`ManualPokemonFields`' own empty-state hero card. Zero console/page
errors across every screen/viewport combination exercised.

## 69. UI_UX_Redesign.txt §6 Pokédex (implemented)

Per §12's priority order, the next piece after §5/§7 - search/filtering
redesign, a `PokemonListCard` rebuild of the list row, and a new
artwork-focused grid view. The last two §66-deferred shared components
(`PokemonListCard`, `SearchField`) are built for real this pass;
`FilterChip` and `PokemonGridCard` are new, not previously named as
deferred. User confirmed two decisions up front: narrow-screen filters
wrap in place rather than collapsing into a new filter-sheet modal, and
the Mega filter becomes a toggle `Chip` instead of a single-option
`Dropdown`.

**Shared gradient helper relocated**: `PokemonHeroCard.tsx`'s local
`heroGradientColors(types)` moved to `elementalTheme.ts` as an exported
`typeGradientColors` (same home as `muteWithNavy`, pure relocation, no
logic change) so `PokemonGridCard` could reuse the exact same type-based
gradient look rather than re-deriving it, per the brief's explicit
instruction to reuse the hero card's gradient approach.

**`Dropdown.tsx`**: gained an opt-in `compact?: boolean` prop (shrinks the
label to 11sp/2px margin and the trigger's vertical padding to 6) used
only by the Pokédex's Type and Sort dropdowns - every other call site is
unaffected. Also added `accessibilityRole="button"`/`accessibilityLabel`
("Select <option label>") to every option row, previously unlabeled
entirely - a real (if minor) accessibility gap, found and fixed while
building Playwright verification for this pass: option rows render the
same text as same-named entities already on screen (e.g. selecting a
"Fire" filter option when Fire-type Pokémon rows are already visible
behind the modal), making them ambiguous to target by text alone for
both a screen reader and a test script. The accessible label resolves
both.

**`SearchField.tsx`** (new): wraps the search `TextInput` with a Feather
`search` icon (no "search" icon existed anywhere in the app before this)
and a conditional trailing `x` clear button; border tints to
`elementalColors.primary` on focus as an extra contrast cue beyond the
existing `textMuted` placeholder fix (§63).

**`FilterChip.tsx`** (new): a removable pill (label + `x`) that only ever
renders for an already-active filter - distinct from `Chip.tsx`, which is
the selectable control itself. Used for "clearly indicate active filters":
a row beneath the Type/Sort/Mega controls that appears only when
`typeFilter` is set or `megaOnly` is true, each chip clearing just that
one filter on tap.

**`PokemonListCard.tsx`** (new): `PokemonPortrait` (`size="md"`,
type-tinted) on the left; a name row with a small muted dex number +
prominent name; `TypeBadgeRow` on its own line below the name (never
squeezed inline next to it, per the brief's explicit instruction); an
optional `trailingValue` (preserves the existing per-row sort-metric
display - base stat total/speed/usage rank) + a chevron. No card border,
same "drop border on repeated card lists" precedent as §63/§67.

**`PokemonGridCard.tsx`** (new): the brief's artwork-focused browsing
view. `flex: 1` so `FlatList`'s `columnWrapperStyle` divides each row into
even columns. An artwork band using the shared `typeGradientColors`
helper, a small dex-number chip and (if applicable) a "Mega"/"Forms"
corner badge - both absolutely positioned over the band, same pattern as
`PokemonHeroCard`'s corner calculator button, deliberately sidestepping
the §67 flex-shrink-without-`minWidth` bug class rather than
re-litigating it. Badge is computed per Pokémon from its forms: `"mega"`
if any form `isMega`, else `"forms"` if it has more than one form, else
none.

**`app/pokedex/index.tsx`** restructured: `SearchField` replaces the bare
`TextInput`; Type and Sort stay `Dropdown`s (now `compact`); Mega became a
`Chip` toggle (`"Mega only"`) instead of a single-option `Dropdown` -
more compact, matches the brief's "keep Mega control compact" ask more
directly than a modal-sheet interaction for what's really a boolean. The
filter row switched from a rigid 3-way `flex: 1` split to `flexWrap:
"wrap"` with `minWidth: 100, flexGrow: 1` per item, so it degrades to two
rows on narrow widths instead of clipping - the confirmed alternative to a
dedicated filter-sheet modal. A `SegmentedControl` (`variant="subtle"`,
already-built component) toggles List/Grid, defaulting to `"list"` per
the brief's "list stays the fast-search option, grid is for browsing."
Grid `numColumns` is 2 below `DESKTOP_BREAKPOINT` and 3 at/above it (via
`useWindowDimensions`); the `FlatList`'s `key` includes `numColumns` so it
remounts across the breakpoint rather than hitting RN's "can't change
numColumns on a live FlatList" constraint. No change to the existing
`filtered`/`sortMode` memoization, `usageRankByPokemonId`, or navigation -
purely how each `Pokemon` renders.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged
(presentation-only, no test surface touched). Real `expo start --web` +
Playwright pass: clean bundle fetch (0 `UnableToResolveError`,
`PokemonListCard`/`PokemonGridCard`/`SearchField`/`FilterChip` symbols
present, 7.19MB - consistent with the established ~7.1-7.2MB range, not
the ~4.0MB misrooted-server tell). Drove the real screen at a 390px
mobile viewport and a 1440px desktop viewport: search filters live and
its clear button empties the field; selecting a Type filter shows a
"Fire" `FilterChip` that clears the filter on tap (confirmed via the
closed-sheet state, not just a text match - the new accessible option
labels were needed to disambiguate the dropdown's own "Fire" option from
the identical "Fire" type-badge text already rendered in the
newly-filtered background rows); toggling the Mega `Chip` shows/clears its
own `FilterChip` the same way; switching Sort to "Base stat total"
changed the top row's trailing value; Grid view rendered 2 columns at
390px and 3 at 1440px (confirmed via sampled card x-positions), with a
"Mega" corner badge correctly shown on Charizard; list and grid cards both
navigate to `/pokedex/<id>` and back-navigation returns with the search
query intact; no clipped filter elements at a 340px width (`boundingBox()`
measured, the exact bug class §67 caught on a different screen).
Screenshot-confirmed: the list view's type-tinted portraits, name+dex
row, type badges on their own line, and the orange "Fire" `FilterChip`;
the grid view's gradient bands, dex-number and Mega-badge corner chips,
and base-stat-total values under each name; 3-column desktop grid layout.
One test-only false lead during this pass, not an app bug: Bulbasaur/
Ivysaur aren't in this app's curated 254-species Reg M-D-legal pool (only
the fully-evolved Venusaur is) - a test script assuming otherwise read as
a missing-row failure until traced back to that, consistent with
[[project_visual_polish_pass]]'s existing note about the seeded species
list being a competitive subset, not the full National Dex.

## 70. UI_UX_Redesign.txt §9 Meta (implemented)

Per §12's priority order, the piece after §6 Pokédex - Ladder/Tournaments
list redesign and detail-route polish. User confirmed two decisions up
front: a `RankingCard` tap always navigates to the existing `[pokemonId]`
detail route (no inline expansion), and Ladder + Tournaments' "By Pokémon"
view share one `RankingCard`, while Tournaments' "Teams" sub-view (a
roster per player, not a per-Pokémon ranking) keeps its own card.

**Data-model audit**: `packages/schemas/src/ladderUsageSnapshot.ts` and
`tournamentUsageSnapshot.ts` have no speed field and no
tournament-placement/results field anywhere. The brief's "speed tiers" and
"tournament results" expanded-detail items are not buildable from real
data and were deliberately omitted rather than fabricated - recorded here
as an open caveat (see below), not silently dropped. "Common builds" is
already covered by the detail routes' existing items/abilities/moves/
stat-point-spread sections (and by the pre-existing `CommonBuildsCard`,
which already links back to these same routes), so no new section was
added for it.

**`InfoDisclosure.tsx`** (new): generalizes `CalculatorCaveat.tsx`'s
pre-existing collapse/expand pattern (§63) into a reusable `{ summary,
detail }` component with a small Feather `info` icon, so Ladder's and
Tournaments' near-duplicate disclaimer blocks and Calculator's caveat
share one toggle implementation instead of three copies of the same
`useState`. `CalculatorCaveat.tsx` is now a thin wrapper around it (same
`SUMMARY`/`DETAIL` text and exported name, zero behavior change for the
already-shipped Calculator screen).

**`RankingCard.tsx`** (new): §11's last deferred composite for this
screen, built for real like §6 built `PokemonListCard`/`SearchField`. Rank
number, `PokemonPortrait` `size="md"` (type-tinted, replacing the old
32px plain icon), name on its own line with `TypeBadgeRow` below it (same
"never squeeze type badges inline with the name" rule §69 established for
`PokemonListCard` - an early draft that put them on one row truncated
2-type names to 2-3 characters once a trailing value chip was also
present, confirmed via Playwright screenshot and fixed before shipping), an
optional labelled top-item row (name + thin bar + percent, same shape as
the detail routes' own `UsageRow`), an optional trailing `trailingValue`
chip, and a chevron. Ladder feeds only the top-item row (no overall usage
% is published); Tournaments' "By Pokémon" view feeds both the top-item
row (conditional %, already on `TournamentPokemonEntry.itemUsage`) and the
trailing chip (the real overall %, `TournamentPokemonEntry.usagePercent`)
- never conflating the two differently-scoped percentages. "Top item" is
chosen by sorting `itemUsage` by percent descending first (same defensive
approach `CommonBuildsCard.topShares` already uses) rather than assuming
index 0 is pre-sorted.

**Percent-formatting bug caught during verification**: the tournament
source publishes 3-decimal-place percentages (e.g. `99.065`), unlike the
ladder source's 1-decimal data - rendering them raw inside `RankingCard`'s
fixed-width percent columns wrapped the text and squeezed the row.
Display values are now rounded (`Math.round`) at render time in
`RankingCard`, both tournament list/detail screens' percent displays, and
tournament's `UsageRow`; only presentation rounds, no stored/fetched value
changes.

**`app/meta/index.tsx` / `app/meta/tournaments/index.tsx`**: header
blocks replaced with `SegmentedControl` (unchanged) -> one compact
metadata line (format/season or tournament name, player count/date,
last-updated, and the attribution source name, per the brief's "include
data source information in the heading") -> `InfoDisclosure` (same
disclaimer wording as before, just split into summary + expandable
detail). Dropped Ladder's redundant standalone "Ladder Meta" title - the
illustrated header already says "Meta" and the segmented control already
disambiguates Ladder vs. Tournaments. List rows swapped to `RankingCard`;
Tournaments' "Teams" cards kept their own layout but swapped the raw 20px
`<Image>` roster icons for `PokemonPortrait size="sm"` and dropped the
card border (same "drop border on repeated card lists" precedent as
§63/§67/§69). Pager, sorting, the "By Pokémon"/"Teams" toggle, and the
footer attribution links are all unchanged.

**`app/meta/[pokemonId].tsx` / `app/meta/tournaments/[pokemonId].tsx`**:
no data, sorting, or section-content changes - these already presented
moves/items/abilities/stat alignments/stat-point spreads/teammates/source
as horizontal-bar `UsageRow`s rather than long text lists, already
aligned with the brief's "concise charts instead of long text lists."
Each section is now wrapped in `SectionCard` for the same card chrome used
everywhere else in the app, instead of a flat `ScrollView` of bare text.

**Open caveat (new)**: neither usage-snapshot schema publishes a speed
stat or a tournament-placement/results field, so the Meta screens cannot
show "speed tiers" or "tournament results" as the brief's expanded-details
list names them - not fabricated, simply not present until a source
publishes one.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged
(presentation-only, no test surface touched). Real `expo start --web` +
Playwright pass: clean bundle fetch (0 `UnableToResolveError`,
`RankingCard`/`InfoDisclosure`/`LadderMetaListScreen`/
`TournamentMetaListScreen` symbols present, 7.20MB - consistent with the
established ~7.1-7.2MB range). Drove a 420px mobile viewport: Ladder's
metadata line and `InfoDisclosure` expand/collapse both confirmed; the
pager's Next/Prev still changes the displayed range (1-50 of 88 ->
51-88 of 88); a `RankingCard` tap opens `/meta/[pokemonId]` with
`SectionCard`-wrapped Moves/Held items/Abilities/Stat Point spreads/
Source sections intact. Tournaments' "By Pokémon" view confirmed showing
both the top-item bar and the overall-% chip per card (initially caught
the 3-decimal wrap bug here via screenshot, fixed as above, re-verified
clean); toggled to "Teams" and confirmed the polished `PokemonPortrait`
roster chips; tapped through to `/meta/tournaments/[pokemonId]` and
confirmed its `SectionCard` sections. Zero console/page errors across the
whole pass.

## 71. UI_UX_Redesign.txt §10 Mechanics (implemented)

Per §12's priority order, the piece after §9 Meta - the Mechanics reference screen's search/filter chrome
shrunk, and its full-height always-expanded article cards replaced with collapsed-by-default expandable
cards. Asked the user up front whether to do full per-fact content enrichment (a new one-line `summary` plus
type/move/ability badge metadata per fact) or skip straight to collapse/expand with no new per-fact content;
no response came back, so proceeded with the full enrichment on the agent's own judgment - it's what the
brief's own worked example ("Ground vs Electric" + type badges + a prominent 0× multiplier) actually asks
for, and it's restructuring/summarizing text this project had already verified, not researching anything new.

**`apps/mobile/src/state/mechanicsReference.ts`**: `MechanicsFact` gained three new optional fields -
`summary` (a hand-written one-sentence restatement for the collapsed card, all 16 facts), `relatedTypes?:
PokemonType[]`, and `multiplierLabel?: string` (both only populated where the fact's own existing text
unambiguously names specific types, e.g. `ground-immune-electric` → `["ground", "electric"]` + `"0×"`;
`modeled-weather`/`modeled-terrain` → 4 types each, no multiplier). Facts with no natural type/move/ability
pairing (`modifier-stacking-order`, `crit-ignores-unfavorable-stages`, `doubles-roster`, `priority-brackets`,
and a few others) get neither field rather than a misleadingly narrow tag - the brief says badges are
"relevant...where appropriate," not mandatory on every card. `body` itself is completely untouched - the
expanded view still shows the exact same verified paragraph as before, satisfying "do not remove important
qualifications simply to make the cards shorter."

**`ExpandableCard.tsx`** (new): §11's last never-built shared component, and the only one of this session's
pieces built generic/reusable rather than screen-specific (unlike `RankingCard`/`PokemonListCard`) per the
brief's own "create reusable components rather than styling each screen independently." Takes `header`
(always visible) and `children` (expanded-only) as render slots and owns its own `useState` toggle + chevron
(`chevron-down`/`chevron-up`) internally - same standalone-per-instance-state precedent as `InfoDisclosure`
(§70), so a screen renders a list of these with zero parent-level coordination and multiple cards can be open
at once (not a managed single-open accordion).

**`Chip.tsx`/`ChipRow.tsx`**: gained an opt-in `size="sm"` prop (tighter padding/font), same pattern as
`Dropdown`'s `compact` prop (§69) - only Mechanics' category row opts in, every other `ChipRow`/`Chip` call
site (e.g. the Pokémon Editor's Ability row) is unaffected.

**`app/mechanics.tsx`**: the bare `TextInput` swapped for the existing `SearchField` component (built in §6,
already has the search icon + clear button the brief's "reduce visual footprint" implies - no new component
needed); `ChipRow` now passes `size="sm"`. Each fact renders through `ExpandableCard`: collapsed header is
category label + `StatusBadge` (unchanged green/amber/neutral tone mapping) on one row, title, `summary`,
then an optional row of `TypeBadgeRow` + `multiplierLabel` text; expanded content is the original `body` verbatim.
No change to the existing `filtered` memo (category + text match over `title`/`body`), `MECHANICS_CATEGORY_LABELS`,
or `VerificationTier`/`TIER_TONE` mapping.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged (new fields are additive/optional,
`MechanicsFact` lives in `apps/mobile`, not `packages/schemas`, so no schema package was touched). Real
`expo start --web` + Playwright pass: clean bundle fetch (0 `UnableToResolveError`, `ExpandableCard`/
`MechanicsReferenceScreen`/`SearchField` symbols present, 7.20MB - consistent with the established
~7.1-7.2MB range). Drove a 420px mobile viewport: the "Ground-type Pokémon are immune to Electric attacks"
card collapsed shows Ground + Electric `TypeBadgeRow` badges and a "0×" label exactly per the brief's worked
example; tapping it reveals the full original body text below a divider and flips the chevron, tapping again
collapses it; expanded a second card (Grass/powder) and confirmed the first stayed expanded independently
(no shared/accordion state), then collapsed the first and confirmed the second was unaffected; search text
("Haze") and the category filter ("Weather") both still narrow the list to the correct facts and exclude
others, unchanged from the pre-redesign filtering logic. Zero console/page errors across the whole pass.

## 72. UI_UX_Redesign.txt §8 AI Assistant (implemented)

Per §12's priority order, the last screen-level item before the final regression pass. Replaced the plain
`Dropdown` + bare bubble list with a team-aware active-team card, a welcome state with real suggested prompts,
and tool-result-specific display components instead of leaving every tool result to be restated as prose.
Three "real fork" decisions confirmed with the user up front, same pattern as every prior phase: keep
`Dropdown` as the team selector (not a new horizontal team-card scroller); lay the 4 surviving suggested
prompts out as a 2×2 grid (not a horizontal scroller or vertical list - "Matchup analysis" was dropped, no
opposing-team tool exists in `apps/server/src/tools`); and build dedicated structured result cards for
`analyze_team`/`validate_team`/`search_pokedex`/`get_learnset` rather than leaving everything prose-driven.

**Backend - exposing tool call results (`apps/server`)**: before this session, `/api/chat`'s `toolCalls` only
carried each call's `{name, input}` - the computed result (e.g. `analyze_team`'s defense/offense/speed arrays)
was sent to Claude as a tool_result block and then discarded, so the client only ever saw the model's own
prose summary. `AgentToolCallRecord` (`src/ai/agent.ts`) gained a third field, `result: unknown`, captured
from the same `executeTool()` call already being made (previously the result was computed and thrown away
after building the tool_result block); the `/api/chat` response schema (`app.ts`) and the mobile client's
`AssistantToolCall` type (`src/state/assistantClient.ts`) widened to match. Purely additive - no change to
`apps/server/src/tools/*.ts` (tool behavior), `packages/schemas`, or `packages/rules-engine`, and
`app.test.ts` never exercises a successful tool-call response (offline-only, per its own comment), so the
baseline 25 server tests were unaffected by the change.

**`effectivenessDisplay.ts`** (new, `apps/mobile/src/constants/`): `TYPE_ABBREVIATION`/`cellBackgroundColor`/
`cellLabel`/`cellTextColor` extracted out of `team/[teamId]/analysis.tsx` (which previously had its own
`cellStyle` returning local `StyleSheet` keys) into pure functions returning color strings directly - needed
once a second consumer (the new chat result card below) wanted the exact same multiplier→color/label mapping
`analysis.tsx` already had, pure-function colors are more portable across call sites than named `StyleSheet`
entries. `analysis.tsx` itself is behaviorally unchanged, just re-pointed at the shared module.

**New components (`apps/mobile/src/components/`)**: `AssistantTeamCard` (active-team card - modeled directly
on `TeamCard.tsx`'s existing name+`ValidityBadge`+6-portrait-`spriteRow` pattern, with `Dropdown` added as the
selector; a `compact` prop drops the portraits/badge once `messages.length > 0`, per the brief's "shrink once
the conversation begins"); `SuggestedPromptGrid` (the 2×2 grid, exactly 4 cards, each firing a real
`sendMessage` call with real question text, shown only on an empty conversation); `TeamAnalysisResultCard`
(renders `analyze_team`'s result - a condensed defense matrix and offense coverage list using
`effectivenessDisplay`, plus `SpeedTierChart` reused as-is for speed); `ValidationResultCard` (renders
`validate_team`'s result - a pass/fail `StatusBadge` plus the same severity-colored issue list
`team/[teamId]/index.tsx` already used); `PokedexResultList` (renders `search_pokedex` matches as
`PokemonPortrait` + `TypeBadgeRow`, satisfying "Pokémon recommendations using existing artwork and type
badges"); `LearnsetResultList` (renders `get_learnset`'s moves as compact rows with `TypeBadgeRow` +
`CategoryBadge`). All four result cards take `result: unknown` and runtime-guard the shape before rendering
(render nothing rather than crash on a malformed/error-shaped tool result) - no new Zod schemas, since these
are dumb display components reading already-computed tool JSON.

**`app/assistant.tsx`**: dispatches each message's `toolCalls` to the matching result card by `name`
(unmapped tool names, e.g. `review_battle_notes`, fall back to the pre-existing "Used: `name`" text note
rather than silently disappearing); `propose_team_edit` keeps rendering through the existing
`ProposedEditCard`, unchanged, placed after the result cards so the message's own "recommendation" stays
visually last/distinct from its supporting prose + structured data. `handleSendText(text)` replaces the old
single `handleSend`, shared by the manual composer and every suggested-prompt card. `sendMessage`/
`resolveProposedEdit`/`assistantContext`'s API shape are all untouched.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged (additive `result` field only). Real
`expo start --web` + Playwright pass against a live `apps/server` (real `ANTHROPIC_API_KEY` configured in
this environment) at a 420px mobile viewport: clean bundle fetch (0 `UnableToResolveError`,
`AssistantTeamCard`/`SuggestedPromptGrid`/`TeamAnalysisResultCard` symbols present, ~7.2MB). Drove all 4
suggested prompts end-to-end against the real backend - "Team legality" round-tripped `validate_team` and
rendered a "Legal" `ValidationResultCard`; "Type coverage" round-tripped `analyze_team` and rendered the full
defense matrix + offense coverage + `SpeedTierChart` (speed ties correctly badged, bars/sprites intact);
"Learnsets" round-tripped `get_learnset` and rendered Heatran's moves with type/category badges. Confirmed
the active-team card shows all 6 portraits + `ValidityBadge` on the welcome state and shrinks to just
name+dropdown immediately once a message sends; composer stayed visible and anchored above the bottom nav in
both states. Zero console/page errors across every run. **Caveat not fully verified**: "the keyboard does not
obscure the composer" could only be checked structurally (composer stays anchored, not pushed off-screen,
`KeyboardAvoidingView`'s platform-conditional `behavior` prop unchanged) - headless Chromium has no real
on-screen software keyboard to trigger an actual resize, so this needs a real device/simulator pass to fully
confirm.

## 73. UI_UX_Redesign.txt §12 item 10: accessibility, responsiveness, regression (implemented)

The brief's own final item, explicitly sequenced last - no net-new screen design, verification/fixes only
against the 9 screens shipped across §64-§72.

**Pre-pass decisions** (both asked of the user before starting, per the brief's own "decide with the user"
flags): (1) before/after screenshots were never produced for any of the 9 completed phases despite the
brief asking for them - decided to skip producing them retroactively and treat it as a known brief item not
followed, going forward only; (2) of the 4 untracked root-level files flagged across 3+ prior sessions:
`.expo/` deleted (stray Expo cache dir); `tsconfig.json` deleted after confirming it's dead - never
git-tracked, not referenced by any `typecheck` script (each package has its own), and matches Expo CLI's
auto-generated root-tsconfig pattern exactly; `UI_Design/` added to `.gitignore` (local-only reference
PDF+zip); `UI_UX_Redesign.txt` itself left untracked/undecided - the user didn't choose to commit it.

**Accessibility audit**: grepped every `Pressable`/`TouchableOpacity` across `src/components/` and `app/`
against `accessibilityRole`/`accessibilityLabel` presence - roughly 35 interactive elements across ~30 files
had neither (only `Dropdown`'s option rows, `FilterChip`, `SearchField`, `PokemonHeroCard`'s calc button, and
`OverflowMenu`'s trigger already had them, from §66-§69). Added `accessibilityRole="button"` (or `"switch"`
for the 5 binary toggles, `"link"` for external/internal navigation-only rows) plus a descriptive
`accessibilityLabel` to every one of them, covering both shared components (`Button`, `Chip`,
`SegmentedControl`, `OverflowMenu`'s action rows, `ExpandableCard`, `RankingCard`, `InfoDisclosure`,
`SuggestedPromptGrid`, `PokemonGridCard`, `PokemonListCard`, `DamageResultCard`'s KO-breakdown toggle,
`StatStageControls`, `StatAllocationGroup`, `TeamRosterCard`, `TeamCard`, `AppShell`'s nav items,
`FieldConditionsCard`'s toggles/suggestion, `NatureGrid`'s grid cells, `CommonBuildsCard`'s links,
`ProposedEditCard`'s Accept/Reject, `MoveInfoButton`, `Dropdown`'s own trigger + Close button) and inline
screen-level `Pressable`s (`assistant.tsx` Send, `team/[teamId]/analysis.tsx`'s Trick Room/Tailwind toggles +
mechanics link, `meta/*` attribution links + pager buttons + team-member chips, `calculator.tsx` mechanics
link, `team/[teamId]/index.tsx` toolbar buttons, `versions.tsx` revert, `battles.tsx` tally +/- and delete,
`pokedex/[pokemonId].tsx` Open Calculator).

**Two real bugs found and fixed during the a11y pass itself** (not in the original 9 phases' scope, surfaced
only once the new props were live-tested):

1. **Nested `<button>` elements** (`TeamRosterCard`, `TeamCard`): giving the row's own outer `Pressable`
   `accessibilityRole="button"` makes react-native-web render it as a literal `<button>` - but both cards
   already nest `OverflowMenu`'s own button-rendered trigger inside that row, and HTML forbids a `<button>`
   containing another `<button>` (confirmed via a live React DOM-nesting console warning during Playwright
   verification, not just linting). This is itself a nested-interactive-elements a11y violation, not just an
   HTML-validity nicety. Fix: dropped `accessibilityRole="button"` from just these two outer rows (keeping
   `accessibilityLabel` for a name), since every other 9-screen Pressable audited doesn't nest another
   interactive Pressable inside it.
2. **`accessibilityState={{checked/selected/expanded}}` is a no-op on web** in the installed
   `react-native-web` version - confirmed by reading its `createDOMProps` source: it only reads flat
   `accessibilityChecked`/`accessibilitySelected`/`accessibilityExpanded` (or raw `aria-*`) props, never the
   nested `accessibilityState` object React Native's native platforms use. React Native's own `View.js`
   merges `aria-checked`/`aria-selected`/`aria-expanded` into `accessibilityState` for native, so using the
   flat `aria-*` props directly (instead of `accessibilityState`) is the one spelling that works on both
   platforms - switched every toggle/selection-state Pressable added in this pass to that form and verified
   `aria-checked` flips `false`→`true` live in the DOM on click.

**Contrast fix** (`elementalTheme.ts`): measured actual WCAG contrast ratios (standard relative-luminance
formula) for every `TYPE_COLORS`/status-tone value as rendered - full-saturation text color over its own
`muteWithNavy(tint, 0.3)`-blended badge background (`TypeBadgeRow`, `StatusBadge`, `FilterChip`). 10 of 18
types and 2 of 4 status tones fell below the 4.5:1 AA threshold for text that size (12px/10px bold doesn't
qualify as "large text"), several badly - ghost 2.45:1, dragon 2.55:1, dark 2.27:1, poison 2.61:1, fighting
2.66:1. Added `badgeTint(hex)` (blends 40% toward white) and applied it to the text/icon color (not the
border, which isn't a text-legibility concern) in all three components; re-measured all 22 values at ≥4.5:1
with margin, preserving each color's hue identity rather than genericizing them to a single "accessible"
tint.

**Responsiveness + regression**: real `expo start --web` + Playwright (never just typecheck/compile) at both
390px and 1280px viewports across all 6 tabs, the 4 team-scoped nested routes (member editor, analysis,
calculator, versions, battles), and pokedex/meta/meta-tournaments detail routes reached via their own
accessibility-labelled rows (not synthetic `href` selectors, since react-native-web's programmatic
`router.push` navigation doesn't render real anchor tags) - zero horizontal overflow, zero console
errors/warnings, bundle ~7.2MB with `AppShell`/`Teams` symbols present (healthy, not a misrooted ~4MB).

**Known-caveat re-check requested by the user, not silently resolved**: the AI Assistant's
"keyboard doesn't obscure the composer" item (§72) remains structural-only - still needs a real
device/simulator pass, unchanged this session.

**Calculator cold-load race, fixed** (user chose "fix now" over deferring when asked): the known bug from
§68 - `team/[teamId]/calculator.tsx`'s attacker/defender roster selection never resolved on a true cold page
load - was root-caused and fixed. `attackerIndex`/`attackerMode`/`attackerMoveId`/`defenderIndex` were seeded
from `useState`'s initial-value argument, which only evaluates once on the very first render; on a cold load
`TeamsProvider`'s async SQLite fetch (`teamsContext.tsx`) hasn't resolved yet at that point (`teams=[]`,
`isLoading=true`), so `team` is `undefined` and these all computed their empty-team fallback - then stayed
stuck there forever once the real team data arrived, since nothing ever re-ran the selection logic. Fix:
seed all four as empty/null and run the same default-selection logic once in a `useEffect` gated on
`isLoading` transitioning to `false` (tracked via a `useRef` guard so it fires exactly once and never
clobbers a later user-driven selection). Verified via a genuinely-cold Playwright page (first navigation of
a fresh browser context goes directly to `/team/{id}/calculator`, no prior in-app navigation to warm the
context): attacker now correctly resolves to the team's first eligible member (Heatran) with its first move,
defender to a different member (Garchomp), and a real damage result computes - all previously stuck on
"Manual build"/nothing-selected.

**Verified**: `pnpm -r build/typecheck/test` green, 204 tests unchanged throughout (every fix above is
UI/accessibility/state-timing, no schema or rules-engine surface touched).

## 74. UI refinement brief ("Pass 3", `UI_DesignV2/`) - staged refinement pass (implemented)

A follow-up PDF brief (not the original `UI_UX_Redesign.txt`) asked for a refinement pass on top of
the already-shipped Elemental Night redesign (§64-73), prioritising mobile usability, visual
consistency, information density, and competitive readability. Audited the live app first (two
Explore passes over every screen/component the brief named) rather than assuming the brief's own
"Stage 1 shared foundations" was still needed - most of it (theme tokens, `ScreenHeader`/`AppShell`,
6 nav destinations, Attacker/Defender/Field state-preservation guardrails, the defensive matrix's
4x/2x/resist/immune coloring + horizontal scroll + pinned identifier column, Pokédex listing
filters, atomic form-switch data updates, destructive-action confirmation) was already correct and
needed verification only, not rework. Implemented four stages against the real gaps the audit found:

**Stage 1 - shared foundations:**
- `RosterGrid.tsx` (new): responsive 6-slot roster strip - a single equal-width row when it fits,
  else a balanced two-row grid (never a lopsided 4+2), replacing the uncontrolled `flexWrap` sprite
  rows previously duplicated in `TeamCard.tsx` and `AssistantTeamCard.tsx`. `PokemonPortrait.tsx`'s
  `size` prop now also accepts a raw number (not just sm/md/lg) so the row layout can compute an
  exact per-tile width.
- `app/assistant.tsx`: added `scrollToEnd()` on new messages/send (previously absent entirely -
  "scroll messages to the latest response" wasn't implemented) and a `keyboardVerticalOffset`
  accounting for `ScreenHeader`'s height (exported as `SCREEN_HEADER_CONTENT_HEIGHT`), since the
  `KeyboardAvoidingView`'s top edge sits below that header, not at the screen's true top.

**Stage 2 - competitive tools:**
- `ChipRow.tsx`: new opt-in `wrap` prop (default unchanged, so the other call sites - Pokédex form
  selector, mechanics filters - are unaffected); `FieldConditionsCard.tsx`'s weather/terrain/screens
  rows now wrap instead of horizontally scrolling with no affordance that more options exist
  off-screen.
- `CalculatorBody.tsx` (new): the Attacker/Defender/Field/Result skeleton that `app/calculator.tsx`
  and `app/team/[teamId]/calculator.tsx` had duplicated near-identically was extracted into one
  shared component (user's explicit choice over leaving the duplication - see question asked at
  planning time). Each screen keeps 100% of its own state/handlers/calculation logic untouched and
  passes its attacker/defender build-source UI in as `attackerSource`/`defenderSource`; this is a
  structural JSX move, not a behavior change (verified: species/form/tab-switch state preservation
  all still hold post-extraction). This also made the damage summary persistent: `DamageResultCard`
  now renders pinned below the scrollable build/field area instead of after it in-flow, so a valid
  result is visible immediately without scrolling past both builds and field conditions.
- `effectivenessDisplay.ts`: neutral (1x) matrix cells now render an explicit "1×" label on a
  distinct muted navy fill (`effectivenessColors.neutral`, new) instead of blank/page-background -
  the brief's own requirement to show every bucket "explicitly when known" previously excluded 1x.
  New `offenseCellBackgroundColor`/`offenseCellTextColor` give a team's super-effective offensive
  coverage (>=2x) success/green styling instead of reusing the defensive weak2x/weak4x red: a
  weakness and a beneficial coverage hit are now visually distinct in both
  `app/team/[teamId]/analysis.tsx` and the AI Assistant's `TeamAnalysisResultCard.tsx`.
  `EffectivenessLegend.tsx` (new, shared by both): the brief asked for "a legend" but neither screen
  had one - added Immune/Resist/Neutral/Weak/4× Weak swatches so color isn't the only signal.

**Stage 3 - browsing/editor:**
- `app/pokedex/[pokemonId].tsx`: Overview/Abilities/Learnset were one long always-rendered scroll
  with no tabs at all - now a `SegmentedControl` (reused, not a new component) with the identity
  card always visible above it. Added a sticky condensed name+types bar that fades in once the
  content scrolls roughly past the identity card (brief: "small identity summary on scrolled
  sections"). Learnset gained a `SearchField` + Type/Category `Dropdown` filters (reusing the exact
  components the Pokédex listing screen already uses) and split the single combined
  "power / accuracy / pp" string into three explicit labelled POW/ACC/PP columns with a header row,
  keeping the existing `?? "—"` missing-value convention per column. Confirmed Speed was already
  correctly populated in the real app (the brief's "data note" about a mockup screenshot gap did not
  describe an actual app bug).
- Pokémon editor: verification-only - it already used the same compact identity card + build
  settings grouping as the calculator; no changes needed.

**Stage 4 - Teams and AI:**
- `AssistantTeamCard.tsx`: added a chevron toggle so the roster/validity badge that `compact` mode
  hides once a conversation starts can be reopened on demand (brief: "a way to reopen context"),
  instead of staying hidden for the rest of the session. Also split the name row from the
  badge/selector row - sharing one row among team name + Valid badge + 160dp selector was truncating
  longer team names at phone widths ("Exa…"), found during Stage 1's own visual verification, fixed
  here since it's the same file.
- `TeamCard.tsx`/My Teams: swapped in `RosterGrid`.
- Meta/Mechanics/Battles/History: verification pass only - all four already matched the brief
  (segmented Ladder/Tournaments control with format/updated-date + collapsible methodology,
  search+category-chip mechanics browser with verification-status badges, clean empty states)
  with no changes needed.

**Flagged, not implemented**: the brief describes relocating an existing header "settings" icon into
a non-overlapping position. No settings feature exists anywhere in the app (confirmed by grep across
`src`/`app`) - there is nothing to relocate, and adding one would be new scope, not a refinement, so
nothing was added. The AI Assistant's on-screen-keyboard-clears-composer behavior (§72's open item)
is still only verified structurally via headless Chromium, which has no real keyboard - unchanged,
still needs a device/simulator pass.

**Verified**: `pnpm -r build/typecheck/test` green throughout every stage, 204 tests unchanged (no
schema/rules-engine/data surface touched - every change is UI composition, styling, or shared-state
timing). Each stage additionally verified against the running web build (Playwright over
`expo start --web`): My Teams/Assistant roster grids at 360dp and 1024dp, field-condition chip
wrapping, the sticky damage summary + tab-switch state preservation on both calculator entry points,
the Analysis matrix's new neutral/offense coloring and legend, Pokédex entry's tabs/sticky
identity/learnset filters, and the Assistant's compact/reopen toggle - zero console errors across
all checks.

## 75. §74 follow-up: user bug reports + Alolan Ninetales form (implemented)

User feedback on §74's live build surfaced one real regression, one real layout bug, a real data
gap worth fixing now, and a feature request - each investigated against the running app (not fixed
on assumption) before touching code.

**Calculator result bar regression (own mistake, fixed)**: §74's "persistent damage summary" made
`DamageResultCard` pin open *in full* (range, HP%, effectiveness, KO breakdown, HP bar) - eating
roughly half a phone screen, when the brief's own mockup shows a collapsed "Damage result / View
result ›" bar. Added `expanded`/`onToggleExpanded` controlled props to `DamageResultCard`: collapsed
state now shows just the title + a one-line headline (`85–100 dmg · 36–43% HP`, or the existing
incomplete-state prompt) + a chevron; the full breakdown (HP bar included) only renders once tapped
open. State lives in `CalculatorBody` (one `resultExpanded` boolean, default collapsed), shared by
both calculator screens same as everything else `CalculatorBody` already owns.

**Pokédex entry "Add to Team"/"Open Calculator" misalignment (fixed)**: `Dropdown` always renders its
own label line above its trigger box; the adjacent `Pressable` button had no matching label, so
`alignItems:"flex-end"` left the button floating near the label text instead of level with the
trigger box. Fixed with an invisible label-height spacer above the button (`accessibilityElementsHidden`
so it doesn't reach screen readers) and switched the row to `alignItems:"flex-start"` - both controls'
tops now align correctly.

**Ability detail popup (new, built)**: `AbilityInfoButton.tsx` mirrors the existing `MoveInfoButton`
pattern exactly (small (i) button -> modal card), translating each of an ability's modeled
`AbilityEffect` entries (see `ability.ts`'s schema) into one plain-language line - e.g. Levitate's
`type-immunity` entry -> "Immune to Ground-type moves", Huge Power's `stat-multiplier` -> "Attack is
multiplied by 2×". Abilities have no flavor-text field at all (only these mechanical effects, and
most seeded abilities have none modeled) - the popup says "No modeled effect in this app yet" rather
than fabricating a description, same discipline as everywhere else in this project. Wired in via a
new `ChipRow` `trailingAccessory` prop (same pattern `Dropdown` already had for `MoveInfoButton`) at
every Ability `ChipRow` call site (Pokémon Editor, `ManualPokemonFields` used by both Calculator
screens) plus a per-row button in the Pokédex entry's Abilities tab list (multiple abilities, not a
single current-selection button like the other two sites).

**Real data-pipeline bug found and fixed: Alolan Ninetales**. User reported Showdown-text import
couldn't match "Ninetales-Alola" - confirmed via a live import attempt it wasn't a parsing bug: no
`PokemonForm` for it existed at all. Investigating `learnsets.ts` turned up the actual root cause:
the Champions dex page for Ninetales lists *both* the Kantonian and Alolan forms' movepools, and
whatever originally scraped/merged this fixture concatenated both movepools into the single
`ninetales-base` entry instead of splitting them - the Alolan-exclusive moves (Aurora Veil, Blizzard,
Freeze-Dry, Moonblast, Play Rough, Snowscape, Triple Axel, Wonder Room, ...) were already present in
the fixture data, just silently misattributed to the wrong (Fire-type, Kantonian) form the whole
time. Fixed by splitting that merged array into `ninetales-base`'s real moveset plus a new
`ninetales-alola` learnset entry, and adding the missing `PokemonForm` itself:
- Verified live via `https://www.serebii.net/pokedex-champions/ninetales/` (fetched directly this
  session, not asserted from memory): Ice/Fairy typing, base stats 73/67/75/81/100/109, and the
  Alolan movepool cross-checked move-for-move (62 moves, exact match) against what was already
  sitting in the merged fixture array - strong independent confirmation this was a real
  misattribution, not guessed data.
- `snow-warning`/`snow-cloak` abilities already existed with `snow-warning`'s `auto-weather: snow`
  effect already modeled (added for some other Snow Warning user originally) - verified end-to-end
  in the Calculator that switching to this form + Snow Warning still surfaces the existing "Snow
  Warning would set this on switch-in" suggestion correctly, no new ability-effect work needed.
- Artwork: `scripts/downloadSprites.ts` only ever fetched distinct art for Mega forms
  (`form.isMega`). Added an explicit `OTHER_DISTINCT_ART_FORM_IDS` list (currently just this one
  form) reusing the exact same PokeAPI-slug lookup rather than renaming
  `MEGA_FORM_ARTWORK_SPRITES` for one additional form; confirmed the PokeAPI slug `ninetales-alola`
  resolves directly (live `/api/v2/pokemon/ninetales-alola` fetch, abilities field independently
  matching Serebii) before relying on it, then ran the real script (not hand-edited the
  auto-generated `sprites.ts`) - 86/86 Mega+other-form artwork hits, 254/254 species icons/artwork
  unchanged.
- Does not change the 254-species count or any "Regulation M-D species" scope language - this is a
  second `PokemonForm` under the already-seeded `ninetales` species (dex #38), same relationship
  Mega forms already have to their base species.

**Stat allocation "incorrect" report - investigated, not reproduced**: tested the user's exact EV
line (`32 HP / 2 SpA / 32 Spe`) through `convertEvsToStatPoints` against two real resolvable species
and got exactly the documented heuristic's output both times (32 EV -> 4 points, 2 EV -> 0 points,
consistent with the existing 0–252-EV-to-0–32-point scale) - no bug found. Likely explanation: the
user's only reproducible example (Ninetales-Alola) didn't resolve to a species at all before this
session's fix, so there was no way to see a correctly-attributed result for it; worth re-confirming
with the user now that the species resolves.

**Verified**: `pnpm -r build/typecheck/test` green (still 204 tests - `packages/data`'s own
referential-integrity test, which checks every learnset move id against the move fixture, passed
with the new `ninetales-alola` entry without needing any new move fixtures, confirming every split-
out move already existed). Live-verified via Playwright across Calculator (collapsed/expanded
result, both entry points), Pokédex entry (action-row alignment, ability popups on both a modeled
ability (Huge Power) and an unmodeled one (Overgrow), Ninetales form switch), Import Team (the
user's exact original Showdown text, now resolving fully), and the Pokémon Editor (moves/stats/
ability all correctly populated post-import).

## 76. §75 follow-up: the §75 Ninetales bug was systemic - 16 species, 19 new forms (implemented)

User asked what it would take to add more regional forms (naming Hisuian Arcanine). Rather than
treat Ninetales as a one-off, scanned every `learnsets.ts` entry for the same signature (a form's
moveIds array containing each move duplicated, from the original scrape concatenating two forms'
move tables off one Champions dex page without splitting them into separate form entries). Found
**16 species** affected, not one - the exact same bug class, at real scale.

**Species fixed this pass** (19 new `PokemonForm` entries total): Arcanine (Hisuian - the species
the user actually named), Avalugg (Hisuian), Decidueye (Hisuian), Goodra (Hisuian), Indeedee
(female - distinct stats/ability from male), Persian (Alolan), Raichu (Alolan), Samurott (Hisuian),
Slowbro (Galarian), Slowking (Galarian), Stunfisk (Galarian), Typhlosion (Hisuian), Zoroark
(Hisuian), Basculegion (female - found to share an *identical* movepool with the male form already
in the fixture, once deduplicated), Lycanroc (two extra forms beyond the already-seeded Midday:
Midnight and Dusk), and Tauros (three Paldean breeds - Combat/Blaze/Aqua - alongside the already-
seeded Kantonian form).

**Verification discipline, same standard as §75's Ninetales fix, applied to every single one**:
- Fetched each species' real Champions dex page live (not recalled from training data) for the new
  form's types/base stats/abilities.
- A first attempt to algorithmically split each merged array (new-form's real movepool subtracted
  from the merged total = "whatever's left must be the base form's real movepool") was caught and
  discarded before being applied to any file: subtracting a new form's moves also removes every
  move the *base* form legitimately shares with it (Protect, Substitute, Rest, ...), silently
  stripping real move access from already-existing, already-used forms. Re-fetched each base form's
  own real movepool directly from Serebii instead, same as the new forms, then verified `base ∪
  all-new-forms = the original merged array exactly` (not off by any move in either direction)
  before writing anything - this caught one real gap (Lycanroc's merged array had `thunder-punch`
  unaccounted for by any of the three forms' fetched lists; a targeted follow-up fetch confirmed it
  belongs to Midnight only, added there).
- Every fetched move cross-checked against the existing `MOVES` fixture (zero needed adding - the
  full ~900-move pool already covered every regional form's kit) and against the pre-existing
  merged array (zero moves asserted that weren't already sitting in the fixture somewhere,
  confirming every fix is a genuine re-split of already-scraped data, not newly-asserted content).
- 5 new ability ids needed adding (`rattled`, `surge-surfer`, `quick-draw`, `curious-medicine`,
  `mimicry`) - all unmodeled (`effects: []`), consistent with the vast majority of this fixture;
  `scrappy`, `sap-sipper`, `snow-warning`-style already-modeled abilities some of these new forms
  also use required no changes, they just now apply to a form that can actually be selected.
- Artwork: extended `downloadSprites.ts`'s `OTHER_DISTINCT_ART_FORM_IDS` list (added in §75) with
  all 19 new form ids. Two PokeAPI slug mismatches found and fixed with an explicit
  `POKEAPI_SLUG_OVERRIDES` map rather than guessed: this project's ids follow Showdown's convention
  (`indeedee-f`, `tauros-paldea-combat`) but PokeAPI uses its own (`indeedee-female`,
  `basculegion-female`, `tauros-paldea-combat-breed` / `-blaze-breed` / `-aqua-breed`) - each
  confirmed via a live PokeAPI fetch before relying on it. Ran the real script (not hand-edited the
  auto-generated `sprites.ts`) - 105/105 Mega+other-form artwork hits (up from 86/86 in §75),
  254/254 species icons/artwork unchanged.
- Does not change the 254-species count or "Regulation M-D species" scope language - every new form
  is a second (or third/fourth) `PokemonForm` under an already-seeded species, same relationship
  Mega forms already have to their base species.

**Caught by a live end-to-end test before declaring done, not just the fixture-level checks above**:
an import-flow verification script exercising Arcanine-Hisui and Tauros-Paldea-Blaze revealed
Arcanine itself - the species the user originally asked about by name - had been left out of the
initial "16 species" implementation pass entirely, despite having been flagged in the very first
duplicate-scan. Added it in a follow-up round using the identical process above before running the
final verification pass. Worth remembering: cross-check a worked list against the user's own
original example before calling a systemic fix complete, not just against your own derived scope.

**Verified**: `pnpm -r build/typecheck/test` green (still 204 tests, `packages/data`'s referential-
integrity test passing with zero new move fixtures needed across all 19 new forms). Live-verified
via Playwright: Showdown-text import of both Arcanine-Hisui and Tauros-Paldea-Blaze in one team
(both resolved cleanly), and all three Lycanroc forms' Pokédex entries (distinct artwork/stats
confirmed per form via form-selector switching).

## 77. Real hosting: Azure Container Apps backend + installable Android build (implemented)

Resolves the two hosting gaps §44/§57 deliberately deferred as "billable/infra work": the AI
assistant previously only worked while the dev PC ran `apps/server` locally behind a Cloudflare
quick tunnel (random URL, expired on every `cloudflared` restart), and the mobile app only ran via
`expo start` dev server/dev client, never as a real installed app. User created a fresh Azure
subscription and an EAS/Expo account for this session specifically to resolve both.

**Backend → Azure Container Apps** (resource group `pokemon-champions-rg`, region `eastus2`,
Consumption plan, container app `pokemon-champions-server`):

- New root-level `Dockerfile` (not `apps/server/Dockerfile` - has to sit at the repo root because
  `az containerapp up --source .` only looks for a Dockerfile at the root of the given source
  directory, and the build needs repo-root context anyway for the sibling `packages/*` workspace
  deps) plus a root `.dockerignore`.
- Deployment is **GitHub Actions**, not Azure's ACR Tasks remote build - `az containerapp up
  --source` hit `(TasksOperationsNotAllowed)`, a documented anti-abuse restriction Azure applies to
  brand-new subscriptions with no fixed lift timeline. `az containerapp up --repo
  <github-url> --branch main` set up `.github/workflows/pokemon-champions-server-
  AutoDeployTrigger-*.yml` instead - builds on GitHub's runners, pushes to the ACR instance the
  first attempt had already created, deploys to the Container App. Every push to `main` touching
  the backend now redeploys automatically; no manual redeploy step exists anymore.
- The extension's own `--repo` service-principal auto-creation is broken in this preview build
  (`containerapp` extension `1.3.0b6`) - silently fails with no real error surfaced ("Failed to
  create service principal"). Worked around by creating the SP manually (`az ad sp
  create-for-rbac`, Contributor role scoped to the resource group) and passing it explicitly via
  `--service-principal-client-id/-secret/-tenant-id`.
- The generated workflow also had its own bug: literal unsubstituted template placeholders
  (`_dockerfilePathKey_: _dockerfilePath_`, `_targetLabelKey_: _targetLabel_`) instead of being
  omitted when not needed. Deleted both lines by hand in the committed workflow file.
- Three real application bugs only this clean, isolated build environment exposed (none were CI
  flukes - each reproduced locally by staging the exact Docker build context, `apps/mobile`
  excluded, in a scratch directory, confirming the failure then the fix):
  1. `tsconfig.base.json` wasn't copied into the Docker build stage - `packages/schemas/data/
     rules-engine` and `apps/server` all `extends` it, so `tsc` silently fell back to default
     compiler options, which cascaded into dozens of unrelated-looking `zod`/`Map`/`Set` type
     errors. Fixed by adding it to the Dockerfile's `COPY`.
  2. `packages/data`'s `ladderUsageLive.ts`/`tournamentUsageLive.ts` use `fetch`/`setTimeout`/
     `AbortController`/`console`/`clearTimeout` but never declared `@types/node` - only worked
     locally because `apps/mobile`'s dependency tree happens to hoist `@types/node` into the
     shared root `node_modules`, and Docker's build context excludes `apps/mobile` entirely. Fixed
     by adding the real, previously-missing devDependency.
  3. `apps/server`'s Fastify instance bound to its default host, `127.0.0.1` - fine on a dev
     machine (same-host access), but unreachable from outside its own container, so Azure's
     ingress proxy got connection-refused against an app that was in fact running and had passed
     its own `/health` check from inside the container. Fixed with `host: "0.0.0.0"`.
- Verified live: `/health` returns real data (254 Pokémon loaded) and `POST /api/chat` correctly
  401s without the Bearer secret and reaches real Zod validation with it - at
  `https://pokemon-champions-server.wonderfulpond-48cab135.eastus2.azurecontainerapps.io`.
- Cost: configured `min-replicas 0, max-replicas 1` (scale-to-zero) initially. User reported slow
  first-message latency after any idle gap; live request logs (`az containerapp logs show`) showed
  the inherent per-request cost separately from the cold-start cost - real warm-request response
  times were 7-20s on their own (multi-turn tool-calling, each tool round-trips to Claude - not a
  hosting problem), with cold start adding on top of that after the 5-minute idle cooldown. Pulled
  live rates from Azure's public retail-prices API (not memorized/guessed figures) for the
  Standard/Consumption vCPU+memory meters in `eastus2`: keeping `min-replicas: 1` (always-warm)
  would cost roughly **$11-15/month** at this app's 0.5 vCPU/1Gi size and this user's light usage
  level, versus near-$0 scaled-to-zero. Left as an open decision for the user, not yet changed from
  scale-to-zero as of this entry.

**Mobile → real installable Android build, via EAS Build** (not just `expo start` dev client):

- `apps/mobile/app.json`: added the missing `android.package` (`com.kentsimmons95.
  pokemonteambuilder`) - required before EAS can build a real app identity; none was set before.
- New `apps/mobile/eas.json`: a `preview` build profile (`distribution: internal`, `android.
  buildType: apk`) - a directly-sideloadable APK, not a Play-Store-only AAB.
- `npm install -g eas-cli` instead of the documented `npx eas-cli` - the npx-cached install hit a
  corrupted-module error (`Cannot find module './stringify'`) on this machine; the global install
  avoided it entirely and is also faster for the many repeat `eas` invocations this session needed.
- Two more build-only bugs, each exposed only by EAS's from-scratch git checkout (neither
  reproducible from a normal local dev session, same "clean environment exposes real bugs" pattern
  as the backend fixes above):
  1. EAS Build runs a fresh `pnpm install` but never runs this repo's own `pnpm -r run build` step
     - so `packages/schemas/data/rules-engine`'s `dist/` (what their `package.json` `main` fields
       point to) didn't exist, and Metro failed resolving `@pokemon-champions/rules-engine` from
       `import-team.tsx`. Fixed with a new `eas-build-post-install` lifecycle script in `apps/
       mobile/package.json` (`pnpm --filter "@pokemon-champions/mobile^..." --if-present run
       build`, run from the repo root) - EAS automatically runs this script, if present, right
       after `pnpm install`.
  2. `apps/mobile/src/constants/backendConfig.ts` was gitignored (deliberate - this repo is public,
     real tunnel URL/secret couldn't be committed, per §44) - meaning EAS's clean git checkout
     never had it at all, breaking Metro resolution from `assistantClient.ts`. Replaced the whole
     gitignored-file pattern with Expo's standard `EXPO_PUBLIC_*` env var inlining instead:
     `backendConfig.ts` is now just a committed wrapper around `process.env.EXPO_PUBLIC_
     BACKEND_URL`/`...ASSISTANT_SHARED_SECRET`, with real values coming from `apps/mobile/.env`
     locally (gitignored, `.env.example` committed) and from an EAS "preview" environment (`eas
     env:set preview --name ... --value ...`, wired into `eas.json`'s `preview` profile via
     `"environment": "preview"`) for cloud builds. Removes the old hand-maintained-every-session
     file entirely, not just patches around it.
- First successful APK: `eas build --platform android --profile preview --no-wait`, polled via
  `eas build:view <id> --json` rather than letting `eas build` block in the foreground - builds
  take 15-20 min and several background-task attempts got silently killed by unrelated session
  restarts during this session, so `--no-wait` + manual polling proved more reliable than a single
  long-lived foreground/background wait.
- Installed on the user's own Android phone (Play Protect initially blocked the unsigned/
  non-Store APK - resolved by the user allowing the install manually) and confirmed working over
  cellular data, not the dev machine's network.

**Deferred, not forgotten**: iOS build (user has Android only, no Apple Developer account);
`min-replicas` cost/latency tradeoff above, left at scale-to-zero; EAS Update for OTA JS-only
pushes without a full rebuild+reinstall cycle, raised as a possible future convenience but not
scoped or built.

## 78. Ability flavor text for all 228 seeded abilities (implemented)

Closes the gap `AbilityInfoButton.tsx` had been honest about since its own creation: `AbilitySchema`
had no description field at all, so the info popup could only ever show modeled mechanical effects
(16 of 228 abilities) and said flavor text "isn't seeded anywhere" for everything else.

- New `description: z.string().min(1)` field on `AbilitySchema`, mirroring how `MoveSchema` already
  has `effectText`.
- Source: each ability's own Serebii AbilityDex page (`serebii.net/abilitydex/<slug>.shtml`)
  "Game's Text" line - the game's own official ability description, not Serebii's own "In-Depth
  Effect" elaboration (which was left unscraped; description is flavor text, not a second mechanics
  field). No single all-abilities table exists there the way moves had `/pokemonchampions/
  moves.shtml` - abilities needed one fetch per ability (228 total), via new
  `scrapeChampionsAbilityDescriptions.ts`. Slugs are derived from each ability's name (lowercased,
  punctuation other than apostrophes stripped) rather than trusting the `<select>` jump-menu
  embedded on every AbilityDex page, which turned out to be missing at least two real, live pages
  (Fire Mane, Eelevate) - every fetch is verified by checking the page's own `<title>` echoes the
  expected name, catching a wrong-slug false-positive rather than just trusting HTTP 200. A handful
  of this project's custom/Champions-exclusive-sounding ability names (Mega Sol, Dragon's Maw, Fire
  Mane, Eelevate, Piercing Drill, Dragonize, Aura Guard) turned out to have real AbilityDex pages
  too - Serebii tracks Pokemon Champions-exclusive abilities there alongside mainline ones, not on
  a separate Champions-specific sub-site the way moves/items are. Scraped 228/228 cleanly, 0
  failures.
- `mergeScrapedAbilityDescriptions.ts` applies the new field via a targeted text splice on
  `abilities.ts`'s source (matched by `id`, inserted after each entry's `name` field) rather than a
  full regenerate (unlike `mergeScrapedMoves.ts`/`addMoveContactFlag.ts`) - this fixture's entries
  reference four different shared provenance constants and have per-entry `effects` arrays of
  varying shape, plus inline comments spanning multiple entries; reserializing from the imported
  array would have lost those.
- `AbilityInfoButton.tsx` now shows `ability.description` above the existing modeled-effects list
  (which still says so honestly when an ability has no modeled mechanic - that part is unchanged).
- Verified via the real app, not just typecheck: ran `expo start --web`, confirmed the bundle
  contains both the component and the actual scraped description text (e.g. Fire Mane's "Boosts the
  power of the Pokémon's Fire-type moves by 50%"), no `UnableToResolveError`.
- Test-suite fallout fixed along the way: `packages/schemas`' own `AbilitySchema.parse(...)` unit
  tests and `packages/rules-engine`'s synthetic `Ability` test fixtures (`damageCalculator.test.ts`,
  `typeEffectiveness.test.ts`) all predate this field and needed a `description` added - the latter
  don't go through `AbilitySchema.parse` and aren't type-checked (`__tests__` is excluded from
  `tsc`), so they'd have kept passing at runtime even unfixed, but were fixed anyway for type
  correctness. Baseline test count is now 210 (schemas 30, data 38, rules-engine 111, server 31) -
  the rules-engine/server growth above the previously-documented 99/25 predates this session and
  isn't part of this change; noted here since this milestone is what next surfaced the staleness.

## 79. Guided EV-spread (Stat Point) deduction from a described damage result (implemented)

The last item from the original §15 backlog: the user describes a damage result they saw (their
own hit, or one they took) and the assistant works out what Stat Points on the relevant stat would
produce it - unblocked by §(calculate_damage, `a813d1d`) since this reuses that exact formula in
reverse rather than building a second one.

- New `deduceStatPoints` in `packages/rules-engine/src/evDeduction.ts`: given a move, both sides'
  builds, which side's offense/defense stat is unknown (`solveForSide`), and an observed `%HP`
  range, it recomputes `calculateDamage` at every legal Stat Point value (0-32) for that one stat
  and returns which ones produce a damage range overlapping the observation. Deliberately solves
  for exactly one stat at a time rather than attempting a full 6-stat spread - with more than one
  unknown the problem is underdetermined (many different spreads could explain the same number),
  so this models the one well-posed real use case: everything else about a build is knowable or
  assumable, and the actual question is "how much did they invest in this one stat."
  `PreStatCombatant` (baseStats + StatAllocation + StatAlignment kept separate, unlike
  `DamageCombatant`'s single pre-computed `ComputedStats`) exists because the solved stat has to be
  recomputed at each candidate value.
- The result set is always a contiguous Stat Point range, never scattered - relied on and verified
  by test, not just assumed: damage is monotonic in the solved stat (non-decreasing on the attacker
  side, non-increasing on the defender side, since more Defense/Sp. Def can only reduce damage),
  so the matching/non-matching boundary only crosses once across 0-32. A null `matchingRange` means
  no value is consistent with the observation given everything else assumed - surfaced explicitly
  (see below), not papered over with a closest-guess.
- Also flags, per candidate, whether that Stat Point value would push that side's 6-stat total over
  `MAX_TOTAL_STAT_POINTS` (66) given the rest of the allocation as provided - lets the assistant
  narrow "mathematically consistent" down to "also a legal build."
- New `deduce_stat_points` AI tool (`apps/server/src/tools/deduceStatPoints.ts`), wired into
  `AGENT_TOOLS` and the system prompt. Shares `combatantSchema`/`statStagesSchema`/
  `damageOptionsSchema` with `calculateDamage.ts` (now exported from there) rather than duplicating
  them, so both tools stay byte-for-byte aligned on what a "combatant" and "conditions" look like.
  System prompt tells the assistant to ask the user (or state an assumption explicitly) for
  anything else needed to build both sides, and to treat a null `matchingRange` as a signal to
  reconsider those assumptions rather than presenting the nearest candidate as if it were the
  answer - the tool can't distinguish "your assumption about their nature was wrong" from "you
  misremembered the %HP," so it stays honest about surfacing the contradiction rather than
  resolving it silently.
- Tests: `packages/rules-engine/src/__tests__/evDeduction.test.ts` (4 - round-trip reconstruction of
  a known Stat Point value from its own real damage output, monotonic-direction check on the
  defender side, the impossible-observation null case, and the Stat Point cap flag) plus
  `apps/server/src/__tests__/tools.test.ts`'s new `deduce_stat_points tool` block (5 - a real-data
  round trip through the tool layer via `MOVES_BY_ID`/`FORMS_BY_ID`/etc., status-move/unknown-move/
  inverted-range error cases). No mobile UI changes needed - like `calculate_damage`, this tool has
  no client-side special-casing in `assistantContext.tsx` (only `propose_team_edit` does, for its
  Accept/Reject diff), so nothing to verify visually beyond typecheck.
- Baseline test count is now 219 (schemas 30, data 38, rules-engine 115, server 36).

## 80. Opponent/matchup scouting screen (implemented)

User-proposed feature (asked for brainstorming, picked this from several options via
`AskUserQuestion`, then specified the design via four follow-up choices - all four of my
recommendations, see the conversation): paste an opponent's team and see how it matches up against
your own, without saving anything.

- New `analyzeMatchup` in `packages/rules-engine/src/teamMatchup.ts` - unlike
  `teamAnalysis.ts`'s `analyzeTeamDefense`/`analyzeTeamOffense` (each team evaluated against the 18
  generic single types in isolation), this takes two real rosters (`TeamMember[]`, not a full
  `Team` - the opponent side is an ephemeral, never-saved roster, not a real `Team` record) and
  computes every actual-move-vs-actual-Pokemon multiplier in both directions via `getEffectiveness`,
  ability-aware on both sides (defender's own defensive ability effects, attacker's own effects
  like Scrappy). Returns `incomingThreats` (one entry per *my* member, their moves ranked worst-
  first) and `outgoingCoverage` (one entry per *opponent* member, my moves ranked best-first) -
  deliberately real per-member dual-typing rather than `analyzeTeamOffense`'s single-type
  abstraction, since a concrete opponent roster makes the precise version just as cheap (at most
  6×4 = 24 `getEffectiveness` calls per direction) and more informative. Status moves are skipped,
  same convention as `analyzeTeamOffense`.
- New `/team/[teamId]/scout` screen, a sibling to `analysis.tsx` (not a mode inside it - the
  opponent-input step is a distinct enough concern to earn its own screen), reachable via a new
  "Scout" button in the team detail toolbar (5th, alongside Analysis/Calculator/History/Battles).
  Paste box reuses `parseShowdownTeamText` exactly as `import-team.tsx` does, but the parsed roster
  is never saved and isn't padded/bound to this app's 6-roster rule - a partial paste (e.g. 3
  Pokemon actually revealed mid-battle) is valid input, trailing blank/unresolved slots are just
  filtered out rather than kept as empty slots the way a real team import needs them. Multiplier
  badges reuse the existing `effectivenessDisplay.ts` helpers (red-toned `cellBackgroundColor`/
  `cellTextColor` for incoming threats, green-toned `offenseCellBackgroundColor`/
  `offenseCellTextColor` for outgoing coverage) rather than inventing new colors.
- Tests: `packages/rules-engine/src/__tests__/teamMatchup.test.ts` (6 - real seeded Garchomp-vs-
  Heatran 4x threat, symmetry of the two directions, Levitate blocking a defender's own Ground
  weakness, status moves skipped, a blank roster slot handled without throwing, worst-first
  sorting across multiple attackers). Verified live via `expo start --web` + Playwright (not just
  typecheck): the 5-button toolbar renders without clipping, and pasting a real Showdown team
  reproduces the exact expected type-chart numbers by hand-check (Heatran 4x Ground, Latias/Latios'
  Levitate 0x Ground, Tatsugiri 4x from Ice via Icy Wind) - the seeded "Example Team" happened to
  provide broad-enough type/ability coverage that this doubled as a correctness spot-check, not
  just a renders-without-crashing check.
- Baseline test count is now 225 (schemas 30, data 38, rules-engine 121, server 36).

## 81. Lead suggestions + team synergy (implemented)

User-proposed feature (brainstormed via `AskUserQuestion`, then narrowed by a free-text example of
desired *tone* - a ChatGPT-style write-up naming specific support moves/abilities in its reasoning):
rank 2-of-6 lead pairs against an opponent, and surface what's structurally good/missing in the
team itself, both exposed to the AI assistant as tools (not just manual UI), per the user's
explicit ask that the assistant be able to drive this later.

- New curated registry `packages/rules-engine/src/roleTags.ts` - `MOVE_ROLE_TAGS`/
  `ABILITY_ROLE_TAGS` map a small, hand-picked set of real seeded move/ability ids to one of 8
  `RoleTag`s (`priority-pressure`: fake-out; `speed-control`: tailwind, trick-room; `redirection`:
  follow-me, rage-powder; `setup`: calm-mind, swords-dance, dragon-dance; `support`: helping-hand,
  protect; `intimidate-pressure`: intimidate; `speed-ramp`: unburden, speed-boost;
  `priority-support`: prankster), each with a `ROLE_TAG_LABELS` human sentence. This is explicitly
  **not** a simulated mechanic - it doesn't compute stat-stage math, speed doubling, or redirection
  odds the way the damage calculator does; it only recognizes "this moveset/ability includes id X"
  and attaches a label. None of the four tagged abilities have any modeled `AbilityEffectSchema`
  entry, so this doesn't touch or contradict that existing (separate, simulated) effects system.
- New `suggestLeads` in `packages/rules-engine/src/leadSuggestions.ts` - enumerates every 2-of-
  resolved-roster pair, scores each by type-matchup multipliers only (no speed tiers, items, or
  stat spreads - explicit user call), against either an abstract `{kind: "type-core", types}` (1-2
  types, no real opponent roster known) via `analyzeTeamDefense`/`analyzeTeamOffense` on an
  ephemeral 2-member `Team`, or a concrete/partial `{kind: "team", members}` via the existing
  `analyzeMatchup` (§80) - same ephemeral-roster convention scouting already established. Ranks by
  `netScore` (outgoing minus incoming), attaches `roleTags.ts`-derived reasoning text, and surfaces
  the rest of the resolved roster as `backline` unranked (deliberately not a second ranking
  subsystem).
- New `analyzeTeamSynergy` in `packages/rules-engine/src/teamSynergy.ts` - no opponent needed.
  `redundantWeaknesses`: reuses `analyzeTeamDefense`'s per-member data to flag any attacking type
  where 2+ resolved members share the same 4x or 2x multiplier, sorted worst-first.
  `roleCoverage`: one entry per `RoleTag`, present/absent plus which members provide it, from the
  same curated lookup.
- Two new AI tools, mirroring `analyze_team`'s existing convention (whole `team: TeamSchema` object
  passed inline, not a `teamId` lookup): `suggest_leads` (`apps/server/src/tools/suggestLeads.ts`)
  and `analyze_team_synergy` (`apps/server/src/tools/analyzeTeamSynergy.ts`), registered in
  `tools/index.ts` and described in `ai/agent.ts`'s system prompt alongside the existing tools.
- New `/team/[teamId]/leads` screen, a sibling to `scout.tsx`/`analysis.tsx`, reachable via a new
  "Leads" toolbar button (6th, alongside Analysis/Calculator/History/Battles/Scout). A mode toggle
  switches between a type-core chip picker (new - no existing selectable type-chip component,
  `TypeBadgeRow` is display-only) and `scout.tsx`'s paste-and-parse flow reused verbatim. Results
  render as cards reusing `effectivenessDisplay.ts`'s existing color helpers; a synergy section
  below computes immediately on load (no opponent needed).
- Tests: `roleTags.test.ts` (5), `leadSuggestions.test.ts` (6), `teamSynergy.test.ts` (6) in
  `packages/rules-engine`; 3 new `describe` blocks in `apps/server/src/__tests__/tools.test.ts`.
  Verified live via `expo start --web` + Playwright against the seeded "Example Team": both
  opponent-input modes produce ranked candidate cards with incoming/outgoing multiplier badges and
  role-tag reasoning text, the synergy section's redundant-weakness and role-coverage lists render
  without a saved opponent, and the paste-and-parse sub-flow resolves a real pasted Pokemon
  (Garchomp) before generating leads against it.
- Baseline test count is now 245 (schemas 30, data 38, rules-engine 138, server 39).

## 82. Learnset tab redesign: collapsible type groups, expandable moves (implemented)

User-supplied spec plus two reference screenshots (`UI_DesignV2/moves_ui.png`, `moves_ui2.png`) -
the learnset tab on `/pokedex/[pokemonId]` was rebuilt around two new components instead of its
previous flat `View`/`Text` rows.

- New `src/components/MoveTypeGroup.tsx` - collapsible per-move-type section (own expand state,
  same standalone-state precedent as `ExpandableCard`/`InfoDisclosure`), type-tinted header via
  `muteWithNavy`/`badgeTint`.
- New `src/components/MoveRow.tsx` - expandable row: collapsed shows name + category icon/label (no
  redundant type dot, since the group header already carries type) + fixed-width tabular POW/ACC/PP
  columns; expanded reveals `effectText` + `makesContact` in stat tiles. `priority`/`target` aren't
  shown at all - confirmed via grep that `Move` schema has neither field, so nothing is fabricated.
- Category filter is a `SegmentedControl` (All/Physical/Special/Status); added a sort `Dropdown`
  (Default/Name/Power/Accuracy/PP, nulls-last); a sticky search+column-header bar stacks under the
  existing scrolled-identity bar while scrolling; `InfoDisclosure` replaces the old inline
  disclaimer paragraph (visible summary + collapsible full text).
- Adopted `src/constants/moveTypeOrder.ts`'s existing `MOVE_TYPE_GROUP_ORDER` (the move-picker
  dropdowns' canonical type order) as the fallback group order for non-own-type groups, instead of
  inventing a new alphabetical order - own type(s) still sort first (STAB moves surfaced before the
  canonical order kicks in).
- Real data bug found and fixed: `packages/data/src/fixtures/learnsets.ts` had 6 forms
  (`meowstic-base`/`-mega`, `raichu-mega-x`/`-y`, `slowbro-mega`, `toxtricity-base`) whose
  `moveIds` were two concatenated near-duplicate lists (an old merge-script bug) - deduped in place
  (e.g. Toxtricity 136→70 entries). Display layer also defensively dedupes by move id.
- `useSafeAreaInsets` now pads the bottom of the content so Android nav never obscures the last row.
- Verified live via `expo start --web` + Playwright: search, category filter, type-group collapse,
  sort-by-power, row-expand-to-effect-text, sticky-bar stacking with the identity bar, and the
  Toxtricity dedup fix all screenshotted and confirmed.
- Baseline test count unchanged at 245 (this was a display-layer + one fixture-data fix, no new
  rules-engine logic).

## 83. Battle Strategy Planner: Best Leads / Matchups / Opponent Scout (implemented)

Full redesign of the old type-core-only "Lead Suggestions" screen (§81) into a doubles battle
strategy planner that reasons about the team's actual saved builds. Scoped via `EnterPlanMode` +
`AskUserQuestion` given the size (one shared scoring engine, 3 tabs, a new curated data fixture),
then corrected after a checkpoint review surfaced real mechanical bugs before any UI was built.

- **One shared engine, not three.** New `packages/rules-engine/src/battleStrategy.ts`:
  `rankAllLeadPairs(team, opponent, context, weights?)` takes an `OpponentContext` union (`"none"`
  for Best Leads, `"archetype"` for Matchups, `"type-core"`/`"specific"` for Opponent Scout) and is
  the only recommendation path all three tabs call - "reuse the same recommendation engine across
  all three tabs instead of building three independent systems" was an explicit user requirement.
  Evaluates every 2-of-resolved-roster pair (`scoreLeadPair`), returns the single best pair per
  `StrategyCategory` that actually earns one (never pads out a category the team doesn't support),
  plus a `suggestBackline` pick (top 2 remaining members by defensive-complement + offensive-gap +
  role-tag-gap scoring) and template-built reasoning (`whyThisWorks`/`openingPlan`/
  `threatsAndWeaknesses`/`winCondition`) - every sentence cites a real move/ability/item name off
  that member's own build, never a fabricated one.
- **Two deliberately separate completeness axes**, not one conflated "confidence": `opponentInfoCompleteness`
  (`null`/low/medium/high - how much is known about the *opponent*) and `buildCompleteness`
  (low/medium/high - how filled-in the *evaluated pair's own* ability/item/moves are). A
  user-requested correction after the first review - conflating them hid the real signal when e.g.
  Latias on the seeded "Example Team" has no held item (`buildCompleteness: "medium"`) even against
  a fully-known opponent (`opponentInfoCompleteness: "high"`).
- **Configurable, named scoring weights** (`BattleStrategyScoringWeights`/`DEFAULT_SCORING_WEIGHTS`)
  instead of inline magic numbers - every weight/category threshold is a first-pass heuristic,
  explicitly not tuned, overridable without touching scoring logic.
- **Correctness fixes from the checkpoint review** (user caught these from real engine output
  before UI was built): friendly-fire detection originally flagged *every* "foe-only" spread move
  (Heat Wave, Rock Slide, Dazzling Gleam, etc. - these never hit an ally in the real games) as
  friendly fire; narrowed `ALLY_HITTING_SPREAD_MOVE_IDS` to the real "all adjacent Pokémon" move
  set (Earthquake, Surf, Discharge, Eruption, Water Spout, Explosion, Self-Destruct, Bulldoze,
  Muddy Water) and added regression tests pinning both directions. Unburden's speed-ramp bonus is
  now conditional on the holder's item actually being a real single-use consumable (`isConsumableItem`
  checks the live `effectText` for "after a single use" rather than hardcoding an id list) -
  previously credited it even for a Life Orb/Choice Scarf holder that can never realistically
  trigger it.
- `rankTeamSpeed` (`teamAnalysis.ts`, §81-adjacent, not new this pass) gained an optional
  `itemsById` on `TeamAnalysisContext` and now applies a held item's real speed stat-multiplier
  (Choice Scarf 1.5x) on top of base-stat speed - a genuine accuracy improvement for every existing
  caller too (backward-compatible: optional field, `apps/mobile/src/state/analysis.ts`'s shared
  context is the only populator so far).
- Extended `roleTags.ts`'s existing curated-lookup convention (not a new mechanism) with real named
  priority moves beyond Fake Out (Extreme Speed, Sucker Punch, Bullet Punch, Mach Punch, Aqua Jet,
  Ice Shard, Shadow Sneak, Vacuum Wave, Accelerock, First Impression, Jet Punch, Water Shuriken,
  Feint, Upper Hand, Grassy Glide) - the `Move` schema still has no `priority` field at all
  (confirmed via grep), so this curated list remains the only way to recognize "can act regardless
  of Speed."
- **New curated archetype library**: `ArchetypeDefinitionSchema`/`ArchetypeRepresentativeSchema`
  (`packages/schemas/src/archetype.ts`) + `ARCHETYPE_FIXTURE` (`packages/data/src/fixtures/
  archetypes.ts`) - Sun/Rain/Trick Room/Tailwind/Hyper Offense/Setup/Balanced, each with 2
  representative *builds* (never a bare species - "a Pokémon can fit multiple archetypes depending
  on its build" was explicit), `commonRoles`/`typicalObjectives`/`potentialWeaknesses`, and a
  `source: "verified-usage" | "curated"` + `sourceDetail` per representative. 12 of 14
  representatives are copied verbatim from `CURRENT_META_SNAPSHOT` (§-adjacent real tournament
  data, e.g. Pelipper/Whimsicott/Farigiraf/Sneasler/Incineroar) with their real placement cited;
  only Sun has zero real backing in that 8-team sample, so both Sun representatives are explicitly
  `"curated"` with a note to replace them once a verified sample has one. A new `fixtures.test.ts`
  check cross-validates every representative's ability/item/moves against that specific form's real
  data (not just "id exists somewhere") - caught and fixed a pre-existing bug in `CURRENT_META_SNAPSHOT`
  itself (`chandelure-mega`'s sampled `abilityId: "flash-fire"` isn't a real ability this form can
  have; swapped to its one real ability, `infiltrator`, in the archetype entry and left a note to
  revisit the snapshot).
- New `/team/[teamId]/leads` screen (nav title overridden to "Battle Strategy" in `_layout.tsx`),
  rebuilt around a 3-tab `SegmentedControl` (Best Leads/Matchups/Opponent Scout):
  - `src/components/battleStrategy/LeadPairHeader.tsx` + `LeadRecommendationCard.tsx` - two
    `PokemonPortrait`s + "+" + per-member role caption, expandable card (why-this-works/opening-
    plan/backline always visible when expanded; win-condition/full-threats/negative-interactions/
    score-breakdown tucked into a nested `ExpandableCard` "Tactical details" section).
  - `RecommendationList.tsx` - shared by all 3 tabs (first recommendation expanded as "Recommended
    default", rest collapsed "Alternative lead" rows), per the "reuse the same engine" requirement
    extending to the UI layer too.
  - Matchups tab: archetype rows (new `StrategyIcon.tsx`, Feather-first per `NavIcon.tsx`'s
    convention, one `MaterialCommunityIcons` "sword-cross" exception for Hyper Offense) drill into
    an in-tab adapted recommendation (local `selectedArchetypeId` state, not a route push) plus a
    shortcut row into Opponent Scout.
  - Opponent Scout tab: 3 input sub-modes - `OpponentRosterBuilder.tsx` (6 fixed slots, species
    `Dropdown` first, an expandable per-slot section adds ability/item/4 moves - deliberately one
    unified flow rather than separate "Pokédex select" and "manual entry" modes, since the latter
    is really just the former plus optional depth), `parseShowdownTeamText` paste (reused verbatim
    from §80/§81), and the old screen's type-core picker retained as the "lower-confidence, no real
    roster" option.
  - A real bug found via Playwright (not just typecheck/tests): the expanded card's whole-card
    `Pressable` wrapped the inner "Tactical details" `ExpandableCard`'s own `Pressable`, rendering
    nested `<button>` elements on web (invalid DOM nesting, a hydration-error console warning) -
    fixed by scoping the outer collapse-trigger to just the header row, not the whole card body.
- Tests: `packages/rules-engine/src/__tests__/battleStrategy.test.ts` (16, including the friendly-
  fire/Unburden regression tests), `packages/data`'s archetype fixture/referential-integrity checks
  (+2 tests). Baseline test count is now 263 (schemas 30, data 40, rules-engine 154, server 39).
- Verified live via `expo start --web` + Playwright against the seeded "Example Team": all 3 tabs,
  archetype drill-down, all 3 Opponent Scout input modes (including expanding a slot's ability/item/
  move fields and confirming `opponentInfoCompleteness` reads low/medium/high correctly per input
  depth), the Matchups→Opponent Scout shortcut, and both nested-expand interactions (Tactical
  details, an alternative-lead row) - zero console errors after the nested-button fix.

## 84. Pokémon Editor redesign: Stat Alignment + Stat Points sections (implemented)

Visual/layout redesign of the Pokémon Editor's nature and stat-point-allocation sections, scoped
from two mockups dropped in `UI_DesignV2/` (`Stats.png`, `stat allocation.png`). Shared between the
Editor (`app/team/[teamId]/member/[memberIndex].tsx`) and the Calculator's manual-build fields
(`src/components/ManualPokemonFields.tsx`), same as the components they replaced.

- **New `StatAlignmentCard.tsx`** replaces the always-visible 25-nature `NatureGrid` as the
  Editor/Calculator's default view: a compact summary (nature name + its ↑/↓ 10% effect chips, or
  "Neutral - no stat changes") with a "Change nature" bottom sheet. The sheet offers direct
  increase/decrease-stat selection (5 buttons each) with a live-resolved preview name, plus the full
  `NatureGrid` matrix retained unchanged as an optional "View all natures" expand - tapping a grid
  cell there also just updates the sheet's draft selection, not an immediate apply, so both paths
  go through the same "Apply nature" confirmation step.
- **New `utils/statAlignmentGrid.ts`** factors `NatureGrid.tsx`'s previously-private `AXIS_STATS`/
  `GRID_IDS` (the hand-fixed diagonal-neutral-name mapping from §-prior) out into
  `alignmentIdForStatPair`/`statPairForAlignmentId` - a bijective stat-pair ⇄ alignment-id lookup
  that both the bottom sheet (resolving a user's two taps to a name) and the expanded matrix
  (resolving a tapped cell back to a stat pair) now share, rather than duplicating the mapping.
- **`StatAllocationGroup.tsx` rewritten**: one big per-stat slider+row each → a compact 6-row table
  (progress bar under each stat's label, -/+ steppers, a numeric `TextInput` for direct entry, a
  right-aligned Final column) plus a header showing total/max, a remaining-points pill, and an
  overall progress bar. Dropped the `isDesktop` 2-column variant - the new rows are already compact
  enough single-column on desktop, so that prop (and the screen's now-dead `useWindowDimensions`/
  `DESKTOP_BREAKPOINT` usage) was removed rather than kept unused.
- **Reset + Undo**: Reset routes through the existing `state/confirm.ts` (`confirmDestructiveAction`
  - the same web/native-dialog-branching helper team/member deletion already uses) rather than a new
  mechanism. A successful reset (or quick-allocation-preset apply, see below) snapshots the prior
  `StatAllocation` and shows a transient "`<action>` · Undo" bar for 6s; tapping Undo at any point
  restores that exact snapshot - verified this correctly chains (applying a second preset after the
  first still undoes back to the *first preset's* result, not all the way to zero).
- **Quick-allocation presets** (`STAT_PRESETS`): 4 fixed, generic 66-point archetype templates
  (Physical/Special/Defensive/Trick Room) - explicitly *not* sourced from any verified meta-build
  data (no per-Pokémon usage data exists in this app's data model; the spec's "preview verified meta
  builds" ask was scoped out for that reason, user-confirmed). Labeled "Generic starting points, not
  verified meta builds" in the UI itself so this isn't silently presented as sourced.
- Both `onChange` (single-stat) and a new `onReplaceAllocation` (bulk) prop are threaded from each
  call site - `onChange` still backs the +/-/typed-input path, `onReplaceAllocation` backs Reset/
  Undo/presets, since those need to swap the whole `StatAllocation` object atomically.
- `NatureGrid.tsx` itself: unchanged mechanically, only gained explicit green/red axis-header tinting
  and an `axisCaption` rewrite ("↑ Rows raise… · ↓ Columns lower…") per the spec's "clearly label and
  align the increase/decrease axes" ask.
- **Real bug found via Playwright, not typecheck**: the new steppers used `onPressIn`/`onPressOut`
  for press-and-hold support, but `react-native-web`'s `Pressable` defaults `onPressIn` to a 50ms
  press-disambiguation delay (`DEFAULT_PRESS_DELAY_MS` in its `PressResponder.js`) - any tap shorter
  than that (confirmed via both a Playwright `.click()` and a 30ms raw mouse-down/up) never fired
  `onPressIn` at all, silently dropping ordinary quick taps and only responding to a sustained hold.
  Fixed with explicit `delayPressIn={0}` on both buttons - note `react-native`'s own generated types
  don't declare this prop at all (it's only read by the web implementation), so the fix casts
  `Pressable` once locally (`ComponentType<ComponentProps<typeof Pressable> & { delayPressIn?:
  number }>`) rather than `as any`-ing each call site. Worth checking for if any other
  `onPressIn`/`onPressOut`-based control gets added elsewhere in this app.
- Verified live via `expo start --web` + Playwright (reusing the cached `chromium-1259` full build,
  since the npm-version-matched headless-shell revision wasn't cached locally): full nature-sheet
  flow (stat-pair selection, neutral/tied-stat resolution, matrix expand+tap, apply), stepper taps
  (both before and after the above fix), typed numeric entry, Reset+Undo, and chained preset
  apply+undo - all against the seeded "Example Team"'s Heatran, plus a smoke-check that the
  Calculator's `ManualPokemonFields` renders the same components with no console errors. Baseline
  test count unchanged at 263 (no new unit tests - this was a UI-layer redesign with no new rules-
  engine logic; `alignmentIdForStatPair`/`statPairForAlignmentId` are pure lookups directly exercised
  by every nature-sheet interaction above, not independently unit-tested).

## 85. Calculator redesign: Field tab, collapsing header, shared team-member picker (implemented)

Extends §84's Editor redesign to both Calculator screens, scoped from two further mockups in
`UI_DesignV2/` (`calculator.png`, `calctools.png`). Confirmed before starting that `StatAlignmentCard`/
`StatAllocationGroup` were already shared with both Calculators via `ManualPokemonFields` - so the
"extract into reusable components" ask was already satisfied by §84; this pass is a Calculator-
specific UX layer on top of that shared foundation. The `calctools.png` benchmark/optimization tools
(min offensive investment, survival/speed thresholds, build compare) were explicitly deferred to a
follow-up per user decision - not built here.

- **Field tab**: `CalculatorBody.tsx`'s mobile segmented control gained a third "Field" option
  alongside Attacker/Defender; `FieldConditionsCard` is now gated behind
  `(isDesktop || activePane === "field")` instead of always rendering below both build panes. Desktop
  layout (≥768px) is unchanged - no tab there, both columns plus field conditions all visible at once,
  confirmed via a 1280px-viewport Playwright screenshot showing zero "Field" tab text.
- **Collapsing decorative header** (standalone Calculator only - the team-scoped Calculator has no
  illustrated header): reused the exact scroll-threshold pattern already in
  `app/pokedex/[pokemonId].tsx` (`onScroll` + a boolean threshold) rather than inventing an
  `Animated`-interpolated collapse - confirmed via exploration that no `react-native-reanimated` or
  scroll-driven height/opacity interpolation exists anywhere in this app. `CalculatorBody` gained an
  optional `onScrollPastThreshold?: (past: boolean) => void` prop (fires only on actual boolean
  transitions, via a ref, not every scroll frame); `app/calculator.tsx` uses it to pass
  `header={headerCollapsed ? undefined : header}` to `AppShell`, falling back to `AppShell`'s existing
  plain-text title row - zero new header markup needed. Verified live: scrolling the attacker panel
  ~300px hides the illustrated banner and leaves the "Calc" title row pinned; scrolling back to top
  restores the full banner.
- **New `TeamMemberSourcePicker.tsx`**: a shared "pick a team, then pick a member" build source,
  extracted so the standalone and team-scoped Calculators don't each carry their own copy of this UI.
  Takes controlled `teamId`/`memberIndex` plus `onSelectMember`; `onSelectTeam` is **optional** - when
  omitted, the "Team" dropdown itself isn't rendered and `teamId` acts as a locked scope, which is how
  `app/team/[teamId]/calculator.tsx` uses it (that screen is already scoped to one team by its route
  and has no business letting a user browse other teams from there). An optional `moveId`/
  `onMoveSelect` pair (attacker-only) renders a Move dropdown restricted to the selected member's own
  `moveIds`, not its full learnset. A separate exported `resolveTeamMemberEntry(teams, teamId,
  memberIndex, requireMoves)` helper lets a screen resolve the actual `TeamMember`/form to build a
  combatant from, without re-implementing the component's internal team-lookup+filter logic.
- **Team-scoped Calculator refactor**: `app/team/[teamId]/calculator.tsx`'s inline
  team-Dropdown/member-Dropdown/move-Dropdown JSX (both attacker and defender "team" modes) replaced
  with `TeamMemberSourcePicker` calls; `buildCombatant` wiring and the existing default-attacker/
  defender-selection `useEffect` were left untouched - only the picker UI moved.
- **Standalone Calculator gains team-member loading** (previously: meta-preset dropdown + manual build
  only, no roster picker): attacker/defender source is now a `ChipRow` ("Meta preset / manual" vs
  "My teams"), the latter rendering `TeamMemberSourcePicker` with `useTeams().teams` (the full list,
  not a single `getTeam(id)`) so any saved team's member can be loaded as either side. Edits in this
  mode stay local component state only, same as every other build source - never written back to the
  `Team` via `useTeams`, preserving "Calculator modifications are temporary unless applied to a saved
  team."
- **`HpBar.tsx` three-zone polish**: the portion of HP that's definitely gone is now a dim
  `dangerSoft`-tinted segment instead of bare track background, so the bar reads as one continuous
  safe/uncertain/lost meter matching `calculator.png`'s mockup, instead of a fill-then-blank bar.
- Independent attacker/defender state, immediate recalculation, and Points/Final/Stages separation
  (`StatAllocationGroup`'s two columns vs. the separately-labeled "Stat Stages" `StatStageControls`
  section) were already true before this pass - confirmed, not rebuilt.
- Verified live via `expo start --web` + Playwright (reusing the cached `chromium-1259` build, same
  as §84): Field tab visibility/content on mobile width, hidden on desktop width; header collapse and
  restore on scroll; the seeded "Example Team"'s Heatran loaded as attacker (hero card, types, move
  dropdown restricted to its own moveset, damage recalculating immediately) and Garchomp loaded as
  defender; cascading team→member dropdown behavior; scrolling the Field tab to its full extent with
  no sticky-result/bottom-nav-bar overlap on any content. Baseline test count unchanged at 263 (UI-
  layer work only, no new rules-engine logic to unit-test).

## 86. Repurpose Battle Strategy into an External AI Team Import System (implemented)

Full spec: `BattleStratDoc/doc.txt` (untracked - kept, not committed, per the brief's own instruction
not to assume it's permanent but not to delete it either). Objective: stop generating battle strategy
internally (§83's `battleStrategy.ts` heuristic engine) and instead let an external AI (ChatGPT/Claude,
used manually) author a complete team + strategy as one structured document, which this app imports,
mechanically validates, stores, and displays read-only/editable. A narrower same-day prototype
(`scoutingNotes` blob) was found to be missing most of the real spec and was fully reverted before this
build started - nothing from it survived except the observation that `teamTextFormat.ts` had unexported
by-name resolution helpers worth reusing.

Two scope decisions confirmed with the user before implementation: strategies reference team members by
**roster-slot index** (not a new stable id - nothing in the app reorders members, and this matches
`ProposedTeamEditSchema.memberIndex`'s existing precedent), and the chat AI Assistant
(`apps/mobile/app/assistant.tsx` + `apps/server`'s live Anthropic integration) is **untouched** - only
the dedicated Battle Strategy screen and its computed engine are in scope.

A correctness review before coding caught real problems in the first draft's worked example and schema
(a duplicate held item, an ambiguous multi-Mega assumption, Trick-Room-backwards item reasoning,
contingencies referencing benched Pokémon, no regulation-derived bring/lead counts, a document-wide
staleness map that could silently clear unrelated warnings) - all corrected before implementation; see
the plan file this was built from for the full before/after. A later Playwright probe during build also
caught a real bug in the worked example itself: a "partial-change" variation's `showdownText` was an
abbreviated single-move diff, which silently wiped the target slot's EVs/nature/other moves when
applied (the field is a full single-Pokémon replacement block, not a diff) - fixed in the fixture and
the schema's own doc comment now says so explicitly.

**New schemas** (`packages/schemas/src`): `battleStrategyContent.ts` (`MemberReference` - roster index +
expected species name + an optional, never-AI-supplied `buildFingerprint`; `LeadCombination` - lead/
backline/`alternativeMembers`/`plannedMegaMember`/nested `contingencies`; `MatchupStrategy`;
`ThreatEntry`; a discriminated `TeamVariation` - `full-team` vs `partial-change`, each
`changes[].showdownText` a complete block for that one slot; `StrategyContent`), `enhancedTeamImport.ts`
(the wire format: `schemaVersion: 1`, `team` metadata, a plain Showdown `showdownText` block, and
`strategy`), `battleStrategyDocument.ts` (the persisted, `teamId`-bound form).

**New rules-engine modules**: `battleStrategyValidation.ts` (`getBroughtCounts` - 2 leads for doubles/1
for singles, backline = `bringCount - leadCount`, kept out of the zod schema per the project's existing
shape-vs-cross-field-rule split; `computeMemberBuildFingerprint`; `validateStrategyContent` - a second,
clearly separate `ValidationResult` pass covering invalid/stale member references, wrong brought counts,
duplicate members in one plan, `ambiguous-mega-evolution`/`invalid-planned-mega`, unequipped opening
moves, and unrecognized archetypes) and `enhancedTeamImport.ts` (`parseEnhancedTeamImport` - a
discriminated `not-enhanced | unsupported-version | invalid | success` result so a definite
enhanced-import attempt never silently falls back to plain-Showdown parsing on failure; `stripJsonCodeFence`
in `teamJsonFormat.ts`, applied to both import paths, so a raw fenced ChatGPT/Claude reply pastes
cleanly; `finalizeStrategyContent` - fills in ids, preserves unique externally-supplied
`LeadCombination` ids and remaps `matchups[].recommendedLeadId` through them, clearing/warning on a
reference that was ambiguous or missing rather than guessing, and stamps a `buildFingerprint` onto every
`MemberReference` individually). `normalizeName`/`buildNameIndex`/`resolveForm` and `isMegaCapable`
were exported (previously private) for reuse here.

**Storage** (`apps/mobile/src/state/storage.ts`): `battle_strategies` table with `team_id` as the
**primary key** (one document per team enforced at the DB level, not just convention);
`saveTeamWithStrategy` wraps a new team + its strategy in one `withTransactionAsync` call (not
`withExclusiveTransactionAsync`, which throws on web) so an interrupted enhanced import can't orphan
one without the other. Deliberately **no document-wide fingerprint map** - staleness lives on each
`MemberReference` individually, so editing one `LeadCombination` can never silently clear a "needs
review" flag on an unrelated `ThreatEntry` that happens to reference the same roster slot but hasn't
itself been touched (verified by a dedicated rules-engine test). `teamsContext.tsx`'s `deleteTeam` now
also deletes the team's strategy row; `duplicateTeam` copies it to the new team id (re-pointed `teamId`
only - `memberIndex`/fingerprints stay valid since the roster copies verbatim at the same indices).
New `battleStrategyContext.tsx` mirrors `TeamsProvider`'s eager-load-all-at-startup pattern.

**UI**: `import-team.tsx` extended with a strict three-way branch (`not-enhanced` falls through to the
existing plain-JSON/Showdown-text paths unchanged; `unsupported-version`/`invalid` show the real error
and never fall back) and save-gating - a legality-error import can only be saved via an explicit "Save
Anyway as Invalid Draft" confirm, never silently. The Battle Strategy screen's three tabs (Best Leads /
Matchups / Threats & Team Plans, replacing the old Best Leads / Matchups / Opponent Scout) now render
`LeadCombinationCard`/`MatchupCard` against a team's `BattleStrategyDocument` instead of computing
anything; manual create/edit/remove/reorder lives per-entry via a generic `EntryJsonEditor` (JSON in, a
zod `safeParse`, then only that one entry's own fingerprints refresh) plus `EntryToolbar`'s move-up/
down/edit/remove buttons. A new `reimport-strategy.tsx` screen is the guarded re-import path doc §5
asks for: per-section (win conditions/leads/matchups/threats/variations) Keep-current-vs-Replace
choices, defaulting to Keep, confirmed correct via Playwright - replacing only Matchups left Threats/
Variations/Lead Combinations byte-for-byte untouched. A new `generate-prompt.tsx` screen builds a
copy-pasteable AI prompt embedding the real `Regulation` fixture's constraints (never hand-typed) and a
complete, fixture-verified worked example as a few-shot sample (`enhancedImportExample.ts`) - that exact
embedded example was round-tripped back through the real Import Team screen as part of verification.
`scout.tsx` (the standalone Opponent Scout screen) and `analyzeTeamSynergy`/`roleTags.ts` (pure
type-chart facts, not heuristic scoring) were untouched, already satisfying "retain Opponent Scout,
don't make it AI-dependent" with zero changes. `battleStrategy.ts` and its three computed-recommendation
components (`RecommendationList`, `OpponentRosterBuilder`, `LeadRecommendationCard`) were deleted.

Verified via `expo start --web` + Playwright at every step: a full import→preview→save round trip
(stat-point allocations shown per Pokémon, zero strategy warnings, correct `[info]`-only legality note
for the deliberate two-Mega "flex" roster), actionable errors for an unsupported schema version and a
broken import (no fallback either time), fenced-JSON import, all three Battle Strategy tabs rendering
real imported content with correct matchup→lead-combination linking, expand/collapse interactions,
reorder/remove/create/edit on live entries, and the guarded re-import's per-section isolation. Test
count: 263 → **292** (`packages/schemas` 30→43, `packages/rules-engine` 154→170, `packages/data`/
`apps/server` unchanged). `apps/mobile` still has no unit-test runner - its new storage/UI logic is
Playwright-verified rather than unit-tested, consistent with this project's existing convention for that
app.

**Follow-up fix (same day, commit `1128ca1`)**: real-device testing after the initial ship found a
just-imported team's strategy was invisible on the Battle Strategy screen until the whole app was
reloaded. Root cause: `BattleStrategyContext` loads its `team_id -> strategy` cache once at app
startup, but `TeamsContext`'s `importTeamWithStrategy`/`duplicateTeam`/`deleteTeam` wrote straight to
`storage.ts` (the atomic `saveTeamWithStrategy` transaction, or a direct delete) without that cache ever
learning about it - a newly-created team's strategy existed correctly in SQLite but was never surfaced
in-session. Every one of this feature's own Playwright checks happened to use `page.goto()` for each
navigation step, which fully reloads the page and remounts every provider - silently re-fetching fresh
data and masking exactly this bug class. Fixed by flipping `_layout.tsx`'s provider nesting
(`BattleStrategyProvider` now wraps `TeamsProvider`, not the other way around) and adding
`BattleStrategyContext.syncCachedStrategy(teamId, doc | null)` - a cache-only update with no
persistence call - which `TeamsContext` now calls right after its own atomic storage writes. Re-verified
with an in-app-only navigation path (clicking the real "Leads" button, never `page.goto`) reproducing
the exact bug and confirming the fix; `apps/mobile/.claude/skills/verify/SKILL.md` gained a new gotcha
section about this `page.goto()`-masks-cache-bugs trap for future sessions.

## 87. Battle Strategy: compact Best Leads cards + progressive disclosure (implemented)

§86's cards showed everything at once (full synergy text, every opening action, use/avoid, contingencies),
making the Best Leads tab too tall to scan and compare lead options - the user supplied a target mockup
(`BattleStratDoc/BestLeads.png`) and a precise spec for compact-by-default cards with full detail one tap
away, plus five new optional "summary" fields on the import schema so an external AI can supply
pre-written concise text instead of this app inventing truncations.

**Schema** (`LeadCombinationSchema`): `title`/`shortSummary`/`openingSummary` (all optional strings) and
`goodAgainst`/`cautionAgainst` (string arrays, default `[]`) - all backward compatible, no migration;
missing fields fall back to UI-derived defaults (`humanizeSlug(strategyCategory)` for a missing title, a
truncated `synergyExplanation` for a missing `shortSummary`).

**`LeadCombinationCard.tsx`** (full rewrite): collapsed by default (always, not just non-primary) showing
title, `shortSummary` (2-line cap), equal-width lead-pair/backline columns, a deduplicated opening section
(`openingSummary` alone when present - never alongside the per-member breakdown, which would just repeat
it - falling back to capped per-member rows only when absent), `goodAgainst`/`cautionAgainst` tag bars
(1-line cap each, hidden when empty), and a "View Full Strategy" toggle. Expanded view shows primary
tactical info (synergy, detailed opening plan, use/avoid, "Team Win Conditions" - the document-level
`primaryWinCondition`/`secondaryWinCondition` threaded down as read-only props, since `LeadCombination`
has no win-condition field of its own) as flat always-visible text, with only genuinely secondary info
("Not brought this battle", contingencies) behind their own small nested `ExpandableCard` - avoiding the
"too many nested collapses" trap a first pass at this fell into during review. Manual create/edit/remove/
reorder moved from a separate `EntryToolbar` row into each card's own `OverflowMenu` (reusing the existing
component, not building a new one). `MatchupCard.tsx` got the same treatment, additionally showing *both*
lead and backline portraits collapsed (not lead-only) since knowing all 4 brought Pokémon matters as much
as who leads.

**`LeadPairHeader.tsx`**: columns changed from a fixed `width: 110` to `flex: 1` (genuinely equal-width,
not just visually similar), name `numberOfLines` cap removed (long/Mega names wrap instead of truncating)
with a fixed `minHeight` sized for 2 lines so a wrapped name on one side doesn't push that column's role
label to a different vertical offset than its unwrapped neighbor, and default portrait `size` shrunk from
`"lg"` to `"md"`.

**Team Plans tab**: the always-visible Win Conditions block became a collapsed-by-default "Team Win
Conditions" card (same heading text and underlying data the lead cards' own expanded section reuses).

**Export/reimport preservation**: `app/team/[teamId]/export.tsx` gained a third "Strategy JSON" format
(only shown when the team has a saved `BattleStrategyDocument`) - there was previously no way to export a
strategy document at all, so this also closes a gap in doc §5's original "export a team together with its
strategy" ask. Manual editing already preserved the five fields for free (`EntryJsonEditor` round-trips
whatever's in the schema); `finalizeStrategyContent`/reimport needed no special-case code since the new
fields have no member references to fingerprint.

**AI prompt generator**: added a dedicated paragraph asking for genuinely concise values for the five
fields (2-4 word title, one-sentence summary, ~3 short tags each) - rewritten after an initial pass just
said "add these optional fields" without concrete brevity guidance. `enhancedImportExample.ts`'s worked
example was updated with real, concise values for both lead combinations and re-verified end-to-end
(schema parse, Showdown-text resolution, zero validation errors) - a plain regex-extraction-then-JSON.parse
check on the raw `.ts` source falsely flagged this as broken (it doesn't evaluate the template literal's
own backslash-escapes the way the real compiled app does); re-checked correctly via `new Function('return '
+ match)()` to actually evaluate it, confirming the update was fine.

**Verified** via `expo start --web` + Playwright at a 375px viewport (closer to a real small Android phone
than this project's usual 420px): collapsed-card layout and alignment (screenshotted), expand/collapse,
the `OverflowMenu`-based edit/remove/reorder flow (which surfaced a second instance of the already-known
stale-off-screen-Modal-node class - see the verify skill - this time on `OverflowMenu` triggers, not just
`Dropdown`), backward compatibility with a stripped-down document missing all five new fields (confirmed
every fallback), a deliberately-oversized `shortSummary`/tag list staying height-bounded, and a real
export → reimport round trip onto a second team confirming all five fields survive unchanged. **Known
gap, stated rather than silently skipped**: no Android device/emulator available in this environment (same
as §65/§86) - the Playwright pass can't confirm real on-device safe-area/gesture-nav-bar behavior, only
that the same `useSafeAreaInsets()` pattern already proven elsewhere in this app is wired in correctly;
worth a spot-check on a real device once installed. Test count unchanged at 294 (no new validation logic -
the five fields are plain pass-through display data) aside from 2 new schema tests for the new fields.

## 88. Import-preview noise, AI-prompt legality emphasis, Best Leads visual-fidelity pass, and a UX punch list (implemented)

Three follow-up rounds of user feedback on §86/§87's shipped import system and Calculator, batched into one
entry since none of it had been committed before the next round of feedback arrived.

**Import preview / AI prompt** (`import-team.tsx`, `generate-prompt.tsx`): the "Strategy warnings" list no
longer surfaces `info`-severity issues (currently only `unrecognized-archetype`) - those are non-actionable
notes about how a matchup renders, not something worth a second look at import time. `generate-prompt.tsx`'s
prompt template gained an explicit legality-check paragraph (naming Safety Goggles as a concrete
non-existent-item example) after a real worked AI response invented an item not in this game and moves
("Knock Off" on Incineroar, "Clear Smog" on Sinistcha) not in those Pokémon's real learnsets.

**Best Leads visual-fidelity pass** (`LeadPairHeader.tsx`, `LeadCombinationCard.tsx`, `elementalTheme.ts`):
§87's cards didn't match the user's own `BestLeads.png` mockup as closely as intended on a real phone -
lead-pair portraits now sit inside type-tinted, bordered cards (name+role inside the tint, not floating
below a bare icon), backline members switched from stacked icon-over-name to horizontal list rows, and the
Caution tag bar got its own `warningSoft` token (amber) instead of blending into the card's own background.
Also: the team detail toolbar (`team/[teamId]/index.tsx`) dropped the unused History/Battles/Scout buttons,
keeping only Analysis/Calculator/Leads.

**UX punch list** (same session, one batch):
- Calculator header-collapse flicker (`CalculatorBody.tsx`): a single 32px scroll threshold flickered the
  illustrated header on/off whenever touch-scroll momentum settled near the boundary - replaced with two
  thresholds (collapse at 48, expand at 12) creating a dead zone so the header only flips once per
  deliberate scroll direction.
- Quick-experiment Stat Points override (`TeamMemberSourcePicker.tsx`, both Calculator screens): picking a
  "My teams" member now shows an editable Stat Points section seeded from that member's real build, with a
  "Reset to saved build" link - the override lives in local component state only (reset whenever the
  team/member selection changes) and is never written back to the saved team.
- KO% chance (already computed via `calculateKOChances`, Phase F) is now also shown in the Damage Result's
  collapsed headline, not just behind an extra "View result" tap - directly surfaces the Showdown-style
  "87.5% chance to 3HKO" line without requiring the user to dig for it.
- Battle Strategy's Best Leads/Matchups/Threats & Plans tab control moved from above the scroll content to a
  fixed bottom bar (`leads.tsx`), matching where the main app's own bottom nav lives, since the top placement
  was hard to reach one-handed on a tall phone.
- Import Team's paste textarea is now capped to half the window height (`maxHeight`) and stays
  internally scrollable, so a long pasted document no longer pushes the Preview button and parsed results
  far down the page.
- Removed literal "(see ARCHITECTURE.md §N)" references from user-facing copy (Pokédex learnset note,
  Pokémon Editor nature/move notes, Calculator caveat, three Mechanics Reference entries) - those are
  internal dev-doc citations with no meaning to an end user viewing the app.

**Verified** via `expo start --web` + Playwright at a 375px viewport: import-preview archetype-warning
suppression, Best Leads card layout (tinted lead boxes, horizontal backline rows, amber caution bar), the
team toolbar's reduced button set, the Calculator header surviving a simulated wobble scroll through the old
flicker zone without toggling, the Stat Points override live-updating the Result card and reverting to the
real saved build on reselection (confirmed via a fresh re-navigation), KO% appearing in the collapsed
headline, the Battle Strategy bottom tab bar switching tabs correctly, and the Import Team textarea staying
fixed-height with an internally-scrolled view. Full `pnpm -r run test` re-run clean at 294 (no logic changes
in any tested package this round - everything above is `apps/mobile`-only UI). **Known gap, stated rather
than silently skipped**: still no Android device/emulator in this environment, so the Calculator header's
real native auto-collapse behavior and the import textarea's real native multiline auto-sizing (the actual
platform behavior behind two of these reports - react-native-web's own `<textarea>`/scroll behavior already
looked fine before either fix, unlike native RN) are inferred from the RN/RNW platform difference, not
confirmed on-device.

## 89. Pokédex detail: Bulbapedia-style type matrix + graphical Common Builds (implemented)

Two more Pokédex detail (`app/pokedex/[pokemonId].tsx`) complaints: the type-effectiveness section was a
plain filtered list (non-neutral multipliers only, one per line) rather than a scannable chart, and
`CommonBuildsCard`'s items/abilities/moves were inline "Name 42% · Name 31%" text - hard to read at a glance.
Also: the Tournament usage block in Common Builds was redundant clutter (it's still on its own Meta >
Tournaments tab) and got removed.

**Type effectiveness** (`pokedex/[pokemonId].tsx`): replaced the filtered list with a wrapping grid showing
*every* type (not just non-1× ones, matching Bulbapedia's own species-page matrix), each cell showing the
type's icon/abbreviation and multiplier, colored via the existing `cellBackgroundColor`/`cellTextColor`
helpers (`effectivenessDisplay.ts`, already used by the team Analysis screen's defensive matrix and the
assistant's `TeamAnalysisResultCard` - this reuses the same palette/legend rather than inventing a third).
`EffectivenessLegend` (already shared) renders below it. The screen's own local, differently-formatted
`TYPE_ABBREVIATION` (full capitalized names, e.g. "Fire") was deleted in favor of the shared 3-letter one
(e.g. "FIR") now that this is the only remaining consumer-shape needed here.

**`CommonBuildsCard.tsx`** (rewrite): Top 3 items and abilities now render as icon + name + a proportional
percent bar (same `track`/`fill` bar pattern already used for base stats on this same screen and the Meta
detail screen's `UsageRow`), replacing the inline-text list. Top 3 moves get their own treatment per the
user's specific ask for "colour similar to the Learnset graphical style" - each move's name sits in a
type-tinted chip (`muteWithNavy`/`badgeTint` over `TYPE_COLORS`, the same look `MoveTypeGroup`'s header uses
on the Learnset tab) with its own type-colored percent bar, so a move's type reads at a glance instead of
requiring a mental lookup. The Tournament usage block (`useTournamentUsage`) was deleted from this card
entirely, not just hidden - that data is unchanged and still reachable from Meta > Tournaments, just no
longer duplicated on the Pokédex detail screen.

**Verified**: `expo start --web` + Playwright on Heatran (Fire/Steel, a dual-type with enough non-trivial
multipliers - including a genuine 4× Ground weakness - to be a good visual check) at 375px. Confirmed via
`getComputedStyle` in-page (not just eyeballing a screenshot, which can make a dark neutral cell misread as a
color it isn't) that same-multiplier cells share the exact same background color (e.g. both 1× Fire and 1×
Electric cells render identically), and manually re-derived Heatran's full chart against known real-game
values to confirm every cell (0.25×/0.5×/1×/2×/4×/0×) matches. `pnpm -r run build/typecheck/test` all clean
(294 tests, no logic changes - this is presentation-only).

## 90. §89 follow-up: weakness-tier grouping, top-5 moves, spacing/padding fixes (implemented)

User feedback on the freshly-installed EAS build (not yet fully reflected in a device test when this landed -
see §89's own installable-build gap note): the flat type grid should instead be grouped into explicit
weakness tiers, Common Builds' top-3 cutoff felt shallow for moves specifically, the card needed more top
breathing room next to Base Stats, and the Import Team screen's "Save Anyway as Invalid Draft" button had no
bottom safe-area padding at all (a plain static `contentContainerStyle`, unlike every other scrollable screen
in this app) so it could sit under a phone's gesture-nav bar.

**Type effectiveness** (`pokedex/[pokemonId].tsx`): new `EFFECTIVENESS_TIERS` array (`4× weak` → `2× weak` →
`1× neutral` → `1/2× resist` → `1/4× resist` → `Immune`, each a `{label, matches}` predicate over the
multiplier) renders as six labeled sub-sections instead of one flat wrapped grid - a tier is skipped entirely
when this Pokémon has none in it (most Pokémon have no 4× weakness, for instance). The six predicates are
exhaustive and non-overlapping over the only six values two stacked single-type multipliers can ever produce
(0, 0.25, 0.5, 1, 2, 4), so every type always lands in exactly one tier.

**`CommonBuildsCard.tsx`**: `topShares` takes an optional count (`MOVE_TOP_N = 5`), moves only - items/
abilities stay at the original `TOP_N = 3`, since the user's "top 5" ask was specifically about moves. The
card's own style gained `marginTop: spacing.md` (there was previously no spacing at all between the end of
the Base Stats bars and the top of this card - only a `marginBottom` existed, nothing above it).

**`import-team.tsx`**: added `useSafeAreaInsets` (this screen had never imported it) and the same
`paddingBottom: Math.max(40, insets.bottom + 24)` pattern already used on every other scrollable screen in
this app (leads.tsx, etc.) - the "Save Anyway as Invalid Draft" button now clears a real device's gesture-nav
bar instead of relying on luck.

**Verified**: `expo start --web` + Playwright - all six tiers render in order with the legend still beneath
them (screenshotted on Heatran again), Common Builds shows 5 move rows with a visible gap above the card, and
the Import Team preview's invalid-draft button has clear space beneath it once scrolled fully into view (the
RNW DOM doesn't reproduce a real gesture-nav bar to test against directly, but `insets.bottom` on a real
device returns its actual height through the same `useSafeAreaInsets()` call already proven correct
elsewhere in this app - same reasoning as every other "no Android device available" gap noted earlier).
`pnpm -r run typecheck/test` clean (294 tests, no logic changes).

**Tooling note, not app behavior**: mid-session, every tool call requiring a permission-prompt round-trip
started failing with "AbortError: Stream closed" (Edit, some Bash commands) while simple reads kept working -
resolved itself after the user restarted their editor/IDE session. Nothing in the repo caused or fixed this;
noted here only in case the same symptom recurs in a future session and looks confusing out of context.

## 91. Guts (status-dependent Attack boost) + dynamic top-ladder default Defender (implemented)

Two Calculator requests: most abilities don't affect damage output at all, but some concretely do (user's own
example: Guts) and were worth modeling; and both Calculator screens' Defender defaulted to a fixed hardcoded
Pokémon (Snorlax/no item on the standalone screen, another of the team's own members on the team-scoped
screen) instead of a real current meta threat.

**Guts** (`AbilityEffectSchema`, `packages/schemas/src/ability.ts`): two new effect kinds - `status-stat-boost`
(a flat own-stat multiplier gated on the attacker having *any* status condition, not just burn - distinct from
the existing unconditional `stat-multiplier` used by Huge Power) and `ignore-burn-attack-drop` (the holder's
own burn doesn't trigger the separate burn-halving penalty). Verified directly via Serebii's AbilityDex rather
than assumed from memory: "Attack is increased by 50% when induced with a status (BURN, PARALYZE, SLEEP,
POISON, FREEZE). Burn's effect of lowering Attack is not applied." - new `ABILITY_EFFECT_SOURCE_GUTS`
provenance entry citing this. Not on Champions' own documented ability-changes list, so assumed unchanged
(same reasoning as the other 29 already-modeled abilities). `damageCalculator.ts`'s `isAttackerBurned: boolean`
option became `attackerStatus?: StatusCondition` (`"none" | "burn" | "paralysis" | "poison" | "badly-poisoned"
| "sleep" | "frozen"`) - a manual "my attacker currently has status X" toggle, since this project has no
turn-based status-infliction/cure mechanic (same spirit as `isCriticalHit`/`isSpreadMove`). Threaded through
both Calculator screens' Field Conditions card as a new "Attacker status" ChipRow (replacing the old binary
"Attacker burned" toggle) and through the AI Assistant's `calculate_damage`/`deduce_stat_points` server tools
(`apps/server/src/tools/`) for parity - the assistant can now reason about the same status-dependent math a
user gets from the manual Calculator. `scripts/mergeScrapedBatch.ts`'s `KNOWN_ABILITY_EFFECTS` map (re-applies
hand-modeled ability effects across a full-dex re-scrape) got Guts added so a future re-scrape doesn't regress
it - 29 abilities now have a modeled effect, up from 28 (count verified via `grep -c`, not re-derived by
hand - a prior version of this doc's running tally had already drifted one off from the real number).
**Scope check (see the follow-up conversation this same session): Guts is the only ability added this
pass.** Of the 228 seeded abilities, 29 have any modeled effect at all, and most of those are defensive
(type immunity/resistance) or UI-advisory (auto-weather), not an attacker's own damage output. Only 6 boost
the holder's own offense: Huge Power/Pure Power (Attack x2), Tough Claws (contact-move power x1.3),
Aerilate/Pixilate/Refrigerate (Normal-move conversion + power x1.2), Sand Force (Ground/Rock/Steel power
x1.3 in Sandstorm), and now Guts. Commonly-run damage-relevant abilities confirmed still unmodeled
(`effects: []`): Technician, Adaptability, Skill Link, Iron Fist, Strong Jaw, Mega Launcher, Sheer Force,
Analytic, Transistor, Dragon's Maw, Punk Rock, Download, Moxie, and Intimidate (the last several needing a
stat-stage-change mechanic this project doesn't have at all, not just an ability-effect kind) - add one only
once a concrete need arises, same policy as everything else in this file.

**Dynamic top-ladder default Defender** (`apps/mobile/src/state/metaPresets.ts`, new): extracted the existing
`useMetaPresets` hook (ladder+tournament usage → `ManualPokemonBuild`, previously only in `app/calculator.tsx`)
into its own shared module, and added `useTopLadderPreset()` - the #1-ranked ladder Pokémon's own most common
item/ability/nature/Stat Point spread, reusing the exact same `buildFromLadderEntry` mapping function so there
is no second, independently-written "ladder entry → build" logic to drift out of sync. Both Calculator
screens now seed their Defender from this at mount (a lazy `useState` initializer, not a continuously-reactive
value - `ladderUsageContext`'s `snapshot` is already synchronously available from a bundled fixture by the
time a screen mounts, so no loading-state handling was needed, and a background daily-refresh completing
mid-session deliberately does NOT swap a build out from under a user who's mid-edit). The standalone
screen's old hardcoded `DEV_DEFAULT_DEFENDER` (Snorlax) was deleted entirely; the team-scoped screen's
Defender default switched from "another of this team's own members" to "manual" mode seeded with the ladder
pick, since the whole point of a team-scoped calculator is testing your attacker against a real external
threat, not another of your own Pokémon by default (the user can still switch back to "Another team member"
via the existing source ChipRow).

**Verified**: 2 new rules-engine unit tests (`damageCalculator.test.ts`) directly assert the math - Guts
boosts Attack 1.5x under any status but not when healthy, and a burned Guts attacker deals identical damage
to a paralyzed one (both just get the flat boost) while a non-Guts attacker's burn is still halved as normal.
Full `pnpm -r run build/typecheck/test` clean across every package (296 tests, up from 294). UI verified via
`expo start --web` + Playwright: the standalone Calculator's Defender defaults to "#1 Rillaboom" with the
"Load popular build" dropdown showing it selected, and scrolling down confirmed every field (Grassy Surge
ability, Assault Vest item, Adamant nature, the 66-point HP/Attack/Sp.Def/Speed spread) exactly matches the
real ladder snapshot's top-usage shares for each category. The new "Attacker status" ChipRow was confirmed
rendering all 7 options plus its explanatory note, with selection/highlight working correctly when clicked.

## 92. Calculator ability modeling: integrated Smogon's vendored Champions engine (implemented)

§91 left an honest gap: of 228 seeded abilities, only 29 had any modeled effect, and only 6 affected an
attacker's own damage output - everything else (Multiscale, Sturdy, Mold Breaker, Unaware, Friend Guard,
Toxic Boost, and the rest) was unmodeled, and the hand-rolled formula itself was a documented simplification
("combines modifiers, floors once" rather than the real cartridge's per-stage flooring). Reimplementing 60+
mechanics by hand would have taken a very long time and been easy to get subtly wrong. Smogon's own
`damage-calc` repository turned out to already have a dedicated, actively-maintained Pokémon Champions
engine (`calc/src/mechanics/champions.ts`) - this section covers integrating it rather than recreating it.

**Integration shape**: `@smogon/calc` is **vendored into this repo**
(`packages/rules-engine/src/vendor/smogon-calc/`, pinned at commit `1b27e837b0f31729443f79c04c6bebb47e990a8f`,
2026-12-04 "Support Champions M-D", MIT-licensed, see that directory's own `VENDORED.md`), not an npm or git
dependency. The published npm package (`0.12.0`, Sept 2026) turned out to be badly stale when actually
*run* (not just read) - missing Choice Band, Choice Specs, Toxic Boost's Champions buff, and Flash Fire's
persistence entirely - and a live git dependency would need its own build step at install time plus an
install-time GitHub dependency this project doesn't otherwise have. Vendoring is fully offline/deterministic
once committed and the exact running code is readable in this repo, at the cost of needing a deliberate,
reviewed re-vendor (not an automatic bump) to pick up future upstream fixes - e.g. Champions v1.3.0's
Stalwart-substitute-bypass and the Spicy Spray/Commander/Disguise/Sturdy gaps below are absent from *both*
the published package and current upstream master, so a newer pin wouldn't have rescued them anyway.

**New modules** (`packages/rules-engine/src`):
- `championsEngine.ts` - the adapter. Builds the vendored engine's `Pokemon`/`Move`/`Field` from this
  project's own verified data and calls its real `calculate(0, ...)`. `damageCalculator.ts`'s public API
  (`calculateDamage`/`getDamageRolls`) is unchanged - it now delegates to this instead of its own formula.
- `abilityCoverage.ts` - a registry with one entry per seeded ability: `native` (the vendored engine already
  implements it correctly - verified by *reading the real code path*, not just confirming the name appears
  somewhere), `custom` (a confirmed gap built in `customAbilityExtensions.ts`), `partial`, `unsupported` (a
  real gap, not yet buildable), or `not-relevant` (no plausible effect on a single computed hit, given this
  calculator's single-hit model). Final tally: **119 native, 102 not-relevant, 4 custom, 1 partial, 2
  unsupported** - guarded by a test asserting exact 1:1 sync with the real 228-ability fixture.
- `customAbilityExtensions.ts` - the 4 confirmed gaps: **Stalwart** (v1.3.0's substitute-bypass clause - a
  pre-step deciding whether a hit reaches the real Pokémon at all, run *before* the real calculation, not a
  post-hoc multiplier), **Sturdy** and **Disguise** (both are "referenced only in the engine's own
  Mold-Breaker-ignore list, with no separate implementation of their own block-one-hit effect anywhere" -
  confirmed by occurrence-counting every name in that list, not just checking presence; both respect Mold
  Breaker for consistency with the engine's own treatment), and **Spicy Spray/Eelevate/Commander** advisory
  notes (zero effect on the damage number, verified by test). Disguise's exact damage substitute is
  deliberately left as "blocks the hit entirely" rather than guessing mainline's 1/8-max-HP chip figure -
  this project's own Serebii-sourced description doesn't state an amount, and CLAUDE.md's data-verification
  policy says not to fill one in.
- `damageExplanation.ts` - combines a modifier breakdown (built from the engine's own typed `RawDesc`
  fields, never from parsing its human-readable `fullDesc()` output), a blocked-reason explanation
  (distinguishing an ability-caused type immunity from a chart-based one from a Substitute block from an
  honest "this calculator can't individually name the cause, but the zero is accurate" fallback for
  move-flag immunities like Bulletproof/Soundproof this project's own type-chart model has no equivalent
  for), the advisory notes, and the unsupported-ability warnings.

**Verified-identical stat formula**: the vendored engine's own `calcStatChampions` (`HP = base + sp + 75`,
others `floor(nature × (base + sp + 20))`) is algebraically identical to this project's own `calculateStat`
(`stats.ts`) at level 50/31 IV - strong independent confirmation the existing Stat Point model was already
correct. The adapter exploits this: rather than threading real base stats/Stat Points/nature through the
public `DamageCombatant` API, it algebraically inverts this project's own already-computed `ComputedStats`
into `baseStats: 0` + `evs.X = ourStat - offset` (verified bit-exact, including through the engine's own
internal `.clone()` - which, caught by actually *running* it rather than trusting the types, silently
discards anything written directly to `.rawStats`/`.stats`/`.types` after construction, since `calculate()`
clones every Pokémon/Move before computing and `.clone()` re-derives those fields from `species`/`evs`
rather than copying them).

**Bugs the integration work itself caught** (each confirmed by writing a failing test first, not assumed):
1. `calculateChampionsDamage` hardcoded the defender's status to `"none"`, so **Marvel Scale** (native)
   could never trigger through the adapter despite the registry correctly marking it `native`.
2. `combatant.currentHp` was read by this project's own Sturdy/Disguise checks but never actually passed to
   the vendored `Pokemon`'s `curHP` option, so **Multiscale** (native) always saw full HP.
3. Any move *named* after a real multihit move (e.g. "Bullet Seed") or an attacker with **Parental Bond**
   returns a nested `number[][]` from the engine's own `Result.damage` that the adapter's flattening logic
   silently corrupted (sampling across hits instead of rolls) - fixed by forcing exactly one hit per call
   (`overrides.multihit: 1`), consistent with this calculator's deliberate single-hit-per-call design.
4. **Mold Breaker was completely non-functional** against every ability-granted type immunity in the
   original 29-ability `AbilityEffectSchema` set (Levitate, Water Absorb, Flash Fire, Volt Absorb,
   Lightning Rod, Motor Drive, Sap Sipper, Storm Drain, Earth Eater) - `typeEffectiveness.ts`'s legacy
   pre-check (kept only for the display-only `typeEffectivenessMultiplier` field) short-circuited to zero
   damage *before the real engine, which already handles Mold Breaker correctly, ever ran*. Fixed by
   having `getEffectiveness` nullify the defender's entire ability when the attacker has Mold Breaker,
   matching the real engine's own `defender.ability = ''` treatment.
5. The ability-coverage *audit itself* had three extraction bugs during Phase 2 (a regex that silently
   missed every name inside a multi-line array, one hidden by an escaped apostrophe, one undetectable by
   any regex at all since it's built from a runtime template literal) - each caught by cross-checking
   occurrence counts rather than trusting a single grep pass. See the git history of this integration's
   commits for the full accounting; the final 119/102/4/1/2 split above already reflects the corrections.

**UI** (`apps/mobile`): both Calculator screens gained Current-HP presets per combatant, an
"`<ability name>` active?" toggle shown *only* for the 7 abilities that actually need one
(Electromorphosis/Slow Start/Plus/Minus/Stakeout/Unburden/Intimidate - driven by `abilityCoverage.ts`'s
`needsAbilityOn` flag, not a generic always-shown switch), a Disguise-specific toggle, and Defender
status/Fire-Boost/Substitute/Friend-Guard field conditions, plus an expandable modifier breakdown and
advisory/warning text under the damage result. **AI tools** (`apps/server`): `calculate_damage` and
`deduce_stat_points` gained the same inputs for parity and `calculate_damage`'s response now includes the
same structured explanation the UI renders.

**Known gaps, left explicit rather than silently resolved**:
- `championsEngine.ts` hardcodes `weightkg: 1` for every Pokémon (no species-weight field exists on
  `DamageCombatant`), so weight-dependent moves (Low Kick, Grass Knot, Heavy Slam, Heat Crash) compute
  against a wrong weight whenever the engine's own name-based dynamic-power switch fires for them.
- Full multihit summation (Skill Link) and a "moves last regardless of Speed" input (Stall) are confirmed
  real, reachable gaps (`abilityCoverage.ts`'s `unsupported` entries) - revisit once this project builds
  actual multihit-move UI, not before.
- Commander (merges attacker/defender identity with an ally mid-battle) is classified `not-relevant` -
  architecturally incompatible with a single-hit calculator, not a scoping gap to eventually close.
- Run Away's Champions v1.3.0 patch note ("now functions in battle") is unverified against any further
  detail - flagged in its own registry entry rather than assumed to still be pure overworld flavor.
- The `typeEffectivenessMultiplier` display field still uses a move's *static* listed type, so it can
  disagree with the real engine's dynamically-resolved one for type-converting moves (Weather Ball, Terrain
  Pulse, Mega Sol) - the damage NUMBER is always correct regardless (it comes from the real engine), and the
  new breakdown's `moveType` line names the real type, but this one secondary display field itself wasn't
  fixed to match.

**Verified**: 352 tests across the monorepo (up from 292 at the start of this integration), including a
dedicated `namedAcceptanceScenarios.test.ts` covering all ten of the task's named scenarios (full HP vs.
damaged Multiscale, Guts vs. burn, Mold Breaker vs. Levitate, Unaware vs. stat boosts, Sheer Force vs. Life
Orb, Sturdy vs. multihit, Mega Sol during rain, Flash Fire after Mega Evolution, Toxic Boost while poisoned,
Friend Guard in doubles) plus Stalwart-vs-Substitute, a Special-Order-no-double-apply regression guard, and
Intimidate, using real seeded ability/item/move data rather than synthetic stand-ins. UI verified live via
`expo start --web` + Playwright against both Calculator screens: every new Field Conditions control renders
and is clickable, Current-HP presets apply without crashing, the modifier breakdown correctly stays hidden
when there's nothing to report and shows real engine-sourced content when a modifier fires, and zero
console/page errors are attributable to any new component.

