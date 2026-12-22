import {
  calculateKOChances,
  getAutoWeather,
  type DamageRelevantStatKey,
  type Screens,
  type Terrain,
  type Weather,
} from "@pokemon-champions/rules-engine";
import type { StatAllocation } from "@pokemon-champions/schemas";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { AppShell } from "../src/components/AppShell";
import { CalculatorBody } from "../src/components/CalculatorBody";
import { CategoryBadge } from "../src/components/CategoryBadge";
import { ChipRow } from "../src/components/ChipRow";
import { Dropdown } from "../src/components/Dropdown";
import { ManualPokemonFields, type ManualPokemonBuild } from "../src/components/ManualPokemonFields";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { resolveTeamMemberEntry, TeamMemberSourcePicker } from "../src/components/TeamMemberSourcePicker";
import { elementalColors, fontFamily } from "../src/constants/elementalTheme";
import { MOVE_TYPE_GROUP_ORDER } from "../src/constants/moveTypeOrder";
import { POKEMON_ARTWORK_SPRITES } from "../src/constants/sprites";
import { TYPE_COLORS } from "../src/constants/typeColors";
import { TYPE_ICON_SPRITES } from "../src/constants/typeIcons";
import { useLadderUsage } from "../src/state/ladderUsageContext";
import { buildCombatant, getDamage, getRolls } from "../src/state/damageCalculator";
import { FORMS_BY_ID, FORMS_BY_POKEMON_ID, LEARNSETS_BY_FORM_ID, MOVES, MOVES_BY_ID, POKEMON_BY_ID } from "../src/state/lookups";
import { useTeams } from "../src/state/teamsContext";
import { useTournamentUsage } from "../src/state/tournamentUsageContext";

const header = (
  <ScreenHeader
    title="Calculator"
    backgroundImage={require("../assets/headers/calculator-lake.webp")}
    pokemonOverlay={POKEMON_ARTWORK_SPRITES["azumarill"]}
  />
);

const EMPTY_STAT_ALLOCATION = { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 };

interface MetaPreset {
  id: string;
  group: "Ladder" | "Tournament";
  label: string;
  build: ManualPokemonBuild;
  moveId: string | null;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function topShareId(shares: ReadonlyArray<{ id: string; percent: number }>): string | undefined {
  return [...shares].sort((a, b) => b.percent - a.percent)[0]?.id;
}

// Top N by rank per source, not every entry - keeps the "Load popular
// build" picker a quick-pick list of what real players actually run,
// not a full re-listing of the Meta screens' entire snapshot.
const PRESET_COUNT_PER_SOURCE = 20;

function useMetaPresets(): MetaPreset[] {
  const { snapshot: ladderSnapshot } = useLadderUsage();
  const { snapshot: tournamentSnapshot } = useTournamentUsage();

  const ladderPresets: MetaPreset[] = [...ladderSnapshot.entries]
    .sort((a, b) => a.usageRank - b.usageRank)
    .slice(0, PRESET_COUNT_PER_SOURCE)
    .map((entry) => {
      const pokemonName = POKEMON_BY_ID[entry.pokemonId]?.name ?? entry.pokemonId;
      const firstForm = FORMS_BY_POKEMON_ID[entry.pokemonId]?.[0];
      const topPoints = [...entry.statPointsUsage].sort((a, b) => b.percent - a.percent)[0]?.points;
      return {
        id: `ladder:${entry.pokemonId}`,
        group: "Ladder" as const,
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
    });

  const tournamentPresets: MetaPreset[] = [...tournamentSnapshot.entries]
    .sort((a, b) => a.usageRank - b.usageRank)
    .slice(0, PRESET_COUNT_PER_SOURCE)
    .map((entry) => {
      const pokemonName = POKEMON_BY_ID[entry.pokemonId]?.name ?? entry.pokemonId;
      const firstForm = FORMS_BY_POKEMON_ID[entry.pokemonId]?.[0];
      return {
        id: `tournament:${entry.pokemonId}`,
        group: "Tournament" as const,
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
    });

  return [...ladderPresets, ...tournamentPresets];
}

// TEMPORARY DEV DEFAULT - remove once manual testing of this screen is
// done. Pre-populates the screen with a real matchup (Azumarill/Huge
// Power vs Snorlax) instead of blank fields, so there's something to
// look at on open without picking a Pokémon on each reload. Not meant to
// ship as the real first-open experience.
const DEV_DEFAULT_ATTACKER: ManualPokemonBuild = {
  pokemonId: "azumarill",
  formId: "azumarill-base",
  abilityId: "huge-power",
  itemId: null,
  alignmentId: "hardy",
  statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
};
const DEV_DEFAULT_ATTACKER_MOVE_ID = "play-rough";
const DEV_DEFAULT_DEFENDER: ManualPokemonBuild = {
  pokemonId: "snorlax",
  formId: "snorlax-base",
  abilityId: "thick-fat",
  itemId: null,
  alignmentId: "hardy",
  statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
};

// Builds a fresh, zeroed-out manual build for a Pokémon reached via the
// Pokédex's "Open Calculator" shortcut (?presetPokemonId=...) - deliberately
// not a meta preset (no usage data implied), just "start from this species."
function buildFromPokemonId(pokemonId: string): ManualPokemonBuild | null {
  const firstForm = FORMS_BY_POKEMON_ID[pokemonId]?.[0];
  if (!firstForm) return null;
  return {
    pokemonId,
    formId: firstForm.id,
    abilityId: firstForm.abilityIds[0] ?? null,
    itemId: null,
    alignmentId: "hardy",
    statAllocation: EMPTY_STAT_ALLOCATION,
  };
}

export default function StandaloneCalculatorScreen() {
  const router = useRouter();
  const { presetPokemonId } = useLocalSearchParams<{ presetPokemonId?: string }>();
  const [attackerBuild, setAttackerBuild] = useState<ManualPokemonBuild>(
    () => (presetPokemonId && buildFromPokemonId(presetPokemonId)) || DEV_DEFAULT_ATTACKER,
  );
  const [attackerMoveId, setAttackerMoveId] = useState<string | null>(() => {
    if (!presetPokemonId) return DEV_DEFAULT_ATTACKER_MOVE_ID;
    const form = FORMS_BY_POKEMON_ID[presetPokemonId]?.[0];
    const learnset = form ? LEARNSETS_BY_FORM_ID[form.id] : undefined;
    return learnset?.moveIds[0] ?? null;
  });
  const [defenderBuild, setDefenderBuild] = useState<ManualPokemonBuild>(DEV_DEFAULT_DEFENDER);

  const [weather, setWeather] = useState<Weather>("none");
  const [terrain, setTerrain] = useState<Terrain>("none");
  const [screens, setScreens] = useState<Screens>("none");
  const [isCriticalHit, setIsCriticalHit] = useState(false);
  const [isSpreadMove, setIsSpreadMove] = useState(false);
  const [isAttackerBurned, setIsAttackerBurned] = useState(false);

  const [attackerStages, setAttackerStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});
  const [defenderStages, setDefenderStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});
  const [metronomeUses, setMetronomeUses] = useState(1);
  const [attackerPresetId, setAttackerPresetId] = useState<string | null>(null);
  const [defenderPresetId, setDefenderPresetId] = useState<string | null>(null);
  const [headerCollapsed, setHeaderCollapsed] = useState(false);

  const [attackerSourceMode, setAttackerSourceMode] = useState<"build" | "team">("build");
  const [attackerTeamId, setAttackerTeamId] = useState<string | null>(null);
  const [attackerTeamMemberIndex, setAttackerTeamMemberIndex] = useState<number | null>(null);
  const [defenderSourceMode, setDefenderSourceMode] = useState<"build" | "team">("build");
  const [defenderTeamId, setDefenderTeamId] = useState<string | null>(null);
  const [defenderTeamMemberIndex, setDefenderTeamMemberIndex] = useState<number | null>(null);

  // Quick-experiment Stat Points override for a "My teams" source - lets the
  // user try a different spread without touching the saved team member.
  // Reset to "no override" (null, falls back to the real build) whenever the
  // selected team/member changes, so switching members doesn't carry over a
  // stale override from a previous Pokémon.
  const [attackerStatOverride, setAttackerStatOverride] = useState<StatAllocation | null>(null);
  const [defenderStatOverride, setDefenderStatOverride] = useState<StatAllocation | null>(null);
  useEffect(() => setAttackerStatOverride(null), [attackerTeamId, attackerTeamMemberIndex]);
  useEffect(() => setDefenderStatOverride(null), [defenderTeamId, defenderTeamMemberIndex]);

  const { teams } = useTeams();
  const metaPresets = useMetaPresets();

  const handleAttackerBuildChange = (next: ManualPokemonBuild) => {
    const formChanged = next.formId !== attackerBuild.formId;
    setAttackerBuild(next);
    if (formChanged) {
      const newLearnset = next.formId ? LEARNSETS_BY_FORM_ID[next.formId] : undefined;
      setAttackerMoveId(newLearnset?.moveIds[0] ?? null);
    }
  };

  const applyAttackerPreset = (presetId: string | null) => {
    setAttackerPresetId(presetId);
    const preset = metaPresets.find((p) => p.id === presetId);
    if (!preset) return;
    setAttackerBuild(preset.build);
    const learnset = preset.build.formId ? LEARNSETS_BY_FORM_ID[preset.build.formId] : undefined;
    setAttackerMoveId(preset.moveId && learnset?.moveIds.includes(preset.moveId) ? preset.moveId : learnset?.moveIds[0] ?? null);
  };

  const applyDefenderPreset = (presetId: string | null) => {
    setDefenderPresetId(presetId);
    const preset = metaPresets.find((p) => p.id === presetId);
    if (preset) setDefenderBuild(preset.build);
  };

  const attackerTeamEntry =
    attackerSourceMode === "team" ? resolveTeamMemberEntry(teams, attackerTeamId, attackerTeamMemberIndex, true) : null;
  const defenderTeamEntry =
    defenderSourceMode === "team" ? resolveTeamMemberEntry(teams, defenderTeamId, defenderTeamMemberIndex, false) : null;

  const attackerBuildForm = attackerBuild.formId ? FORMS_BY_ID[attackerBuild.formId] : undefined;
  const defenderBuildForm = defenderBuild.formId ? FORMS_BY_ID[defenderBuild.formId] : undefined;

  // Only the "build" source (meta preset / manual) needs a full-learnset
  // Move dropdown - "team" mode's move choice is restricted to the member's
  // own moveIds and rendered by TeamMemberSourcePicker itself.
  const learnset = attackerSourceMode === "build" && attackerBuildForm ? LEARNSETS_BY_FORM_ID[attackerBuildForm.id] : undefined;
  const learnableMoves = learnset ? MOVES.filter((m) => learnset.moveIds.includes(m.id)) : [];

  const attackerCombatant =
    attackerSourceMode === "team"
      ? attackerTeamEntry
        ? buildCombatant(
            attackerTeamEntry.form,
            attackerTeamEntry.member.abilityId,
            attackerStatOverride ?? attackerTeamEntry.member.statAllocation,
            attackerTeamEntry.member.statAlignmentId,
            attackerTeamEntry.member.itemId,
            attackerStages,
          )
        : null
      : attackerBuildForm
        ? buildCombatant(
            attackerBuildForm,
            attackerBuild.abilityId,
            attackerBuild.statAllocation,
            attackerBuild.alignmentId,
            attackerBuild.itemId,
            attackerStages,
          )
        : null;

  const defenderCombatant =
    defenderSourceMode === "team"
      ? defenderTeamEntry
        ? buildCombatant(
            defenderTeamEntry.form,
            defenderTeamEntry.member.abilityId,
            defenderStatOverride ?? defenderTeamEntry.member.statAllocation,
            defenderTeamEntry.member.statAlignmentId,
            defenderTeamEntry.member.itemId,
            defenderStages,
          )
        : null
      : defenderBuildForm
        ? buildCombatant(
            defenderBuildForm,
            defenderBuild.abilityId,
            defenderBuild.statAllocation,
            defenderBuild.alignmentId,
            defenderBuild.itemId,
            defenderStages,
          )
        : null;

  const move = attackerMoveId ? MOVES_BY_ID[attackerMoveId] : undefined;
  const isMetronomeHeld = attackerCombatant?.item?.id === "metronome";
  const metronomeBoostMultiplier = isMetronomeHeld ? 1 + Math.min(metronomeUses - 1, 5) * 0.2 : 1;
  const damageOptions = {
    weather,
    terrain,
    isCriticalHit,
    metronomeBoostMultiplier,
    screens,
    isSpreadMove,
    isAttackerBurned,
  };
  const result =
    move && attackerCombatant && defenderCombatant ? getDamage(move, attackerCombatant, defenderCombatant, damageOptions) : null;
  const rolls =
    move && attackerCombatant && defenderCombatant ? getRolls(move, attackerCombatant, defenderCombatant, damageOptions) : null;
  const koChance =
    rolls && defenderCombatant && result && result.typeEffectivenessMultiplier > 0
      ? calculateKOChances(rolls, defenderCombatant.stats.hp)
      : null;

  const weatherSuggestion =
    attackerCombatant?.ability && getAutoWeather(attackerCombatant.ability)
      ? { weather: getAutoWeather(attackerCombatant.ability)!, label: attackerCombatant.ability.name }
      : defenderCombatant?.ability && getAutoWeather(defenderCombatant.ability)
        ? { weather: getAutoWeather(defenderCombatant.ability)!, label: defenderCombatant.ability.name }
        : null;

  const attackerSource = (
    <>
      <ChipRow
        label="Source"
        options={[
          { id: "build", label: "Meta preset / manual" },
          { id: "team", label: "My teams" },
        ]}
        selectedId={attackerSourceMode}
        getId={(o) => o.id}
        getLabel={(o) => o.label}
        onSelect={(id) => setAttackerSourceMode((id as "build" | "team") ?? "build")}
      />
      {attackerSourceMode === "team" ? (
        <TeamMemberSourcePicker
          teamId={attackerTeamId}
          memberIndex={attackerTeamMemberIndex}
          onSelectTeam={setAttackerTeamId}
          onSelectMember={setAttackerTeamMemberIndex}
          requireMoves
          moveId={attackerMoveId}
          onMoveSelect={setAttackerMoveId}
          statOverride={attackerStatOverride}
          onStatOverrideChange={setAttackerStatOverride}
          computed={attackerCombatant?.stats ?? null}
        />
      ) : (
        <>
          <Dropdown
            label="Load popular build"
            options={metaPresets}
            selectedId={attackerPresetId}
            getId={(p) => p.id}
            getLabel={(p) => p.label}
            groupBy={(p) => p.group}
            groupOrder={["Ladder", "Tournament"]}
            allowNone
            noneLabel="Manual build"
            onSelect={applyAttackerPreset}
          />
          <ManualPokemonFields value={attackerBuild} onChange={handleAttackerBuildChange} />
          {attackerBuildForm && (
            <Dropdown
              label="Move"
              options={learnableMoves}
              selectedId={attackerMoveId}
              getId={(m) => m.id}
              getLabel={(m) => m.name}
              getAccentColor={(m) => TYPE_COLORS[m.type]}
              getIcon={(m) => TYPE_ICON_SPRITES[m.type]}
              groupBy={(m) => capitalize(m.type)}
              groupOrder={MOVE_TYPE_GROUP_ORDER}
              renderBadge={(m) => <CategoryBadge category={m.category} size="sm" />}
              onSelect={setAttackerMoveId}
            />
          )}
        </>
      )}
    </>
  );

  const defenderSource = (
    <>
      <ChipRow
        label="Source"
        options={[
          { id: "build", label: "Meta preset / manual" },
          { id: "team", label: "My teams" },
        ]}
        selectedId={defenderSourceMode}
        getId={(o) => o.id}
        getLabel={(o) => o.label}
        onSelect={(id) => setDefenderSourceMode((id as "build" | "team") ?? "build")}
      />
      {defenderSourceMode === "team" ? (
        <TeamMemberSourcePicker
          teamId={defenderTeamId}
          memberIndex={defenderTeamMemberIndex}
          onSelectTeam={setDefenderTeamId}
          onSelectMember={setDefenderTeamMemberIndex}
          statOverride={defenderStatOverride}
          onStatOverrideChange={setDefenderStatOverride}
          computed={defenderCombatant?.stats ?? null}
        />
      ) : (
        <>
          <Dropdown
            label="Load popular build"
            options={metaPresets}
            selectedId={defenderPresetId}
            getId={(p) => p.id}
            getLabel={(p) => p.label}
            groupBy={(p) => p.group}
            groupOrder={["Ladder", "Tournament"]}
            allowNone
            noneLabel="Manual build"
            onSelect={applyDefenderPreset}
          />
          <ManualPokemonFields value={defenderBuild} onChange={setDefenderBuild} />
        </>
      )}
    </>
  );

  return (
    <AppShell active="calculator" header={headerCollapsed ? undefined : header}>
      <CalculatorBody
        onScrollPastThreshold={setHeaderCollapsed}
        attackerSource={attackerSource}
        attackerStages={attackerStages}
        onAttackerStageChange={(key, value) => setAttackerStages((prev) => ({ ...prev, [key]: value }))}
        isMetronomeHeld={isMetronomeHeld}
        metronomeUses={metronomeUses}
        onMetronomeUsesSelect={(id) => setMetronomeUses(id ? Number(id) : 1)}
        defenderSource={defenderSource}
        defenderStages={defenderStages}
        onDefenderStageChange={(key, value) => setDefenderStages((prev) => ({ ...prev, [key]: value }))}
        weather={weather}
        onWeatherChange={setWeather}
        terrain={terrain}
        onTerrainChange={setTerrain}
        screens={screens}
        onScreensChange={setScreens}
        isCriticalHit={isCriticalHit}
        onCriticalHitChange={setIsCriticalHit}
        isSpreadMove={isSpreadMove}
        onSpreadMoveChange={setIsSpreadMove}
        isAttackerBurned={isAttackerBurned}
        onAttackerBurnedChange={setIsAttackerBurned}
        weatherSuggestion={weatherSuggestion}
        move={move}
        defenderReady={!!defenderCombatant}
        result={result}
        maxHp={defenderCombatant?.stats.hp}
        koChance={koChance}
        footer={
          <Pressable
            style={styles.mechanicsLink}
            onPress={() => router.push("/mechanics")}
            accessibilityRole="link"
            accessibilityLabel="Mechanics reference"
          >
            <Text style={styles.mechanicsLinkText}>Mechanics reference →</Text>
          </Pressable>
        }
      />
    </AppShell>
  );
}

// Fully converted to elementalColors (2026-12-12 UI feedback pass: "white
// Calculator panel -> apply the same dark theme as every other screen").
// ManualPokemonFields/StatStageControls/FieldConditionsCard/
// DamageResultCard/HpBar/CalculatorCaveat were converted alongside this
// screen - all of them are exclusively used by the two Calculator screens
// (confirmed by grep), so there's no remaining light-theme consumer to
// preserve, same precedent as NatureGrid/SpeedTierChart in ARCHITECTURE.md
// §60.
const styles = StyleSheet.create({
  mechanicsLink: { alignSelf: "flex-start", marginBottom: 8 },
  mechanicsLinkText: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
});
