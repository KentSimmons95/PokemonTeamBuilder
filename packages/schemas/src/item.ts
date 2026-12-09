import { z } from "zod";
import { BoostableStatKeySchema } from "./statKey.js";
import { PokemonTypeSchema } from "./pokemonType.js";
import { SourceProvenanceSchema } from "./provenance.js";

// Damage-calculator-relevant held-item modifiers, same spirit as
// AbilityEffectSchema (ability.ts): only covers mechanics this project's
// single-hit calculator can apply without battle state. A single-use item
// (Gems, type-resist Berries) applies the same as a permanent one here -
// the calculator only ever computes one hit, so "consumed afterward"
// doesn't change anything about the hit it's asked to compute. Species-
// gating (Light Ball) is handled by ItemSchema's own `requiresPokemonId`
// field below, not an effect-level concept. Metronome's streak scaling
// still isn't modeled as fixture data - it depends on turn history this
// calculator has no concept of; see the Calculator screen's own manual
// "times used in a row" control instead. Weakness Policy also isn't
// modeled - it changes stats on the *next* hit, which the calculator's
// existing manual stat-stage input already lets a user simulate by hand.
// Add a kind here only once a concrete item needs it, verified against the
// item's own (already-sourced) effectText.
export const ItemEffectSchema = z.discriminatedUnion("kind", [
  // Flat multiplier on one of the holder's own stats (Choice Band/Specs/
  // Scarf, Assault Vest).
  z.object({ kind: z.literal("stat-multiplier"), stat: BoostableStatKeySchema, multiplier: z.number().positive() }),
  // Moves of these types have their power multiplied (the ~20%
  // type-boosting items: Charcoal, Black Belt, etc.).
  z.object({
    kind: z.literal("move-type-power-boost"),
    moveTypes: z.array(PokemonTypeSchema).min(1),
    multiplier: z.number().gt(1),
  }),
  // Moves of this category have their power multiplied (Muscle Band,
  // Wise Glasses).
  z.object({
    kind: z.literal("move-category-power-boost"),
    category: z.enum(["physical", "special"]),
    multiplier: z.number().gt(1),
  }),
  // Every damaging move's power is multiplied, regardless of type or
  // category (Life Orb). Life Orb's recoil isn't modeled - this
  // calculator has no post-hit state to apply it to.
  z.object({ kind: z.literal("all-moves-power-boost"), multiplier: z.number().gt(1) }),
  // Power is multiplied only when the move is already super-effective
  // (Expert Belt).
  z.object({ kind: z.literal("super-effective-power-boost"), multiplier: z.number().gt(1) }),
  // Defender-side: damage is multiplied when the incoming move is of this
  // exact type (the 18 type-resist Berries, e.g. Occa Berry: Fire, 0.5x).
  // requiresSuperEffective is true for 17 of them (only triggers on an
  // already-super-effective hit) but false for Chilan Berry specifically -
  // its own effect text halves *any* Normal-type hit unconditionally,
  // which makes sense since Normal is never super-effective against
  // anything on the standard type chart, so a supereffective-only gate
  // would make it a silent no-op.
  z.object({
    kind: z.literal("type-resist-berry"),
    type: PokemonTypeSchema,
    multiplier: z.number().positive().lt(1),
    requiresSuperEffective: z.boolean(),
  }),
]);

export type ItemEffect = z.infer<typeof ItemEffectSchema>;

export const ItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  effectText: z.string().min(1),
  isMegaStone: z.boolean(),
  isBerry: z.boolean(),
  // Which PokemonForm this stone mega-evolves the holder into, if it is one.
  megaFormId: z.string().min(1).nullable(),
  // Empty means "no damage-calculator effect modeled yet", not "verified to
  // have no effect" - most items simply aren't needed by the calculator yet.
  effects: z.array(ItemEffectSchema).default([]),
  // Non-null restricts every effect above to only apply when the holder's
  // PokemonForm.pokemonId matches (Light Ball: "pikachu"). Defaults to null
  // (unrestricted) so existing fixture entries don't need updating.
  requiresPokemonId: z.string().min(1).nullable().default(null),
  provenance: SourceProvenanceSchema,
});

export type Item = z.infer<typeof ItemSchema>;
