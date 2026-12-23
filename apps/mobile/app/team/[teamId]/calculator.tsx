import {
  calculateKOChances,
  getAutoWeather,
  type DamageRelevantStatKey,
  type Screens,
  type StatusCondition,
  type Terrain,
  type Weather,
} from "@pokemon-champions/rules-engine";
import type { StatAllocation } from "@pokemon-champions/schemas";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { CalculatorBody } from "../../../src/components/CalculatorBody";
import { CategoryBadge } from "../../../src/components/CategoryBadge";
import { ChipRow } from "../../../src/components/ChipRow";
import { Dropdown } from "../../../src/components/Dropdown";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { EMPTY_MANUAL_POKEMON_BUILD, ManualPokemonFields } from "../../../src/components/ManualPokemonFields";
import { TeamMemberSourcePicker } from "../../../src/components/TeamMemberSourcePicker";
import { elementalColors } from "../../../src/constants/elementalTheme";
import { MOVE_TYPE_GROUP_ORDER } from "../../../src/constants/moveTypeOrder";
import { TYPE_ICON_SPRITES } from "../../../src/constants/typeIcons";
import { applyHpPercent, buildCombatant, getDamage, getExplanation, getRolls } from "../../../src/state/damageCalculator";
import { ABILITIES_BY_ID, FORMS_BY_ID, LEARNSETS_BY_FORM_ID, MOVES, MOVES_BY_ID } from "../../../src/state/lookups";
import { useTopLadderPreset } from "../../../src/state/metaPresets";
import { useTeams } from "../../../src/state/teamsContext";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function DamageCalculatorScreen() {
  const { teamId, attackerIndex: attackerIndexParam } = useLocalSearchParams<{ teamId: string; attackerIndex?: string }>();
  const { getTeam, isLoading } = useTeams();
  const team = getTeam(teamId);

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

  // Defender defaults to "manual" seeded with the ladder's #1-ranked
  // Pokémon's own most common build - a real current meta threat to test
  // this team's attacker against, rather than another of the team's own
  // members (see useTopLadderPreset's doc comment for why this is a
  // one-time mount default). The user can still switch back to "Another
  // team member" via the existing ChipRow below at any time.
  const topLadderPreset = useTopLadderPreset();
  const [defenderMode, setDefenderMode] = useState<"team" | "manual">("manual");
  const [defenderIndex, setDefenderIndex] = useState<number | null>(null);

  const [manualBuild, setManualBuild] = useState(() => topLadderPreset?.build ?? EMPTY_MANUAL_POKEMON_BUILD);

  const didInitFromTeam = useRef(false);
  useEffect(() => {
    if (didInitFromTeam.current || isLoading) return;
    didInitFromTeam.current = true;
    const requestedIndex = attackerIndexParam !== undefined ? Number(attackerIndexParam) : null;
    const defaultAttacker =
      (requestedIndex !== null && membersWithMoves.find((entry) => entry.index === requestedIndex)) ||
      membersWithMoves[0];
    if (defaultAttacker) {
      setAttackerMode("team");
      setAttackerIndex(defaultAttacker.index);
      setAttackerMoveId(defaultAttacker.member.moveIds[0] ?? null);
    }
  }, [isLoading, membersWithMoves, attackerIndexParam]);

  const [weather, setWeather] = useState<Weather>("none");
  const [terrain, setTerrain] = useState<Terrain>("none");
  const [screens, setScreens] = useState<Screens>("none");
  const [isCriticalHit, setIsCriticalHit] = useState(false);
  const [isSpreadMove, setIsSpreadMove] = useState(false);
  const [attackerStatus, setAttackerStatus] = useState<StatusCondition>("none");
  const [defenderStatus, setDefenderStatus] = useState<StatusCondition>("none");
  const [attackerFireBoostActive, setAttackerFireBoostActive] = useState(false);
  const [defenderHasSubstitute, setDefenderHasSubstitute] = useState(false);
  const [defenderAllyHasFriendGuard, setDefenderAllyHasFriendGuard] = useState(false);
  const [attackerHpPercent, setAttackerHpPercent] = useState(100);
  const [defenderHpPercent, setDefenderHpPercent] = useState(100);
  const [attackerAbilityActive, setAttackerAbilityActive] = useState(false);
  const [defenderAbilityActive, setDefenderAbilityActive] = useState(false);
  const [attackerDisguiseIntact, setAttackerDisguiseIntact] = useState(true);
  const [defenderDisguiseIntact, setDefenderDisguiseIntact] = useState(true);

  const [attackerStages, setAttackerStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});
  const [defenderStages, setDefenderStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});
  const [metronomeUses, setMetronomeUses] = useState(1);

  // Quick-experiment Stat Points override for "another team member" sources
  // - lets the user try a different spread without touching the saved team
  // member. Resets whenever the selected member changes.
  const [attackerStatOverride, setAttackerStatOverride] = useState<StatAllocation | null>(null);
  const [defenderStatOverride, setDefenderStatOverride] = useState<StatAllocation | null>(null);
  useEffect(() => setAttackerStatOverride(null), [attackerIndex]);
  useEffect(() => setDefenderStatOverride(null), [defenderIndex]);

  // Same "this session only" contract as the Stat Points override above,
  // for Held Item - `undefined` means "no override, show the real item"
  // (distinct from `null`, a legitimate "no item equipped" real value).
  const [attackerItemOverride, setAttackerItemOverride] = useState<string | null | undefined>(undefined);
  const [defenderItemOverride, setDefenderItemOverride] = useState<string | null | undefined>(undefined);
  useEffect(() => setAttackerItemOverride(undefined), [attackerIndex]);
  useEffect(() => setDefenderItemOverride(undefined), [defenderIndex]);

  // Inverts attacker/defender - stateless, so the old attacker's moveId
  // isn't carried over (it belongs to the old attacker's species); the new
  // attacker gets the first move of its own moveset/learnset instead. Stat
  // and item overrides reset rather than attempt to carry across the role
  // swap (their keyed stat fields differ between attacker/defender anyway -
  // see ATTACKER_STAGE_FIELDS/DEFENDER_STAGE_FIELDS).
  const handleSwapAttackerDefender = () => {
    const newAttackerMode = defenderMode;
    const newAttackerIndex = defenderIndex;
    const newManualAttackerBuild = manualBuild;

    const newDefenderMode = attackerMode;
    const newDefenderIndex = attackerIndex;
    const newManualBuild = manualAttackerBuild;

    const newAttackerMoveId =
      newAttackerMode === "team"
        ? (membersWithMoves.find((entry) => entry.index === newAttackerIndex)?.member.moveIds[0] ?? null)
        : (() => {
            const form = newManualAttackerBuild.formId ? FORMS_BY_ID[newManualAttackerBuild.formId] : undefined;
            return (form ? LEARNSETS_BY_FORM_ID[form.id]?.moveIds[0] : undefined) ?? null;
          })();

    setAttackerMode(newAttackerMode);
    setAttackerIndex(newAttackerIndex);
    setManualAttackerBuild(newManualAttackerBuild);
    setAttackerMoveId(newAttackerMoveId);

    setDefenderMode(newDefenderMode);
    setDefenderIndex(newDefenderIndex);
    setManualBuild(newManualBuild);

    setAttackerStages(defenderStages);
    setDefenderStages(attackerStages);
    setAttackerHpPercent(defenderHpPercent);
    setDefenderHpPercent(attackerHpPercent);
    setAttackerAbilityActive(defenderAbilityActive);
    setDefenderAbilityActive(attackerAbilityActive);
    setAttackerDisguiseIntact(defenderDisguiseIntact);
    setDefenderDisguiseIntact(attackerDisguiseIntact);
    setAttackerStatus(defenderStatus);
    setDefenderStatus(attackerStatus);
    setAttackerStatOverride(null);
    setDefenderStatOverride(null);
    setAttackerItemOverride(undefined);
    setDefenderItemOverride(undefined);
  };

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

  const attackerBattleStateInput = { abilityActive: attackerAbilityActive, disguiseIntact: attackerDisguiseIntact };
  const defenderBattleStateInput = {
    abilityActive: defenderAbilityActive,
    disguiseIntact: defenderDisguiseIntact,
    hasSubstitute: defenderHasSubstitute,
    allyAbility: defenderAllyHasFriendGuard ? ABILITIES_BY_ID["friend-guard"] : undefined,
  };

  const attackerForm = attackerMode === "team" ? attackerEntry?.form : manualAttackerForm;
  const attackerCombatantBase =
    attackerMode === "team"
      ? attackerEntry && attackerForm
        ? buildCombatant(
            attackerForm,
            attackerEntry.member.abilityId,
            attackerStatOverride ?? attackerEntry.member.statAllocation,
            attackerEntry.member.statAlignmentId,
            attackerItemOverride !== undefined ? attackerItemOverride : attackerEntry.member.itemId,
            attackerStages,
            attackerBattleStateInput,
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
            attackerBattleStateInput,
          )
        : null;
  const attackerCombatant = attackerCombatantBase ? applyHpPercent(attackerCombatantBase, attackerHpPercent) : null;

  const manualAttackerLearnset = manualAttackerBuild.formId ? LEARNSETS_BY_FORM_ID[manualAttackerBuild.formId] : undefined;
  const manualAttackerMoves = manualAttackerLearnset ? MOVES.filter((m) => manualAttackerLearnset.moveIds.includes(m.id)) : [];

  const teamDefenderEntry = defendableMembers.find((entry) => entry.index === defenderIndex);
  const defenderCombatantBase =
    defenderMode === "team"
      ? teamDefenderEntry?.form
        ? buildCombatant(
            teamDefenderEntry.form,
            teamDefenderEntry.member.abilityId,
            defenderStatOverride ?? teamDefenderEntry.member.statAllocation,
            teamDefenderEntry.member.statAlignmentId,
            defenderItemOverride !== undefined ? defenderItemOverride : teamDefenderEntry.member.itemId,
            defenderStages,
            defenderBattleStateInput,
          )
        : null
      : manualForm
        ? buildCombatant(
            manualForm,
            manualBuild.abilityId,
            manualBuild.statAllocation,
            manualBuild.alignmentId,
            manualBuild.itemId,
            defenderStages,
            defenderBattleStateInput,
          )
        : null;
  const defenderCombatant = defenderCombatantBase ? applyHpPercent(defenderCombatantBase, defenderHpPercent) : null;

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
    defenderStatus,
    attackerFireBoostActive,
    attackerStatus,
  };
  const result =
    move && attackerCombatant && defenderCombatant ? getDamage(move, attackerCombatant, defenderCombatant, damageOptions) : null;
  const rolls =
    move && attackerCombatant && defenderCombatant ? getRolls(move, attackerCombatant, defenderCombatant, damageOptions) : null;
  const koChance =
    rolls && defenderCombatant && result && result.typeEffectivenessMultiplier > 0
      ? calculateKOChances(rolls, defenderCombatant.stats.hp)
      : null;
  const explanation =
    move && attackerCombatant && defenderCombatant ? getExplanation(move, attackerCombatant, defenderCombatant, damageOptions) : null;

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
          { id: "team", label: "Another team member" },
          { id: "manual", label: "Manual build" },
        ]}
        selectedId={attackerMode}
        getId={(o) => o.id}
        getLabel={(o) => o.label}
        onSelect={(id) => setAttackerMode((id as "team" | "manual") ?? "team")}
      />

      {attackerMode === "team" ? (
        <TeamMemberSourcePicker
          teamId={teamId}
          memberIndex={attackerIndex}
          onSelectMember={setAttackerIndex}
          requireMoves
          moveId={attackerMoveId}
          onMoveSelect={setAttackerMoveId}
          statOverride={attackerStatOverride}
          onStatOverrideChange={setAttackerStatOverride}
          itemOverride={attackerItemOverride}
          onItemOverrideChange={setAttackerItemOverride}
          computed={attackerCombatant?.stats ?? null}
        />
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
          { id: "team", label: "Another team member" },
          { id: "manual", label: "Manual build" },
        ]}
        selectedId={defenderMode}
        getId={(o) => o.id}
        getLabel={(o) => o.label}
        onSelect={(id) => setDefenderMode((id as "team" | "manual") ?? "team")}
      />

      {defenderMode === "team" ? (
        <TeamMemberSourcePicker
          teamId={teamId}
          memberIndex={defenderIndex}
          onSelectMember={setDefenderIndex}
          statOverride={defenderStatOverride}
          onStatOverrideChange={setDefenderStatOverride}
          itemOverride={defenderItemOverride}
          onItemOverrideChange={setDefenderItemOverride}
          computed={defenderCombatant?.stats ?? null}
        />
      ) : (
        <ManualPokemonFields value={manualBuild} onChange={setManualBuild} />
      )}
    </>
  );

  return (
    <ResponsiveScreen maxWidth={760}>
      <CalculatorBody
        onSwap={handleSwapAttackerDefender}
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
        attackerStatus={attackerStatus}
        onAttackerStatusChange={setAttackerStatus}
        weatherSuggestion={weatherSuggestion}
        fieldBattleState={{
          defenderStatus,
          onDefenderStatusChange: setDefenderStatus,
          attackerFireBoostActive,
          onAttackerFireBoostActiveChange: setAttackerFireBoostActive,
          defenderHasSubstitute,
          onDefenderHasSubstituteChange: setDefenderHasSubstitute,
          defenderAllyHasFriendGuard,
          onDefenderAllyHasFriendGuardChange: setDefenderAllyHasFriendGuard,
        }}
        attackerBattleState={{
          ability: attackerCombatant?.ability,
          maxHp: attackerCombatant?.stats.hp,
          hpPercent: attackerHpPercent,
          onHpPercentChange: setAttackerHpPercent,
          abilityActive: attackerAbilityActive,
          onAbilityActiveChange: setAttackerAbilityActive,
          disguiseIntact: attackerDisguiseIntact,
          onDisguiseIntactChange: setAttackerDisguiseIntact,
        }}
        defenderBattleState={{
          ability: defenderCombatant?.ability,
          maxHp: defenderCombatant?.stats.hp,
          hpPercent: defenderHpPercent,
          onHpPercentChange: setDefenderHpPercent,
          abilityActive: defenderAbilityActive,
          onAbilityActiveChange: setDefenderAbilityActive,
          disguiseIntact: defenderDisguiseIntact,
          onDisguiseIntactChange: setDefenderDisguiseIntact,
        }}
        move={move}
        defenderReady={!!defenderCombatant}
        result={result}
        maxHp={defenderCombatant?.stats.hp}
        koChance={koChance}
        explanation={explanation}
      />
    </ResponsiveScreen>
  );
}

// Fully converted to elementalColors, same pass as the standalone
// Calculator (app/calculator.tsx) - see that file's styles comment.
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
});
