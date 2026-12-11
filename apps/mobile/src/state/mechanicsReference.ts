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
    body: "Spore, Sleep Powder, Stun Spore, Poison Powder, Cotton Spore, and Rage Powder (even though Rage Powder's own effect is redirecting attacks, not inflicting status) all fail outright against a Grass-type target - a move-category immunity, not a type-chart multiplier. Overcoat (ability) and Safety Goggles (held item) grant the same powder immunity to any type, not just Grass. Checked against Regulation M-D's own documented move/ability changelist this session (pokemon-zone.com) - not mentioned as altered.",
    tier: "corroborated",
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
    body: "The Unaware holder calculates damage as if the opposing Pokémon's Attack/Sp. Atk/Defense/Sp. Def stages (not its own) were all at zero. Not on Champions' documented ability-change list (ARCHITECTURE.md §25's ABILITY_EFFECT_SOURCE_EXTENDED: Healer/Unseen Fist/Run Away/Flash Fire/Stalwart only), so assumed unchanged - same reasoning already used for 14+ other abilities.",
    tier: "corroborated",
  },
  {
    id: "one-mega-per-battle",
    category: "megas",
    title: "A team may Mega Evolve only one Pokémon per battle",
    body: "Even though a 6-member roster can include several Mega-capable Pokémon, only one may actually Mega Evolve within a single battle. Confirmed directly for this format via champteams.gg's Regulation M-D rules page (checked this session) - single-sourced, not independently cross-corroborated against a second site.",
    tier: "corroborated",
  },
  {
    id: "modeled-weather",
    category: "weather",
    title: "Sun and Rain boost or weaken Fire/Water move power; Sandstorm and Snow raise Rock/Ice defense",
    body: "Sun/Rain boost or weaken Fire/Water move power; Sandstorm/Snow boost a Rock/Ice defender's relevant defense stat by 1.5×. (Auto-weather abilities like Drought are a manual toggle in this calculator rather than auto-applied, since there's no turn-counter here to expire them.)",
    tier: "modeled",
  },
  {
    id: "modeled-terrain",
    category: "terrain",
    title: "Electric/Grassy/Psychic Terrain boost grounded same-type moves; Misty Terrain halves Dragon damage",
    body: "Electric/Grassy/Psychic Terrain boost a grounded attacker's matching-type move by 1.3×; Misty Terrain halves Dragon-type damage against a grounded defender. (Grassy Terrain's own per-turn passive healing is a residual effect, not a damage-calculation one, so it isn't modeled here - this calculator computes one hit at a time.)",
    tier: "modeled",
  },
  {
    id: "modifier-stacking-order",
    category: "damage-modifiers",
    title: "Same-type bonus, weather, terrain, items, abilities, and crits all multiply together, in order",
    body: "A type-chart immunity/resistance applies first (a 0× immunity ends the calculation outright). Then the 1.5× same-type bonus (STAB), then the base damage formula using stat stages. Then weather, terrain, held-item, and attacker-ability power boosts multiply in on top of that. A critical hit's 1.5× is applied last of all, alongside type effectiveness.",
    tier: "modeled",
  },
  {
    id: "crit-ignores-unfavorable-stages",
    category: "damage-modifiers",
    title: "A critical hit ignores stat changes that work against the attacker, not ones helping it",
    body: "A critical hit always deals 1.5× damage and ignores Reflect/Light Screen/Aurora Veil entirely - but it doesn't ignore every stat stage, only unfavorable ones. A lowered Attack/Sp. Atk on the attacker is treated as unboosted (stage 0) for the crit, and a raised Defense/Sp. Def on the defender is treated as unboosted (stage 0) too. Boosts that favor the attacker (a raised attacking stat, or an already-lowered defending stat) still apply normally.",
    tier: "modeled",
  },
  {
    id: "doubles-roster",
    category: "doubles",
    title: "Regulation M-D is a doubles format: a 6-member roster, 4 brought into battle",
    body: "Whether Species Clause and Item Clause apply across the full 6-member roster or only the 4 active members isn't confirmed against a primary source; this app enforces them across the full roster as its working assumption (ARCHITECTURE.md §7).",
    tier: "unverified",
  },
  {
    id: "spread-damage-reduction",
    category: "doubles",
    title: "Spread moves (Earthquake, Rock Slide, etc.) deal 25% less damage when hitting multiple targets",
    body: "Mainline doubles games reduce a spread move's damage by 25% whenever it hits more than one target. This calculator only ever computes one attacker against one defender, so it has no second-target context to apply this reduction to - not modeled here.",
    tier: "unverified",
  },
  {
    id: "redirection",
    category: "targeting",
    title: "Follow Me, Rage Powder, and Storm Drain-style abilities redirect attacks to themselves",
    body: "This app has no targeting/turn-order concept at all yet, so redirection specifically isn't represented - that needs targeting/turn order modeled as a prerequisite first.",
    tier: "unverified",
  },
  {
    id: "priority-brackets",
    category: "priority",
    title: "Move priority brackets: higher always goes first, regardless of Speed",
    body:
      "+5: Helping Hand\n" +
      "+4: Protect, Detect, Endure, Spiky Shield, King's Shield, Baneful Bunker, Obstruct, Silk Trap, Burning Bulwark, Magic Coat, Snatch\n" +
      "+3: Fake Out, Quick Guard, Wide Guard, Crafty Shield, Upper Hand, Spotlight\n" +
      "+2: Extreme Speed, Feint, Follow Me, Rage Powder, Ally Switch, First Impression, Zippy Zap\n" +
      "+1: Quick Attack, Mach Punch, Bullet Punch, Ice Shard, Shadow Sneak, Sucker Punch, Aqua Jet, Vacuum Wave, Water Shuriken, Accelerock, Jet Punch, Thunderclap, Grassy Glide*, Baby-Doll Eyes, Powder, Ion Deluge\n" +
      "-1: Vital Throw\n" +
      "-3: Focus Punch, Beak Blast, Shell Trap\n" +
      "-4: Avalanche, Revenge\n" +
      "-5: Counter, Mirror Coat\n" +
      "-6: Roar, Whirlwind, Circle Throw, Dragon Tail, Teleport\n" +
      "-7: Trick Room\n\n" +
      "*Grassy Glide is priority 0 normally - only +1 while its user is grounded in Grassy Terrain. Within the same bracket, the faster Pokémon still acts first; Trick Room reverses that ordering, not priority itself. Cross-checked against two independent reference sites this session and against Regulation M-D's own documented move changelist (7 accuracy/power tweaks, none touching priority) - not separately re-verified against a primary Champions source beyond that changelist check.",
    tier: "corroborated",
  },
];
