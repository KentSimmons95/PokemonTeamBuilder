import { describe, expect, it } from "vitest";
import { AbilitySchema } from "../ability.js";
import { StatAlignmentSchema } from "../statAlignment.js";
import { StatAllocationSchema } from "../statAllocation.js";
import { TeamSchema } from "../team.js";

const PROVENANCE = {
  sourceUrl: "https://example.com",
  retrievedAt: "2026-12-07",
  effectiveVersion: "Regulation M-D",
  verified: true,
};

describe("AbilitySchema", () => {
  it("defaults effects to an empty array when omitted", () => {
    const ability = AbilitySchema.parse({ id: "intimidate", name: "Intimidate", provenance: PROVENANCE });
    expect(ability.effects).toEqual([]);
  });

  it("accepts a type-immunity effect", () => {
    const ability = AbilitySchema.parse({
      id: "levitate",
      name: "Levitate",
      effects: [{ kind: "type-immunity", type: "ground" }],
      provenance: PROVENANCE,
    });
    expect(ability.effects).toEqual([{ kind: "type-immunity", type: "ground" }]);
  });

  it("rejects an unknown effect kind", () => {
    expect(() =>
      AbilitySchema.parse({
        id: "bad",
        name: "Bad",
        effects: [{ kind: "not-a-real-effect" }],
        provenance: PROVENANCE,
      }),
    ).toThrow();
  });
});

describe("StatAlignmentSchema", () => {
  it("accepts a fully neutral alignment", () => {
    expect(() =>
      StatAlignmentSchema.parse({ id: "neutral", name: "Neutral", increasedStat: null, decreasedStat: null }),
    ).not.toThrow();
  });

  it("accepts a valid boost/reduce pair on two different stats", () => {
    expect(() =>
      StatAlignmentSchema.parse({
        id: "a",
        name: "A",
        increasedStat: "attack",
        decreasedStat: "specialAttack",
      }),
    ).not.toThrow();
  });

  it("rejects boosting and reducing the same stat", () => {
    expect(() =>
      StatAlignmentSchema.parse({ id: "a", name: "A", increasedStat: "attack", decreasedStat: "attack" }),
    ).toThrow();
  });

  it("rejects a half-neutral alignment", () => {
    expect(() =>
      StatAlignmentSchema.parse({ id: "a", name: "A", increasedStat: "attack", decreasedStat: null }),
    ).toThrow();
  });
});

describe("StatAllocationSchema", () => {
  it("accepts stats within 0-32", () => {
    expect(() =>
      StatAllocationSchema.parse({
        hp: 0,
        attack: 32,
        defense: 0,
        specialAttack: 32,
        specialDefense: 0,
        speed: 2,
      }),
    ).not.toThrow();
  });

  it("rejects a stat above 32", () => {
    expect(() =>
      StatAllocationSchema.parse({
        hp: 0,
        attack: 33,
        defense: 0,
        specialAttack: 0,
        specialDefense: 0,
        speed: 0,
      }),
    ).toThrow();
  });

  it("does not itself enforce the 66 total (that's a rules-engine concern)", () => {
    expect(() =>
      StatAllocationSchema.parse({
        hp: 32,
        attack: 32,
        defense: 32,
        specialAttack: 32,
        specialDefense: 32,
        speed: 32,
      }),
    ).not.toThrow();
  });
});

describe("TeamSchema", () => {
  it("rejects a member with more than 4 moves", () => {
    expect(() =>
      TeamSchema.parse({
        id: "t1",
        name: "Team",
        regulationId: "regulation-m-d",
        members: [
          {
            formId: "heatran-base",
            itemId: null,
            abilityId: "flash-fire",
            statAlignmentId: "neutral",
            statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
            moveIds: ["protect", "earth-power", "flash-cannon", "earthquake", "stealth-rock"],
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
    ).toThrow();
  });

  it("accepts a blank roster slot (formId/abilityId/statAlignmentId null, no moves)", () => {
    expect(() =>
      TeamSchema.parse({
        id: "t1",
        name: "Team",
        regulationId: "regulation-m-d",
        members: [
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
      }),
    ).not.toThrow();
  });
});
