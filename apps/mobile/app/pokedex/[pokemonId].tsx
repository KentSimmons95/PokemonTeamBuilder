import { useLocalSearchParams } from "expo-router";
import { getEffectiveness } from "@pokemon-champions/rules-engine";
import { ALL_POKEMON_TYPES, type PokemonType, type StatKey } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { CategoryBadge } from "../../src/components/CategoryBadge";
import { ChipRow } from "../../src/components/ChipRow";
import { TypeBadgeRow } from "../../src/components/TypeBadge";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES } from "../../src/constants/sprites";
import { colors, effectivenessColors, radius } from "../../src/constants/theme";
import { TYPE_COLORS } from "../../src/constants/typeColors";
import {
  ABILITIES_BY_ID,
  FORMS_BY_ID,
  FORMS_BY_POKEMON_ID,
  LEARNSETS_BY_FORM_ID,
  MOVES_BY_ID,
  POKEMON_BY_ID,
  TYPE_CHART,
} from "../../src/state/lookups";

const STAT_FIELDS: Array<{ key: StatKey; label: string }> = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "specialAttack", label: "Sp. Atk" },
  { key: "specialDefense", label: "Sp. Def" },
  { key: "speed", label: "Speed" },
];

// Loose visual ceiling for the stat bars (Blissey's 255 HP is the real-game
// max) - not a game rule, just keeps every bar on-screen proportionally.
const STAT_BAR_MAX = 200;

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const TYPE_ABBREVIATION: Record<PokemonType, string> = Object.fromEntries(
  ALL_POKEMON_TYPES.map((t) => [t, capitalize(t)]),
) as Record<PokemonType, string>;

export default function PokedexDetailScreen() {
  const { pokemonId } = useLocalSearchParams<{ pokemonId: string }>();
  const pokemon = POKEMON_BY_ID[pokemonId];
  const forms = FORMS_BY_POKEMON_ID[pokemonId] ?? [];
  const [selectedFormId, setSelectedFormId] = useState<string | undefined>(forms[0]?.id);
  const form = FORMS_BY_ID[selectedFormId ?? ""] ?? forms[0];

  if (!pokemon || !form) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Pokémon not found.</Text>
      </View>
    );
  }

  const artwork = MEGA_FORM_ARTWORK_SPRITES[form.id] ?? POKEMON_ARTWORK_SPRITES[pokemon.id];
  const artworkIsFallback = form.isMega && !MEGA_FORM_ARTWORK_SPRITES[form.id];

  const learnset = LEARNSETS_BY_FORM_ID[form.id];
  const learnableMoves = (learnset?.moveIds ?? []).map((id) => MOVES_BY_ID[id]).filter((m) => !!m);
  const movesByType = new Map<string, typeof learnableMoves>();
  for (const move of learnableMoves) {
    const key = capitalize(move.type);
    const list = movesByType.get(key);
    if (list) list.push(move);
    else movesByType.set(key, [move]);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        {artwork && <Image source={artwork} style={styles.artwork} resizeMode="contain" />}
        <Text style={styles.dexNumber}>#{String(pokemon.dexNumber).padStart(3, "0")}</Text>
        <Text style={styles.name}>{form.name}</Text>
        <TypeBadgeRow types={form.types} />
        {artworkIsFallback && (
          <Text style={styles.note}>No distinct art found for this Mega form - showing the base Pokémon artwork instead.</Text>
        )}
      </View>

      {forms.length > 1 && (
        <ChipRow
          label="Form"
          options={forms}
          selectedId={form.id}
          getId={(f) => f.id}
          getLabel={(f) => f.name}
          onSelect={(id) => id && setSelectedFormId(id)}
          note="Base and Mega forms can have different stats/types/abilities."
        />
      )}

      <Text style={styles.sectionTitle}>Base stats</Text>
      <View style={styles.statsBlock}>
        {STAT_FIELDS.map(({ key, label }) => {
          const value = form.baseStats[key];
          const pct = Math.min(100, (value / STAT_BAR_MAX) * 100);
          return (
            <View key={key} style={styles.statRow}>
              <Text style={styles.statLabel}>{label}</Text>
              <Text style={styles.statValue}>{value}</Text>
              <View style={styles.statBarTrack}>
                <View style={[styles.statBarFill, { width: `${pct}%` }]} />
              </View>
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Abilities</Text>
      <View style={styles.chipsList}>
        {form.abilityIds.map((id) => (
          <Text key={id} style={styles.abilityText}>
            • {ABILITIES_BY_ID[id]?.name ?? id}
          </Text>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Type effectiveness (typing only, no ability modifiers)</Text>
      <View style={styles.effectivenessList}>
        {ALL_POKEMON_TYPES.map((attackingType) => {
          const multiplier = getEffectiveness(attackingType, form.types, TYPE_CHART);
          if (multiplier === 1) return null;
          return (
            <View key={attackingType} style={styles.effectivenessRow}>
              <View style={[styles.effectivenessSwatch, { backgroundColor: TYPE_COLORS[attackingType] }]} />
              <Text style={styles.effectivenessType}>{TYPE_ABBREVIATION[attackingType]}</Text>
              <Text
                style={[
                  styles.effectivenessMultiplier,
                  multiplier === 0
                    ? styles.multiplierImmune
                    : multiplier >= 2
                      ? styles.multiplierWeak
                      : styles.multiplierResist,
                ]}
              >
                {multiplier}×
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Learnset ({learnableMoves.length} moves)</Text>
      <Text style={styles.note}>
        Filtered to this Pokémon's verified Champions learnset - a representative subset, not guaranteed exhaustive
        (see ARCHITECTURE.md).
      </Text>
      {[...movesByType.entries()].map(([typeLabel, moves]) => (
        <View key={typeLabel} style={styles.moveGroup}>
          <Text style={[styles.moveGroupHeader, { color: TYPE_COLORS[moves[0].type] }]}>{typeLabel}</Text>
          {moves.map((move) => (
            <View key={move.id} style={styles.moveRow}>
              <View style={[styles.moveSwatch, { backgroundColor: TYPE_COLORS[move.type] }]} />
              <CategoryBadge category={move.category} size="sm" />
              <Text style={styles.moveName}>{move.name}</Text>
              <Text style={styles.moveMeta}>
                {move.power ?? "—"} / {move.accuracy ?? "—"} / {move.pp} PP
              </Text>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
  header: { marginBottom: 12, gap: 6 },
  artwork: { width: 180, height: 180, alignSelf: "center" },
  dexNumber: { fontSize: 12, color: colors.textMuted },
  name: { fontSize: 22, fontWeight: "700", color: colors.textPrimary },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: colors.textPrimary, marginTop: 20, marginBottom: 8 },
  note: { fontSize: 11, color: colors.textMuted, marginBottom: 8 },
  statsBlock: { gap: 8 },
  statRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  statLabel: { width: 60, fontSize: 13 },
  statValue: { width: 32, fontSize: 13, fontWeight: "600", textAlign: "right" },
  statBarTrack: { flex: 1, height: 8, borderRadius: radius.sm, backgroundColor: colors.border, overflow: "hidden" },
  statBarFill: { height: 8, borderRadius: radius.sm, backgroundColor: colors.primary },
  chipsList: { gap: 4 },
  abilityText: { fontSize: 14 },
  effectivenessList: { gap: 4 },
  effectivenessRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  effectivenessSwatch: { width: 10, height: 10, borderRadius: 5 },
  effectivenessType: { fontSize: 13, flex: 1 },
  effectivenessMultiplier: { fontSize: 13, fontWeight: "700", width: 40, textAlign: "right" },
  multiplierWeak: { color: effectivenessColors.weak },
  multiplierResist: { color: effectivenessColors.resist },
  multiplierImmune: { color: colors.textSecondary },
  moveGroup: { marginBottom: 10 },
  moveGroupHeader: { fontSize: 12, fontWeight: "700", textTransform: "uppercase", marginBottom: 4 },
  moveRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  moveSwatch: { width: 8, height: 8, borderRadius: 4 },
  moveName: { fontSize: 13, flex: 1 },
  moveMeta: { fontSize: 11, color: colors.textMuted },
});
