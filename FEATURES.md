# Features & Tasks

Backlog tracker for the Pokémon Champions Team Builder. Plain-text so Claude
and the user can both read/update it directly. Not auto-generated — update it
by hand (or ask Claude to) whenever an item starts, finishes, or gets added.
Longer design rationale for anything here still lives in `ARCHITECTURE.md`;
this file is just the flat to-do list.

Status markers: `[ ]` not started · `[~]` in progress · `[x]` done · `[?]` blocked on a decision or missing source.

## Needs a decision before starting

- `[?]` **AI assistant SDK shape & HTTP framework for `apps/server`** — provider
  is now decided (OpenAI/ChatGPT), but the provider-agnostic SDK layer (e.g.
  Vercel AI SDK, per `ARCHITECTURE.md` §2) and the HTTP framework
  (Fastify/Hono/tRPC/etc.) are both still open. Lowest priority per the
  user's own stated preference.
- `[?]` **Species/Item Clause scope** (roster-of-6 vs. active-4) — sources
  disagree, defaulted to "roster" (`ARCHITECTURE.md` §7).

## Backlog (not started)

- `[ ]` **Meta-usage snapshot** (§15 item 3) — manually-curated `MetaSnapshot`
  fixture (usage rank, common builds, sample size, dated/sourced) + a
  Competitive Meta screen. Feeds the damage calculator and Pokédex.
- `[ ]` **Auto-enable Mega form on matching stone** — selecting a Pokémon's
  own Mega Stone as held item should auto-switch its form to the matching
  Mega; its own stone should also be easy to spot in the item picker. The
  full item list now exists (§23) so this is unblocked.
- `[ ]` **Egg-move scraping** — Serebii's separate per-species Egg Moves
  sub-pages aren't scraped yet, so learnsets are movepool-only (§11 gap).
- `[ ]` **Extend ability-effects model further** — 16 abilities now model a
  type-chart-relevant defensive mechanic (§25); Mega abilities (Water
  Compaction, Drought, Sand Force, ...), attacker-side overrides (Scrappy),
  and non-type mechanics (stat stages, weather, redirection, ...) are still
  unmodeled.
- `[ ]` **Team import/export** — brief-required JSON + copy/paste text
  export/import, with explicit EV-to-Stat-Point conversion. The one
  unfinished Phase 2 item.
- `[ ]` **Guided EV-spread deduction from a damage description** (§15 item
  5) — lowest priority, gated on both the damage calculator and the AI
  assistant existing first.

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
