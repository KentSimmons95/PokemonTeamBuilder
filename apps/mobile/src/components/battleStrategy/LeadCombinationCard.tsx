import Feather from "@expo/vector-icons/Feather";
import type { LeadCombination, Team, ValidationIssue } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../../constants/elementalTheme";
import { hasInvalidReference, hasStaleBuildWarning, humanizeSlug } from "../../state/battleStrategyIssues";
import { ExpandableCard } from "../ExpandableCard";
import { OverflowMenu, type OverflowMenuAction } from "../OverflowMenu";
import { PokemonPortrait } from "../PokemonPortrait";
import { LeadPairHeader } from "./LeadPairHeader";
import { resolveMemberDisplay } from "./memberDisplay";

export interface LeadCombinationCardProps {
  team: Team;
  combo: LeadCombination;
  issues: ValidationIssue[];
  badgeLabel: string;
  isPrimary: boolean;
  // Document-level win conditions, threaded down so the expanded view can
  // show them as "Team Win Conditions" context without LeadCombination
  // needing its own win-condition field - see the plan's interpretation
  // note for why these are read-only props here, not part of `combo`.
  teamWinConditions: { primary: string; secondary?: string };
  onEdit: () => void;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

function truncate(text: string, maxLength = 140): string {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1).trimEnd()}…` : text;
}

// Compact list row (icon left, name/caption right) - matches the mockup's
// backline presentation, deliberately lighter-weight than the lead pair's
// own tinted cards since backline members are secondary information here.
function MemberRow({ team, memberIndex, caption, highlight }: { team: Team; memberIndex: number; caption?: string; highlight?: boolean }) {
  const display = resolveMemberDisplay(team.members[memberIndex]?.formId ?? null);
  if (!display) return null;
  return (
    <View style={styles.memberChip}>
      <PokemonPortrait sprite={display.artwork} tintType={display.types[0]} size="sm" />
      <View style={styles.memberTextCol}>
        <Text style={styles.memberName} numberOfLines={1}>
          {display.name}
        </Text>
        {caption && (
          <Text style={[styles.memberCaption, highlight && styles.memberCaptionHighlight]} numberOfLines={1}>
            {caption}
          </Text>
        )}
      </View>
    </View>
  );
}

// Name above the action description, never a variable-width inline badge -
// used both for the collapsed-mode fallback (when there's no
// openingSummary) and the expanded detail view, so the shape is consistent
// everywhere an opening action appears.
function OpeningActionRow({ name, action, compact }: { name: string; action: string; compact?: boolean }) {
  return (
    <View style={styles.openingRow}>
      <Text style={styles.openingName} numberOfLines={1}>
        {name}
      </Text>
      <Text style={styles.openingAction} numberOfLines={compact ? 1 : undefined}>
        {action}
      </Text>
    </View>
  );
}

function TagBar({ tags, label, tone }: { tags: string[]; label: string; tone: "good" | "caution" }) {
  if (tags.length === 0) return null;
  return (
    <View style={tone === "good" ? styles.goodBar : styles.cautionBar}>
      <Feather
        name={tone === "good" ? "check-circle" : "alert-triangle"}
        size={12}
        color={tone === "good" ? elementalColors.success : elementalColors.warning}
      />
      <Text style={[styles.tagBarText, tone === "caution" && styles.cautionText]} numberOfLines={2}>
        {label}: {tags.join(", ")}
      </Text>
    </View>
  );
}

export function LeadCombinationCard({
  team,
  combo,
  issues,
  badgeLabel,
  isPrimary,
  teamWinConditions,
  onEdit,
  onRemove,
  onMoveUp,
  onMoveDown,
}: LeadCombinationCardProps) {
  const [expanded, setExpanded] = useState(false);

  const leadMembers = combo.leadMembers
    .map((ref) => resolveMemberDisplay(team.members[ref.memberIndex]?.formId ?? null))
    .filter((d): d is NonNullable<typeof d> => d !== null)
    .map((display) => ({ display, role: "Lead" }));

  const invalid = hasInvalidReference(issues);
  const stale = hasStaleBuildWarning(issues);

  const overflowActions: OverflowMenuAction[] = [
    ...(onMoveUp ? [{ label: "Move Up", onPress: onMoveUp }] : []),
    ...(onMoveDown ? [{ label: "Move Down", onPress: onMoveDown }] : []),
    { label: "Edit", onPress: onEdit },
    { label: "Remove", onPress: onRemove, destructive: true },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={[styles.badge, isPrimary ? styles.badgePrimary : styles.badgeNeutral]}>
          <Text style={[styles.badgeText, isPrimary && styles.badgeTextPrimary]}>{badgeLabel}</Text>
        </View>
        {invalid && <Feather name="alert-triangle" size={14} color={elementalColors.danger} />}
        {!invalid && stale && <Feather name="refresh-cw" size={13} color={elementalColors.warning} />}
        <View style={styles.headerSpacer} />
        <OverflowMenu actions={overflowActions} />
      </View>

      <Text style={styles.title}>{combo.title ?? humanizeSlug(combo.strategyCategory)}</Text>
      <Text style={styles.shortSummary} numberOfLines={2}>
        {combo.shortSummary ?? truncate(combo.synergyExplanation)}
      </Text>

      {issues.length > 0 && (
        <View style={invalid ? styles.invalidBar : styles.staleBar}>
          {issues.map((issue, i) => (
            <Text key={i} style={invalid ? styles.invalidText : styles.staleText}>
              {issue.message}
            </Text>
          ))}
        </View>
      )}

      <Text style={styles.sectionLabel}>Lead pair</Text>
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

      {/* Deduplicated opening section: openingSummary (one line) when
          present, since showing it alongside the full per-member breakdown
          here would just repeat the same information twice in one card.
          The full per-member breakdown always appears in the expanded
          view regardless. */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Opening</Text>
        {combo.openingSummary ? (
          <Text style={styles.bodyText} numberOfLines={2}>
            {combo.openingSummary}
          </Text>
        ) : (
          combo.openingActions.map((action, i) => {
            const display = resolveMemberDisplay(team.members[action.member.memberIndex]?.formId ?? null);
            return (
              <OpeningActionRow
                key={i}
                name={display?.name ?? action.member.expectedPokemonName}
                action={action.action}
                compact
              />
            );
          })
        )}
      </View>

      <TagBar tone="good" tags={combo.goodAgainst} label="Good against" />
      <TagBar tone="caution" tags={combo.cautionAgainst} label="Caution" />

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
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Synergy</Text>
            <Text style={styles.bodyText}>{combo.synergyExplanation}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Opening plan</Text>
            <Text style={styles.bodyText}>{combo.openingPlan}</Text>
            {combo.openingActions.map((action, i) => {
              const display = resolveMemberDisplay(team.members[action.member.memberIndex]?.formId ?? null);
              return <OpeningActionRow key={i} name={display?.name ?? action.member.expectedPokemonName} action={action.action} />;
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

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Team Win Conditions</Text>
            <Text style={styles.bodyText}>{teamWinConditions.primary}</Text>
            {teamWinConditions.secondary && <Text style={styles.bodyText}>{teamWinConditions.secondary}</Text>}
          </View>

          {combo.alternativeMembers.length > 0 && (
            <ExpandableCard header={<Text style={styles.tacticalDetailsLabel}>Not brought this battle</Text>}>
              <View style={styles.backlineRow}>
                {combo.alternativeMembers.map((ref) => (
                  <MemberRow key={ref.memberIndex} team={team} memberIndex={ref.memberIndex} />
                ))}
              </View>
            </ExpandableCard>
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
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, backgroundColor: elementalColors.surface, borderWidth: 1, borderColor: elementalColors.border, padding: spacing.md, gap: spacing.sm },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerSpacer: { flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm },
  badgeNeutral: { backgroundColor: elementalColors.raisedSurface },
  badgePrimary: { backgroundColor: elementalColors.successSoft },
  badgeText: { fontSize: 10, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.textMuted, textTransform: "uppercase" },
  badgeTextPrimary: { color: elementalColors.success },
  title: { fontSize: 16, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.text },
  shortSummary: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted, lineHeight: 17 },
  invalidBar: { backgroundColor: elementalColors.dangerSoft, borderRadius: radius.sm, padding: spacing.sm, gap: 2 },
  invalidText: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.danger, lineHeight: 16 },
  staleBar: { backgroundColor: elementalColors.raisedSurface, borderRadius: radius.sm, padding: spacing.sm, gap: 2 },
  staleText: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.warning, lineHeight: 16 },
  section: { gap: 4 },
  sectionLabel: { fontSize: 12, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.text },
  bodyText: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text, lineHeight: 18 },
  conditionLabel: { fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.textMuted },
  openingRow: { paddingVertical: 3 },
  openingName: { fontSize: 12, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.text },
  openingAction: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  altActionText: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 2 },
  goodBar: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: elementalColors.successSoft, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 6 },
  cautionBar: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: elementalColors.warningSoft, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 6 },
  tagBarText: { flex: 1, fontSize: 12, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.success },
  cautionText: { color: elementalColors.warning },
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
  backlineRow: { gap: 6 },
  memberChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
  },
  memberTextCol: { flex: 1, minWidth: 0 },
  memberName: { fontSize: 13, fontFamily: fontFamily.medium, color: elementalColors.text },
  memberCaption: { fontSize: 10, fontFamily: fontFamily.regular, color: elementalColors.textFaint },
  memberCaptionHighlight: { color: elementalColors.primary, fontFamily: fontFamily.semiBold, fontWeight: "600" },
  tacticalDetailsLabel: { fontSize: 12, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.primary },
  tacticalSection: { gap: 2, marginBottom: spacing.sm },
  tacticalHeading: { fontSize: 11, fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.textMuted, textTransform: "uppercase", marginBottom: 2 },
});
