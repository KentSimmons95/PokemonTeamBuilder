import {
  calculateKOChances,
  getAutoWeather,
  type DamageRelevantStatKey,
  type Screens,
  type Terrain,
  type Weather,
} from "@pokemon-champions/rules-engine";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { DESKTOP_BREAKPOINT } from "../../../src/components/AppShell";
import { CalculatorCaveat } from "../../../src/components/CalculatorCaveat";
import { CategoryBadge } from "../../../src/components/CategoryBadge";
import { ChipRow } from "../../../src/components/ChipRow";
import { DamageResultCard } from "../../../src/components/DamageResultCard";
import { Dropdown } from "../../../src/components/Dropdown";
import { FieldConditionsCard } from "../../../src/components/FieldConditionsCard";
import { PokemonHeroCard } from "../../../src/components/PokemonHeroCard";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { SectionCard } from "../../../src/components/SectionCard";
import { SegmentedControl } from "../../../src/components/SegmentedControl";
import {
  ATTACKER_STAGE_FIELDS,
  DEFENDER_STAGE_FIELDS,
  StatStageControls,
} from "../../../src/components/StatStageControls";
import { EMPTY_MANUAL_POKEMON_BUILD, ManualPokemonFields } from "../../../src/components/ManualPokemonFields";
import { elementalColors, spacing } from "../../../src/constants/elementalTheme";
import { MOVE_TYPE_GROUP_ORDER } from "../../../src/constants/moveTypeOrder";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../../../src/constants/sprites";
import { TYPE_COLORS } from "../../../src/constants/typeColors";
import { TYPE_ICON_SPRITES } from "../../../src/constants/typeIcons";
import { buildCombatant, getDamage, getRolls } from "../../../src/state/damageCalculator";
import { FORMS_BY_ID, LEARNSETS_BY_FORM_ID, MOVES, MOVES_BY_ID, POKEMON_BY_ID } from "../../../src/state/lookups";
import { useTeams } from "../../../src/state/teamsContext";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const METRONOME_USE_OPTIONS: Array<{ id: number; label: string }> = [
  { id: 1, label: "1st (none)" },
  { id: 2, label: "2nd (+20%)" },
  { id: 3, label: "3rd (+40%)" },
  { id: 4, label: "4th (+60%)" },
  { id: 5, label: "5th (+80%)" },
  { id: 6, label: "6th+ (+100%)" },
];

export default function DamageCalculatorScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { getTeam, isLoading } = useTeams();
  const team = getTeam(teamId);
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  const [activePane, setActivePane] = useState<"attacker" | "defender">("attacker");

  const membersWithMoves = useMemo(
    () =>
      (team?.members ?? [])
        .map((member, index) => ({ member, index, form: member.formId ? FORMS_BY_ID[member.formId] : undefined }))
        .filter((entry) => entry.form && entry.member.moveIds.length > 0),
    [team],
  );

  // Can't resolve a default attacker/defender from useState's initial-value
  // argument - it only runs on the very first render, and on a cold load
  // TeamsProvider hasn't finished its async SQLite fetch yet (teams=[],
  // isLoading=true), so `team` is still undefined at that point. The
  // useEffect below re-runs the same default-selection logic once loading
  // actually finishes, instead of leaving these stuck at their empty-team
  // placeholder values forever.
  const [attackerMode, setAttackerMode] = useState<"team" | "manual">("manual");
  const [attackerIndex, setAttackerIndex] = useState<number | null>(null);
  const attackerEntry = membersWithMoves.find((entry) => entry.index === attackerIndex) ?? membersWithMoves[0];
  const [attackerMoveId, setAttackerMoveId] = useState<string | null>(null);
  const [manualAttackerBuild, setManualAttackerBuild] = useState(EMPTY_MANUAL_POKEMON_BUILD);

  const handleManualAttackerChange = (next: typeof manualAttackerBuild) => {
    const formChanged = next.formId !== manualAttackerBuild.formId;
    setManualAttackerBuild(next);
    if (formChanged) {
      const newLearnset = next.formId ? LEARNSETS_BY_FORM_ID[next.formId] : undefined;
      setAttackerMoveId(newLearnset?.moveIds[0] ?? null);
    }
  };

  const defendableMembers = useMemo(
    () => (team?.members ?? []).map((member, index) => ({ member, index, form: member.formId ? FORMS_BY_ID[member.formId] : undefined })).filter((entry) => entry.form),
    [team],
  );

  const [defenderMode, setDefenderMode] = useState<"team" | "manual">("team");
  const [defenderIndex, setDefenderIndex] = useState<number | null>(null);

  const [manualBuild, setManualBuild] = useState(EMPTY_MANUAL_POKEMON_BUILD);

  const didInitFromTeam = useRef(false);
  useEffect(() => {
    if (didInitFromTeam.current || isLoading) return;
    didInitFromTeam.current = true;
    const defaultAttacker = membersWithMoves[0];
    if (defaultAttacker) {
      setAttackerMode("team");
      setAttackerIndex(defaultAttacker.index);
      setAttackerMoveId(defaultAttacker.member.moveIds[0] ?? null);
    }
    const defaultDefender =
      defendableMembers.find((entry) => entry.index !== defaultAttacker?.index) ?? defendableMembers[0];
    if (defaultDefender) setDefenderIndex(defaultDefender.index);
  }, [isLoading, membersWithMoves, defendableMembers]);

  const [weather, setWeather] = useState<Weather>("none");
  const [terrain, setTerrain] = useState<Terrain>("none");
  const [screens, setScreens] = useState<Screens>("none");
  const [isCriticalHit, setIsCriticalHit] = useState(false);
  const [isSpreadMove, setIsSpreadMove] = useState(false);
  const [isAttackerBurned, setIsAttackerBurned] = useState(false);

  const [attackerStages, setAttackerStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});
  const [defenderStages, setDefenderStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});
  const [metronomeUses, setMetronomeUses] = useState(1);

  if (!team) {
    return (
      <ResponsiveScreen maxWidth={760}>
        <View style={styles.container}>
          <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const manualForm = manualBuild.formId ? FORMS_BY_ID[manualBuild.formId] : undefined;
  const manualAttackerForm = manualAttackerBuild.formId ? FORMS_BY_ID[manualAttackerBuild.formId] : undefined;

  const attackerForm = attackerMode === "team" ? attackerEntry?.form : manualAttackerForm;
  const attackerCombatant =
    attackerMode === "team"
      ? attackerEntry && attackerForm
        ? buildCombatant(
            attackerForm,
            attackerEntry.member.abilityId,
            attackerEntry.member.statAllocation,
            attackerEntry.member.statAlignmentId,
            attackerEntry.member.itemId,
            attackerStages,
          )
        : null
      : manualAttackerForm
        ? buildCombatant(
            manualAttackerForm,
            manualAttackerBuild.abilityId,
            manualAttackerBuild.statAllocation,
            manualAttackerBuild.alignmentId,
            manualAttackerBuild.itemId,
            attackerStages,
          )
        : null;

  const manualAttackerLearnset = manualAttackerBuild.formId ? LEARNSETS_BY_FORM_ID[manualAttackerBuild.formId] : undefined;
  const manualAttackerMoves = manualAttackerLearnset ? MOVES.filter((m) => manualAttackerLearnset.moveIds.includes(m.id)) : [];

  const teamDefenderEntry = defendableMembers.find((entry) => entry.index === defenderIndex);
  const defenderCombatant =
    defenderMode === "team"
      ? teamDefenderEntry?.form
        ? buildCombatant(
            teamDefenderEntry.form,
            teamDefenderEntry.member.abilityId,
            teamDefenderEntry.member.statAllocation,
            teamDefenderEntry.member.statAlignmentId,
            teamDefenderEntry.member.itemId,
            defenderStages,
          )
        : null
      : manualForm
        ? buildCombatant(manualForm, manualBuild.abilityId, manualBuild.statAllocation, manualBuild.alignmentId, manualBuild.itemId, defenderStages)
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
    <ResponsiveScreen maxWidth={760}>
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
              <ChipRow
                label="Source"
                options={[
                  { id: "team", label: "Another team member" },
                  { id: "manual", label: "Manual build" },
                ]}
                selectedId={attackerMode}
                getId={(o) => o.id}
                getLabel={(o) => o.label}
                onSelect={(id) => setAttackerMode((id as "team" | "manual") ?? "team")}
              />

              {attackerMode === "team" ? (
                <PokemonHeroCard
                  name={attackerEntry?.form?.name ?? null}
                  dexNumber={attackerEntry?.form ? POKEMON_BY_ID[attackerEntry.form.pokemonId]?.dexNumber : undefined}
                  types={attackerEntry?.form?.types}
                  artwork={
                    attackerEntry?.form
                      ? MEGA_FORM_ARTWORK_SPRITES[attackerEntry.form.id] ?? POKEMON_ARTWORK_SPRITES[attackerEntry.form.pokemonId]
                      : undefined
                  }
                >
                  <Dropdown
                    label="Pokémon"
                    options={membersWithMoves}
                    selectedId={attackerIndex !== null ? String(attackerIndex) : null}
                    getId={(entry) => String(entry.index)}
                    getLabel={(entry) => entry.form!.name}
                    getIcon={(entry) => POKEMON_ICON_SPRITES[entry.form!.pokemonId]}
                    getAccentColor={(entry) => TYPE_COLORS[entry.form!.types[0]]}
                    searchable={false}
                    onSelect={(id) => {
                      const index = id !== null ? Number(id) : null;
                      setAttackerIndex(index);
                      const entry = membersWithMoves.find((e) => e.index === index);
                      setAttackerMoveId(entry?.member.moveIds[0] ?? null);
                    }}
                  />
                  {attackerEntry && (
                    <Dropdown
                      label="Move"
                      options={attackerEntry.member.moveIds.map((id) => MOVES_BY_ID[id]).filter((m): m is NonNullable<typeof m> => !!m)}
                      selectedId={attackerMoveId}
                      getId={(m) => m.id}
                      getLabel={(m) => m.name}
                      getAccentColor={(m) => TYPE_COLORS[m.type]}
                      getIcon={(m) => TYPE_ICON_SPRITES[m.type]}
                      renderBadge={(m) => <CategoryBadge category={m.category} size="sm" />}
                      searchable={false}
                      onSelect={setAttackerMoveId}
                    />
                  )}
                </PokemonHeroCard>
              ) : (
                <>
                  <ManualPokemonFields value={manualAttackerBuild} onChange={handleManualAttackerChange} />
                  {manualAttackerForm && (
                    <Dropdown
                      label="Move"
                      options={manualAttackerMoves}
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
              <ChipRow
                label="Source"
                options={[
                  { id: "team", label: "Another team member" },
                  { id: "manual", label: "Manual build" },
                ]}
                selectedId={defenderMode}
                getId={(o) => o.id}
                getLabel={(o) => o.label}
                onSelect={(id) => setDefenderMode((id as "team" | "manual") ?? "team")}
              />

              {defenderMode === "team" ? (
                <PokemonHeroCard
                  name={teamDefenderEntry?.form?.name ?? null}
                  dexNumber={teamDefenderEntry?.form ? POKEMON_BY_ID[teamDefenderEntry.form.pokemonId]?.dexNumber : undefined}
                  types={teamDefenderEntry?.form?.types}
                  artwork={
                    teamDefenderEntry?.form
                      ? MEGA_FORM_ARTWORK_SPRITES[teamDefenderEntry.form.id] ?? POKEMON_ARTWORK_SPRITES[teamDefenderEntry.form.pokemonId]
                      : undefined
                  }
                >
                  <Dropdown
                    label="Pokémon"
                    options={defendableMembers}
                    selectedId={defenderIndex !== null ? String(defenderIndex) : null}
                    getId={(entry) => String(entry.index)}
                    getLabel={(entry) => entry.form!.name}
                    getIcon={(entry) => POKEMON_ICON_SPRITES[entry.form!.pokemonId]}
                    getAccentColor={(entry) => TYPE_COLORS[entry.form!.types[0]]}
                    searchable={false}
                    onSelect={(id) => setDefenderIndex(id !== null ? Number(id) : null)}
                  />
                </PokemonHeroCard>
              ) : (
                <ManualPokemonFields value={manualBuild} onChange={setManualBuild} />
              )}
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

      <CalculatorCaveat />
    </ScrollView>
    </ResponsiveScreen>
  );
}

// Fully converted to elementalColors, same pass as the standalone
// Calculator (app/calculator.tsx) - see that file's styles comment.
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: 16, paddingBottom: 40 },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  desktopRow: { flexDirection: "row", gap: spacing.lg, alignItems: "flex-start" },
  desktopPane: { flex: 1 },
});
