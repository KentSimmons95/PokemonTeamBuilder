// Content for the Mechanics Reference screen (roadmap Phase A, §33).
// Three confidence tiers, each labeled in the UI rather than presented as
// equally certain - per this project's standing "never fabricate, flag
// what's unverified" rule:
//
// - "modeled": this app's own rules-engine/data already implements it,
//   computed live from the fixtures below rather than hardcoded counts.
// - "corroborated": a long-standing mainline mechanic this project has
//   already checked isn't on Champions' own documented change lists
//   (TYPE_CHART_SOURCE for type/status rules, ABILITY_EFFECT_SOURCE_EXTENDED
//   for the ability named below) - not re-verified fresh this session, but
//   resting on a real prior check, not assumed from memory.
// - "unverified": named in the product spec, but this session found no
//   Champions-specific source either confirming or changing it. Recorded
//   as a gap, not silently resolved - same discipline as ARCHITECTURE.md
//   §30's egg-move gap.
import { ABILITY_FIXTURE, ITEM_FIXTURE } from "@pokemon-champions/data";

export type MechanicsCategory =
  | "type-immunities"
  | "status"
  | "weather"
  | "terrain"
  | "priority"
  | "abilities"
  | "items"
  | "megas"
  | "stat-changes"
  | "doubles"
  | "targeting"
  | "damage-modifiers";

export type VerificationTier = "modeled" | "corroborated" | "unverified";

export interface MechanicsFact {
  id: string;
  category: MechanicsCategory;
  title: string;
  body: string;
  tier: VerificationTier;
}

export const MECHANICS_CATEGORY_LABELS: Record<MechanicsCategory, string> = {
  "type-immunities": "Type immunities",
  status: "Status",
  weather: "Weather",
  terrain: "Terrain",
  priority: "Priority",
  abilities: "Abilities",
  items: "Items",
  megas: "Megas",
  "stat-changes": "Stat changes",
  doubles: "Doubles",
  targeting: "Targeting / redirection",
  "damage-modifiers": "Damage modifiers",
};

const abilitiesWithEffects = ABILITY_FIXTURE.filter((ability) => ability.effects.length > 0);
const itemsWithEffects = ITEM_FIXTURE.filter((item) => item.effects.length > 0);
const megaFormCount = ITEM_FIXTURE.filter((item) => item.isMegaStone).length;

export const MECHANICS_FACTS: MechanicsFact[] = [
  {
    id: "ground-immune-electric",
    category: "type-immunities",
    title: "Ground-type Pokémon are immune to Electric attacks",
    body: "A 0× multiplier, part of the standard 18-type chart this app already uses for every defensive/offensive calculation.",
    tier: "modeled",
  },
  {
    id: "grass-immune-powder",
    category: "type-immunities",
    title: "Grass-type Pokémon are immune to powder moves",
    body: "Sleep Powder, Stun Spore, Spore, Rage Powder, and other powder-category moves fail outright against a Grass-type target - a move-category immunity, not a type-chart multiplier, so it isn't covered by this app's TYPE_CHART and isn't currently modeled in the damage calculator.",
    tier: "unverified",
  },
  {
    id: "fire-no-burn",
    category: "status",
    title: "Fire-type Pokémon cannot be burned",
    body: "A standard mainline status immunity. This app's own type-chart source check (ARCHITECTURE.md §9) found no Champions-specific type-matchup changes, but that check covered chart multipliers, not this status-immunity rule specifically - treated as likely-unchanged, not independently re-verified.",
    tier: "corroborated",
  },
  {
    id: "electric-no-paralysis",
    category: "status",
    title: "Electric-type Pokémon cannot be paralyzed",
    body: "Full immunity in mainline games (the product spec's own wording, \"resist paralysis,\" undersells this - it's not a reduced chance). Same corroboration basis as the Fire/burn entry above.",
    tier: "corroborated",
  },
  {
    id: "fire-move-thaw",
    category: "status",
    title: "Damaging Fire-type moves thaw a frozen target",
    body: "The move thaws its target (and, for moves like Flame Wheel, its user) before dealing damage. Same corroboration basis as the other type/status entries above.",
    tier: "corroborated",
  },
  {
    id: "haze-clears-boosts",
    category: "stat-changes",
    title: "Haze resets every Pokémon's stat stages to zero",
    body: "Affects both sides of the field, not just the user's. No Champions-specific source was checked for this move this session - flagged rather than assumed.",
    tier: "unverified",
  },
  {
    id: "unaware-ignores-stages",
    category: "abilities",
    title: "Unaware ignores the opponent's stat stage changes",
    body: "The Unaware holder calculates damage as if the opposing Pokémon's Attack/Sp. Atk/Defense/Sp. Def stages (not its own) were all at zero. Not on Champions' documented ability-change list (ARCHITECTURE.md §25's ABILITY_EFFECT_SOURCE_EXTENDED: Healer/Unseen Fist/Run Away/Flash Fire/Stalwart only), so assumed unchanged - same reasoning already used for 14+ other abilities. Not yet wired into this app's own damage calculator, though.",
    tier: "corroborated",
  },
  {
    id: "modeled-abilities",
    category: "abilities",
    title: `${abilitiesWithEffects.length} of ${ABILITY_FIXTURE.length} abilities have a modeled battle effect`,
    body: `Type-immunity/resistance/weakness abilities (Levitate, Flash Fire, Volt Absorb, ...), the two attacker-side abilities (Scrappy, Sand Force), every seeded Mega ability (Tough Claws, Pixilate, Huge Power, ...), and the four auto-weather setters (Drought, Drizzle, Sand Stream, Snow Warning) - applied automatically in both the Analysis screen and the Damage Calculator. The rest (${ABILITY_FIXTURE.length - abilitiesWithEffects.length}) are real, seeded abilities with no modeled battle effect yet - an empty effect list means "not modeled," not "verified to do nothing."`,
    tier: "modeled",
  },
  {
    id: "modeled-items",
    category: "items",
    title: `${itemsWithEffects.length} of ${ITEM_FIXTURE.length} held items have a modeled power/stat effect`,
    body: "Choice items, type/category-boosting items (Charcoal, Black Belt, Wise Glasses, ...), Life Orb, Expert Belt, Assault Vest, and type-resist berries - all applied in the Damage Calculator. Species-gated items (Light Ball), single-use consumables, and Metronome's streak scaling have known gaps noted in ARCHITECTURE.md §32.",
    tier: "modeled",
  },
  {
    id: "modeled-megas",
    category: "megas",
    title: `${megaFormCount} Mega Stones, each mapped to exactly one Mega form`,
    body: "Equipping a Pokémon's own Mega Stone in the team editor auto-switches its form, stats, and ability. The Damage Calculator and Analysis screen both use the Mega form's real stats/ability once equipped.",
    tier: "modeled",
  },
  {
    id: "modeled-weather",
    category: "weather",
    title: "Sun/Rain/Sandstorm/Snow modeled in the Damage Calculator",
    body: "Sun/Rain boost or weaken Fire/Water move power; Sandstorm/Snow boost a Rock/Ice defender's relevant defense stat by 1.5×. Auto-weather abilities (Drought, etc.) are suggested as a toggle, not auto-applied, since this calculator has no turn-counter to expire them.",
    tier: "modeled",
  },
  {
    id: "modeled-terrain",
    category: "terrain",
    title: "Electric/Grassy/Psychic/Misty Terrain modeled in the Damage Calculator",
    body: "Electric/Grassy/Psychic Terrain boost a grounded attacker's matching-type move by 1.3×; Misty Terrain halves Dragon-type damage against a grounded defender. Grassy Terrain's own per-turn passive healing (a residual, not a damage-calculation effect) is not modeled - this calculator computes one hit at a time, with no turn-by-turn state.",
    tier: "modeled",
  },
  {
    id: "modeled-damage-modifiers",
    category: "damage-modifiers",
    title: "STAB, crits, stat stages, abilities, items, weather, and terrain all stack in one calculation",
    body: "calculateDamage (packages/rules-engine) applies ability-based immunity/resistance first, then STAB, then the Level-50 formula with stat stages already applied, then weather/terrain/item/attacker-ability power multipliers, then a critical-hit multiplier - documented in ARCHITECTURE.md §26/§31/§32.",
    tier: "modeled",
  },
  {
    id: "stat-stages-manual",
    category: "stat-changes",
    title: "Stat stages (+6 to -6 per stat) are a manual toggle in the Calculator, not a battle simulation",
    body: "You set a combatant's stages directly (e.g. to model a prior Swords Dance); this app doesn't simulate the setup turn itself or track how stages change move-to-move.",
    tier: "modeled",
  },
  {
    id: "doubles-roster",
    category: "doubles",
    title: "This app targets Regulation M-D doubles: a 6-member roster, 4 brought into battle",
    body: "Species Clause and Item Clause are enforced across the full 6-member roster (ARCHITECTURE.md §7's flagged, unconfirmed scope decision - some sources describe a 4-active scope instead).",
    tier: "modeled",
  },
  {
    id: "spread-damage-unmodeled",
    category: "doubles",
    title: "Spread-move damage reduction (Earthquake, Rock Slide, etc. hitting two targets) is not modeled",
    body: "Mainline games reduce spread-move damage by 25% in a multi-target hit; this calculator only ever computes one attacker against one defender, so it has no second-target context to apply this to.",
    tier: "unverified",
  },
  {
    id: "redirection-unmodeled",
    category: "targeting",
    title: "Follow Me / Rage Powder / Storm Drain-style redirection is not modeled",
    body: "This app has no targeting/turn-order concept at all yet (ARCHITECTURE.md §31's own scope note) - redirection specifically needs that before it can be represented.",
    tier: "unverified",
  },
  {
    id: "priority-unmodeled",
    category: "priority",
    title: "Move priority and turn order are not simulated",
    body: "The Speed Tiers chart ranks members by raw Speed (with Tailwind/Trick Room toggles) but doesn't know about priority brackets, so it can't yet show \"this priority move still goes first despite being slower.\" Simulated turns are a later roadmap phase (ARCHITECTURE.md §33, Phase F and beyond).",
    tier: "unverified",
  },
];
