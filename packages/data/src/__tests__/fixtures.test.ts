import { describe, expect, it } from "vitest";
import {
  AbilitySchema,
  ItemSchema,
  MoveSchema,
  PokemonFormSchema,
  RegulationEligibilitySchema,
  RegulationSchema,
  SpeciesSchema,
  StatAlignmentSchema,
} from "@pokemon-champions/schemas";
import {
  ABILITY_FIXTURE,
  ITEM_FIXTURE,
  MOVE_FIXTURE,
  POKEMON_FORM_FIXTURE,
  REGULATION_ELIGIBILITY_FIXTURE,
  REGULATION_FIXTURE,
  SPECIES_FIXTURE,
  STAT_ALIGNMENT_FIXTURE,
} from "../index.js";

// Sanity check: every seed record must actually satisfy its own schema.
// Catches drift between the hand-written fixture data and the typed models
// as both evolve.
describe("seed data conforms to its schemas", () => {
  it("species", () => SPECIES_FIXTURE.forEach((s) => expect(() => SpeciesSchema.parse(s)).not.toThrow()));
  it("pokemon forms", () => POKEMON_FORM_FIXTURE.forEach((f) => expect(() => PokemonFormSchema.parse(f)).not.toThrow()));
  it("abilities", () => ABILITY_FIXTURE.forEach((a) => expect(() => AbilitySchema.parse(a)).not.toThrow()));
  it("items", () => ITEM_FIXTURE.forEach((i) => expect(() => ItemSchema.parse(i)).not.toThrow()));
  it("moves", () => MOVE_FIXTURE.forEach((m) => expect(() => MoveSchema.parse(m)).not.toThrow()));
  it("stat alignments", () => STAT_ALIGNMENT_FIXTURE.forEach((a) => expect(() => StatAlignmentSchema.parse(a)).not.toThrow()));
  it("regulations", () => REGULATION_FIXTURE.forEach((r) => expect(() => RegulationSchema.parse(r)).not.toThrow()));
  it("regulation eligibility", () =>
    REGULATION_ELIGIBILITY_FIXTURE.forEach((e) => expect(() => RegulationEligibilitySchema.parse(e)).not.toThrow()));
});

describe("referential integrity", () => {
  it("every form references a species that exists", () => {
    const speciesIds = new Set(SPECIES_FIXTURE.map((s) => s.id));
    for (const form of POKEMON_FORM_FIXTURE) {
      expect(speciesIds.has(form.speciesId)).toBe(true);
    }
  });

  it("every regulation-eligibility entry references a form that exists", () => {
    const formIds = new Set(POKEMON_FORM_FIXTURE.map((f) => f.id));
    for (const entry of REGULATION_ELIGIBILITY_FIXTURE) {
      expect(formIds.has(entry.formId)).toBe(true);
    }
  });
});
