import { LadderUsageSnapshotSchema } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { buildLadderUsageSnapshotFromRaw, type RawLadderUsageData } from "../ladderUsageLive.js";

function makeRaw(overrides: Partial<RawLadderUsageData> = {}): RawLadderUsageData {
  return {
    fetchedAt: "2026-12-09T12:00:00.000Z",
    format: "Doubles",
    season: "Current",
    sourceUrl: "https://championsbattledata.com/api/rankings?format=Doubles&season=Current",
    rankings: [
      { position: 1, name: "Rillaboom", battleName: "Rillaboom", slug: "rillaboom", showdownId: "rillaboom" },
      {
        position: 2,
        name: "Ninetales-Alola",
        battleName: "Ninetales-Alola",
        slug: "ninetales-alola",
        showdownId: "ninetalesalola",
      },
    ],
    battles: {
      rillaboom: {
        pokemon: "Rillaboom",
        showdownId: "rillaboom",
        format: "Doubles",
        season: "Current",
        rows: [
          { category: "move", rank: 1, name: "Grassy Glide", percentage: "98.6%", percentage_value: 98.6 } as any,
          { category: "move", rank: 2, name: "Not A Real Move", percentage: "0.0%", percentage_value: 0 } as any,
          {
            category: "held_item",
            rank: 1,
            name: "Assault Vest",
            percentage: "80.2%",
            percentage_value: 80.2,
          } as any,
          { category: "ability", rank: 1, name: "Grassy Surge", percentage: "100.0%", percentage_value: 100 } as any,
          {
            category: "stat_alignment",
            rank: 1,
            name: "Adamant",
            percentage: "89.8%",
            percentage_value: 89.8,
          } as any,
          {
            category: "stat_points",
            rank: 1,
            name: "",
            percentage: "6.4%",
            percentage_value: 6.4,
            hp_points: 32,
            attack_points: 15,
            defense_points: 0,
            sp_atk_points: 0,
            sp_def_points: 6,
            speed_points: 13,
          } as any,
          { category: "teammate", rank: 1, name: "Heatran", percentage: "", percentage_value: null } as any,
          { category: "teammate", rank: 2, name: "Not A Pokemon", percentage: "", percentage_value: null } as any,
        ],
      },
      "ninetales-alola": {
        pokemon: "Ninetales-Alola",
        showdownId: "ninetalesalola",
        format: "Doubles",
        season: "Current",
        rows: [],
      },
    },
    ...overrides,
  };
}

describe("buildLadderUsageSnapshotFromRaw", () => {
  it("maps a mappable Pokemon's rows onto this project's own fixture ids", () => {
    const { snapshot } = buildLadderUsageSnapshotFromRaw(makeRaw());
    expect(() => LadderUsageSnapshotSchema.parse(snapshot)).not.toThrow();
    expect(snapshot.entries).toHaveLength(1);
    const entry = snapshot.entries[0]!;
    expect(entry.pokemonId).toBe("rillaboom");
    expect(entry.usageRank).toBe(1);
    expect(entry.moveUsage).toEqual([{ id: "grassy-glide", percent: 98.6 }]);
    expect(entry.itemUsage).toEqual([{ id: "assault-vest", percent: 80.2 }]);
    expect(entry.abilityUsage).toEqual([{ id: "grassy-surge", percent: 100 }]);
    expect(entry.statAlignmentUsage).toEqual([{ id: "adamant", percent: 89.8 }]);
    expect(entry.statPointsUsage).toEqual([
      { percent: 6.4, points: { hp: 32, attack: 15, defense: 0, specialAttack: 0, specialDefense: 6, speed: 13 } },
    ]);
  });

  it("drops a 0%/unparsed-percentage row without dropping the Pokemon", () => {
    const { snapshot } = buildLadderUsageSnapshotFromRaw(makeRaw());
    const moveNames = snapshot.entries[0]!.moveUsage.map((m) => m.id);
    expect(moveNames).not.toContain("not-a-real-move");
  });

  it("drops a teammate name that doesn't match any Pokemon, keeping the rest", () => {
    const { snapshot } = buildLadderUsageSnapshotFromRaw(makeRaw());
    expect(snapshot.entries[0]!.teammatePokemonIds).toEqual(["heatran"]);
  });

  it("drops a Pokemon with no exact fixture-name match (regional/gender-form gap) and logs it", () => {
    const { snapshot, droppedPokemon } = buildLadderUsageSnapshotFromRaw(makeRaw());
    expect(snapshot.entries.some((e) => e.pokemonId.includes("ninetales"))).toBe(false);
    expect(droppedPokemon).toContain("Ninetales-Alola");
  });

  it("drops a Pokemon whose battle data was never fetched", () => {
    const raw = makeRaw();
    delete raw.battles.rillaboom;
    const { snapshot, droppedPokemon } = buildLadderUsageSnapshotFromRaw(raw);
    expect(snapshot.entries).toHaveLength(0);
    expect(droppedPokemon.some((d) => d.includes("Rillaboom"))).toBe(true);
  });
});
