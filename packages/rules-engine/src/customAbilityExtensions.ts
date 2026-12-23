import type { DamageCombatant } from "./damageCalculator.js";

// Custom implementations for the abilities abilityCoverage.ts confirms the
// vendored Champions engine doesn't handle (support: "custom"/"partial") -
// see ARCHITECTURE.md's integration entry for how each was confirmed absent
// (occurrence-counted against the engine's own Mold-Breaker-ignore list,
// not just a name search). Only ever called for ids the registry actually
// flags this way (see championsEngine.ts's double-application guard) - the
// adapter never re-implements anything the engine already owns.
//
// Mold Breaker is the only ability in this project's roster that ignores
// other abilities' defensive effects (no Teravolt/Turboblaze/Mycelium Might
// seeded) - both Sturdy and Disguise are on the vendored engine's own
// ignore-list (meaning a real Mold Breaker attacker bypasses them too), so
// the checks below replicate that interaction for consistency with the
// engine's own behavior on everything else.
function attackerIgnoresDefensiveAbilities(attacker: DamageCombatant): boolean {
  return attacker.ability?.id === "mold-breaker";
}

// Stalwart (v1.3.0): "ignores the effects of opposing Pokemon's Abilities
// and moves that draw in moves. This includes ignoring the effects of the
// target's Substitute" (verbatim from this project's own Serebii-sourced
// description - see abilityCoverage.ts). The redirection-immunity half has
// no effect on a single-target calculator with no redirection mechanic at
// all; the Substitute-bypass half is the one damage-relevant clause. This
// is a pre-step deciding whether the hit even reaches the real Pokemon, not
// a post-hoc multiplier - callers must check this BEFORE running the normal
// damage calculation, not adjust its result afterward.
export function isHitBlockedBySubstitute(attacker: DamageCombatant, defender: DamageCombatant): boolean {
  if (!defender.hasSubstitute) return false;
  if (attackerIgnoresDefensiveAbilities(attacker)) return false;
  return attacker.ability?.id !== "stalwart";
}

// Sturdy: "It cannot be knocked out with one hit. One-hit KO moves cannot
// knock it out, either." Only protects from exactly full HP, and (per the
// task's named test scenario) only on the first hit of a multi-hit
// sequence - a second hit lands on an already-damaged (non-full-HP)
// Pokemon, which Sturdy's own text doesn't cover. Confirmed absent from the
// vendored engine's own effect code (see abilityCoverage.ts) and from every
// generation's mechanics in this library, and from its KO-chance module -
// this is architecturally a KO/outcome override, not a damage-magnitude
// change, so it clamps the already-computed roll rather than acting as a
// chain modifier.
export function applySturdySurvival(
  rolls: readonly number[],
  attacker: DamageCombatant,
  defender: DamageCombatant,
  hitNumber: number,
): number[] {
  if (defender.ability?.id !== "sturdy") return [...rolls];
  if (attackerIgnoresDefensiveAbilities(attacker)) return [...rolls];
  if (hitNumber !== 1) return [...rolls];

  const maxHp = defender.stats.hp;
  const currentHp = defender.currentHp ?? maxHp;
  if (currentHp !== maxHp) return [...rolls];

  return rolls.map((roll) => (roll >= currentHp ? currentHp - 1 : roll));
}

// Disguise: this project's own Serebii-sourced description says only "Once
// per battle, the shroud that covers the Pokemon can protect it from an
// attack" - no residual-damage amount is stated. Mainline games substitute
// a small (1/8 max HP) chip instead of a true zero, but that figure isn't
// present in this project's own verified source text and hasn't been
// independently re-confirmed against a Champions-specific source this
// pass - per this project's "don't fill in a plausible-looking number"
// policy (CLAUDE.md), this models the literal text ("protect... from an
// attack" = blocks the hit's damage) rather than guessing the mainline
// fraction. Flagged explicitly here and in ARCHITECTURE.md as a known
// simplification, not a silently-assumed one.
export function applyDisguiseSurvival(
  rolls: readonly number[],
  attacker: DamageCombatant,
  defender: DamageCombatant,
): number[] {
  if (defender.ability?.id !== "disguise") return [...rolls];
  if (attackerIgnoresDefensiveAbilities(attacker)) return [...rolls];
  if (defender.disguiseIntact === false) return [...rolls];

  return rolls.map(() => 0);
}

// Advisory-only notes for abilities with no damage-NUMBER effect at all -
// never folded into the damage math, surfaced as UI text (Phase 5). Spicy
// Spray's status effect lands on the attacker, not the defender's damage
// output; Eelevate's KO-triggered stat boost and Commander's ally-merge
// aren't simulated by this single-hit calculator at all.
export interface AdvisoryNote {
  abilityId: string;
  text: string;
}

export function getAdvisoryNotes(attacker: DamageCombatant, defender: DamageCombatant): AdvisoryNote[] {
  const notes: AdvisoryNote[] = [];
  if (defender.ability?.id === "spicy-spray") {
    notes.push({
      abilityId: "spicy-spray",
      text: "Spicy Spray: this hit will burn the attacker afterward (not reflected in the damage number above).",
    });
  }
  if (defender.ability?.id === "eelevate") {
    notes.push({
      abilityId: "eelevate",
      text: "Eelevate: if this hit knocks out the target, the defender's highest stat would be boosted by 1 stage on its own next move - not simulated here.",
    });
  }
  if (attacker.ability?.id === "commander") {
    notes.push({
      abilityId: "commander",
      text: "Commander: if an ally Dondozo is on the field, this Pokemon merges into it on switch-in instead of attacking directly - not representable by this single-attacker calculator.",
    });
  }
  return notes;
}
