import { ALL_POKEMON_TYPES, type PokemonType } from "@pokemon-champions/schemas";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, effectivenessColors, radius } from "../../../src/constants/theme";
import { getTeamDefense, getTeamOffense, getTeamSpeedTiers } from "../../../src/state/analysis";
import { FORMS_BY_ID, MOVES_BY_ID } from "../../../src/state/lookups";
import { useTeams } from "../../../src/state/teamsContext";

const TYPE_ABBREVIATION: Record<PokemonType, string> = {
  normal: "NOR",
  fire: "FIR",
  water: "WAT",
  electric: "ELE",
  grass: "GRA",
  ice: "ICE",
  fighting: "FIG",
  poison: "POI",
  ground: "GRO",
  flying: "FLY",
  psychic: "PSY",
  bug: "BUG",
  rock: "ROC",
  ghost: "GHO",
  dragon: "DRA",
  dark: "DAR",
  steel: "STE",
  fairy: "FAI",
};

function cellStyle(multiplier: number) {
  if (multiplier >= 4) return styles.cell4x;
  if (multiplier >= 2) return styles.cell2x;
  if (multiplier === 0) return styles.cellImmune;
  if (multiplier <= 0.25) return styles.cell025x;
  if (multiplier <= 0.5) return styles.cell05x;
  return styles.cellNeutral;
}

function cellLabel(multiplier: number) {
  if (multiplier === 1) return "";
  if (multiplier === 0) return "0";
  return `${multiplier}×`;
}

export default function AnalysisScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { getTeam } = useTeams();
  const team = getTeam(teamId);
  const [trickRoom, setTrickRoom] = useState(false);
  const [tailwind, setTailwind] = useState(false);

  if (!team) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
      </View>
    );
  }

  const defense = getTeamDefense(team);
  const offense = getTeamOffense(team);
  const speedTiers = getTeamSpeedTiers(team, { trickRoom, tailwind });

  const teamWeaknesses = ALL_POKEMON_TYPES.filter(
    (type) => defense.filter((profile) => profile.effectivenessByAttackingType[type] >= 2).length >= 3,
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Defensive type matrix</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={styles.row}>
            <View style={[styles.labelCell, styles.headerCell]} />
            {ALL_POKEMON_TYPES.map((type) => (
              <View key={type} style={[styles.cell, styles.headerCell]}>
                <Text style={styles.headerCellText}>{TYPE_ABBREVIATION[type]}</Text>
              </View>
            ))}
          </View>
          {defense.map((profile) => (
            <View key={profile.memberIndex} style={styles.row}>
              <View style={styles.labelCell}>
                <Text style={styles.labelCellText} numberOfLines={1}>
                  {(profile.formId && FORMS_BY_ID[profile.formId]?.name) || "Empty slot"}
                </Text>
              </View>
              {ALL_POKEMON_TYPES.map((type) => {
                const multiplier = profile.effectivenessByAttackingType[type];
                return (
                  <View key={type} style={[styles.cell, cellStyle(multiplier)]}>
                    <Text style={styles.cellText}>{cellLabel(multiplier)}</Text>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
      {teamWeaknesses.length > 0 && (
        <Text style={styles.summaryText}>
          Team weak to (3+ members, 2×+): {teamWeaknesses.map((type) => TYPE_ABBREVIATION[type]).join(", ")}
        </Text>
      )}

      <Text style={styles.sectionTitle}>Offensive coverage</Text>
      <View style={styles.coverageList}>
        {offense.map((entry) => (
          <View key={entry.defendingType} style={styles.coverageRow}>
            <Text style={styles.coverageType}>{TYPE_ABBREVIATION[entry.defendingType]}</Text>
            <Text style={[styles.coverageMultiplier, cellStyle(entry.bestMultiplier)]}>
              {entry.bestMultiplier}×
            </Text>
            <Text style={styles.coverageSources} numberOfLines={1}>
              {entry.achievedBy
                .map(
                  (source) =>
                    `${FORMS_BY_ID[team.members[source.memberIndex]?.formId ?? ""]?.name ?? "?"} (${
                      MOVES_BY_ID[source.moveId]?.name ?? source.moveId
                    })`,
                )
                .join(", ") || "No coverage"}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Speed tiers</Text>
      <View style={styles.toggleRow}>
        <Pressable
          style={[styles.toggle, trickRoom && styles.toggleActive]}
          onPress={() => setTrickRoom((v) => !v)}
        >
          <Text style={[styles.toggleText, trickRoom && styles.toggleTextActive]}>Trick Room</Text>
        </Pressable>
        <Pressable style={[styles.toggle, tailwind && styles.toggleActive]} onPress={() => setTailwind((v) => !v)}>
          <Text style={[styles.toggleText, tailwind && styles.toggleTextActive]}>Tailwind</Text>
        </Pressable>
      </View>
      <View style={styles.speedList}>
        {speedTiers.map((entry, rank) => (
          <View key={entry.memberIndex} style={styles.speedRow}>
            <Text style={styles.speedRank}>{rank + 1}</Text>
            <Text style={styles.speedName}>{(entry.formId && FORMS_BY_ID[entry.formId]?.name) || "Empty slot"}</Text>
            <Text style={styles.speedValue}>{entry.speed}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.caveat}>
        Defensive matrix applies the member's chosen ability's modeled type-immunity/resistance/weakness effects (16
        abilities so far), but no held-item modifiers yet. Offensive coverage also applies each attacker's own
        ability where modeled (e.g. Scrappy's Ghost-immunity bypass) and is evaluated per single defending type, not
        every dual-type combination.
      </Text>
    </ScrollView>
  );
}

const CELL_SIZE = 40;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 8 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
  sectionTitle: { fontSize: 15, fontWeight: "700", marginTop: 16, marginBottom: 8 },
  row: { flexDirection: "row" },
  labelCell: { width: 90, padding: 6, justifyContent: "center" },
  labelCellText: { fontSize: 11, fontWeight: "600" },
  headerCell: { backgroundColor: colors.surfaceSubtle },
  headerCellText: { fontSize: 10, fontWeight: "700", color: colors.textSecondary, textAlign: "center" },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  cellText: { fontSize: 11, fontWeight: "600" },
  cellNeutral: { backgroundColor: colors.background },
  cell2x: { backgroundColor: effectivenessColors.weak2x },
  cell4x: { backgroundColor: effectivenessColors.weak4x },
  cell05x: { backgroundColor: effectivenessColors.resist05x },
  cell025x: { backgroundColor: effectivenessColors.resist025x },
  cellImmune: { backgroundColor: effectivenessColors.immune },
  summaryText: { fontSize: 12, color: colors.danger, marginTop: 8 },
  coverageList: { gap: 4 },
  coverageRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  coverageType: { width: 32, fontSize: 11, fontWeight: "700", color: colors.textSecondary },
  coverageMultiplier: { width: 32, fontSize: 12, fontWeight: "700", textAlign: "center", borderRadius: 6 },
  coverageSources: { flex: 1, fontSize: 11, color: colors.textSecondary },
  toggleRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  toggle: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.md, backgroundColor: colors.surface },
  toggleActive: { backgroundColor: colors.primary },
  toggleText: { fontSize: 13, fontWeight: "600", color: colors.textPrimary },
  toggleTextActive: { color: colors.onPrimary },
  speedList: { gap: 6 },
  speedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  speedRank: { width: 20, fontSize: 13, fontWeight: "700", color: colors.textSecondary },
  speedName: { flex: 1, fontSize: 14, fontWeight: "600" },
  speedValue: { fontSize: 14, fontWeight: "700", color: colors.primary },
  caveat: { fontSize: 11, color: colors.textMuted, marginTop: 20, marginBottom: 20 },
});
