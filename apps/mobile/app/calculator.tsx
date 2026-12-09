import { getAutoWeather, type DamageRelevantStatKey, type Terrain, type Weather } from "@pokemon-champions/rules-engine";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { CalculatorCaveat } from "../src/components/CalculatorCaveat";
import { CategoryBadge } from "../src/components/CategoryBadge";
import { ChipRow } from "../src/components/ChipRow";
import { DamageResultCard } from "../src/components/DamageResultCard";
import { Dropdown } from "../src/components/Dropdown";
import { FieldConditionsCard } from "../src/components/FieldConditionsCard";
import { ManualPokemonFields, type ManualPokemonBuild } from "../src/components/ManualPokemonFields";
import {
  ATTACKER_STAGE_FIELDS,
  DEFENDER_STAGE_FIELDS,
  StatStageControls,
} from "../src/components/StatStageControls";
import { colors, radius } from "../src/constants/theme";
import { TYPE_COLORS } from "../src/constants/typeColors";
import { buildCombatant, getDamage } from "../src/state/damageCalculator";
import { FORMS_BY_ID, LEARNSETS_BY_FORM_ID, MOVES, MOVES_BY_ID } from "../src/state/lookups";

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

export default function StandaloneCalculatorScreen() {
  const [attackerBuild, setAttackerBuild] = useState<ManualPokemonBuild>(DEV_DEFAULT_ATTACKER);
  const [attackerMoveId, setAttackerMoveId] = useState<string | null>(DEV_DEFAULT_ATTACKER_MOVE_ID);
  const [defenderBuild, setDefenderBuild] = useState<ManualPokemonBuild>(DEV_DEFAULT_DEFENDER);

  const [weather, setWeather] = useState<Weather>("none");
  const [terrain, setTerrain] = useState<Terrain>("none");
  const [isCriticalHit, setIsCriticalHit] = useState(false);

  const [attackerStages, setAttackerStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});
  const [defenderStages, setDefenderStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});
  const [metronomeUses, setMetronomeUses] = useState(1);

  const handleAttackerBuildChange = (next: ManualPokemonBuild) => {
    const formChanged = next.formId !== attackerBuild.formId;
    setAttackerBuild(next);
    if (formChanged) {
      const newLearnset = next.formId ? LEARNSETS_BY_FORM_ID[next.formId] : undefined;
      setAttackerMoveId(newLearnset?.moveIds[0] ?? null);
    }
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
  const result =
    move && attackerCombatant && defenderCombatant
      ? getDamage(move, attackerCombatant, defenderCombatant, { weather, terrain, isCriticalHit, metronomeBoostMultiplier })
      : null;

  const weatherSuggestion =
    attackerCombatant?.ability && getAutoWeather(attackerCombatant.ability)
      ? { weather: getAutoWeather(attackerCombatant.ability)!, label: attackerCombatant.ability.name }
      : defenderCombatant?.ability && getAutoWeather(defenderCombatant.ability)
        ? { weather: getAutoWeather(defenderCombatant.ability)!, label: defenderCombatant.ability.name }
        : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Attacker</Text>
        <ManualPokemonFields value={attackerBuild} onChange={handleAttackerBuildChange} />
        {attackerForm && (
          <Dropdown
            label="Move"
            options={learnableMoves}
            selectedId={attackerMoveId}
            getId={(m) => m.id}
            getLabel={(m) => m.name}
            getAccentColor={(m) => TYPE_COLORS[m.type]}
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
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Defender</Text>
        <ManualPokemonFields value={defenderBuild} onChange={setDefenderBuild} />
        <StatStageControls
          title="Stat Stages"
          fields={DEFENDER_STAGE_FIELDS}
          stages={defenderStages}
          onChange={(key, value) => setDefenderStages((prev) => ({ ...prev, [key]: value }))}
        />
      </View>

      <FieldConditionsCard
        weather={weather}
        onWeatherChange={setWeather}
        terrain={terrain}
        onTerrainChange={setTerrain}
        isCriticalHit={isCriticalHit}
        onCriticalHitChange={setIsCriticalHit}
        weatherSuggestion={weatherSuggestion}
      />

      <DamageResultCard move={move} defenderReady={!!defenderCombatant} result={result} />

      <CalculatorCaveat />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: colors.textPrimary, marginBottom: 12 },
});
