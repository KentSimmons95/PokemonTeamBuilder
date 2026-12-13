import {
  calculateKOChances,
  getAutoWeather,
  type DamageRelevantStatKey,
  type Screens,
  type Terrain,
  type Weather,
} from "@pokemon-champions/rules-engine";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { AppShell, DESKTOP_BREAKPOINT } from "../src/components/AppShell";
import { CalculatorCaveat } from "../src/components/CalculatorCaveat";
import { CategoryBadge } from "../src/components/CategoryBadge";
import { ChipRow } from "../src/components/ChipRow";
import { DamageResultCard } from "../src/components/DamageResultCard";
import { Dropdown } from "../src/components/Dropdown";
import { FieldConditionsCard } from "../src/components/FieldConditionsCard";
import { ManualPokemonFields, type ManualPokemonBuild } from "../src/components/ManualPokemonFields";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { SectionCard } from "../src/components/SectionCard";
import { SegmentedControl } from "../src/components/SegmentedControl";
import {
  ATTACKER_STAGE_FIELDS,
  DEFENDER_STAGE_FIELDS,
  StatStageControls,
} from "../src/components/StatStageControls";
import { elementalColors, fontFamily, spacing } from "../src/constants/elementalTheme";
import { MOVE_TYPE_GROUP_ORDER } from "../src/constants/moveTypeOrder";
import { POKEMON_ARTWORK_SPRITES } from "../src/constants/sprites";
import { TYPE_COLORS } from "../src/constants/typeColors";
import { TYPE_ICON_SPRITES } from "../src/constants/typeIcons";
import { useLadderUsage } from "../src/state/ladderUsageContext";
import { buildCombatant, getDamage, getRolls } from "../src/state/damageCalculator";
import { FORMS_BY_ID, FORMS_BY_POKEMON_ID, LEARNSETS_BY_FORM_ID, MOVES, MOVES_BY_ID, POKEMON_BY_ID } from "../src/state/lookups";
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

const METRONOME_USE_OPTIONS: Array<{ id: number; label: string }> = [
  { id: 1, label: "1st (none)" },
  { id: 2, label: "2nd (+20%)" },
  { id: 3, label: "3rd (+40%)" },
  { id: 4, label: "4th (+60%)" },
  { id: 5, label: "5th (+80%)" },
  { id: 6, label: "6th+ (+100%)" },
];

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
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  const [activePane, setActivePane] = useState<"attacker" | "defender">("attacker");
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

  const attackerForm = attackerBuild.formId ? FORMS_BY_ID[attackerBuild.formId] : undefined;
  const defenderForm = defenderBuild.formId ? FORMS_BY_ID[defenderBuild.formId] : undefined;

  const learnset = attackerForm ? LEARNSETS_BY_FORM_ID[attackerForm.id] : undefined;
  const learnableMoves = learnset ? MOVES.filter((m) => learnset.moveIds.includes(m.id)) : [];

  const attackerCombatant = attackerForm
    ? buildCombatant(
        attackerForm,
        attackerBuild.abilityId,
        attackerBuild.statAllocation,
        attackerBuild.alignmentId,
        attackerBuild.itemId,
        attackerStages,
      )
    : null;

  const defenderCombatant = defenderForm
    ? buildCombatant(
        defenderForm,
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

  return (
    <AppShell active="calculator" header={header}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {!isDesktop && (
        <SegmentedControl
          options={[
            { id: "attacker", label: "Attacker" },
            { id: "defender", label: "Defender" },
          ]}
          selectedId={activePane}
          onSelect={setActivePane}
        />
      )}

      <View style={isDesktop && styles.desktopRow}>
        {(isDesktop || activePane === "attacker") && (
          <View style={isDesktop && styles.desktopPane}>
            <SectionCard title="Attacker">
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
              {attackerForm && (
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
              <StatStageControls
                title="Stat Stages"
                fields={ATTACKER_STAGE_FIELDS}
                stages={attackerStages}
                onChange={(key, value) => setAttackerStages((prev) => ({ ...prev, [key]: value }))}
              />
              {isMetronomeHeld && (
                <ChipRow
                  label="Metronome: times used in a row"
                  options={METRONOME_USE_OPTIONS}
                  selectedId={String(metronomeUses)}
                  getId={(o) => String(o.id)}
                  getLabel={(o) => o.label}
                  onSelect={(id) => setMetronomeUses(id ? Number(id) : 1)}
                />
              )}
            </SectionCard>
          </View>
        )}

        {(isDesktop || activePane === "defender") && (
          <View style={isDesktop && styles.desktopPane}>
            <SectionCard title="Defender">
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
              <StatStageControls
                title="Stat Stages"
                fields={DEFENDER_STAGE_FIELDS}
                stages={defenderStages}
                onChange={(key, value) => setDefenderStages((prev) => ({ ...prev, [key]: value }))}
              />
            </SectionCard>
          </View>
        )}
      </View>

      <FieldConditionsCard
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
      />

      <DamageResultCard
        move={move}
        defenderReady={!!defenderCombatant}
        result={result}
        maxHp={defenderCombatant?.stats.hp}
        koChance={koChance}
      />

      <Pressable
        style={styles.mechanicsLink}
        onPress={() => router.push("/mechanics")}
        accessibilityRole="link"
        accessibilityLabel="Mechanics reference"
      >
        <Text style={styles.mechanicsLinkText}>Mechanics reference →</Text>
      </Pressable>

      <CalculatorCaveat />
      </ScrollView>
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
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: 16, paddingBottom: 40 },
  desktopRow: { flexDirection: "row", gap: spacing.lg, alignItems: "flex-start" },
  desktopPane: { flex: 1 },
  mechanicsLink: { alignSelf: "flex-start", marginBottom: 8 },
  mechanicsLinkText: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
});
