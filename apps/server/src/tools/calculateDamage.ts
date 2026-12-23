import {
  calculateDamage,
  calculateKOChances,
  calculateStats,
  getDamageExplanation,
  getDamageRolls,
  type DamageCombatant,
  type DamageRelevantStatKey,
} from "@pokemon-champions/rules-engine";
import { StatAllocationSchema } from "@pokemon-champions/schemas";
import { z } from "zod";
import { ABILITIES_BY_ID, FORMS_BY_ID, ITEMS_BY_ID, MOVES_BY_ID, STAT_ALIGNMENTS_BY_ID, TYPE_CHART } from "../lookups.js";
import { defineTool } from "./types.js";

// Mirrors apps/mobile's manual Calculator screen (src/state/damageCalculator.ts's
// buildCombatant) so the assistant's numbers come from the exact same engine
// a user would get by filling in the Calculator UI by hand - no separate
// "AI version" of the formula to keep in sync.
//
// Exported for reuse by deduceStatPoints.ts, which solves the same formula
// in reverse and needs the identical combatant/options shapes.
export const statStagesSchema = z
  .object({
    attack: z.number().int().min(-6).max(6).optional(),
    defense: z.number().int().min(-6).max(6).optional(),
    specialAttack: z.number().int().min(-6).max(6).optional(),
    specialDefense: z.number().int().min(-6).max(6).optional(),
  })
  .optional();

export const combatantSchema = z.object({
  formId: z.string().min(1).describe("A PokemonForm id, e.g. \"garchomp-base\" (from search_pokedex)."),
  abilityId: z.string().min(1).nullable().optional().describe("From search_pokedex's abilityIds for this form."),
  itemId: z
    .string()
    .min(1)
    .nullable()
    .optional()
    .describe("Only pass this if you know the exact item id for certain - there's no item-lookup tool yet, so a guessed id is rejected rather than silently ignored."),
  statAllocation: StatAllocationSchema,
  statAlignmentId: z.string().min(1).describe("A StatAlignment (nature) id, e.g. \"adamant\"."),
  statStages: statStagesSchema.describe("Stat-stage changes (-6..6) already in effect this turn, if any."),
  currentHpPercent: z
    .number()
    .min(1)
    .max(100)
    .optional()
    .describe("This combatant's current HP as a percent of its max, if not full - needed for full-HP-only abilities like Multiscale/Sturdy/Disguise. Defaults to 100 (full)."),
  hasSubstitute: z.boolean().optional().describe("Whether this combatant currently has a Substitute up."),
  disguiseIntact: z.boolean().optional().describe("Whether this combatant's Disguise hasn't been used yet this battle. Defaults to true."),
  abilityActive: z
    .boolean()
    .optional()
    .describe(
      "Whether this combatant's own ability is currently \"on\" - only relevant for a handful of conditionally-triggered abilities (Intimidate, Slow Start, Stakeout, Unburden, Electromorphosis, Plus, Minus). Defaults to false.",
    ),
  allyAbilityId: z
    .string()
    .min(1)
    .nullable()
    .optional()
    .describe("The ability of this combatant's doubles partner, if relevant (only Friend Guard currently has an effect)."),
});

export const damageOptionsSchema = z.object({
  weather: z.enum(["none", "sun", "rain", "sand", "snow"]).optional(),
  terrain: z.enum(["none", "electric", "grass", "psychic", "misty"]).optional(),
  screens: z
    .enum(["none", "reflect", "light-screen", "aurora-veil"])
    .optional()
    .describe("Screen in effect on the defender's side, if any."),
  isCriticalHit: z.boolean().optional(),
  isSpreadMove: z.boolean().optional().describe("Whether the move is hitting more than one target this turn (doubles spread-move power cut)."),
  attackerStatus: z
    .enum(["none", "burn", "paralysis", "poison", "badly-poisoned", "sleep", "frozen"])
    .optional()
    .describe("The attacker's current status condition, if any - affects burn's physical-damage halving and any status-dependent ability (e.g. Guts)."),
  defenderStatus: z
    .enum(["none", "burn", "paralysis", "poison", "badly-poisoned", "sleep", "frozen"])
    .optional()
    .describe("The defender's current status condition, if any - affects status-dependent defensive abilities (e.g. Marvel Scale)."),
  attackerFireBoostActive: z
    .boolean()
    .optional()
    .describe(
      "Whether the attacker's Flash Fire boost is currently active. Champions' v1.3.0 patch made this a persistent status that survives Mega Evolution, so it's independent of whether the attacker's CURRENT ability is actually Flash Fire.",
    ),
});

const inputSchema = z
  .object({
    moveId: z.string().min(1).describe("A Move id, e.g. \"draco-meteor\" (from get_learnset)."),
    attacker: combatantSchema,
    defender: combatantSchema,
  })
  .merge(damageOptionsSchema);

export type CombatantInput = z.infer<typeof combatantSchema>;

function resolveCombatant(input: CombatantInput, role: "attacker" | "defender"): DamageCombatant {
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

  const stats = calculateStats(form.baseStats, input.statAllocation, alignment);

  return {
    types: form.types,
    ability,
    item,
    pokemonId: form.pokemonId,
    stats,
    statStages: input.statStages as Partial<Record<DamageRelevantStatKey, number>> | undefined,
    currentHp: input.currentHpPercent ? Math.max(1, Math.round((stats.hp * input.currentHpPercent) / 100)) : undefined,
    hasSubstitute: input.hasSubstitute,
    disguiseIntact: input.disguiseIntact,
    abilityActive: input.abilityActive,
    allyAbility,
  };
}

export const calculateDamageTool = defineTool({
  name: "calculate_damage",
  description:
    "Calculate the min-max damage range (and KO chance over up to 4 hits) one move deals from an attacker to a defender, using the same formula as the app's manual Calculator screen - real base stats, stat allocation, nature, ability and item effects (where modeled), type effectiveness, and optional weather/terrain/screens/crit/burn/spread-move conditions. Use this whenever the user asks whether a move KOs, how much damage it deals, or to compare two sets/items/spreads - don't estimate damage from training knowledge.",
  inputSchema,
  handler: (input: z.infer<typeof inputSchema>) => {
    const move = MOVES_BY_ID[input.moveId];
    if (!move) throw new Error(`Unknown moveId "${input.moveId}".`);

    const attacker = resolveCombatant(input.attacker, "attacker");
    const defender = resolveCombatant(input.defender, "defender");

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

    const damage = calculateDamage(move, attacker, defender, TYPE_CHART, options);
    if (damage === null) {
      return { move: { moveId: move.id, name: move.name, category: move.category }, result: "This move has no power (status move) and deals no direct damage." };
    }

    const rolls = getDamageRolls(move, attacker, defender, TYPE_CHART, options) ?? [];
    const koChances = calculateKOChances(rolls, defender.stats.hp);
    const explanation = getDamageExplanation(move, attacker, defender, TYPE_CHART, options);

    return {
      move: { moveId: move.id, name: move.name, type: move.type, category: move.category, power: move.power },
      defenderMaxHp: defender.stats.hp,
      damage,
      koChances,
      // Structured modifier breakdown + any advisory/unsupported-ability
      // notes (see getDamageExplanation) - lets the assistant explain its
      // number the same way the manual Calculator's expandable breakdown
      // does, rather than just stating a range.
      explanation,
    };
  },
});
