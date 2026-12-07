import { describe, expect, it } from "vitest";
import type { Item, Learnset, PokemonForm, RegulationEligibility, Team, TeamMember } from "@pokemon-champions/schemas";
import {
  ITEM_FIXTURE,
  LEARNSET_FIXTURE,
  POKEMON_FORM_FIXTURE,
  REGULATION_ELIGIBILITY_FIXTURE,
  REGULATION_FIXTURE,
} from "@pokemon-champions/data";
import { validateTeam, type TeamValidationContext } from "../teamValidation.js";

const regulation = REGULATION_FIXTURE[0];
if (!regulation) throw new Error("fixture missing regulation-m-d");

const formsById: Record<string, PokemonForm> = Object.fromEntries(
  POKEMON_FORM_FIXTURE.map((form) => [form.id, form]),
);
const itemsById: Record<string, Item> = Object.fromEntries(ITEM_FIXTURE.map((item) => [item.id, item]));
const eligibilityByFormId: Record<string, RegulationEligibility> = Object.fromEntries(
  REGULATION_ELIGIBILITY_FIXTURE.filter((e) => e.regulationId === regulation.id).map((e) => [e.formId, e]),
);
const learnsetsByFormId: Record<string, Learnset> = Object.fromEntries(
  LEARNSET_FIXTURE.map((learnset) => [learnset.formId, learnset]),
);

const context: TeamValidationContext = {
  regulation,
  formsById,
  itemsById,
  eligibilityByFormId,
  learnsetsByFormId,
};

function member(overrides: Partial<TeamMember>): TeamMember {
  return {
    formId: "heatran-base",
    itemId: null,
    abilityId: "flash-fire",
    statAlignmentId: "neutral",
    statAllocation: { hp: 4, attack: 32, defense: 0, specialAttack: 0, specialDefense: 0, speed: 30 },
    moveIds: ["protect", "earth-power"],
    ...overrides,
  };
}

function buildValidTeam(): Team {
  return {
    id: "team-1",
    name: "Fixture team",
    regulationId: regulation.id,
    members: [
      member({ formId: "heatran-base", itemId: "leftovers", moveIds: ["protect", "earth-power", "flash-cannon", "earthquake"] }),
      member({ formId: "garchomp-base", itemId: "choice-band", abilityId: "rough-skin", moveIds: ["earthquake", "dragon-pulse"] }),
      member({ formId: "latias-base", itemId: "assault-vest", abilityId: "levitate", moveIds: ["dragon-pulse", "icy-wind"] }),
      member({ formId: "latios-base", itemId: "choice-specs", abilityId: "levitate", moveIds: ["draco-meteor", "tailwind"] }),
      member({ formId: "dondozo-base", itemId: "focus-sash", abilityId: "unaware", moveIds: ["liquidation", "heavy-slam"] }),
      member({ formId: "tatsugiri-base", itemId: null, abilityId: "commander", moveIds: ["helping-hand", "taunt"] }),
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe("validateTeam", () => {
  it("accepts a legal 6-member roster with no duplicate species/items/moves", () => {
    const result = validateTeam(buildValidTeam(), context);
    expect(result.valid).toBe(true);
    expect(result.issues.filter((i) => i.severity === "error")).toHaveLength(0);
  });

  it("flags a Species Clause violation", () => {
    const team = buildValidTeam();
    team.members[1] = member({ formId: "heatran-base", itemId: "choice-band" });
    const result = validateTeam(team, context);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "species-clause")).toBe(true);
  });

  it("flags an Item Clause violation", () => {
    const team = buildValidTeam();
    team.members[1] = member({ formId: "garchomp-base", itemId: "leftovers" });
    const result = validateTeam(team, context);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "item-clause")).toBe(true);
  });

  it("propagates a stat allocation total violation with the right path", () => {
    const team = buildValidTeam();
    team.members[0] = member({
      itemId: "leftovers",
      statAllocation: { hp: 32, attack: 32, defense: 3, specialAttack: 0, specialDefense: 0, speed: 0 },
    });
    const result = validateTeam(team, context);
    expect(result.valid).toBe(false);
    const issue = result.issues.find((i) => i.code === "stat-allocation-total-exceeded");
    expect(issue?.path).toEqual(["members", 0, "statAllocation"]);
  });

  it("flags an unknown form id", () => {
    const team = buildValidTeam();
    team.members[0] = member({ formId: "no-such-form" });
    const result = validateTeam(team, context);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "unknown-form")).toBe(true);
  });

  it("flags a duplicate move on the same Pokemon", () => {
    const team = buildValidTeam();
    team.members[0] = member({ itemId: "leftovers", moveIds: ["protect", "protect"] });
    const result = validateTeam(team, context);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "duplicate-move")).toBe(true);
  });

  it("flags a move outside the Pokemon's learnset", () => {
    const team = buildValidTeam();
    team.members[0] = member({ itemId: "leftovers", moveIds: ["protect", "liquidation"] });
    const result = validateTeam(team, context);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "move-not-in-learnset")).toBe(true);
  });

  it("flags a roster size mismatch", () => {
    const team = buildValidTeam();
    team.members = team.members.slice(0, 5);
    const result = validateTeam(team, context);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "roster-size-mismatch")).toBe(true);
  });

  it("flags a blank roster slot (reset via Remove) without throwing", () => {
    const team = buildValidTeam();
    team.members[0] = {
      formId: null,
      itemId: null,
      abilityId: null,
      statAlignmentId: null,
      statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
      moveIds: [],
    };
    const result = validateTeam(team, context);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "incomplete-member" && i.path[1] === 0)).toBe(true);
    // A blank slot should still count toward roster size - it's the same
    // array entry, not a removed one.
    expect(result.issues.some((i) => i.code === "roster-size-mismatch")).toBe(false);
  });

  it("flags a member with no moves selected", () => {
    const team = buildValidTeam();
    team.members[0] = member({ itemId: "leftovers", moveIds: [] });
    const result = validateTeam(team, context);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "no-moves")).toBe(true);
  });
});
