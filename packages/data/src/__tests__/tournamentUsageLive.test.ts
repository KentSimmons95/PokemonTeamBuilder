import { TournamentUsageSnapshotSchema } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import {
  buildTournamentUsageSnapshotFromRaw,
  createPikalyticsNameMapper,
  pickCurrentTournament,
  type RawTournamentIndexEntry,
  type RawTournamentUsageData,
} from "../tournamentUsageLive.js";

describe("createPikalyticsNameMapper", () => {
  const mapName = createPikalyticsNameMapper();

  it("maps a plain Pokemon name to its fixture id", () => {
    expect(mapName("Rillaboom")).toBe("rillaboom");
  });

  it("maps a single-Mega suffix to the base's -mega form id", () => {
    expect(mapName("Golisopod-Mega")).toBe("golisopod-mega");
  });

  it("maps a lettered Mega suffix (X/Y/Z) to the matching form id", () => {
    expect(mapName("Raichu-Mega-Y")).toBe("raichu-mega-y");
    expect(mapName("Garchomp-Mega-Z")).toBe("garchomp-mega-z");
  });

  it("returns null for a regional/gender/cosmetic-form variant this dex doesn't model", () => {
    expect(mapName("Ninetales-Alola")).toBeNull();
    expect(mapName("Indeedee-F")).toBeNull();
    expect(mapName("Tatsugiri-Curly-Mega")).toBeNull();
  });

  it("returns null for a totally unrecognized name", () => {
    expect(mapName("Not A Real Pokemon")).toBeNull();
  });
});

describe("pickCurrentTournament", () => {
  it("picks the largest completed tournament, skipping ones still in progress", () => {
    const entries: RawTournamentIndexEntry[] = [
      { name: "Big But Unfinished", date: null, source: "Limitless", players: 200, winner: "In Progress", slug: "a" },
      { name: "Medium Completed", date: null, source: "Limitless", players: 80, winner: "SomePlayer", slug: "b" },
      { name: "Small Completed", date: null, source: "Limitless", players: 20, winner: "OtherPlayer", slug: "c" },
    ];
    expect(pickCurrentTournament(entries)?.slug).toBe("b");
  });

  it("returns null when every tournament is still in progress", () => {
    const entries: RawTournamentIndexEntry[] = [
      { name: "A", date: null, source: "Limitless", players: 50, winner: "In progress", slug: "a" },
    ];
    expect(pickCurrentTournament(entries)).toBeNull();
  });
});

function makeRaw(overrides: Partial<RawTournamentUsageData> = {}): RawTournamentUsageData {
  return {
    fetchedAt: "2026-12-09T12:00:00.000Z",
    slug: "test-tournament",
    tournamentName: "Test Tournament",
    source: "Limitless",
    date: "Dec 9, 2026",
    playerCount: 2,
    publishedTeamCount: 2,
    sourceUrl: "https://www.pikalytics.com/ai/tournaments/limitless/test-tournament",
    rankedPokemon: [
      { rank: 1, pokemonName: "Rillaboom", usagePercent: 70, aiUrl: "https://example.com/rillaboom" },
      { rank: 2, pokemonName: "Ninetales-Alola", usagePercent: 10, aiUrl: "https://example.com/ninetales-alola" },
    ],
    teams: [
      { rank: 1, player: "PlayerOne", record: "5-0", pokemonNames: ["Rillaboom", "Ninetales-Alola", "Heatran"] },
    ],
    pokemonDetails: {
      Rillaboom: {
        pokemonName: "Rillaboom",
        moveUsage: [{ name: "Grassy Glide", percent: 98.6 }],
        abilityUsage: [{ name: "Grassy Surge", percent: 100 }],
        itemUsage: [{ name: "Assault Vest", percent: 80 }],
        teammateUsage: [{ name: "Heatran", percent: 50 }],
      },
      "Ninetales-Alola": {
        pokemonName: "Ninetales-Alola",
        moveUsage: [],
        abilityUsage: [],
        itemUsage: [],
        teammateUsage: [],
      },
    },
    ...overrides,
  };
}

describe("buildTournamentUsageSnapshotFromRaw", () => {
  it("maps a mappable Pokemon's entry and drops an unmappable one", () => {
    const { snapshot, droppedPokemon } = buildTournamentUsageSnapshotFromRaw(makeRaw());
    expect(() => TournamentUsageSnapshotSchema.parse(snapshot)).not.toThrow();
    expect(snapshot.entries).toHaveLength(1);
    expect(snapshot.entries[0]!.pokemonId).toBe("rillaboom");
    expect(snapshot.entries[0]!.usagePercent).toBe(70);
    expect(snapshot.entries[0]!.teammateUsage).toEqual([{ id: "heatran", percent: 50 }]);
    expect(droppedPokemon).toContain("Ninetales-Alola");
  });

  it("keeps a published team's mappable Pokemon while dropping the unmappable one, rather than dropping the whole team", () => {
    const { snapshot } = buildTournamentUsageSnapshotFromRaw(makeRaw());
    expect(snapshot.publishedTeams).toHaveLength(1);
    expect(snapshot.publishedTeams[0]!.pokemonIds).toEqual(["rillaboom", "heatran"]);
  });
});
