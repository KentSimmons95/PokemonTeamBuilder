import Feather from "@expo/vector-icons/Feather";
import type { DataCompleteness, LeadRecommendation } from "@pokemon-champions/rules-engine";
import { STRATEGY_CATEGORY_LABELS } from "@pokemon-champions/rules-engine";
import type { Team } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../../constants/elementalTheme";
import { ExpandableCard } from "../ExpandableCard";
import { PokemonPortrait } from "../PokemonPortrait";
import { LeadPairHeader } from "./LeadPairHeader";
import { resolveMemberDisplay } from "./memberDisplay";

const COMPLETENESS_LABEL: Record<DataCompleteness, string> = {
  low: "Low confidence - little is known about the opponent",
  medium: "Medium confidence - some opponent info, some assumptions",
  high: "High confidence - opponent build is well known",
};

function CompletenessNote({ opponentInfoCompleteness, buildCompleteness }: { opponentInfoCompleteness: DataCompleteness | null; buildCompleteness: DataCompleteness }) {
  const lines: string[] = [];
  if (opponentInfoCompleteness) lines.push(COMPLETENESS_LABEL[opponentInfoCompleteness]);
  if (buildCompleteness !== "high") {
    lines.push(
      buildCompleteness === "low"
        ? "This pair has no ability/item/moves chosen yet on your saved team - fill in its build for a real recommendation."
        : "Part of this pair's build (ability/item/moves) isn't filled in yet - recommendation may be incomplete.",
    );
  }
  if (lines.length === 0) return null;
  return (
    <View style={styles.completenessBlock}>
      {lines.map((line, i) => (
        <Text key={i} style={styles.completenessText}>
          {line}
        </Text>
      ))}
    </View>
  );
}

function BacklinePortraits({ team, memberIndexes, reasoning }: { team: Team; memberIndexes: number[]; reasoning: string[] }) {
  if (memberIndexes.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>Suggested backline</Text>
      <View style={styles.backlineRow}>
        {memberIndexes.map((index) => {
          const display = resolveMemberDisplay(team.members[index]?.formId ?? null);
          if (!display) return null;
          return (
            <View key={index} style={styles.backlineMember}>
              <PokemonPortrait sprite={display.artwork} tintType={display.types[0]} size="md" />
              <Text style={styles.backlineName} numberOfLines={1}>
                {display.name}
              </Text>
            </View>
          );
        })}
      </View>
      {reasoning.length > 0 && (
        <Text style={styles.backlineReasoning} numberOfLines={2}>
          {reasoning[0]}
        </Text>
      )}
    </View>
  );
}

export interface LeadRecommendationCardProps {
  recommendation: LeadRecommendation;
  team: Team;
  badgeLabel: string;
  badgeTone?: "primary" | "neutral";
  defaultExpanded?: boolean;
}

export function LeadRecommendationCard({
  recommendation,
  team,
  badgeLabel,
  badgeTone = "neutral",
  defaultExpanded = false,
}: LeadRecommendationCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const members = recommendation.openingPlan
    .map((step) => {
      const display = resolveMemberDisplay(team.members[step.memberIndex]?.formId ?? null);
      return display ? { display, role: step.role, action: step.action, memberIndex: step.memberIndex } : null;
    })
    .filter((m): m is NonNullable<typeof m> => m !== null);

  if (members.length < 2) return null;

  const headerRow = (
    <View style={styles.headerRow}>
      <View style={[styles.badge, badgeTone === "primary" ? styles.badgePrimary : styles.badgeNeutral]}>
        <Text style={[styles.badgeText, badgeTone === "primary" && styles.badgeTextPrimary]}>{badgeLabel}</Text>
      </View>
      <Text style={styles.categoryText}>{STRATEGY_CATEGORY_LABELS[recommendation.strategyCategory]}</Text>
    </View>
  );

  if (!expanded) {
    return (
      <Pressable
        style={styles.collapsedCard}
        onPress={() => setExpanded(true)}
        accessibilityRole="button"
        aria-expanded={false}
      >
        {headerRow}
        <View style={styles.collapsedBody}>
          <View style={styles.collapsedPortraits}>
            {members.map((m) => (
              <PokemonPortrait key={m.memberIndex} sprite={m.display.artwork} tintType={m.display.types[0]} size="md" />
            ))}
          </View>
          <View style={styles.collapsedTextCol}>
            <Text style={styles.collapsedTitle} numberOfLines={1}>
              {members.map((m) => m.display.name).join(" + ")}
            </Text>
            <Text style={styles.collapsedSubtitle} numberOfLines={1}>
              {members.map((m) => m.role).join(" / ")}
            </Text>
          </View>
          <Feather name="chevron-down" size={18} color={elementalColors.textMuted} />
        </View>
      </Pressable>
    );
  }

  const topWarning = recommendation.negativeInteractions[0]?.description ?? recommendation.threatsAndWeaknesses[0];

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setExpanded(false)}
        accessibilityRole="button"
        accessibilityLabel="Collapse this recommendation"
        aria-expanded={true}
      >
        {headerRow}
      </Pressable>

      <LeadPairHeader members={members.map((m) => ({ display: m.display, role: m.role }))} />

      <CompletenessNote
        opponentInfoCompleteness={recommendation.opponentInfoCompleteness}
        buildCompleteness={recommendation.buildCompleteness}
      />

      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Feather name="check-circle" size={13} color={elementalColors.success} />
          <Text style={[styles.sectionLabel, styles.whyLabel]}>Why this works</Text>
        </View>
        {recommendation.whyThisWorks.map((line, i) => (
          <Text key={i} style={styles.bodyText}>
            {line}
          </Text>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Opening plan</Text>
        {members.map((m) => (
          <View key={m.memberIndex} style={styles.openingRow}>
            <View style={styles.openingChip}>
              <Text style={styles.openingChipText} numberOfLines={1}>
                {m.display.name}
              </Text>
            </View>
            <Text style={styles.openingAction} numberOfLines={2}>
              {m.action}
            </Text>
          </View>
        ))}
      </View>

      <BacklinePortraits team={team} memberIndexes={recommendation.backline.memberIndexes} reasoning={recommendation.backline.reasoning} />

      {topWarning && (
        <View style={styles.warningBar}>
          <Feather name="alert-triangle" size={13} color={elementalColors.warning} />
          <Text style={styles.warningText} numberOfLines={2}>
            {topWarning}
          </Text>
        </View>
      )}

      <ExpandableCard header={<Text style={styles.tacticalDetailsLabel}>Tactical details</Text>}>
        <View style={styles.tacticalSection}>
          <Text style={styles.tacticalHeading}>Win condition</Text>
          <Text style={styles.bodyText}>{recommendation.winCondition}</Text>
        </View>

        {recommendation.threatsAndWeaknesses.length > 0 && (
          <View style={styles.tacticalSection}>
            <Text style={styles.tacticalHeading}>Threats and weaknesses</Text>
            {recommendation.threatsAndWeaknesses.map((line, i) => (
              <Text key={i} style={styles.bodyText}>
                {line}
              </Text>
            ))}
          </View>
        )}

        {recommendation.negativeInteractions.length > 0 && (
          <View style={styles.tacticalSection}>
            <Text style={styles.tacticalHeading}>Avoid this lead when</Text>
            {recommendation.negativeInteractions.map((n, i) => (
              <Text key={i} style={styles.bodyText}>
                {n.description}
              </Text>
            ))}
          </View>
        )}

        <View style={styles.tacticalSection}>
          <Text style={styles.tacticalHeading}>Heuristic score breakdown</Text>
          <Text style={styles.scoreDebugText}>
            Type synergy {recommendation.components.typeSynergy.toFixed(2)} · Speed-control fit{" "}
            {recommendation.components.speedControlFit.toFixed(2)} · Offensive pressure{" "}
            {recommendation.components.offensivePressure.toFixed(1)} · Interaction penalty{" "}
            {recommendation.components.negativeInteractionPenalty.toFixed(1)}
          </Text>
          <Text style={styles.scoreDebugCaveat}>
            A relative compatibility score for ranking pairs against each other - not a win probability.
          </Text>
        </View>
      </ExpandableCard>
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
  collapsedCard: {
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.sm,
    gap: 6,
  },
  collapsedBody: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  collapsedPortraits: { flexDirection: "row" },
  collapsedTextCol: { flex: 1, minWidth: 0 },
  collapsedTitle: { fontSize: 14, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.text },
  collapsedSubtitle: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm },
  badgeNeutral: { backgroundColor: elementalColors.raisedSurface },
  badgePrimary: { backgroundColor: elementalColors.successSoft },
  badgeText: { fontSize: 10, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.textMuted, textTransform: "uppercase" },
  badgeTextPrimary: { color: elementalColors.success },
  categoryText: { fontSize: 11, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.textMuted },
  completenessBlock: { gap: 2 },
  completenessText: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, lineHeight: 15 },
  section: { gap: 4 },
  sectionHeaderRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  sectionLabel: { fontSize: 12, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.text },
  whyLabel: { color: elementalColors.success },
  bodyText: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text, lineHeight: 18 },
  openingRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 2 },
  openingChip: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    maxWidth: 110,
  },
  openingChipText: { fontSize: 11, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.text },
  openingAction: { flex: 1, fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  backlineRow: { flexDirection: "row", gap: spacing.md },
  backlineMember: { alignItems: "center", width: 80 },
  backlineName: { marginTop: 4, fontSize: 12, fontFamily: fontFamily.medium, color: elementalColors.text },
  backlineReasoning: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 2 },
  warningBar: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    backgroundColor: elementalColors.dangerSoft,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  warningText: { flex: 1, fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.warning, lineHeight: 16 },
  tacticalDetailsLabel: { fontSize: 12, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.primary },
  tacticalSection: { gap: 2, marginBottom: spacing.sm },
  tacticalHeading: { fontSize: 11, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.textMuted, textTransform: "uppercase", marginBottom: 2 },
  scoreDebugText: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, lineHeight: 15 },
  scoreDebugCaveat: { fontSize: 10, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 2, fontStyle: "italic" },
});
