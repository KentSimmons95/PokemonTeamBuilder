import { z } from "zod";
import { BoostableStatKeySchema } from "./statKey.js";
import { PokemonTypeSchema } from "./pokemonType.js";
import { SourceProvenanceSchema } from "./provenance.js";

// Damage-calculator-relevant held-item modifiers, same spirit as
// AbilityEffectSchema (ability.ts): only covers mechanics this project's
// single-hit calculator can apply without battle state. Everything
// stateful or species-gated (Gems/Berries/Weakness Policy single-use
// boosts, Metronome's streak scaling, Light Ball's Pikachu-only check)
// still isn't modeled; add a kind here only once a concrete item needs it,
// verified against the item's own (already-sourced) effectText.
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
  provenance: SourceProvenanceSchema,
});

export type Item = z.infer<typeof ItemSchema>;
