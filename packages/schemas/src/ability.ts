import { z } from "zod";
import { BoostableStatKeySchema } from "./statKey.js";
import { PokemonTypeSchema } from "./pokemonType.js";
import { SourceProvenanceSchema } from "./provenance.js";

// The in-battle weather states this project models (matches rules-engine's
// Weather type minus "none" - an effect only needs to name the weather it
// cares about, never the absence of one).
export const AbilityEffectWeatherSchema = z.enum(["sun", "rain", "sand", "snow"]);

// Defensive, type-chart-relevant modifiers (full immunity, a flat
// resistance/weakness multiplier against one attacking type, or a flat
// multiplier applied only when the raw matchup is already super-effective,
// e.g. Filter/Solid Rock), attacker-side mechanics added for Scrappy and
// Sand Force (bypassing one of the type chart's own hard-coded immunities,
// and a weather-conditional move-power boost), a flat own-stat multiplier
// (Huge Power/Pure Power), a contact-move power boost (Tough Claws), a
// Normal-type-to-another-type conversion-plus-boost (the Aerilate family),
// and a switch-in auto-weather suggestion (Drought/Drizzle/Sand Stream/Snow
// Warning) - the last one is UI-advisory only (see getAutoWeather in
// rules-engine): this calculator has no turn-counter, so it can't actually
// apply/expire weather on its own, only suggest the toggle a real switch-in
// would set. Move redirection, most other Mega abilities, and anything
// stat-stage-change-based still aren't modeled; add variants here only once
// a concrete ability needs them, verified against a primary/corroborated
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
  // UI-advisory only, see the doc comment above: names the weather a
  // switch-in with this ability would set (Drought: sun, Drizzle: rain,
  // Sand Stream: sand, Snow Warning: snow).
  z.object({ kind: z.literal("auto-weather"), weather: AbilityEffectWeatherSchema }),
  // Attacker-side: a flat multiplier on the holder's own stat, independent
  // of any held item (Huge Power/Pure Power: Attack x2).
  z.object({ kind: z.literal("stat-multiplier"), stat: BoostableStatKeySchema, multiplier: z.number().positive() }),
  // Attacker-side: moves that make physical contact (Move.makesContact)
  // have their power multiplied (Tough Claws).
  z.object({ kind: z.literal("contact-move-power-boost"), multiplier: z.number().gt(1) }),
  // Attacker-side: Normal-type moves become the named type and have their
  // power multiplied (Aerilate/Pixilate/Refrigerate/Galvanize). Only
  // triggers when the move's own type is Normal.
  z.object({ kind: z.literal("normal-type-override"), toType: PokemonTypeSchema, multiplier: z.number().gt(1) }),
]);

export type AbilityEffect = z.infer<typeof AbilityEffectSchema>;

export const AbilitySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  // Serebii AbilityDex's own "Game's Text" line for this ability - flavor/
  // mechanic text, not this project's own invention. See
  // scrapeChampionsAbilityDescriptions.ts/mergeScrapedAbilityDescriptions.ts.
  description: z.string().min(1),
  // Empty means "no type-chart-relevant effect modeled yet", not "verified
  // to have no effect" - most seeded abilities (e.g. Intimidate, Prankster)
  // simply aren't modeled yet because the Analysis screen doesn't need them.
  effects: z.array(AbilityEffectSchema).default([]),
  provenance: SourceProvenanceSchema,
});

export type Ability = z.infer<typeof AbilitySchema>;
