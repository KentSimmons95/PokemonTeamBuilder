import type { Move } from "@pokemon-champions/schemas";
import { ABILITY_COVERAGE_BY_ID } from "./abilityCoverage.js";
import { calculateChampionsDamage } from "./championsEngine.js";
import { getAdvisoryNotes, isHitBlockedBySubstitute, type AdvisoryNote } from "./customAbilityExtensions.js";
import type { DamageCalculatorOptions, DamageCombatant } from "./damageCalculator.js";
import { getEffectiveness, type TypeChart } from "./typeEffectiveness.js";

export interface DamageExplanation {
  // Human-readable modifier lines built from the vendored engine's own
  // typed RawDesc fields (see championsEngine.ts's describeRawDesc) - only
  // present for a non-blocked, non-status hit.
  breakdown: string[];
  // Advisory-only notes for abilities with no damage-number effect at all
  // (Spicy Spray, Eelevate, Commander) - see customAbilityExtensions.ts.
  advisoryNotes: AdvisoryNote[];
  // One line per selected ability this project has confirmed is
  // damage-relevant but not yet modeled by either the engine or a custom
  // extension (Skill Link, Stall - see abilityCoverage.ts's "unsupported"
  // entries). Present regardless of whether the current move/field actually
  // triggers the gap, since this project doesn't track the move metadata
  // needed to know that for certain - the user is left to judge relevance.
  unsupportedWarnings: string[];
  // Set only when the hit deals zero damage, explaining why - distinguishes
  // "immune because of this specific ability" from "blocked by Substitute"
  // from the honest fallback below.
  blockedReason: string | null;
}

// Why this falls back to a generic message sometimes: this project's own
// getEffectiveness (typeEffectiveness.ts) only knows about the 29
// abilities with a modeled AbilityEffect, plus the raw type chart - the
// vendored engine's *own* immunity checks are broader (move-flag-based
// ones like Bulletproof-vs-bullet-moves or Soundproof-vs-sound-moves have
// no equivalent in this project's own type-chart model at all). The
// damage NUMBER is always correct either way (it comes from the real
// engine's calculate(), not from getEffectiveness) - only this "why" text
// has a gap for abilities outside the modeled 29, and it says so rather
// than guessing.
function describeBlockedReason(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  typeChart: TypeChart,
): string | null {
  if (isHitBlockedBySubstitute(attacker, defender)) {
    return "Blocked by the defender's Substitute (the attacker's ability doesn't bypass it).";
  }

  const multiplier = getEffectiveness(move.type, defender.types, typeChart, defender.ability, attacker.ability);
  if (multiplier !== 0) return null;

  const abilityImmunity = defender.ability?.effects.find((e) => e.kind === "type-immunity" && e.type === move.type);
  if (abilityImmunity) return `Immune - ${defender.ability!.name} blocks ${move.type}-type moves.`;

  return `Immune - ${move.type}-type moves have no effect on this defender's type combination.`;
}

function unsupportedWarningFor(ability: DamageCombatant["ability"]): string | null {
  if (!ability) return null;
  const entry = ABILITY_COVERAGE_BY_ID.get(ability.id);
  if (entry?.support !== "unsupported") return null;
  return `${ability.name} has a real effect this calculator doesn't model yet: ${entry.note}`;
}

// Combines the engine's own modifier breakdown, this project's advisory
// notes, and its honest "not modeled yet" warnings into one call - the
// single place the Calculator UI (Phase 5) reads from, so it never needs
// to know about championsEngine.ts/customAbilityExtensions.ts/
// abilityCoverage.ts individually.
export function getDamageExplanation(
  move: Move,
  attacker: DamageCombatant,
  defender: DamageCombatant,
  typeChart: TypeChart,
  options: DamageCalculatorOptions = {},
): DamageExplanation | null {
  if (move.power === null || move.category === "status") return null;

  const advisoryNotes = getAdvisoryNotes(attacker, defender);
  const unsupportedWarnings = [attacker.ability, defender.ability]
    .map(unsupportedWarningFor)
    .filter((warning): warning is string => warning !== null);

  const blockedReason = describeBlockedReason(move, attacker, defender, typeChart);
  if (blockedReason) {
    return { breakdown: [], advisoryNotes, unsupportedWarnings, blockedReason };
  }

  const { rolls, breakdown } = calculateChampionsDamage(move, attacker, defender, options);
  // The engine's own checks are broader than getEffectiveness (see this
  // file's header comment) - a move/field interaction can come back fully
  // blocked at the engine level even when our own cause-detection above
  // found nothing to explain it.
  if (rolls.every((roll) => roll === 0)) {
    return {
      breakdown,
      advisoryNotes,
      unsupportedWarnings,
      blockedReason:
        "Blocked (0 damage) - likely a move-flag or field interaction (e.g. Bulletproof vs. a bullet move, Soundproof vs. a sound move) this calculator doesn't individually name, but the zero itself comes from the full Champions engine and is accurate.",
    };
  }

  return { breakdown, advisoryNotes, unsupportedWarnings, blockedReason: null };
}
