import type { Terrain, Weather } from "@pokemon-champions/rules-engine";
import { MAX_TOTAL_STAT_POINTS } from "@pokemon-champions/rules-engine";
import type { StatAllocation, StatKey } from "@pokemon-champions/schemas";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CategoryBadge } from "../../../src/components/CategoryBadge";
import { ChipRow } from "../../../src/components/ChipRow";
import { Dropdown } from "../../../src/components/Dropdown";
import { NatureGrid } from "../../../src/components/NatureGrid";
import { TypeBadgeRow } from "../../../src/components/TypeBadge";
import { colors, effectivenessColors, radius } from "../../../src/constants/theme";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../../../src/constants/sprites";
import { TYPE_COLORS } from "../../../src/constants/typeColors";
import { buildCombatant, getDamage } from "../../../src/state/damageCalculator";
import {
  ABILITIES_BY_ID,
  FORMS_BY_ID,
  FORMS_BY_POKEMON_ID,
  MOVES_BY_ID,
  POKEMON,
  STAT_ALIGNMENTS,
} from "../../../src/state/lookups";
import { useTeams } from "../../../src/state/teamsContext";

const NEUTRAL_STAT_ALLOCATION: StatAllocation = {
  hp: 0,
  attack: 0,
  defense: 0,
  specialAttack: 0,
  specialDefense: 0,
  speed: 0,
};

const STAT_FIELDS: Array<{ key: StatKey; label: string }> = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "specialAttack", label: "Sp. Atk" },
  { key: "specialDefense", label: "Sp. Def" },
  { key: "speed", label: "Speed" },
];

const WEATHER_OPTIONS: Array<{ id: Weather; label: string }> = [
  { id: "none", label: "None" },
  { id: "sun", label: "Sun" },
  { id: "rain", label: "Rain" },
  { id: "sand", label: "Sandstorm" },
  { id: "snow", label: "Snow" },
];

const TERRAIN_OPTIONS: Array<{ id: Terrain; label: string }> = [
  { id: "none", label: "None" },
  { id: "electric", label: "Electric" },
  { id: "grass", label: "Grassy" },
  { id: "psychic", label: "Psychic" },
  { id: "misty", label: "Misty" },
];

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function effectivenessLabel(multiplier: number): string {
  if (multiplier === 0) return "Immune";
  if (multiplier >= 2) return `${multiplier}× (super effective)`;
  if (multiplier < 1) return `${multiplier}× (resisted)`;
  return "1× (neutral)";
}

function effectivenessColor(multiplier: number): string {
  if (multiplier === 0) return effectivenessColors.immune;
  if (multiplier >= 2) return effectivenessColors.weak;
  if (multiplier < 1) return effectivenessColors.resist;
  return colors.textSecondary;
}

export default function DamageCalculatorScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { getTeam } = useTeams();
  const team = getTeam(teamId);

  const membersWithMoves = useMemo(
    () =>
      (team?.members ?? [])
        .map((member, index) => ({ member, index, form: member.formId ? FORMS_BY_ID[member.formId] : undefined }))
        .filter((entry) => entry.form && entry.member.moveIds.length > 0),
    [team],
  );

  const [attackerIndex, setAttackerIndex] = useState<number | null>(membersWithMoves[0]?.index ?? null);
  const attackerEntry = membersWithMoves.find((entry) => entry.index === attackerIndex) ?? membersWithMoves[0];
  const [attackerMoveId, setAttackerMoveId] = useState<string | null>(attackerEntry?.member.moveIds[0] ?? null);

  const defendableMembers = useMemo(
    () => (team?.members ?? []).map((member, index) => ({ member, index, form: member.formId ? FORMS_BY_ID[member.formId] : undefined })).filter((entry) => entry.form),
    [team],
  );

  const [defenderMode, setDefenderMode] = useState<"team" | "manual">("team");
  const [defenderIndex, setDefenderIndex] = useState<number | null>(
    defendableMembers.find((entry) => entry.index !== attackerIndex)?.index ?? defendableMembers[0]?.index ?? null,
  );

  const [manualPokemonId, setManualPokemonId] = useState<string | null>(null);
  const [manualFormId, setManualFormId] = useState<string | null>(null);
  const [manualAbilityId, setManualAbilityId] = useState<string | null>(null);
  const [manualAlignmentId, setManualAlignmentId] = useState("hardy");
  const [manualStatAllocation, setManualStatAllocation] = useState<StatAllocation>(NEUTRAL_STAT_ALLOCATION);

  const [weather, setWeather] = useState<Weather>("none");
  const [terrain, setTerrain] = useState<Terrain>("none");
  const [isCriticalHit, setIsCriticalHit] = useState(false);

  if (!team) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
      </View>
    );
  }

  if (membersWithMoves.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Add a Pokémon with at least one move before using the damage calculator.</Text>
      </View>
    );
  }

  const selectManualPokemon = (pokemonId: string | null) => {
    setManualPokemonId(pokemonId);
    const firstForm = pokemonId ? FORMS_BY_POKEMON_ID[pokemonId]?.[0] : undefined;
    setManualFormId(firstForm?.id ?? null);
    setManualAbilityId(firstForm?.abilityIds[0] ?? null);
  };

  const manualForm = manualFormId ? FORMS_BY_ID[manualFormId] : undefined;
  const manualFormsForPokemon = manualPokemonId ? (FORMS_BY_POKEMON_ID[manualPokemonId] ?? []) : [];
  const manualStatTotal =
    manualStatAllocation.hp +
    manualStatAllocation.attack +
    manualStatAllocation.defense +
    manualStatAllocation.specialAttack +
    manualStatAllocation.specialDefense +
    manualStatAllocation.speed;

  const adjustManualStat = (key: StatKey, delta: number) => {
    setManualStatAllocation((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(32, prev[key] + delta)),
    }));
  };

  const attackerForm = attackerEntry?.form;
  const attackerCombatant =
    attackerEntry && attackerForm
      ? buildCombatant(attackerForm, attackerEntry.member.abilityId, attackerEntry.member.statAllocation, attackerEntry.member.statAlignmentId)
      : null;

  const teamDefenderEntry = defendableMembers.find((entry) => entry.index === defenderIndex);
  const defenderCombatant =
    defenderMode === "team"
      ? teamDefenderEntry?.form
        ? buildCombatant(
            teamDefenderEntry.form,
            teamDefenderEntry.member.abilityId,
            teamDefenderEntry.member.statAllocation,
            teamDefenderEntry.member.statAlignmentId,
          )
        : null
      : manualForm
        ? buildCombatant(manualForm, manualAbilityId, manualStatAllocation, manualAlignmentId)
        : null;

  const move = attackerMoveId ? MOVES_BY_ID[attackerMoveId] : undefined;
  const result =
    move && attackerCombatant && defenderCombatant
      ? getDamage(move, attackerCombatant, defenderCombatant, { weather, terrain, isCriticalHit })
      : null;

  const defenderArtwork = manualForm
    ? (MEGA_FORM_ARTWORK_SPRITES[manualForm.id] ?? POKEMON_ARTWORK_SPRITES[manualForm.pokemonId])
    : undefined;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Attacker</Text>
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
            renderBadge={(m) => <CategoryBadge category={m.category} size="sm" />}
            searchable={false}
            onSelect={setAttackerMoveId}
          />
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Defender</Text>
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
        ) : (
          <>
            {defenderArtwork && <Image source={defenderArtwork} style={styles.artwork} resizeMode="contain" />}
            <Dropdown
              label="Pokémon"
              options={POKEMON}
              selectedId={manualPokemonId}
              getId={(s) => s.id}
              getLabel={(s) => s.name}
              getIcon={(s) => POKEMON_ICON_SPRITES[s.id]}
              getAccentColor={(s) => TYPE_COLORS[FORMS_BY_POKEMON_ID[s.id]?.[0]?.types[0] ?? "normal"]}
              allowNone
              noneLabel="Pick a Pokémon"
              onSelect={selectManualPokemon}
            />
            {manualForm && (
              <>
                <TypeBadgeRow types={manualForm.types} style={styles.typeBadgeRow} />
                {manualFormsForPokemon.length > 1 && (
                  <Dropdown
                    label="Form"
                    options={manualFormsForPokemon}
                    selectedId={manualFormId}
                    getId={(f) => f.id}
                    getLabel={(f) => f.name}
                    getIcon={(f) => POKEMON_ICON_SPRITES[f.pokemonId]}
                    getAccentColor={(f) => TYPE_COLORS[f.types[0]]}
                    searchable={false}
                    onSelect={(formId) => {
                      setManualFormId(formId);
                      const newForm = formId ? FORMS_BY_ID[formId] : undefined;
                      setManualAbilityId(
                        manualAbilityId && newForm?.abilityIds.includes(manualAbilityId)
                          ? manualAbilityId
                          : (newForm?.abilityIds[0] ?? null),
                      );
                    }}
                  />
                )}
                <ChipRow
                  label="Ability"
                  options={manualForm.abilityIds.map((id) => ABILITIES_BY_ID[id])}
                  selectedId={manualAbilityId}
                  getId={(a) => a.id}
                  getLabel={(a) => a.name}
                  onSelect={(id) => setManualAbilityId(id)}
                />
                <NatureGrid
                  label="Stat Alignment"
                  alignments={STAT_ALIGNMENTS}
                  selectedId={manualAlignmentId}
                  onSelect={setManualAlignmentId}
                />
                <View style={styles.section}>
                  <View style={styles.statHeaderRow}>
                    <Text style={styles.label}>Stat Points</Text>
                    <Text style={[styles.statTotal, manualStatTotal > MAX_TOTAL_STAT_POINTS && styles.statTotalOver]}>
                      {manualStatTotal} / {MAX_TOTAL_STAT_POINTS}
                    </Text>
                  </View>
                  {STAT_FIELDS.map(({ key, label }) => (
                    <View key={key} style={styles.statRow}>
                      <Text style={styles.statLabel}>{label}</Text>
                      <Pressable style={styles.statButton} onPress={() => adjustManualStat(key, -1)}>
                        <Text style={styles.statButtonText}>−</Text>
                      </Pressable>
                      <Text style={styles.statValue}>{manualStatAllocation[key]}</Text>
                      <Pressable style={styles.statButton} onPress={() => adjustManualStat(key, 1)}>
                        <Text style={styles.statButtonText}>+</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              </>
            )}
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Field conditions</Text>
        <ChipRow
          label="Weather"
          options={WEATHER_OPTIONS}
          selectedId={weather}
          getId={(o) => o.id}
          getLabel={(o) => o.label}
          onSelect={(id) => setWeather((id as Weather) ?? "none")}
        />
        <ChipRow
          label="Terrain"
          options={TERRAIN_OPTIONS}
          selectedId={terrain}
          getId={(o) => o.id}
          getLabel={(o) => o.label}
          onSelect={(id) => setTerrain((id as Terrain) ?? "none")}
        />
        <Pressable
          style={[styles.toggle, isCriticalHit && styles.toggleActive]}
          onPress={() => setIsCriticalHit((v) => !v)}
        >
          <Text style={[styles.toggleText, isCriticalHit && styles.toggleTextActive]}>Critical hit</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Result</Text>
        {!move && <Text style={styles.note}>Pick an attacker with at least one move.</Text>}
        {move && !defenderCombatant && <Text style={styles.note}>Pick a defender to see the damage range.</Text>}
        {move && defenderCombatant && !result && (
          <Text style={styles.note}>{move.name} is a status move - it doesn't deal direct damage.</Text>
        )}
        {result && (
          <View style={styles.resultBox}>
            <Text style={styles.resultRange}>
              {result.minDamage} – {result.maxDamage} damage
            </Text>
            <Text style={styles.resultPercent}>
              {result.minPercent}% – {result.maxPercent}% of defender's HP
            </Text>
            <Text
              style={[styles.resultEffectiveness, { color: effectivenessColor(result.typeEffectivenessMultiplier) }]}
            >
              {capitalize(move?.type ?? "")}-type: {effectivenessLabel(result.typeEffectivenessMultiplier)}
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.caveat}>
        Manual-only calculator: no held-item modifiers, no stat-stage changes, no Adaptability-style power
        overrides (Scrappy's Ghost-immunity bypass and Sand Force's Sandstorm power boost are modeled), and the
        field-condition modifiers above are combined and rounded once rather than per-stage like the exact
        in-game algorithm - expect results within ~1 HP of a cartridge-accurate calculator, not bit-for-bit
        identical.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: colors.textPrimary, marginBottom: 12 },
  section: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "700", color: colors.textPrimary, marginBottom: 6 },
  note: { fontSize: 13, color: colors.textMuted },
  artwork: { width: 120, height: 120, alignSelf: "center", marginBottom: 8 },
  typeBadgeRow: { marginBottom: 12 },
  statHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statTotal: { fontSize: 13, fontWeight: "700", color: colors.success },
  statTotalOver: { color: colors.danger },
  statRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 4 },
  statLabel: { width: 70, fontSize: 13 },
  statButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  statButtonText: { fontSize: 16, fontWeight: "700" },
  statValue: { width: 28, textAlign: "center", fontSize: 14, fontWeight: "600" },
  toggle: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    marginBottom: 8,
  },
  toggleActive: { backgroundColor: colors.primary },
  toggleText: { fontSize: 13, fontWeight: "600", color: colors.textPrimary },
  toggleTextActive: { color: colors.onPrimary },
  resultBox: { padding: 16, borderRadius: radius.md, backgroundColor: colors.surfaceAlt, gap: 4, marginTop: 4 },
  resultRange: { fontSize: 18, fontWeight: "700", color: colors.textPrimary },
  resultPercent: { fontSize: 14, color: colors.textSecondary },
  resultEffectiveness: { fontSize: 13, fontWeight: "600", marginTop: 4 },
  caveat: { fontSize: 11, color: colors.textMuted, marginTop: 24 },
});
