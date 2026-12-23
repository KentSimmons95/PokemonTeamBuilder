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
import { useEffect, useState } from "react";
import { AppShell } from "../src/components/AppShell";
import { CalculatorBody } from "../src/components/CalculatorBody";
import { CategoryBadge } from "../src/components/CategoryBadge";
import { ChipRow } from "../src/components/ChipRow";
import { Dropdown } from "../src/components/Dropdown";
import { EMPTY_MANUAL_POKEMON_BUILD, ManualPokemonFields, type ManualPokemonBuild } from "../src/components/ManualPokemonFields";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { resolveTeamMemberEntry, TeamMemberSourcePicker } from "../src/components/TeamMemberSourcePicker";
import { MOVE_TYPE_GROUP_ORDER } from "../src/constants/moveTypeOrder";
import { POKEMON_ARTWORK_SPRITES } from "../src/constants/sprites";
import { TYPE_ICON_SPRITES } from "../src/constants/typeIcons";
import { applyHpPercent, buildCombatant, getDamage, getExplanation, getRolls } from "../src/state/damageCalculator";
import { ABILITIES_BY_ID, FORMS_BY_ID, FORMS_BY_POKEMON_ID, LEARNSETS_BY_FORM_ID, MOVES, MOVES_BY_ID } from "../src/state/lookups";
import { useMetaPresets, useTopLadderPreset } from "../src/state/metaPresets";
import { useTeams } from "../src/state/teamsContext";

const header = (
  <ScreenHeader
    title="Calculator"
    backgroundImage={require("../assets/headers/calculator-lake.webp")}
    pokemonOverlay={POKEMON_ARTWORK_SPRITES["blastoise"]}
  />
);

const EMPTY_STAT_ALLOCATION = { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 };

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// TEMPORARY DEV DEFAULT - remove once manual testing of this screen is
// done. Pre-populates the attacker with a real build (Azumarill/Huge Power)
// instead of blank fields, so there's something to look at on open without
// picking a Pokémon on each reload. Not meant to ship as the real
// first-open experience. The defender no longer has an equivalent fixed
// default - see useTopLadderPreset below.
const DEV_DEFAULT_ATTACKER: ManualPokemonBuild = {
  pokemonId: "azumarill",
  formId: "azumarill-base",
  abilityId: "huge-power",
  itemId: null,
  alignmentId: "hardy",
  statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
};
const DEV_DEFAULT_ATTACKER_MOVE_ID = "play-rough";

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
  // Defaults to the ladder's #1-ranked Pokémon with its own most common
  // build - a real current meta threat rather than a fixed hardcoded
  // Pokémon, so this tracks meta shifts across sessions automatically (see
  // useTopLadderPreset's own doc comment for why this is a one-time mount
  // default, not a value that keeps updating while the screen stays open).
  const topLadderPreset = useTopLadderPreset();
  const [defenderBuild, setDefenderBuild] = useState<ManualPokemonBuild>(
    () => topLadderPreset?.build ?? EMPTY_MANUAL_POKEMON_BUILD,
  );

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
  const [attackerPresetId, setAttackerPresetId] = useState<string | null>(null);
  const [defenderPresetId, setDefenderPresetId] = useState<string | null>(() => topLadderPreset?.id ?? null);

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

  // Same "this session only" contract as the Stat Points override above,
  // for Held Item - `undefined` means "no override, show the real item"
  // (distinct from `null`, a legitimate "no item equipped" real value).
  const [attackerItemOverride, setAttackerItemOverride] = useState<string | null | undefined>(undefined);
  const [defenderItemOverride, setDefenderItemOverride] = useState<string | null | undefined>(undefined);
  useEffect(() => setAttackerItemOverride(undefined), [attackerTeamId, attackerTeamMemberIndex]);
  useEffect(() => setDefenderItemOverride(undefined), [defenderTeamId, defenderTeamMemberIndex]);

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

  // Inverts attacker/defender - stateless, so the old attacker's moveId
  // isn't carried over (it belongs to the old attacker's species); the new
  // attacker gets the first move of its own moveset/learnset instead. Stat
  // and item overrides reset rather than attempt to carry across the role
  // swap.
  const handleSwapAttackerDefender = () => {
    const newAttackerSourceMode = defenderSourceMode;
    const newAttackerBuild = defenderBuild;
    const newAttackerTeamId = defenderTeamId;
    const newAttackerTeamMemberIndex = defenderTeamMemberIndex;
    const newAttackerPresetId = defenderPresetId;

    const newDefenderSourceMode = attackerSourceMode;
    const newDefenderBuild = attackerBuild;
    const newDefenderTeamId = attackerTeamId;
    const newDefenderTeamMemberIndex = attackerTeamMemberIndex;
    const newDefenderPresetId = attackerPresetId;

    const newAttackerMoveId =
      newAttackerSourceMode === "team"
        ? (resolveTeamMemberEntry(teams, newAttackerTeamId, newAttackerTeamMemberIndex, true)?.member.moveIds[0] ?? null)
        : (() => {
            const form = newAttackerBuild.formId ? FORMS_BY_ID[newAttackerBuild.formId] : undefined;
            return (form ? LEARNSETS_BY_FORM_ID[form.id]?.moveIds[0] : undefined) ?? null;
          })();

    setAttackerSourceMode(newAttackerSourceMode);
    setAttackerBuild(newAttackerBuild);
    setAttackerTeamId(newAttackerTeamId);
    setAttackerTeamMemberIndex(newAttackerTeamMemberIndex);
    setAttackerPresetId(newAttackerPresetId);
    setAttackerMoveId(newAttackerMoveId);

    setDefenderSourceMode(newDefenderSourceMode);
    setDefenderBuild(newDefenderBuild);
    setDefenderTeamId(newDefenderTeamId);
    setDefenderTeamMemberIndex(newDefenderTeamMemberIndex);
    setDefenderPresetId(newDefenderPresetId);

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

  const attackerBattleStateInput = { abilityActive: attackerAbilityActive, disguiseIntact: attackerDisguiseIntact };
  const defenderBattleStateInput = {
    abilityActive: defenderAbilityActive,
    disguiseIntact: defenderDisguiseIntact,
    hasSubstitute: defenderHasSubstitute,
    allyAbility: defenderAllyHasFriendGuard ? ABILITIES_BY_ID["friend-guard"] : undefined,
  };

  const attackerCombatantBase =
    attackerSourceMode === "team"
      ? attackerTeamEntry
        ? buildCombatant(
            attackerTeamEntry.form,
            attackerTeamEntry.member.abilityId,
            attackerStatOverride ?? attackerTeamEntry.member.statAllocation,
            attackerTeamEntry.member.statAlignmentId,
            attackerItemOverride !== undefined ? attackerItemOverride : attackerTeamEntry.member.itemId,
            attackerStages,
            attackerBattleStateInput,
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
            attackerBattleStateInput,
          )
        : null;
  const attackerCombatant = attackerCombatantBase ? applyHpPercent(attackerCombatantBase, attackerHpPercent) : null;

  const defenderCombatantBase =
    defenderSourceMode === "team"
      ? defenderTeamEntry
        ? buildCombatant(
            defenderTeamEntry.form,
            defenderTeamEntry.member.abilityId,
            defenderStatOverride ?? defenderTeamEntry.member.statAllocation,
            defenderTeamEntry.member.statAlignmentId,
            defenderItemOverride !== undefined ? defenderItemOverride : defenderTeamEntry.member.itemId,
            defenderStages,
            defenderBattleStateInput,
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
          itemOverride={attackerItemOverride}
          onItemOverrideChange={setAttackerItemOverride}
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
          itemOverride={defenderItemOverride}
          onItemOverrideChange={setDefenderItemOverride}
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
    <AppShell active="calculator" header={header}>
      <CalculatorBody
        onSwap={handleSwapAttackerDefender}
        reserveBottomSafeArea={false}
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
    </AppShell>
  );
}
