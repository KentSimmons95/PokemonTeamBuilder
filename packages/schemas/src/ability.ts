import { z } from "zod";
import { PokemonTypeSchema } from "./pokemonType.js";
import { SourceProvenanceSchema } from "./provenance.js";

// The in-battle weather states this project models (matches rules-engine's
// Weather type minus "none" - an effect only needs to name the weather it
// cares about, never the absence of one).
export const AbilityEffectWeatherSchema = z.enum(["sun", "rain", "sand", "snow"]);

// Defensive, type-chart-relevant modifiers (full immunity, a flat
// resistance/weakness multiplier against one attacking type, or a flat
// multiplier applied only when the raw matchup is already super-effective,
// e.g. Filter/Solid Rock), plus two attacker-side mechanics added for
// Scrappy and Sand Force specifically (see ARCHITECTURE.md): bypassing one
// of the type chart's own hard-coded immunities, and a weather-conditional
// move-power boost. Everything else (stat-stage changes, auto-set weather,
// redirection, ...) still isn't modeled; add variants here only once a
// concrete ability needs them, verified against a primary/corroborated
// source the same way as the rest of this ability's data.
export const AbilityEffectSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("type-immunity"), type: PokemonTypeSchema }),
  z.object({ kind: z.literal("type-resistance"), type: PokemonTypeSchema, multiplier: z.number().positive().lt(1) }),
  z.object({ kind: z.literal("type-weakness-multiplier"), type: PokemonTypeSchema, multiplier: z.number().gt(1) }),
  z.object({ kind: z.literal("resist-super-effective"), multiplier: z.number().positive().lt(1) }),
  // Attacker-side: moves of these types hit defending types the raw type
  // chart lists as a 0x immunity as if neutral instead (e.g. Scrappy:
  // Normal/Fighting vs Ghost). Does not bypass an ability-granted immunity
  // (the "type-immunity" kind above) - only the chart's own built-in ones.
  z.object({ kind: z.literal("ignore-type-immunity"), attackingTypes: z.array(PokemonTypeSchema).min(1) }),
  // Attacker-side: moves of these types have their power multiplied while
  // the named weather is active (e.g. Sand Force: Rock/Ground/Steel in
  // Sandstorm).
  z.object({
    kind: z.literal("weather-move-power-boost"),
    weather: AbilityEffectWeatherSchema,
    moveTypes: z.array(PokemonTypeSchema).min(1),
    multiplier: z.number().gt(1),
  }),
]);

export type AbilityEffect = z.infer<typeof AbilityEffectSchema>;

export const AbilitySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  // Empty means "no type-chart-relevant effect modeled yet", not "verified
  // to have no effect" - most seeded abilities (e.g. Intimidate, Prankster)
  // simply aren't modeled yet because the Analysis screen doesn't need them.
  effects: z.array(AbilityEffectSchema).default([]),
  provenance: SourceProvenanceSchema,
});

export type Ability = z.infer<typeof AbilitySchema>;
