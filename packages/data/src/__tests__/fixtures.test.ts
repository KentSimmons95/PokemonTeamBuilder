import { describe, expect, it } from "vitest";
import {
  AbilitySchema,
  ALL_POKEMON_TYPES,
  ArchetypeDefinitionSchema,
  ItemSchema,
  LadderUsageSnapshotSchema,
  LearnsetSchema,
  MetaSnapshotSchema,
  MoveSchema,
  PokemonFormSchema,
  PokemonSchema,
  RegulationEligibilitySchema,
  RegulationSchema,
  StatAlignmentSchema,
  TournamentUsageSnapshotSchema,
} from "@pokemon-champions/schemas";
import {
  ABILITY_FIXTURE,
  ARCHETYPE_FIXTURE,
  CURRENT_LADDER_USAGE_SNAPSHOT,
  CURRENT_META_SNAPSHOT,
  CURRENT_TOURNAMENT_USAGE_SNAPSHOT,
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
  it("current meta snapshot", () => expect(() => MetaSnapshotSchema.parse(CURRENT_META_SNAPSHOT)).not.toThrow());
  it("current ladder usage snapshot", () =>
    expect(() => LadderUsageSnapshotSchema.parse(CURRENT_LADDER_USAGE_SNAPSHOT)).not.toThrow());
  it("current tournament usage snapshot", () =>
    expect(() => TournamentUsageSnapshotSchema.parse(CURRENT_TOURNAMENT_USAGE_SNAPSHOT)).not.toThrow());
  it("archetypes", () => ARCHETYPE_FIXTURE.forEach((a) => expect(() => ArchetypeDefinitionSchema.parse(a)).not.toThrow()));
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

  it("every meta snapshot entry/build references ids that exist", () => {
    const formIds = new Set(POKEMON_FORM_FIXTURE.map((f) => f.id));
    const itemIds = new Set(ITEM_FIXTURE.map((i) => i.id));
    const abilityIds = new Set(ABILITY_FIXTURE.map((a) => a.id));
    const moveIds = new Set(MOVE_FIXTURE.map((m) => m.id));
    const statAlignmentIds = new Set(STAT_ALIGNMENT_FIXTURE.map((a) => a.id));
    for (const entry of CURRENT_META_SNAPSHOT.entries) {
      expect(formIds.has(entry.pokemonFormId)).toBe(true);
      for (const build of entry.builds) {
        expect(itemIds.has(build.itemId)).toBe(true);
        expect(abilityIds.has(build.abilityId)).toBe(true);
        expect(statAlignmentIds.has(build.statAlignmentId)).toBe(true);
        for (const moveId of build.moveIds) {
          expect(moveIds.has(moveId)).toBe(true);
        }
      }
    }
  });

  it("every ladder usage entry references ids that exist", () => {
    const pokemonIds = new Set(POKEMON_FIXTURE.map((p) => p.id));
    const itemIds = new Set(ITEM_FIXTURE.map((i) => i.id));
    const abilityIds = new Set(ABILITY_FIXTURE.map((a) => a.id));
    const moveIds = new Set(MOVE_FIXTURE.map((m) => m.id));
    const statAlignmentIds = new Set(STAT_ALIGNMENT_FIXTURE.map((a) => a.id));
    for (const entry of CURRENT_LADDER_USAGE_SNAPSHOT.entries) {
      expect(pokemonIds.has(entry.pokemonId)).toBe(true);
      for (const share of entry.moveUsage) expect(moveIds.has(share.id)).toBe(true);
      for (const share of entry.itemUsage) expect(itemIds.has(share.id)).toBe(true);
      for (const share of entry.abilityUsage) expect(abilityIds.has(share.id)).toBe(true);
      for (const share of entry.statAlignmentUsage) expect(statAlignmentIds.has(share.id)).toBe(true);
      for (const teammateId of entry.teammatePokemonIds) expect(pokemonIds.has(teammateId)).toBe(true);
    }
  });

  it("every tournament usage entry/team references ids that exist", () => {
    // pokemonId here may be a species id OR a Mega PokemonForm id (see
    // tournamentUsageLive.ts's name mapper) - valid ids span both sets.
    const pokemonOrFormIds = new Set([
      ...POKEMON_FIXTURE.map((p) => p.id),
      ...POKEMON_FORM_FIXTURE.map((f) => f.id),
    ]);
    const itemIds = new Set(ITEM_FIXTURE.map((i) => i.id));
    const abilityIds = new Set(ABILITY_FIXTURE.map((a) => a.id));
    const moveIds = new Set(MOVE_FIXTURE.map((m) => m.id));
    for (const entry of CURRENT_TOURNAMENT_USAGE_SNAPSHOT.entries) {
      expect(pokemonOrFormIds.has(entry.pokemonId)).toBe(true);
      for (const share of entry.moveUsage) expect(moveIds.has(share.id)).toBe(true);
      for (const share of entry.itemUsage) expect(itemIds.has(share.id)).toBe(true);
      for (const share of entry.abilityUsage) expect(abilityIds.has(share.id)).toBe(true);
      for (const share of entry.teammateUsage) expect(pokemonOrFormIds.has(share.id)).toBe(true);
    }
    for (const team of CURRENT_TOURNAMENT_USAGE_SNAPSHOT.publishedTeams) {
      for (const pokemonId of team.pokemonIds) expect(pokemonOrFormIds.has(pokemonId)).toBe(true);
    }
  });

  it("every archetype representative is a real, legal build for its form", () => {
    const formsById = new Map(POKEMON_FORM_FIXTURE.map((f) => [f.id, f]));
    const itemIds = new Set(ITEM_FIXTURE.map((i) => i.id));
    const learnsetMovesByFormId = new Map(LEARNSET_FIXTURE.map((l) => [l.formId, new Set(l.moveIds)]));

    for (const archetype of ARCHETYPE_FIXTURE) {
      for (const rep of archetype.representatives) {
        const form = formsById.get(rep.formId);
        expect(form, `${archetype.id}: unknown formId ${rep.formId}`).toBeDefined();
        if (!form) continue;

        if (rep.exampleAbilityId !== null) {
          expect(
            form.abilityIds.includes(rep.exampleAbilityId),
            `${archetype.id}/${rep.formId}: ${rep.exampleAbilityId} is not one of this form's real abilities`,
          ).toBe(true);
        }
        if (rep.exampleItemId !== null) {
          expect(itemIds.has(rep.exampleItemId), `${archetype.id}/${rep.formId}: unknown itemId ${rep.exampleItemId}`).toBe(
            true,
          );
        }
        const learnableMoves = learnsetMovesByFormId.get(rep.formId);
        expect(learnableMoves, `${archetype.id}/${rep.formId}: no learnset exists for this form`).toBeDefined();
        for (const moveId of rep.exampleMoveIds) {
          expect(
            learnableMoves?.has(moveId),
            `${archetype.id}/${rep.formId}: ${moveId} is not in this form's real learnset`,
          ).toBe(true);
        }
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
