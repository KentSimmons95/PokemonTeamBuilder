import { describe, expect, it } from "vitest";
import { AbilitySchema } from "../ability.js";
import { BattleRecordSchema } from "../battleRecord.js";
import { ItemSchema } from "../item.js";
import { MoveSchema } from "../move.js";
import { StatAlignmentSchema } from "../statAlignment.js";
import { StatAllocationSchema } from "../statAllocation.js";
import { TeamSchema } from "../team.js";
import { TeamVersionSchema } from "../teamVersion.js";

const PROVENANCE = {
  sourceUrl: "https://example.com",
  retrievedAt: "2026-12-07",
  effectiveVersion: "Regulation M-D",
  verified: true,
};

describe("AbilitySchema", () => {
  it("defaults effects to an empty array when omitted", () => {
    const ability = AbilitySchema.parse({ id: "intimidate", name: "Intimidate", description: "Test description.", provenance: PROVENANCE });
    expect(ability.effects).toEqual([]);
  });

  it("accepts a type-immunity effect", () => {
    const ability = AbilitySchema.parse({
      id: "levitate",
      name: "Levitate",
      description: "Test description.",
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
        description: "Test description.",
        effects: [{ kind: "not-a-real-effect" }],
        provenance: PROVENANCE,
      }),
    ).toThrow();
  });

  it("accepts an auto-weather effect", () => {
    const ability = AbilitySchema.parse({
      id: "drought",
      name: "Drought",
      description: "Test description.",
      effects: [{ kind: "auto-weather", weather: "sun" }],
      provenance: PROVENANCE,
    });
    expect(ability.effects).toEqual([{ kind: "auto-weather", weather: "sun" }]);
  });

  it("accepts a stat-multiplier effect", () => {
    const ability = AbilitySchema.parse({
      id: "huge-power",
      name: "Huge Power",
      description: "Test description.",
      effects: [{ kind: "stat-multiplier", stat: "attack", multiplier: 2 }],
      provenance: PROVENANCE,
    });
    expect(ability.effects).toEqual([{ kind: "stat-multiplier", stat: "attack", multiplier: 2 }]);
  });

  it("accepts a contact-move-power-boost effect", () => {
    const ability = AbilitySchema.parse({
      id: "tough-claws",
      name: "Tough Claws",
      description: "Test description.",
      effects: [{ kind: "contact-move-power-boost", multiplier: 1.3 }],
      provenance: PROVENANCE,
    });
    expect(ability.effects).toEqual([{ kind: "contact-move-power-boost", multiplier: 1.3 }]);
  });

  it("accepts a normal-type-override effect", () => {
    const ability = AbilitySchema.parse({
      id: "aerilate",
      name: "Aerilate",
      description: "Test description.",
      effects: [{ kind: "normal-type-override", toType: "flying", multiplier: 1.2 }],
      provenance: PROVENANCE,
    });
    expect(ability.effects).toEqual([{ kind: "normal-type-override", toType: "flying", multiplier: 1.2 }]);
  });
});

const ITEM_BASE = {
  name: "Test Item",
  effectText: "Does something.",
  isMegaStone: false,
  isBerry: false,
  megaFormId: null,
  provenance: PROVENANCE,
};

describe("ItemSchema", () => {
  it("defaults effects to an empty array when omitted", () => {
    const item = ItemSchema.parse({ id: "test-item", ...ITEM_BASE });
    expect(item.effects).toEqual([]);
  });

  it("accepts a stat-multiplier effect", () => {
    const item = ItemSchema.parse({
      id: "choice-band",
      ...ITEM_BASE,
      effects: [{ kind: "stat-multiplier", stat: "attack", multiplier: 1.5 }],
    });
    expect(item.effects).toEqual([{ kind: "stat-multiplier", stat: "attack", multiplier: 1.5 }]);
  });

  it("rejects an unknown effect kind", () => {
    expect(() =>
      ItemSchema.parse({
        id: "bad-item",
        ...ITEM_BASE,
        effects: [{ kind: "not-a-real-effect" }],
      }),
    ).toThrow();
  });

  it("accepts a type-resist-berry effect", () => {
    const item = ItemSchema.parse({
      id: "occa-berry",
      ...ITEM_BASE,
      effects: [{ kind: "type-resist-berry", type: "fire", multiplier: 0.5, requiresSuperEffective: true }],
    });
    expect(item.effects).toEqual([{ kind: "type-resist-berry", type: "fire", multiplier: 0.5, requiresSuperEffective: true }]);
  });

  it("defaults requiresPokemonId to null when omitted", () => {
    const item = ItemSchema.parse({ id: "test-item", ...ITEM_BASE });
    expect(item.requiresPokemonId).toBeNull();
  });

  it("accepts an explicit requiresPokemonId", () => {
    const item = ItemSchema.parse({ id: "light-ball", ...ITEM_BASE, requiresPokemonId: "pikachu" });
    expect(item.requiresPokemonId).toBe("pikachu");
  });
});

describe("MoveSchema", () => {
  const MOVE_BASE = {
    name: "Test Move",
    type: "normal" as const,
    power: 40,
    accuracy: 100,
    pp: 20,
    effectText: "No additional effect.",
    provenance: PROVENANCE,
  };

  it("requires makesContact", () => {
    expect(() => MoveSchema.parse({ id: "test-move", ...MOVE_BASE, category: "physical" })).toThrow();
  });

  it("accepts a move with makesContact set", () => {
    const move = MoveSchema.parse({ id: "tackle", ...MOVE_BASE, category: "physical", makesContact: true });
    expect(move.makesContact).toBe(true);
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

const TEAM_BASE = {
  id: "t1",
  name: "Team",
  regulationId: "regulation-m-d",
  members: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("TeamVersionSchema", () => {
  it("accepts a first version with a null parentVersionId", () => {
    expect(() =>
      TeamVersionSchema.parse({
        id: "v1",
        teamId: "t1",
        parentVersionId: null,
        snapshot: TEAM_BASE,
        summary: "Swapped Heatran's item to Choice Scarf",
        createdAt: new Date().toISOString(),
      }),
    ).not.toThrow();
  });

  it("accepts a later version pointing at its parent", () => {
    expect(() =>
      TeamVersionSchema.parse({
        id: "v2",
        teamId: "t1",
        parentVersionId: "v1",
        snapshot: TEAM_BASE,
        summary: "Added Thunder Wave to Garchomp",
        createdAt: new Date().toISOString(),
      }),
    ).not.toThrow();
  });

  it("rejects a snapshot that isn't a valid Team", () => {
    expect(() =>
      TeamVersionSchema.parse({
        id: "v1",
        teamId: "t1",
        parentVersionId: null,
        snapshot: { ...TEAM_BASE, members: "not-an-array" },
        summary: "Bad snapshot",
        createdAt: new Date().toISOString(),
      }),
    ).toThrow();
  });
});

describe("BattleRecordSchema", () => {
  it("accepts a quick tap with no notes and no version yet", () => {
    expect(() =>
      BattleRecordSchema.parse({
        id: "b1",
        teamId: "t1",
        versionId: null,
        result: "win",
        createdAt: new Date().toISOString(),
      }),
    ).not.toThrow();
  });

  it("accepts a detailed entry tagged to a version", () => {
    expect(() =>
      BattleRecordSchema.parse({
        id: "b2",
        teamId: "t1",
        versionId: "v1",
        result: "loss",
        notes: "Opponent was Flutter Mane/Chien-Pao; my Heatran's lead got outsped.",
        createdAt: new Date().toISOString(),
      }),
    ).not.toThrow();
  });

  it("rejects an unknown result", () => {
    expect(() =>
      BattleRecordSchema.parse({
        id: "b1",
        teamId: "t1",
        versionId: null,
        result: "forfeit",
        createdAt: new Date().toISOString(),
      }),
    ).toThrow();
  });
});
