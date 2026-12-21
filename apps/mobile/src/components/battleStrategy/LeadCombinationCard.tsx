import Feather from "@expo/vector-icons/Feather";
import type { LeadCombination } from "@pokemon-champions/schemas";
import type { Team, ValidationIssue } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../../constants/elementalTheme";
import { hasInvalidReference, hasStaleBuildWarning, humanizeSlug } from "../../state/battleStrategyIssues";
import { ExpandableCard } from "../ExpandableCard";
import { PokemonPortrait } from "../PokemonPortrait";
import { LeadPairHeader } from "./LeadPairHeader";
import { resolveMemberDisplay } from "./memberDisplay";

export interface LeadCombinationCardProps {
  team: Team;
  combo: LeadCombination;
  issues: ValidationIssue[];
  badgeLabel: string;
  defaultExpanded?: boolean;
}

function MemberRow({
  team,
  memberIndex,
  caption,
  highlight,
}: {
  team: Team;
  memberIndex: number;
  caption?: string;
  highlight?: boolean;
}) {
  const display = resolveMemberDisplay(team.members[memberIndex]?.formId ?? null);
  if (!display) return null;
  return (
    <View style={styles.memberChip}>
      <PokemonPortrait sprite={display.artwork} tintType={display.types[0]} size="md" />
      <Text style={styles.memberName} numberOfLines={1}>
        {display.name}
      </Text>
      {caption && (
        <Text style={[styles.memberCaption, highlight && styles.memberCaptionHighlight]} numberOfLines={1}>
          {caption}
        </Text>
      )}
    </View>
  );
}

export function LeadCombinationCard({ team, combo, issues, badgeLabel, defaultExpanded = false }: LeadCombinationCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const leadMembers = combo.leadMembers
    .map((ref) => resolveMemberDisplay(team.members[ref.memberIndex]?.formId ?? null))
    .filter((d): d is NonNullable<typeof d> => d !== null)
    .map((display) => ({ display, role: "Lead" }));

  const invalid = hasInvalidReference(issues);
  const stale = hasStaleBuildWarning(issues);

  const headerRow = (
    <View style={styles.headerRow}>
      <View style={[styles.badge, badgeLabel === "Primary" ? styles.badgePrimary : styles.badgeNeutral]}>
        <Text style={[styles.badgeText, badgeLabel === "Primary" && styles.badgeTextPrimary]}>{badgeLabel}</Text>
      </View>
      <Text style={styles.categoryText}>{humanizeSlug(combo.strategyCategory)}</Text>
      {invalid && <Feather name="alert-triangle" size={14} color={elementalColors.danger} />}
      {!invalid && stale && <Feather name="refresh-cw" size={13} color={elementalColors.warning} />}
    </View>
  );

  if (!expanded) {
    return (
      <Pressable style={styles.collapsedCard} onPress={() => setExpanded(true)} accessibilityRole="button" aria-expanded={false}>
        {headerRow}
        <View style={styles.collapsedBody}>
          <View style={styles.collapsedPortraits}>
            {leadMembers.map((m, i) => (
              <PokemonPortrait key={i} sprite={m.display.artwork} tintType={m.display.types[0]} size="md" />
            ))}
          </View>
          <View style={styles.collapsedTextCol}>
            <Text style={styles.collapsedTitle} numberOfLines={1}>
              {leadMembers.map((m) => m.display.name).join(" + ")}
            </Text>
            <Text style={styles.collapsedSubtitle} numberOfLines={1}>
              {combo.synergyExplanation}
            </Text>
          </View>
          <Feather name="chevron-down" size={18} color={elementalColors.textMuted} />
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.card}>
      <Pressable onPress={() => setExpanded(false)} accessibilityRole="button" accessibilityLabel="Collapse" aria-expanded={true}>
        {headerRow}
      </Pressable>

      {issues.length > 0 && (
        <View style={invalid ? styles.invalidBar : styles.staleBar}>
          {issues.map((issue, i) => (
            <Text key={i} style={invalid ? styles.invalidText : styles.staleText}>
              {issue.message}
            </Text>
          ))}
        </View>
      )}

      <LeadPairHeader members={leadMembers} />

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Backline</Text>
        <View style={styles.backlineRow}>
          {combo.backlineMembers.map((ref) => (
            <MemberRow
              key={ref.memberIndex}
              team={team}
              memberIndex={ref.memberIndex}
              caption={combo.plannedMegaMember?.memberIndex === ref.memberIndex ? "Mega Evolves" : undefined}
              highlight
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Synergy</Text>
        <Text style={styles.bodyText}>{combo.synergyExplanation}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Opening plan</Text>
        <Text style={styles.bodyText}>{combo.openingPlan}</Text>
        {combo.openingActions.map((action, i) => {
          const display = resolveMemberDisplay(team.members[action.member.memberIndex]?.formId ?? null);
          return (
            <View key={i} style={styles.openingRow}>
              <View style={styles.openingChip}>
                <Text style={styles.openingChipText} numberOfLines={1}>
                  {display?.name ?? action.member.expectedPokemonName}
                </Text>
              </View>
              <Text style={styles.openingAction} numberOfLines={2}>
                {action.action}
              </Text>
            </View>
          );
        })}
        {combo.alternativeActions.map((line, i) => (
          <Text key={i} style={styles.altActionText}>
            Alternative: {line}
          </Text>
        ))}
      </View>

      {(combo.useWhen || combo.avoidWhen) && (
        <View style={styles.section}>
          {combo.useWhen && (
            <Text style={styles.bodyText}>
              <Text style={styles.conditionLabel}>Use when: </Text>
              {combo.useWhen}
            </Text>
          )}
          {combo.avoidWhen && (
            <Text style={styles.bodyText}>
              <Text style={styles.conditionLabel}>Avoid when: </Text>
              {combo.avoidWhen}
            </Text>
          )}
        </View>
      )}

      {combo.alternativeMembers.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Not brought this battle</Text>
          <View style={styles.backlineRow}>
            {combo.alternativeMembers.map((ref) => (
              <MemberRow key={ref.memberIndex} team={team} memberIndex={ref.memberIndex} />
            ))}
          </View>
        </View>
      )}

      {combo.contingencies.length > 0 && (
        <ExpandableCard header={<Text style={styles.tacticalDetailsLabel}>Contingencies</Text>}>
          {combo.contingencies.map((c) => (
            <View key={c.id} style={styles.tacticalSection}>
              <Text style={styles.tacticalHeading}>{c.trigger}</Text>
              <Text style={styles.bodyText}>{c.plan}</Text>
            </View>
          ))}
        </ExpandableCard>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, backgroundColor: elementalColors.surface, borderWidth: 1, borderColor: elementalColors.border, padding: spacing.md, gap: spacing.sm },
  collapsedCard: { borderRadius: radius.lg, backgroundColor: elementalColors.surface, borderWidth: 1, borderColor: elementalColors.border, padding: spacing.sm, gap: 6 },
  collapsedBody: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  collapsedPortraits: { flexDirection: "row" },
  collapsedTextCol: { flex: 1, minWidth: 0 },
  collapsedTitle: { fontSize: 14, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.text },
  collapsedSubtitle: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm },
  badgeNeutral: { backgroundColor: elementalColors.raisedSurface },
  badgePrimary: { backgroundColor: elementalColors.successSoft },
  badgeText: { fontSize: 10, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.textMuted, textTransform: "uppercase" },
  badgeTextPrimary: { color: elementalColors.success },
  categoryText: { fontSize: 11, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.textMuted, flex: 1 },
  invalidBar: { backgroundColor: elementalColors.dangerSoft, borderRadius: radius.sm, padding: spacing.sm, gap: 2 },
  invalidText: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.danger, lineHeight: 16 },
  staleBar: { backgroundColor: elementalColors.raisedSurface, borderRadius: radius.sm, padding: spacing.sm, gap: 2 },
  staleText: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.warning, lineHeight: 16 },
  section: { gap: 4 },
  sectionLabel: { fontSize: 12, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.text },
  bodyText: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text, lineHeight: 18 },
  conditionLabel: { fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.textMuted },
  openingRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 2 },
  openingChip: { backgroundColor: elementalColors.raisedSurface, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3, maxWidth: 110 },
  openingChipText: { fontSize: 11, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.text },
  openingAction: { flex: 1, fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  altActionText: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 2 },
  backlineRow: { flexDirection: "row", gap: spacing.md, flexWrap: "wrap" },
  memberChip: { alignItems: "center", width: 80 },
  memberName: { marginTop: 4, fontSize: 12, fontFamily: fontFamily.medium, color: elementalColors.text },
  memberCaption: { fontSize: 10, fontFamily: fontFamily.regular, color: elementalColors.textFaint },
  memberCaptionHighlight: { color: elementalColors.primary, fontFamily: fontFamily.semiBold, fontWeight: "600" },
  tacticalDetailsLabel: { fontSize: 12, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.primary },
  tacticalSection: { gap: 2, marginBottom: spacing.sm },
  tacticalHeading: { fontSize: 11, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.textMuted, textTransform: "uppercase", marginBottom: 2 },
});
