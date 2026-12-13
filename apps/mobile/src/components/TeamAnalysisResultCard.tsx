// Renders an analyze_team tool result (defense matrix, offense coverage,
// speed tiers) as real graphical components instead of leaving the model
// to restate the same numbers as prose (UI_UX_Redesign.txt §8;
// ARCHITECTURE.md §72). Defense/offense reuse the same cell coloring as
// team/[teamId]/analysis.tsx via the extracted effectivenessDisplay
// helpers; speed reuses SpeedTierChart as-is - this card only adds the
// condensed matrix/coverage layout analysis.tsx didn't need to share.
import { ALL_POKEMON_TYPES } from "@pokemon-champions/schemas";
import type { MemberDefensiveProfile, OffensiveCoverageEntry, SpeedTierEntry } from "@pokemon-champions/rules-engine";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import {
  TYPE_ABBREVIATION,
  cellBackgroundColor,
  cellLabel,
  cellTextColor,
  offenseCellBackgroundColor,
  offenseCellTextColor,
} from "../constants/effectivenessDisplay";
import { FORMS_BY_ID } from "../state/lookups";
import { EffectivenessLegend } from "./EffectivenessLegend";
import { SpeedTierChart } from "./SpeedTierChart";

interface AnalyzeTeamResult {
  defense: MemberDefensiveProfile[];
  offense: OffensiveCoverageEntry[];
  speed: SpeedTierEntry[];
}

function isAnalyzeTeamResult(value: unknown): value is AnalyzeTeamResult {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return Array.isArray(candidate.defense) && Array.isArray(candidate.offense) && Array.isArray(candidate.speed);
}

const CELL_SIZE = 28;

export function TeamAnalysisResultCard({ result }: { result: unknown }) {
  if (!isAnalyzeTeamResult(result)) return null;
  const { defense, offense, speed } = result;

  return (
    <View style={styles.card}>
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
                  <View key={type} style={[styles.cell, { backgroundColor: cellBackgroundColor(multiplier) }]}>
                    <Text style={[styles.cellText, { color: cellTextColor(multiplier) }]}>{cellLabel(multiplier)}</Text>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
      <EffectivenessLegend compact />

      <Text style={styles.sectionTitle}>Offensive coverage</Text>
      <View style={styles.coverageList}>
        {offense.map((entry) => (
          <View key={entry.defendingType} style={styles.coverageRow}>
            <Text style={styles.coverageType}>{TYPE_ABBREVIATION[entry.defendingType]}</Text>
            <Text
              style={[
                styles.coverageMultiplier,
                {
                  backgroundColor: offenseCellBackgroundColor(entry.bestMultiplier),
                  color: offenseCellTextColor(entry.bestMultiplier),
                },
              ]}
            >
              {entry.bestMultiplier}×
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Speed tiers</Text>
      <SpeedTierChart entries={speed} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  sectionTitle: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  row: { flexDirection: "row" },
  labelCell: { width: 72, padding: 4, justifyContent: "center" },
  labelCellText: { fontSize: 10, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  headerCell: { backgroundColor: elementalColors.background },
  headerCellText: { fontSize: 9, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, textAlign: "center" },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: elementalColors.border,
  },
  cellText: { fontSize: 9, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.background },
  coverageList: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  coverageRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  coverageType: { fontSize: 10, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  coverageMultiplier: {
    width: 28,
    fontSize: 10,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    textAlign: "center",
    borderRadius: 4,
    paddingVertical: 1,
  },
});
