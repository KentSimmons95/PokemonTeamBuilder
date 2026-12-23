import { ALL_POKEMON_TYPES } from "@pokemon-champions/schemas";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { EffectivenessLegend } from "../../../src/components/EffectivenessLegend";
import { ExpandableCard } from "../../../src/components/ExpandableCard";
import { PokemonPortrait } from "../../../src/components/PokemonPortrait";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { SpeedTierChart } from "../../../src/components/SpeedTierChart";
import {
  TYPE_ABBREVIATION,
  cellBackgroundColor,
  cellLabel,
  cellTextColor,
  offenseCellBackgroundColor,
  offenseCellTextColor,
} from "../../../src/constants/effectivenessDisplay";
import { elementalColors, fontFamily, radius, spacing } from "../../../src/constants/elementalTheme";
import { POKEMON_ICON_SPRITES } from "../../../src/constants/sprites";
import { TYPE_ICON_SPRITES } from "../../../src/constants/typeIcons";
import { useBottomSafePadding } from "../../../src/hooks/useBottomSafePadding";
import { getTeamDefense, getTeamOffense, getTeamSpeedTiers } from "../../../src/state/analysis";
import { FORMS_BY_ID, MOVES_BY_ID } from "../../../src/state/lookups";
import { useTeams } from "../../../src/state/teamsContext";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function AnalysisScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { getTeam } = useTeams();
  const bottomSafePadding = useBottomSafePadding();
  const team = getTeam(teamId);
  const [trickRoom, setTrickRoom] = useState(false);
  const [tailwind, setTailwind] = useState(false);

  if (!team) {
    return (
      <ResponsiveScreen maxWidth={880}>
        <View style={styles.container}>
          <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const defense = getTeamDefense(team);
  const offense = getTeamOffense(team);
  const speedTiers = getTeamSpeedTiers(team, { trickRoom, tailwind });

  const teamWeaknesses = ALL_POKEMON_TYPES.filter(
    (type) => defense.filter((profile) => profile.effectivenessByAttackingType[type] >= 2).length >= 3,
  );

  return (
    <ResponsiveScreen maxWidth={880}>
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: bottomSafePadding }]}>
      <Text style={styles.sectionTitle}>Defensive type matrix</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={styles.row}>
            <View style={[styles.typeLabelCell, styles.headerCell]} />
            {defense.map((profile) => {
              const form = profile.formId ? FORMS_BY_ID[profile.formId] : undefined;
              const sprite = form ? POKEMON_ICON_SPRITES[form.pokemonId] : undefined;
              return (
                <View key={profile.memberIndex} style={[styles.cell, styles.headerCell]}>
                  <PokemonPortrait sprite={sprite} tintType={form?.types[0]} size={CELL_SIZE - 2} />
                </View>
              );
            })}
          </View>
          {ALL_POKEMON_TYPES.map((type) => (
            <View key={type} style={styles.row}>
              <View style={styles.typeLabelCell}>
                {TYPE_ICON_SPRITES[type] && (
                  <Image source={TYPE_ICON_SPRITES[type]} style={styles.typeIcon} resizeMode="contain" />
                )}
                <Text style={styles.typeLabelText}>{TYPE_ABBREVIATION[type]}</Text>
              </View>
              {defense.map((profile) => {
                const multiplier = profile.effectivenessByAttackingType[type];
                return (
                  <View key={profile.memberIndex} style={[styles.cell, { backgroundColor: cellBackgroundColor(multiplier) }]}>
                    <Text style={[styles.cellText, { color: cellTextColor(multiplier) }]}>{cellLabel(multiplier)}</Text>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
      <EffectivenessLegend />
      {teamWeaknesses.length > 0 && (
        <Text style={styles.summaryText}>
          Team weak to (3+ members, 2×+): {teamWeaknesses.map((type) => TYPE_ABBREVIATION[type]).join(", ")}
        </Text>
      )}

      <Text style={styles.sectionTitle}>Offensive coverage</Text>
      <View style={styles.coverageList}>
        {offense.map((entry) => {
          const distinctMemberCount = new Set(entry.achievedBy.map((source) => source.memberIndex)).size;
          const icon = TYPE_ICON_SPRITES[entry.defendingType];
          const header = (
            <View style={styles.offenseHeaderRow}>
              {icon && <Image source={icon} style={styles.offenseTypeIcon} resizeMode="contain" />}
              <View style={styles.offenseHeaderText}>
                <Text style={styles.offenseTypeName}>{capitalize(entry.defendingType)}</Text>
                <Text style={styles.offenseSubtitle}>
                  {distinctMemberCount > 0 ? `${distinctMemberCount} Pokémon available` : "No coverage"}
                </Text>
              </View>
              <Text
                style={[
                  styles.offenseBadge,
                  {
                    backgroundColor: offenseCellBackgroundColor(entry.bestMultiplier),
                    color: offenseCellTextColor(entry.bestMultiplier),
                  },
                ]}
              >
                {entry.bestMultiplier}×
              </Text>
            </View>
          );

          if (entry.achievedBy.length === 0) {
            return (
              <View key={entry.defendingType} style={styles.offenseCardStatic}>
                {header}
              </View>
            );
          }

          return (
            <ExpandableCard key={entry.defendingType} header={header}>
              <View style={styles.offenseDetailList}>
                {entry.achievedBy.map((source, i) => {
                  const sourceForm = FORMS_BY_ID[team.members[source.memberIndex]?.formId ?? ""];
                  const move = MOVES_BY_ID[source.moveId];
                  return (
                    <View key={`${source.memberIndex}-${source.moveId}-${i}`} style={styles.offenseDetailRow}>
                      <View style={styles.offenseDetailText}>
                        <Text style={styles.offenseDetailName}>{sourceForm?.name ?? "?"}</Text>
                        <Text style={styles.offenseDetailMove}>{move?.name ?? source.moveId}</Text>
                      </View>
                      <Text style={styles.offenseDetailMultiplier}>{entry.bestMultiplier}×</Text>
                    </View>
                  );
                })}
              </View>
            </ExpandableCard>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Speed tiers</Text>
      <View style={styles.toggleRow}>
        <Pressable
          style={[styles.toggle, trickRoom && styles.toggleActive]}
          onPress={() => setTrickRoom((v) => !v)}
          accessibilityRole="switch"
          accessibilityLabel="Trick Room"
          aria-checked={trickRoom}
        >
          <Text style={[styles.toggleText, trickRoom && styles.toggleTextActive]}>Trick Room</Text>
        </Pressable>
        <Pressable
          style={[styles.toggle, tailwind && styles.toggleActive]}
          onPress={() => setTailwind((v) => !v)}
          accessibilityRole="switch"
          accessibilityLabel="Tailwind"
          aria-checked={tailwind}
        >
          <Text style={[styles.toggleText, tailwind && styles.toggleTextActive]}>Tailwind</Text>
        </Pressable>
      </View>
      <SpeedTierChart entries={speedTiers} />

      <Text style={styles.caveat}>
        Defensive matrix applies the member's chosen ability's modeled type-immunity/resistance/weakness effects (16
        abilities so far), but no held-item modifiers yet. Offensive coverage also applies each attacker's own
        ability where modeled (e.g. Scrappy's Ghost-immunity bypass) and is evaluated per single defending type, not
        every dual-type combination.
      </Text>
    </ScrollView>
    </ResponsiveScreen>
  );
}

const CELL_SIZE = 40;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: 16, gap: 8 },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    marginTop: 16,
    marginBottom: 8,
    color: elementalColors.text,
  },
  row: { flexDirection: "row" },
  // Vertical axis label (Typing, instead of the old horizontal-scrolling
  // per-Pokémon rows) - a small type icon stacked above its abbreviation,
  // narrow enough that all 6 roster columns plus this label fit on one
  // mobile screen width without horizontal scrolling.
  typeLabelCell: { width: 48, alignItems: "center", justifyContent: "center", gap: 2, paddingVertical: 4 },
  typeIcon: { width: 16, height: 16 },
  typeLabelText: { fontSize: 9, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  headerCell: { backgroundColor: elementalColors.raisedSurface },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: elementalColors.border,
  },
  // Dark text, not elementalColors.text: every cell that actually renders a
  // label (cellLabel() returns "" for the neutral/1x case) uses one of the
  // light effectivenessColors pastel fills below, unaffected by the dark
  // theme change, so it still wants dark text for contrast.
  cellText: { fontSize: 11, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.background },
  summaryText: { fontSize: 12, color: elementalColors.danger, marginTop: 8 },
  coverageList: { gap: spacing.sm },
  offenseCardStatic: { borderRadius: radius.lg, backgroundColor: elementalColors.surface, padding: spacing.md },
  offenseHeaderRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  offenseTypeIcon: { width: 22, height: 22 },
  offenseHeaderText: { flex: 1, minWidth: 0, gap: 2 },
  offenseTypeName: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  offenseSubtitle: { fontSize: 12, color: elementalColors.textMuted },
  offenseBadge: {
    minWidth: 40,
    fontSize: 13,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    textAlign: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  offenseDetailList: { gap: spacing.sm },
  offenseDetailRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  offenseDetailText: { flex: 1, minWidth: 0 },
  offenseDetailName: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  offenseDetailMove: { fontSize: 12, color: elementalColors.textMuted },
  offenseDetailMultiplier: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.accent },
  toggleRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  toggle: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: elementalColors.raisedSurface,
  },
  toggleActive: { backgroundColor: elementalColors.primary },
  toggleText: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  toggleTextActive: { color: elementalColors.onPrimary },
  caveat: { fontSize: 11, color: elementalColors.textFaint, marginTop: 8, marginBottom: 20 },
});
