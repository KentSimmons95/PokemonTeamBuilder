import type { ArchetypeDefinition } from "@pokemon-champions/schemas";

/**
 * Curated reference library for the Battle Strategy Planner's Matchups tab -
 * NOT a simulated mechanic or a fresh usage survey. Every representative
 * below is a specific build (form + ability + item + up to 4 moves), never
 * a bare species, because a Pokémon's archetype fit depends entirely on its
 * build (e.g. Sneasler appears as both a Hyper Offense and a Setup
 * representative below, with two different real sampled builds - the
 * species itself proves nothing on its own).
 *
 * Representatives are sourced two ways, and every one says which:
 * - `source: "verified-usage"` - copied verbatim from CURRENT_META_SNAPSHOT
 *   (metaSnapshot.ts), this project's hand-sampled, placement-attributed
 *   8-team Regulation M-D tournament snapshot. `sourceDetail` names the
 *   exact sampled entry so it can be cross-checked or refreshed later.
 * - `source: "curated"` - this project's own competitive-knowledge judgment
 *   call, used only where CURRENT_META_SNAPSHOT has no real example of the
 *   role (as of 2026-12-20, that's every Sun representative - none of the
 *   8 sampled teams ran a Drought/Drizzle-style sun core). Replace with a
 *   verified-usage entry the moment a sampled team actually has one -
 *   that's the whole point of keeping this distinction explicit rather
 *   than quietly blending curated guesses with real sampled data.
 *
 * `commonRoles`/`typicalObjectives`/`potentialWeaknesses` are this
 * project's own written strategic analysis (not sourced from any single
 * site), same honesty tier as roleTags.ts's hand-written reasoning labels.
 */
export const ARCHETYPE_FIXTURE: ArchetypeDefinition[] = [
  {
    id: "sun",
    name: "Sun teams",
    shortDescription: "Weather control and offensive pressure",
    commonRoles: ["Sun-setter (auto-weather ability)", "Fire/Grass sun-abuser", "Chlorophyll speed sweeper"],
    typicalObjectives: [
      "Set sun turn 1 and keep a sun-setter alive to maintain it",
      "Remove the opponent's weather-setter or rain/sand answer",
      "Land a one-shot with a sun-boosted special attacker",
    ],
    potentialWeaknesses: [
      "Loses its power spike entirely if the setter is knocked out or outsped",
      "Vulnerable to an opposing weather-setter overwriting sun",
      "Water-type attackers are only halved, not a hard check, but still favor the opponent",
    ],
    representatives: [
      {
        formId: "torkoal-base",
        role: "Primary Sun-setter and special attacker",
        exampleAbilityId: "drought",
        exampleItemId: "heat-rock",
        exampleMoveIds: ["eruption", "heat-wave", "protect", "helping-hand"],
        source: "curated",
        sourceDetail:
          "Curated: classic Drought/Eruption support Torkoal. No Sun-archetype build appears in CURRENT_META_SNAPSHOT's 8-team sample (2026-12-09) - replace once a verified sample includes one.",
      },
      {
        formId: "charizard-mega-y",
        role: "Self-sufficient Sun sweeper (sets and abuses its own sun)",
        exampleAbilityId: "drought",
        exampleItemId: "charizardite-y",
        exampleMoveIds: ["heat-wave", "solar-beam", "air-slash", "protect"],
        source: "curated",
        sourceDetail:
          "Curated: standalone Drought Mega Charizard Y (own sun removes Solar Beam's charge turn). No Sun-archetype build appears in CURRENT_META_SNAPSHOT's 8-team sample (2026-12-09) - replace once a verified sample includes one.",
      },
    ],
  },
  {
    id: "rain",
    name: "Rain teams",
    shortDescription: "Weather control and defensive positioning",
    commonRoles: ["Rain-setter (auto-weather ability)", "Swift Swim sweeper", "Water-type spread attacker"],
    typicalObjectives: [
      "Set rain and protect the setter while a Swift Swim sweeper cleans",
      "Use Water-type spread moves (Hurricane/Muddy Water) for free accuracy or power",
      "Pair rain with Tailwind for a double speed-control turn",
    ],
    potentialWeaknesses: [
      "Grass/Electric-type attackers punish the team hard once rain is up",
      "A single removed setter collapses the whole plan",
      "Hurricane's accuracy advantage disappears the moment rain ends",
    ],
    representatives: [
      {
        formId: "pelipper-base",
        role: "Rain-setter with built-in Tailwind backup",
        exampleAbilityId: "drizzle",
        exampleItemId: "damp-rock",
        exampleMoveIds: ["hurricane", "weather-ball", "tailwind", "wide-guard"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: pelipper-base - Twexxx, Beans VGC! #7 M-D (1st)",
      },
      {
        formId: "basculegion-base",
        role: "Swift Swim rain sweeper",
        exampleAbilityId: "swift-swim",
        exampleItemId: "choice-band",
        exampleMoveIds: ["aqua-jet", "flip-turn", "wave-crash", "last-respects"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: basculegion-base - Twexxx/Suruga, Beans VGC! #7 M-D (1st/4th)",
      },
    ],
  },
  {
    id: "trick-room",
    name: "Trick Room",
    shortDescription: "Denial, disruption or reverse speed control",
    commonRoles: ["Trick Room setter", "Slow, heavy-hitting sweeper", "Support that shields the setter"],
    typicalObjectives: [
      "Survive to turn 1 Trick Room, then clean with slow heavy hitters for 4-5 turns",
      "Use Trick Room's reversed order to out-speed-control faster threats without real priority moves",
      "Threaten a KO on the opposing setter before Trick Room goes up",
    ],
    potentialWeaknesses: [
      "Falls apart completely if the setter is revenge-killed or disrupted before it moves",
      "A patient opponent can simply wait out the duration",
      "Any real speed-control on the opposing side (their own Trick Room or Tailwind) can flip the matchup entirely",
    ],
    representatives: [
      {
        formId: "farigiraf-base",
        role: "Trick Room setter with support backup",
        exampleAbilityId: "armor-tail",
        exampleItemId: "grassy-seed",
        exampleMoveIds: ["trick-room", "psychic", "protect", "helping-hand"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: farigiraf-base - Vinnamon, Tartan Takedown 46 (3rd)",
      },
      {
        formId: "chandelure-mega",
        role: "Trick Room setter and special attacker",
        exampleAbilityId: "infiltrator",
        exampleItemId: "chandelurite",
        exampleMoveIds: ["heat-wave", "shadow-ball", "trick-room", "protect"],
        source: "verified-usage",
        sourceDetail:
          "metaSnapshot: chandelure-mega - Vinnamon, Tartan Takedown 46 (3rd) (moves/item as sampled; that entry's recorded abilityId, flash-fire, doesn't match this form's real ability list - infiltrator, chandelure-mega's only modeled ability - used here instead; worth revisiting metaSnapshot.ts's own entry)",
      },
    ],
  },
  {
    id: "tailwind",
    name: "Tailwind teams",
    shortDescription: "Competing speed control",
    commonRoles: ["Tailwind setter (often Prankster-boosted)", "Fast attacker that abuses the extra speed tier", "Redirection/support backing the setter"],
    typicalObjectives: [
      "Set Tailwind turn 1 to seize every speed tier for 4 turns",
      "Pressure the opponent into playing defensively instead of answering Tailwind",
      "Chain a second Tailwind before the first expires if the game goes long",
    ],
    potentialWeaknesses: [
      "A Dark-type opponent is immune to a Prankster-boosted Tailwind's priority",
      "Only lasts 4 turns - fails if the opponent can simply outlast it",
      "An opposing Trick Room played on the same turn can flip the whole plan",
    ],
    representatives: [
      {
        formId: "whimsicott-base",
        role: "Prankster Tailwind setter",
        exampleAbilityId: "prankster",
        exampleItemId: "focus-sash",
        exampleMoveIds: ["tailwind", "moonblast", "encore", "protect"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: whimsicott-base - OshawottMasterPaolo, Tartan Takedown 46 (1st)",
      },
      {
        formId: "pelipper-base",
        role: "Rain-setter with built-in Tailwind backup",
        exampleAbilityId: "drizzle",
        exampleItemId: "damp-rock",
        exampleMoveIds: ["hurricane", "weather-ball", "tailwind", "wide-guard"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: pelipper-base - Twexxx, Beans VGC! #7 M-D (1st)",
      },
    ],
  },
  {
    id: "hyper-offense",
    name: "Hyper offense",
    shortDescription: "Disruption and damage mitigation",
    commonRoles: ["Fast, hard-hitting attacker", "Fake Out / priority disruption", "Minimal dedicated support - built to end the game quickly"],
    typicalObjectives: [
      "Apply maximum pressure from turn 1 before the opponent's plan comes online",
      "Pick off a key support Pokémon early to deny the opponent their own strategy",
      "Close the game within the first few turns rather than grinding",
    ],
    potentialWeaknesses: [
      "Thin on recovery/bulk - a single bad trade can snowball against it",
      "Struggles if its first-turn pressure is blunted (Wide Guard, a faster Intimidate, a redirection move)",
      "Vulnerable to stall-style answers that just need to survive the opening rush",
    ],
    representatives: [
      {
        formId: "sneasler-base",
        role: "Unburden-boosted fast attacker",
        exampleAbilityId: "unburden",
        exampleItemId: "white-herb",
        exampleMoveIds: ["close-combat", "gunk-shot", "fake-out", "protect"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: sneasler-base - Suruga, Beans VGC! #7 M-D (4th)",
      },
      {
        formId: "regieleki-base",
        role: "Fast revenge-killer / speed-control breaker",
        exampleAbilityId: "transistor",
        exampleItemId: "focus-sash",
        exampleMoveIds: ["protect", "thunderbolt", "electroweb", "volt-switch"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: regieleki-base - trashstarqueen/SitrusC, Beans VGC! #7 M-D (2nd/3rd)",
      },
    ],
  },
  {
    id: "setup",
    name: "Setup teams",
    shortDescription: "Prevent opposing win conditions",
    commonRoles: ["A stat-boosting sweeper (Swords Dance/Calm Mind)", "Redirection or screens support to protect the setup turn", "A second win condition in case the sweeper is checked"],
    typicalObjectives: [
      "Buy the sweeper a safe turn to set up via Follow Me/Rage Powder/screens",
      "Snowball one boosted attack into a full sweep",
      "Threaten enough right away that the opponent can't afford to ignore the setup threat",
    ],
    potentialWeaknesses: [
      "The whole plan depends on landing that one safe setup turn",
      "Fake Out, Taunt, or a faster revenge-killer can stop the sweep before it starts",
      "Falls behind on raw turn-1 pressure if the setup turn is denied",
    ],
    representatives: [
      {
        formId: "sneasler-base",
        role: "Swords Dance setup sweeper",
        exampleAbilityId: "unburden",
        exampleItemId: "electric-seed",
        exampleMoveIds: ["protect", "swords-dance", "close-combat", "dire-claw"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: sneasler-base - Twexxx, Beans VGC! #7 M-D (1st)",
      },
      {
        formId: "latias-mega",
        role: "Calm Mind setup sweeper",
        exampleAbilityId: "levitate",
        exampleItemId: "latiasite",
        exampleMoveIds: ["dragon-pulse", "mist-ball", "calm-mind", "recover"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: latias-mega - trashstarqueen, Beans VGC! #7 M-D (2nd)",
      },
    ],
  },
  {
    id: "balanced",
    name: "Balanced teams",
    shortDescription: "No single dominant gimmick - adapts to the opponent",
    commonRoles: ["Intimidate/pivot support", "Bulky special or physical wall", "Flexible attacker without a single dedicated gimmick"],
    typicalObjectives: [
      "Out-attrition the opponent rather than relying on one game plan",
      "Use Intimidate/pivot moves to control the tempo of the match",
      "Adapt the lead/backline choice to whatever the opponent reveals",
    ],
    potentialWeaknesses: [
      "Lacks a single explosive turn, so a fast hyper-offense start can outpace it",
      "Can be out-played by a more specialized game plan if it answers too slowly",
      "Requires more precise in-game sequencing than a team with one clear win condition",
    ],
    representatives: [
      {
        formId: "incineroar-base",
        role: "Intimidate pivot / support glue",
        exampleAbilityId: "intimidate",
        exampleItemId: "sitrus-berry",
        exampleMoveIds: ["fake-out", "parting-shot", "throat-chop", "flare-blitz"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: incineroar-base - Vinnamon, Tartan Takedown 46 (3rd)",
      },
      {
        formId: "archaludon-base",
        role: "Bulky special pivot",
        exampleAbilityId: "stamina",
        exampleItemId: "assault-vest",
        exampleMoveIds: ["electro-shot", "dragon-pulse", "snarl", "flash-cannon"],
        source: "verified-usage",
        sourceDetail: "metaSnapshot: archaludon-base - Twexxx/Suruga, Beans VGC! #7 M-D (1st/4th)",
      },
    ],
  },
];
