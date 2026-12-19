import { ALL_POKEMON_TYPES, type PokemonType, type Team } from "@pokemon-champions/schemas";
import { ALL_ROLE_TAGS, ROLE_TAG_LABELS, getMemberRoleTags, type RoleTag } from "./roleTags.js";
import { analyzeTeamDefense, type TeamAnalysisContext } from "./teamAnalysis.js";

export interface RedundantWeakness {
  attackingType: PokemonType;
  /** 4 or 2 - the shared multiplier level these members all take from this type. */
  multiplier: 4 | 2;
  affectedMemberIndexes: number[];
}

export interface RoleCoverageEntry {
  tag: RoleTag;
  label: string;
  present: boolean;
  memberIndexes: number[];
}

export interface TeamSynergyReport {
  /** Sorted worst-first: every 4x-weakness group before any 2x group, then by affected-member count descending. */
  redundantWeaknesses: RedundantWeakness[];
  /** One entry per RoleTag, in roleTags.ts's declared order. */
  roleCoverage: RoleCoverageEntry[];
}

// "What's good/missing in this team itself" - no opponent needed. Reuses
// analyzeTeamDefense's per-member type-chart-plus-ability data (same
// no-held-item caveat applies) and roleTags.ts's curated move/ability
// lookup (not a simulated mechanic) for role coverage.
export function analyzeTeamSynergy(team: Team, context: TeamAnalysisContext): TeamSynergyReport {
  const defense = analyzeTeamDefense(team, context);
  const resolvedDefense = defense.filter((profile) => profile.formId !== null);

  const redundantWeaknesses: RedundantWeakness[] = [];
  for (const attackingType of ALL_POKEMON_TYPES) {
    for (const multiplier of [4, 2] as const) {
      const affectedMemberIndexes = resolvedDefense
        .filter((profile) => profile.effectivenessByAttackingType[attackingType] === multiplier)
        .map((profile) => profile.memberIndex);
      if (affectedMemberIndexes.length >= 2) {
        redundantWeaknesses.push({ attackingType, multiplier, affectedMemberIndexes });
      }
    }
  }
  redundantWeaknesses.sort((a, b) => b.multiplier - a.multiplier || b.affectedMemberIndexes.length - a.affectedMemberIndexes.length);

  const resolvedMembers = team.members
    .map((member, memberIndex) => ({ member, memberIndex }))
    .filter(({ member }) => member.formId !== null);

  const roleCoverage: RoleCoverageEntry[] = ALL_ROLE_TAGS.map((tag) => {
    const memberIndexes = resolvedMembers
      .filter(({ member }) => getMemberRoleTags(member).includes(tag))
      .map(({ memberIndex }) => memberIndex);
    return { tag, label: ROLE_TAG_LABELS[tag], present: memberIndexes.length > 0, memberIndexes };
  });

  return { redundantWeaknesses, roleCoverage };
}
