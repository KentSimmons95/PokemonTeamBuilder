import type { DamageRelevantStatKey, Terrain, Weather } from "@pokemon-champions/rules-engine";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { CalculatorCaveat } from "../src/components/CalculatorCaveat";
import { CategoryBadge } from "../src/components/CategoryBadge";
import { DamageResultCard } from "../src/components/DamageResultCard";
import { Dropdown } from "../src/components/Dropdown";
import { FieldConditionsCard } from "../src/components/FieldConditionsCard";
import { EMPTY_MANUAL_POKEMON_BUILD, ManualPokemonFields, type ManualPokemonBuild } from "../src/components/ManualPokemonFields";
import {
  ATTACKER_STAGE_FIELDS,
  DEFENDER_STAGE_FIELDS,
  StatStageControls,
} from "../src/components/StatStageControls";
import { colors, radius } from "../src/constants/theme";
import { TYPE_COLORS } from "../src/constants/typeColors";
import { buildCombatant, getDamage } from "../src/state/damageCalculator";
import { FORMS_BY_ID, LEARNSETS_BY_FORM_ID, MOVES, MOVES_BY_ID } from "../src/state/lookups";

export default function StandaloneCalculatorScreen() {
  const [attackerBuild, setAttackerBuild] = useState<ManualPokemonBuild>(EMPTY_MANUAL_POKEMON_BUILD);
  const [attackerMoveId, setAttackerMoveId] = useState<string | null>(null);
  const [defenderBuild, setDefenderBuild] = useState<ManualPokemonBuild>(EMPTY_MANUAL_POKEMON_BUILD);

  const [weather, setWeather] = useState<Weather>("none");
  const [terrain, setTerrain] = useState<Terrain>("none");
  const [isCriticalHit, setIsCriticalHit] = useState(false);

  const [attackerStages, setAttackerStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});
  const [defenderStages, setDefenderStages] = useState<Partial<Record<DamageRelevantStatKey, number>>>({});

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
  const result =
    move && attackerCombatant && defenderCombatant
      ? getDamage(move, attackerCombatant, defenderCombatant, { weather, terrain, isCriticalHit })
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
