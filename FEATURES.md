# Features & Tasks

Backlog tracker for the Pokémon Champions Team Builder. Plain-text so Claude
and the user can both read/update it directly. Not auto-generated — update it
by hand (or ask Claude to) whenever an item starts, finishes, or gets added.
Longer design rationale for anything here still lives in `ARCHITECTURE.md`;
this file is just the flat to-do list.

Status markers: `[ ]` not started · `[~]` in progress · `[x]` done · `[?]` blocked on a decision or missing source.

## Needs a decision before starting

- `[?]` **Species/Item Clause scope** (roster-of-6 vs. active-4) — sources
  disagree, defaulted to "roster" (`ARCHITECTURE.md` §7).
- `[?]` **Egg-move scraping** — blocked on the source, not on effort: every
  Champions dex species page links to an `egg.shtml` sub-page, but that
  sub-page 404s site-wide (checked 6 species, breedable and not). No
  inline Egg Moves section exists on the Champions page either (unlike
  the mainline SV dex, which has both). Serebii has not published Egg
  Moves data for this game mode yet — nothing to scrape until they do.
  See `ARCHITECTURE.md` §30.

## Backlog (not started)

- `[x]` **`calculate_damage` AI tool** — a 6th assistant tool exposing the
  manual Calculator's exact damage formula (stat allocation + alignment,
  ability/item effects, weather/terrain/screens/crit/burn/spread-move) so
  the model can answer "does this KO" without estimating. See
  `ARCHITECTURE.md`'s `calculate_damage` milestone.
- `[x]` **Guided EV-spread deduction from a damage description** (§15 item
  5) — new `deduce_stat_points` AI tool (7th), reusing `calculate_damage`'s
  formula in reverse: given an observed %HP range, finds which Stat Point
  values (0-32) for one named stat are consistent with it. See
  `ARCHITECTURE.md` §79.
- `[x]` **Opponent/matchup scouting** — new `/team/[teamId]/scout` screen:
  paste an opponent's Showdown-format team (not saved) and see incoming
  threats/outgoing coverage against your own roster, real per-Pokemon
  dual-typing and movesets in both directions. See `ARCHITECTURE.md` §80.
- `[x]` **Lead suggestions + team synergy** — new `/team/[teamId]/leads`
  screen: ranks 2-of-6 lead pairs against either an abstract type-core or
  a scouted/partial opponent (type-matchup multipliers only, plus curated
  role-aware reasoning), and a synergy section flagging redundant shared
  weaknesses and role-coverage gaps. Also exposed as two new AI tools
  (`suggest_leads`, `analyze_team_synergy`), 8th/9th assistant tools. See
  `ARCHITECTURE.md` §81.

- `[x]` **Team import/export** — JSON + copy/paste Showdown-text export/
  import, with an EV-to-Stat-Point conversion (documented heuristic, no
  primary source exists for one). New `/import-team` screen (paste, preview
  resolved Pokémon + warnings, add to My Teams) and a per-team `Export team`
  overflow-menu action (`/team/[teamId]/export`, Showdown-text/JSON toggle,
  clipboard copy on web). See `ARCHITECTURE.md` §62.

- `[x]` **AI assistant foundations** — provider switched from OpenAI to
  Claude (direct `@anthropic-ai/sdk`, no abstraction layer), HTTP
  framework decided (Fastify + `fastify-type-provider-zod`), and
  `apps/server` built out: `GET /health`, `POST /api/chat` with a
  hand-written tool-use loop over four tools (`validate_team`,
  `analyze_team`, `search_pokedex`, `get_learnset`). See `ARCHITECTURE.md`
  §40.
- `[x]` **Mobile chat screen + network client for the AI assistant** —
  `/assistant` screen (UI_UX_Redesign.txt §8), multi-turn chat history,
  team-aware active-team card, suggested-prompt grid, tool-result-specific
  display components (defense/offense/speed matrix, validation, Pokédex/
  learnset results) instead of leaving the model to restate tool output as
  prose. See `ARCHITECTURE.md` §48/§72.
- `[x]` **`propose_team_edit` AI tool + reviewable diff card** — a 5th
  assistant tool letting the model suggest a roster change, rendered as an
  Accept/Reject diff card; nothing touches the saved team until the user
  taps Accept. See `ARCHITECTURE.md` §48.

- `[x]` **Extend ability-effects model further (auto-weather, Mega
  abilities)** — auto-weather abilities (Drought/Drizzle/Sand Stream/Snow
  Warning, UI-advisory weather-toggle suggestion only), Huge Power/Pure
  Power (flat Attack x2), Tough Claws (contact-move power boost, needed a
  new `Move.makesContact` field populated for all 520 moves), and the
  Aerilate/Pixilate/Refrigerate family (Normal-type move conversion +
  boost; Galvanize skipped — not carried by any species in this dex). Also
  investigated and ruled out a suspected Lightning Rod/Storm Drain
  mismodeling (both really do grant full type immunity in current
  mainline, confirmed via Bulbapedia — no fix needed). Still unmodeled:
  move redirection (genuinely a doubles-targeting mechanic) and most other
  Mega abilities. See `ARCHITECTURE.md` §39.
- `[x]` **Extend item-effects model further (species-gated items,
  consumables, Metronome)** — Light Ball (new `Item.requiresPokemonId`
  species-gating field), Normal Gem (fits the existing power-boost kind
  unchanged), the 18 type-resist Berries (new `type-resist-berry` kind,
  with a `requiresSuperEffective` flag since Chilan Berry's own effect
  text halves Normal damage unconditionally, unlike the other 17).
  Weakness Policy stays unmodeled as fixture data (simulate its stat
  change by hand via the existing Stat Stages input); Metronome's streak
  boost is a new manual Calculator-screen selector instead of fixture
  data, since it depends on turn history the fixture can't express. See
  `ARCHITECTURE.md` §39.

- `[x]` **Meta-usage snapshot** (§15 item 3) — manually-curated `MetaSnapshot`
  fixture (26 Pokémon-form entries, usage sample count, common item/
  ability/nature/move builds with per-build source attribution, sample
  size, format, date, source) hand-sampled from 8 top-cut teams across
  two completed Limitless VGC tournaments + a new Competitive Meta
  screen (`/meta/tournaments`, `/meta/tournaments/[pokemonFormId]`). See
  `ARCHITECTURE.md` §35.
- `[x]` **Ladder usage snapshot** — real ranked-ladder usage % (move/item/
  ability/nature/Stat-Point-spread/teammate shares, 37 Pokémon) pulled
  from championsbattledata.com via a fetch+merge script pair, now the
  default `/meta` view (with a Ladder/Tournaments tab toggle) per the
  user's own ladder-climbing focus. See `ARCHITECTURE.md` §36.
- `[x]` **Daily auto-refresh + last-updated indicator** — the ladder
  snapshot now auto-refreshes once per device-local calendar day on app
  launch (background, non-blocking, skipped entirely if already
  refreshed today), cached in SQLite, with a "last updated" indicator on
  both ladder screens. The app's first runtime network dependency —
  everything else stays fully offline. See `ARCHITECTURE.md` §37.
- `[x]` **Ladder bumped to 100 (paginated) + Tournament usage/full-teams
  via Pikalytics** — `/meta` ladder list now covers 100 ranked Pokémon,
  paginated 50/page. `/meta/tournaments` gained a "By Pokémon" (real
  overall usage %, auto-refreshed weekly) / "Full Teams" (every real
  published team roster for the current largest tournament, tappable
  into per-Pokémon detail) toggle, replacing the old small hand-sampled
  set — sourced from Pikalytics' tournament API (same underlying
  Limitless data, pre-aggregated). No nature/Stat Point data from this
  source. See `ARCHITECTURE.md` §38.
- `[x]` **Auto-enable Mega form on matching stone** — equipping a
  Pokémon's own Mega Stone as held item auto-switches its form to the
  matching Mega (and back to base on unequip); the item picker highlights
  that Pokémon's own stone with a "This Pokémon's Stone" badge. See
  `ARCHITECTURE.md` §29.
- `[x]` **Damage calculator: held items + stat stages** — new
  `ItemEffectSchema` (stat multipliers, type/category/all-move power
  boosts, Expert Belt's supereffective boost), 26 items given real
  effects, and in-battle stat-stage boosts (±6, real cartridge formula)
  wired into `calculateDamage`. See `ARCHITECTURE.md` §32.
- `[x]` **Standalone Calculator + navigation entry points** — a new
  `/calculator` screen usable without picking a team first (both sides
  fully manual builds), reachable from the home screen; the Pokémon
  editor also gained an "Open Calculator" shortcut to its own team's
  calculator. See `ARCHITECTURE.md` §33.

## Done (this session)

- `[x]` Pokémon editor picker rework (species/form split, type-grouped move
  dropdown + info card, real nature grid, stat slider) — §16/§17.
- `[x]` Mega Evolution forms (85 forms / 80 species, 75 Mega Stone items) —
  §18.
- `[x]` Fixed stale `statAlignmentId` regression (pre-§17 teams showed no
  computed stats in the editor) — migrates to `"hardy"` on load.
- `[x]` Color-coded Pokémon types (Species/Form pickers + a visible type
  badge row in the editor, roster rows on the team detail screen), reusing
  the existing `TYPE_COLORS` palette from the move picker.
- `[x]` Remove-a-Pokémon-from-team — resets the roster slot to blank
  (`formId`/`abilityId`/`statAlignmentId` null, no moves) rather than
  shrinking the roster or picking a default species; editor shows a
  species-only picker for a blank slot, team detail shows a dashed "Empty
  slot" row. See `ARCHITECTURE.md` §19.
- `[x]` Full Pokédex screen (§15 item 4) — searchable/type-filterable list
  (sorted by dex number) + detail view (base stats, abilities, typing-only
  type effectiveness, color-coded learnset, Mega form toggle where
  applicable). Common-set display still deferred until the meta-usage
  snapshot exists. See `ARCHITECTURE.md` §20.
- `[x]` This file.
- `[x]` Sprite/image licensing research — checked PokeAPI/sprites,
  Bulbapedia, and Serebii; recommended PokeAPI/sprites (CC0 repo) as the
  art source. See `ARCHITECTURE.md` §6.
- `[x]` Seed sprites — downloaded PokeAPI/sprites art for all 254 species
  and all 85 Mega forms (0 misses), wired into the Pokédex list + detail
  screens. See `ARCHITECTURE.md` §21.
- `[x]` Move category badges (Physical/Special/Status) — a `CategoryBadge`
  pill, separate from the existing type badge, wired into the editor's
  move picker, the move info-card, and the Pokédex learnset rows. See
  `ARCHITECTURE.md` §22.
- `[x]` Full item list + effects — 173 items (64 hold + 81 Mega Stone + 28
  berry) scraped from Serebii's Champions items page with real effect
  text. Also resolved the Mega-Stone-to-variant-mapping decision item
  above (all 85 Mega forms now have exactly one stone). Editor's item
  picker upgraded from `ChipRow` to `Dropdown` (grouped, with effect text
  shown). See `ARCHITECTURE.md` §23.
- `[x]` Move effect text — scraped Serebii's "Useable Moves" page and added
  `effectText` to all 520 `MOVE_FIXTURE` moves (matched by name, existing
  id/type/category/power/accuracy/pp left untouched). Editor's move
  info-card now shows it. First session to also click-test the result in a
  real (headless) browser rather than just a bundle-resolution check. See
  `ARCHITECTURE.md` §24.
- `[x]` App theme — tokenized Red/White "Victory Road" color/spacing theme
  (`src/constants/theme.ts`) applied across every `apps/mobile` screen and
  component, replacing ad hoc hex literals (including the dominant blue
  accent, now brand red). `TYPE_COLORS`/`MOVE_CATEGORY_COLORS` deliberately
  left untouched (game-data visualization, not app chrome). See
  `ARCHITECTURE.md` §25.
- `[x]` Wire sprites into team list/editor — roster rows (team detail
  screen) now show each member's species icon; the editor's Species/Form
  `Dropdown`s show icons per option (new `getIcon` prop) and a header
  artwork image for the current form, reusing the existing `sprites.ts`
  maps. See `ARCHITECTURE.md` §25.
- `[x]` Extend ability-effects model — added 14 more abilities (the
  absorb/redirect immunity family, Dry Skin, 4 flat-resistance abilities,
  Filter/Solid Rock) on top of Levitate/Flash Fire, and 3 new
  `AbilityEffect` kinds (`type-resistance`, `type-weakness-multiplier`,
  `resist-super-effective`) to support them, each checked against
  Champions' documented ability-changes list for a deviation before being
  modeled. See `ARCHITECTURE.md` §25.
- `[x]` Damage calculator (§15 item 1) — new `calculateDamage` rules-engine
  module (STAB, the existing type chart + extended ability-effects model,
  crit toggle, manual weather/terrain toggles) and a new per-team
  Calculator screen: pick an attacker (one of the team's own built
  members + one of its equipped moves) and a defender (another team
  member, or a fully manual species/form/ability/alignment/stat-points
  build), see a min-max damage range, %HP, and the type-effectiveness
  verdict. Held-item modifiers and stat-stage changes still unmodeled
  (noted on-screen). See `ARCHITECTURE.md` §26.
