import { describe, expect, it } from "vitest";
import {
  ABILITY_FIXTURE,
  ITEM_FIXTURE,
  MOVE_FIXTURE,
  POKEMON_FORM_FIXTURE,
  STAT_ALIGNMENT_FIXTURE,
} from "@pokemon-champions/data";
import type { TeamTextFixtures } from "../teamTextFormat.js";
import { convertEvsToStatPoints, convertStatPointsToEvs, parseShowdownTeamText, serializeTeamToShowdownText } from "../teamTextFormat.js";

const fixtures: TeamTextFixtures = {
  forms: POKEMON_FORM_FIXTURE,
  abilities: ABILITY_FIXTURE,
  items: ITEM_FIXTURE,
  moves: MOVE_FIXTURE,
  statAlignments: STAT_ALIGNMENT_FIXTURE,
};

describe("convertEvsToStatPoints", () => {
  it("scales proportionally and stays within the 66-point budget", () => {
    const result = convertEvsToStatPoints({ attack: 252, specialAttack: 252, speed: 4 });
    const total = Object.values(result).reduce((a, b) => a + b, 0);
    expect(total).toBeLessThanOrEqual(66);
    expect(result.attack).toBeGreaterThan(result.speed);
  });

  it("returns all zeros for an empty spread", () => {
    expect(convertEvsToStatPoints({})).toEqual({
      hp: 0,
      attack: 0,
      defense: 0,
      specialAttack: 0,
      specialDefense: 0,
      speed: 0,
    });
  });

  it("clamps a single maxed stat to 32", () => {
    const result = convertEvsToStatPoints({ attack: 252 });
    expect(result.attack).toBe(32);
  });
});

describe("convertStatPointsToEvs / convertEvsToStatPoints round trip", () => {
  it("round-trips a full-32 stat back to the EV max", () => {
    const evs = convertStatPointsToEvs({
      hp: 0,
      attack: 32,
      defense: 0,
      specialAttack: 0,
      specialDefense: 0,
      speed: 0,
    });
    expect(evs.attack).toBe(252);
  });
});

describe("parseShowdownTeamText", () => {
  it("resolves species/item/ability/EVs/nature/moves from a standard export block", () => {
    const text = `Heatran @ Leftovers
Ability: Flash Fire
EVs: 252 SpA / 4 SpD / 252 Spe
Hardy Nature
- Protect`;
    const { members, warnings } = parseShowdownTeamText(text, fixtures, 6);
    expect(warnings).toEqual([]);
    expect(members[0]!.formId).toBe("heatran-base");
    expect(members[0]!.itemId).toBe("leftovers");
    expect(members[0]!.abilityId).toBe("flash-fire");
    expect(members[0]!.statAlignmentId).toBe("hardy");
    expect(members[0]!.moveIds).toEqual(["protect"]);
    expect(members[0]!.statAllocation.specialAttack).toBeGreaterThan(0);
    // Remaining slots pad out to the roster size, left blank.
    expect(members).toHaveLength(6);
    expect(members[1]!.formId).toBeNull();
  });

  it("resolves a Showdown-style Mega suffix against this project's Mega-prefix name", () => {
    const { members, warnings } = parseShowdownTeamText("Absol-Mega", fixtures, 6);
    expect(members[0]!.formId).toBe("absol-mega");
    expect(warnings).toEqual([]);
  });

  it("warns instead of guessing when a name can't be resolved, without crashing", () => {
    const text = `Definitely Not A Pokemon @ Made Up Item
Ability: Not Real
- Not A Move`;
    const { members, warnings } = parseShowdownTeamText(text, fixtures, 6);
    expect(members[0]!.formId).toBeNull();
    expect(members[0]!.itemId).toBeNull();
    expect(members[0]!.moveIds).toEqual([]);
    expect(warnings.length).toBeGreaterThan(0);
  });

  it("truncates extra Pokemon beyond the roster size and warns", () => {
    const text = Array.from({ length: 7 }, () => "Heatran").join("\n\n");
    const { members, warnings } = parseShowdownTeamText(text, fixtures, 6);
    expect(members).toHaveLength(6);
    expect(warnings.some((w) => w.includes("dropped"))).toBe(true);
  });
});

describe("serializeTeamToShowdownText", () => {
  it("serializes a member and skips empty roster slots", () => {
    const byId = {
      formsById: Object.fromEntries(POKEMON_FORM_FIXTURE.map((f) => [f.id, f])),
      abilitiesById: Object.fromEntries(ABILITY_FIXTURE.map((a) => [a.id, a])),
      itemsById: Object.fromEntries(ITEM_FIXTURE.map((i) => [i.id, i])),
      movesById: Object.fromEntries(MOVE_FIXTURE.map((m) => [m.id, m])),
      statAlignmentsById: Object.fromEntries(STAT_ALIGNMENT_FIXTURE.map((s) => [s.id, s])),
    };
    const team = {
      id: "team-1",
      name: "Test",
      regulationId: "regulation-m-d",
      members: [
        {
          formId: "heatran-base",
          itemId: "leftovers",
          abilityId: "flash-fire",
          statAlignmentId: "hardy",
          statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 32, specialDefense: 4, speed: 32 },
          moveIds: ["protect"],
        },
        {
          formId: null,
          itemId: null,
          abilityId: null,
          statAlignmentId: null,
          statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
          moveIds: [],
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const text = serializeTeamToShowdownText(team, byId);
    expect(text).toContain("Heatran @ Leftovers");
    expect(text).toContain("Ability: Flash Fire");
    expect(text).toContain("Hardy Nature");
    expect(text).toContain("- Protect");
    // Only one block - the blank second slot produced nothing.
    expect(text.split("\n\n")).toHaveLength(1);
  });
});
