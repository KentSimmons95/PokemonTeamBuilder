import { calculateStats, deduceStatPoints, type PreStatCombatant } from "@pokemon-champions/rules-engine";
import { z } from "zod";
import { ABILITIES_BY_ID, FORMS_BY_ID, ITEMS_BY_ID, MOVES_BY_ID, STAT_ALIGNMENTS_BY_ID, TYPE_CHART } from "../lookups.js";
import { combatantSchema, damageOptionsSchema, type CombatantInput } from "./calculateDamage.js";
import { defineTool } from "./types.js";

const inputSchema = z
  .object({
    moveId: z.string().min(1).describe("A Move id, e.g. \"earthquake\" (from get_learnset)."),
    attacker: combatantSchema,
    defender: combatantSchema,
    solveFor: z
      .enum(["attacker", "defender"])
      .describe(
        "Which side's offense/defense stat is unknown: \"attacker\" solves for Attack or Sp. Atk, \"defender\" for Defense or Sp. Def, whichever the move's own category uses. That side's own statAllocation value for this stat is ignored - every legal value from 0 to 32 is tried.",
      ),
    observedMinPercent: z.number().min(0).max(100).describe("The lowest %HP the move was observed to deal."),
    observedMaxPercent: z
      .number()
      .min(0)
      .max(100)
      .describe("The highest %HP the move was observed to deal. Pass the same value as observedMinPercent for a single observed instance, not a range."),
  })
  .merge(damageOptionsSchema);

// Mirrors calculateDamage.ts's resolveCombatant, but stops short of
// computing final stats - deduceStatPoints (rules-engine) needs
// baseStats/statAllocation/statAlignment kept separate so it can recompute
// the one stat being solved for at every candidate Stat Point value.
function resolvePreStatCombatant(input: CombatantInput, role: "attacker" | "defender"): PreStatCombatant {
  const form = FORMS_BY_ID[input.formId];
  if (!form) throw new Error(`Unknown ${role} formId "${input.formId}".`);

  const alignment = STAT_ALIGNMENTS_BY_ID[input.statAlignmentId];
  if (!alignment) throw new Error(`Unknown ${role} statAlignmentId "${input.statAlignmentId}".`);

  let ability;
  if (input.abilityId) {
    ability = ABILITIES_BY_ID[input.abilityId];
    if (!ability) throw new Error(`Unknown ${role} abilityId "${input.abilityId}".`);
  }

  let item;
  if (input.itemId) {
    item = ITEMS_BY_ID[input.itemId];
    if (!item) throw new Error(`Unknown ${role} itemId "${input.itemId}".`);
  }

  let allyAbility;
  if (input.allyAbilityId) {
    allyAbility = ABILITIES_BY_ID[input.allyAbilityId];
    if (!allyAbility) throw new Error(`Unknown ${role} allyAbilityId "${input.allyAbilityId}".`);
  }

  // HP is never the stat being solved for (solveFor only ever targets
  // attack/defense/specialAttack/specialDefense), so it's safe to compute
  // once here rather than per-candidate like toCombatant does for the
  // solved stat itself.
  const currentHp = input.currentHpPercent
    ? Math.max(1, Math.round((calculateStats(form.baseStats, input.statAllocation, alignment).hp * input.currentHpPercent) / 100))
    : undefined;

  return {
    types: form.types,
    ability,
    item,
    pokemonId: form.pokemonId,
    baseStats: form.baseStats,
    statAllocation: input.statAllocation,
    statAlignment: alignment,
    statStages: input.statStages,
    currentHp,
    hasSubstitute: input.hasSubstitute,
    disguiseIntact: input.disguiseIntact,
    abilityActive: input.abilityActive,
    allyAbility,
  };
}

export const deduceStatPointsTool = defineTool({
  name: "deduce_stat_points",
  description:
    "Given an observed damage result (as a %HP range) for a move between a known attacker and defender, find which Stat Point values (0-32) for the one named side's relevant offense/defense stat are consistent with it, using the exact same formula as calculate_damage. Use this when the user describes a damage result they saw - their own hit or one an opponent landed on them - and wants to know what Stat Point investment would explain it (e.g. inferring an opponent's bulk from a hit they took, or checking how much Attack/Sp. Atk a spread needs to guarantee a described result). It only solves for the single stat named by solveFor; build every other field from real data (search_pokedex/get_learnset/the team JSON) the same way calculate_damage does, and if something is genuinely unknown (e.g. the opponent's exact nature), ask the user or state your assumption explicitly rather than guessing silently. A null matchingRange means no Stat Point value is consistent with the observation given everything else you assumed - say so and reconsider those assumptions rather than picking the closest candidate.",
  inputSchema,
  handler: (input: z.infer<typeof inputSchema>) => {
    const move = MOVES_BY_ID[input.moveId];
    if (!move) throw new Error(`Unknown moveId "${input.moveId}".`);
    if (move.power === null || move.category === "status") {
      throw new Error(`"${move.name}" is a status move with no power - there's no damage to deduce Stat Points from.`);
    }
    if (input.observedMinPercent > input.observedMaxPercent) {
      throw new Error("observedMinPercent cannot be greater than observedMaxPercent.");
    }

    const attacker = resolvePreStatCombatant(input.attacker, "attacker");
    const defender = resolvePreStatCombatant(input.defender, "defender");

    const options = {
      weather: input.weather,
      terrain: input.terrain,
      screens: input.screens,
      isCriticalHit: input.isCriticalHit,
      isSpreadMove: input.isSpreadMove,
      attackerStatus: input.attackerStatus,
      defenderStatus: input.defenderStatus,
      attackerFireBoostActive: input.attackerFireBoostActive,
    };

    const result = deduceStatPoints(
      move,
      attacker,
      defender,
      input.solveFor,
      TYPE_CHART,
      { minPercent: input.observedMinPercent, maxPercent: input.observedMaxPercent },
      options,
    );

    return {
      move: { moveId: move.id, name: move.name, category: move.category },
      solvedStatKey: result.solvedStatKey,
      matchingRange: result.matchingRange,
      matchingCandidates: result.matchingCandidates,
    };
  },
});
