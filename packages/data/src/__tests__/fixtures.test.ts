import { describe, expect, it } from "vitest";
import {
  AbilitySchema,
  ALL_POKEMON_TYPES,
  ItemSchema,
  LearnsetSchema,
  MoveSchema,
  PokemonFormSchema,
  PokemonSchema,
  RegulationEligibilitySchema,
  RegulationSchema,
  StatAlignmentSchema,
} from "@pokemon-champions/schemas";
import {
  ABILITY_FIXTURE,
  ITEM_FIXTURE,
  LEARNSET_FIXTURE,
  MOVE_FIXTURE,
  POKEMON_FIXTURE,
  POKEMON_FORM_FIXTURE,
  REGULATION_ELIGIBILITY_FIXTURE,
  REGULATION_FIXTURE,
  STAT_ALIGNMENT_FIXTURE,
  TYPE_CHART,
} from "../index.js";

// Sanity check: every seed record must actually satisfy its own schema.
// Catches drift between the hand-written fixture data and the typed models
// as both evolve.
describe("seed data conforms to its schemas", () => {
  it("pokemon", () => POKEMON_FIXTURE.forEach((s) => expect(() => PokemonSchema.parse(s)).not.toThrow()));
  it("pokemon forms", () => POKEMON_FORM_FIXTURE.forEach((f) => expect(() => PokemonFormSchema.parse(f)).not.toThrow()));
  it("abilities", () => ABILITY_FIXTURE.forEach((a) => expect(() => AbilitySchema.parse(a)).not.toThrow()));
  it("items", () => ITEM_FIXTURE.forEach((i) => expect(() => ItemSchema.parse(i)).not.toThrow()));
  it("moves", () => MOVE_FIXTURE.forEach((m) => expect(() => MoveSchema.parse(m)).not.toThrow()));
  it("stat alignments", () => STAT_ALIGNMENT_FIXTURE.forEach((a) => expect(() => StatAlignmentSchema.parse(a)).not.toThrow()));
  it("regulations", () => REGULATION_FIXTURE.forEach((r) => expect(() => RegulationSchema.parse(r)).not.toThrow()));
  it("regulation eligibility", () =>
    REGULATION_ELIGIBILITY_FIXTURE.forEach((e) => expect(() => RegulationEligibilitySchema.parse(e)).not.toThrow()));
  it("learnsets", () => LEARNSET_FIXTURE.forEach((l) => expect(() => LearnsetSchema.parse(l)).not.toThrow()));
});

describe("referential integrity", () => {
  it("every form references a Pokemon that exists", () => {
    const pokemonIds = new Set(POKEMON_FIXTURE.map((s) => s.id));
    for (const form of POKEMON_FORM_FIXTURE) {
      expect(pokemonIds.has(form.pokemonId)).toBe(true);
    }
  });

  it("every regulation-eligibility entry references a form that exists", () => {
    const formIds = new Set(POKEMON_FORM_FIXTURE.map((f) => f.id));
    for (const entry of REGULATION_ELIGIBILITY_FIXTURE) {
      expect(formIds.has(entry.formId)).toBe(true);
    }
  });

  it("every learnset references a form that exists", () => {
    const formIds = new Set(POKEMON_FORM_FIXTURE.map((f) => f.id));
    for (const learnset of LEARNSET_FIXTURE) {
      expect(formIds.has(learnset.formId)).toBe(true);
    }
  });

  it("every item's megaFormId, when set, references a form that exists", () => {
    const formIds = new Set(POKEMON_FORM_FIXTURE.map((f) => f.id));
    for (const item of ITEM_FIXTURE) {
      if (item.megaFormId !== null) expect(formIds.has(item.megaFormId)).toBe(true);
    }
  });

  it("every Mega form has exactly one Mega Stone item", () => {
    const megaFormIds = POKEMON_FORM_FIXTURE.filter((f) => f.isMega).map((f) => f.id);
    for (const formId of megaFormIds) {
      const stones = ITEM_FIXTURE.filter((i) => i.isMegaStone && i.megaFormId === formId);
      expect(stones.length).toBe(1);
    }
  });

  it("every learnset move references a move that exists", () => {
    const moveIds = new Set(MOVE_FIXTURE.map((m) => m.id));
    for (const learnset of LEARNSET_FIXTURE) {
      for (const moveId of learnset.moveIds) {
        expect(moveIds.has(moveId)).toBe(true);
      }
    }
  });
});

describe("TYPE_CHART", () => {
  it("has every attacking type as a key, each with every defending type as a key", () => {
    expect(Object.keys(TYPE_CHART).sort()).toEqual([...ALL_POKEMON_TYPES].sort());
    for (const attacker of ALL_POKEMON_TYPES) {
      expect(Object.keys(TYPE_CHART[attacker]).sort()).toEqual([...ALL_POKEMON_TYPES].sort());
    }
  });

  it("only ever contains 0, 0.5, 1, or 2", () => {
    for (const attacker of ALL_POKEMON_TYPES) {
      for (const defender of ALL_POKEMON_TYPES) {
        expect([0, 0.5, 1, 2]).toContain(TYPE_CHART[attacker][defender]);
      }
    }
  });

  it("matches well-known spot-check matchups", () => {
    expect(TYPE_CHART.water.fire).toBe(2);
    expect(TYPE_CHART.fire.water).toBe(0.5);
    expect(TYPE_CHART.normal.ghost).toBe(0);
    expect(TYPE_CHART.electric.ground).toBe(0);
    expect(TYPE_CHART.ground.flying).toBe(0);
    expect(TYPE_CHART.ground.electric).toBe(2);
    expect(TYPE_CHART.dragon.fairy).toBe(0);
    expect(TYPE_CHART.fighting.ghost).toBe(0);
    expect(TYPE_CHART.steel.fairy).toBe(2);
    expect(TYPE_CHART.fairy.dragon).toBe(2);
    expect(TYPE_CHART.normal.normal).toBe(1);
  });
});
