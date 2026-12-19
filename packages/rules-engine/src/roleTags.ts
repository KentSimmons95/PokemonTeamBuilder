import type { TeamMember } from "@pokemon-champions/schemas";

// A hand-curated id -> role lookup for a small, unambiguous set of VGC
// support moves/abilities, used to add plain-language reasoning to lead
// suggestions and team-synergy reports (see leadSuggestions.ts,
// teamSynergy.ts). This is NOT a simulated battle mechanic - it doesn't
// compute stat-stage changes, speed doubling, or redirection odds the way
// the damage calculator models things. It just recognizes "this moveset
// includes Tailwind" by id and attaches a human-readable label. Every id
// below is a real seeded move/ability (packages/data/src/fixtures), chosen
// because its named role is unambiguous from the move/ability itself.
export type RoleTag =
  | "priority-pressure"
  | "speed-control"
  | "redirection"
  | "setup"
  | "support"
  | "intimidate-pressure"
  | "speed-ramp"
  | "priority-support";

export const ALL_ROLE_TAGS: RoleTag[] = [
  "priority-pressure",
  "speed-control",
  "redirection",
  "setup",
  "support",
  "intimidate-pressure",
  "speed-ramp",
  "priority-support",
];

// Priority-move ids beyond Fake Out are real cartridge-priority moves (+1
// or higher) - this project's Move schema has no `priority` field at all
// (see damageCalculator.ts's doc comment), so this hand-curated list is the
// only way to recognize "this build can act before a faster Pokémon" at
// all. Kept to moves whose priority is unconditional or near-unconditional
// in practice (Grassy Glide only gets +1 under Grassy Terrain, Upper Hand
// only triggers in response to the target's own priority move - both still
// real, named priority mechanics, not a guess).
const PRIORITY_MOVE_IDS = [
  "fake-out",
  "extreme-speed",
  "quick-attack",
  "aqua-jet",
  "ice-shard",
  "mach-punch",
  "bullet-punch",
  "shadow-sneak",
  "sucker-punch",
  "vacuum-wave",
  "accelerock",
  "first-impression",
  "jet-punch",
  "water-shuriken",
  "feint",
  "upper-hand",
  "grassy-glide",
] as const;

export const MOVE_ROLE_TAGS: Partial<Record<string, RoleTag[]>> = {
  ...Object.fromEntries(PRIORITY_MOVE_IDS.map((id) => [id, ["priority-pressure"] as RoleTag[]])),
  tailwind: ["speed-control"],
  "trick-room": ["speed-control"],
  "follow-me": ["redirection"],
  "rage-powder": ["redirection"],
  "calm-mind": ["setup"],
  "swords-dance": ["setup"],
  "dragon-dance": ["setup"],
  "helping-hand": ["support"],
  protect: ["support"],
};

export const ABILITY_ROLE_TAGS: Partial<Record<string, RoleTag[]>> = {
  intimidate: ["intimidate-pressure"],
  unburden: ["speed-ramp"],
  "speed-boost": ["speed-ramp"],
  prankster: ["priority-support"],
};

export const ROLE_TAG_LABELS: Record<RoleTag, string> = {
  "priority-pressure": "A priority move (e.g. Fake Out/Sucker Punch/Extreme Speed) can act before slower threats regardless of Speed.",
  "speed-control": "Speed control (Tailwind/Trick Room) changes who acts first this turn.",
  redirection: "Redirection (Follow Me/Rage Powder) draws attacks away from a teammate.",
  setup: "A setup move (Calm Mind/Swords Dance/Dragon Dance) can turn this Pokemon into a sweeper.",
  support: "A support move (Helping Hand/Protect) backs up a teammate without attacking.",
  "intimidate-pressure": "Intimidate lowers an opposing Pokemon's Attack on switch-in, discouraging physical setup.",
  "speed-ramp": "This ability (Unburden/Speed Boost) can ramp this Pokemon's own Speed over the course of a game.",
  "priority-support": "Prankster gives this Pokemon's status moves priority, letting support land before the opponent acts.",
};

// Union of every role tag on a member's current moves plus its ability.
// Unknown/null ids are ignored rather than throwing, matching the
// tolerant-of-partial-data convention used throughout teamAnalysis.ts /
// teamMatchup.ts (an opponent parsed from a partial Showdown paste may
// have null abilityId or fewer than 4 moveIds).
export function getMemberRoleTags(member: Pick<TeamMember, "moveIds" | "abilityId">): RoleTag[] {
  const tags = new Set<RoleTag>();
  for (const moveId of member.moveIds) {
    for (const tag of MOVE_ROLE_TAGS[moveId] ?? []) tags.add(tag);
  }
  if (member.abilityId) {
    for (const tag of ABILITY_ROLE_TAGS[member.abilityId] ?? []) tags.add(tag);
  }
  return [...tags];
}
