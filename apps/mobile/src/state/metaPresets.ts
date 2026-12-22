// Shared "real usage data -> a loadable build" logic, extracted from
// app/calculator.tsx so both Calculator screens (standalone and
// team/[teamId]/calculator.tsx) can derive the same presets instead of
// duplicating the ladder/tournament -> ManualPokemonBuild mapping.
import type { LadderUsageEntry, TournamentPokemonEntry } from "@pokemon-champions/schemas";
import type { ManualPokemonBuild } from "../components/ManualPokemonFields";
import { FORMS_BY_POKEMON_ID, POKEMON_BY_ID } from "./lookups";
import { useLadderUsage } from "./ladderUsageContext";
import { useTournamentUsage } from "./tournamentUsageContext";

const EMPTY_STAT_ALLOCATION = { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 };

export interface MetaPreset {
  id: string;
  group: "Ladder" | "Tournament";
  label: string;
  build: ManualPokemonBuild;
  moveId: string | null;
}

function topShareId(shares: ReadonlyArray<{ id: string; percent: number }>): string | undefined {
  return [...shares].sort((a, b) => b.percent - a.percent)[0]?.id;
}

export function buildFromLadderEntry(entry: LadderUsageEntry): MetaPreset {
  const pokemonName = POKEMON_BY_ID[entry.pokemonId]?.name ?? entry.pokemonId;
  const firstForm = FORMS_BY_POKEMON_ID[entry.pokemonId]?.[0];
  const topPoints = [...entry.statPointsUsage].sort((a, b) => b.percent - a.percent)[0]?.points;
  return {
    id: `ladder:${entry.pokemonId}`,
    group: "Ladder",
    label: `#${entry.usageRank} ${pokemonName}`,
    moveId: topShareId(entry.moveUsage) ?? null,
    build: {
      pokemonId: entry.pokemonId,
      formId: firstForm?.id ?? null,
      abilityId: topShareId(entry.abilityUsage) ?? firstForm?.abilityIds[0] ?? null,
      itemId: topShareId(entry.itemUsage) ?? null,
      alignmentId: topShareId(entry.statAlignmentUsage) ?? "hardy",
      statAllocation: topPoints ?? EMPTY_STAT_ALLOCATION,
    },
  };
}

function buildFromTournamentEntry(entry: TournamentPokemonEntry): MetaPreset {
  const pokemonName = POKEMON_BY_ID[entry.pokemonId]?.name ?? entry.pokemonId;
  const firstForm = FORMS_BY_POKEMON_ID[entry.pokemonId]?.[0];
  return {
    id: `tournament:${entry.pokemonId}`,
    group: "Tournament",
    label: `#${entry.usageRank} ${pokemonName}`,
    moveId: topShareId(entry.moveUsage) ?? null,
    build: {
      pokemonId: entry.pokemonId,
      formId: firstForm?.id ?? null,
      abilityId: topShareId(entry.abilityUsage) ?? firstForm?.abilityIds[0] ?? null,
      itemId: topShareId(entry.itemUsage) ?? null,
      alignmentId: "hardy",
      statAllocation: EMPTY_STAT_ALLOCATION,
    },
  };
}

// Top N by rank per source, not every entry - keeps the "Load popular
// build" picker a quick-pick list of what real players actually run, not a
// full re-listing of the Meta screens' entire snapshot.
const PRESET_COUNT_PER_SOURCE = 20;

export function useMetaPresets(): MetaPreset[] {
  const { snapshot: ladderSnapshot } = useLadderUsage();
  const { snapshot: tournamentSnapshot } = useTournamentUsage();

  const ladderPresets = [...ladderSnapshot.entries]
    .sort((a, b) => a.usageRank - b.usageRank)
    .slice(0, PRESET_COUNT_PER_SOURCE)
    .map(buildFromLadderEntry);

  const tournamentPresets = [...tournamentSnapshot.entries]
    .sort((a, b) => a.usageRank - b.usageRank)
    .slice(0, PRESET_COUNT_PER_SOURCE)
    .map(buildFromTournamentEntry);

  return [...ladderPresets, ...tournamentPresets];
}

// The #1-ranked ladder Pokémon's most common build - used to default the
// Calculator's Defender to a real current meta threat instead of a fixed
// hardcoded Pokémon. `ladderSnapshot` already reflects whatever the latest
// cached/bundled usage data is by the time a screen mounts (see
// ladderUsageContext's own daily-refresh-on-launch logic), so this
// automatically tracks meta shifts across app sessions without any extra
// wiring here - it's read once at mount (see each Calculator screen's own
// lazy useState initializer), not kept live while the screen is open, so an
// in-session background refresh can't swap a build out from under a user
// mid-edit.
export function useTopLadderPreset(): MetaPreset | null {
  const { snapshot } = useLadderUsage();
  const top = [...snapshot.entries].sort((a, b) => a.usageRank - b.usageRank)[0];
  return top ? buildFromLadderEntry(top) : null;
}
