import Feather from "@expo/vector-icons/Feather";
import type { ArchetypeDefinition, LeadCombination, MatchupStrategy, Team } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../../constants/elementalTheme";
import { OverflowMenu, type OverflowMenuAction } from "../OverflowMenu";
import { PokemonPortrait } from "../PokemonPortrait";
import { resolveMemberDisplay } from "./memberDisplay";
import { StrategyIcon } from "./StrategyIcon";

export interface MatchupCardProps {
  team: Team;
  matchup: MatchupStrategy;
  archetype: ArchetypeDefinition | null;
  // The matchup's linked LeadCombination (resolved by recommendedLeadId),
  // if any - bespoke recommendedLeadMembers/recommendedBacklineMembers are
  // used instead when there's no link.
  linkedCombination: LeadCombination | null;
  onEdit: () => void;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

function MemberPortraitRow({ team, memberIndexes }: { team: Team; memberIndexes: number[] }) {
  const displays = memberIndexes
    .map((index) => resolveMemberDisplay(team.members[index]?.formId ?? null))
    .filter((d): d is NonNullable<typeof d> => d !== null);
  if (displays.length === 0) return null;
  return (
    <View style={styles.portraitRow}>
      {displays.map((display, i) => (
        <View key={i} style={styles.portraitColumn}>
          <PokemonPortrait sprite={display.artwork} tintType={display.types[0]} size="sm" />
          <Text style={styles.portraitName} numberOfLines={2}>
            {display.name}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function MatchupCard({ team, matchup, archetype, linkedCombination, onEdit, onRemove, onMoveUp, onMoveDown }: MatchupCardProps) {
  const [expanded, setExpanded] = useState(false);

  const leadIndexes = linkedCombination
    ? linkedCombination.leadMembers.map((r) => r.memberIndex)
    : (matchup.recommendedLeadMembers ?? []).map((r) => r.memberIndex);
  const backlineIndexes = linkedCombination
    ? linkedCombination.backlineMembers.map((r) => r.memberIndex)
    : (matchup.recommendedBacklineMembers ?? []).map((r) => r.memberIndex);

  const overflowActions: OverflowMenuAction[] = [
    ...(onMoveUp ? [{ label: "Move Up", onPress: onMoveUp }] : []),
    ...(onMoveDown ? [{ label: "Move Down", onPress: onMoveDown }] : []),
    { label: "Edit", onPress: onEdit },
    { label: "Remove", onPress: onRemove, destructive: true },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        {archetype ? (
          <StrategyIcon archetypeId={archetype.id} size={18} color={elementalColors.primary} />
        ) : (
          <View style={styles.freeTextDot} />
        )}
        <Text style={styles.title}>{matchup.opposingArchetype}</Text>
        <View style={styles.headerSpacer} />
        <OverflowMenu actions={overflowActions} />
      </View>

      {/* Both the lead AND backline - which 4 of 6 to bring is the whole
          point of this card, not just who leads. */}
      {leadIndexes.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Recommended lead</Text>
          <MemberPortraitRow team={team} memberIndexes={leadIndexes} />
        </View>
      )}
      {backlineIndexes.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Backline</Text>
          <MemberPortraitRow team={team} memberIndexes={backlineIndexes} />
        </View>
      )}

      <Text style={styles.bodyText} numberOfLines={1}>
        {matchup.winCondition}
      </Text>

      <Pressable
        style={styles.viewFullButton}
        onPress={() => setExpanded((prev) => !prev)}
        accessibilityRole="button"
        aria-expanded={expanded}
      >
        <Text style={styles.viewFullText}>{expanded ? "Hide Full Strategy" : "View Full Strategy"}</Text>
        <Feather name={expanded ? "chevron-up" : "chevron-down"} size={16} color={elementalColors.primary} />
      </Pressable>

      {expanded && (
        <View style={styles.expandedBlock}>
          {matchup.relevantThreats.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Relevant threats</Text>
              {matchup.relevantThreats.map((line, i) => (
                <Text key={i} style={styles.bodyText}>
                  • {line}
                </Text>
              ))}
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Tactical adjustments</Text>
            <Text style={styles.bodyText}>{matchup.tacticalAdjustments}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Win condition</Text>
            <Text style={styles.bodyText}>{matchup.winCondition}</Text>
          </View>

          {matchup.alternativeApproach && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Alternative approach</Text>
              <Text style={styles.bodyText}>{matchup.alternativeApproach}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerSpacer: { flex: 1 },
  freeTextDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: elementalColors.textFaint },
  title: { fontSize: 15, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.text },
  section: { gap: 4 },
  sectionLabel: { fontSize: 12, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.text },
  bodyText: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text, lineHeight: 18 },
  portraitRow: { flexDirection: "row", gap: spacing.md },
  portraitColumn: { flex: 1, minWidth: 0, alignItems: "center" },
  portraitName: { marginTop: 4, fontSize: 11, fontFamily: fontFamily.medium, color: elementalColors.text, textAlign: "center" },
  viewFullButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
  },
  viewFullText: { fontSize: 13, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.primary },
  expandedBlock: { gap: spacing.sm },
});
