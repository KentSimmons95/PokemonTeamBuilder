import Feather from "@expo/vector-icons/Feather";
import { normalizeName, ROLE_TAG_LABELS, parseShowdownTeamText } from "@pokemon-champions/rules-engine";
import {
  LeadCombinationSchema,
  MatchupStrategySchema,
  TeamVariationSchema,
  ThreatEntrySchema,
  type ArchetypeDefinition,
  type LeadCombination,
  type MatchupStrategy,
  type StrategyContent,
  type TeamVariation,
  type ThreatEntry,
} from "@pokemon-champions/schemas";
import type { ZodError } from "zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../../../src/components/Button";
import { ExpandableCard } from "../../../src/components/ExpandableCard";
import { PokemonPortrait } from "../../../src/components/PokemonPortrait";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { SegmentedControl } from "../../../src/components/SegmentedControl";
import { EntryJsonEditor } from "../../../src/components/battleStrategy/EntryJsonEditor";
import { EntryToolbar } from "../../../src/components/battleStrategy/EntryToolbar";
import { LeadCombinationCard } from "../../../src/components/battleStrategy/LeadCombinationCard";
import { MatchupCard } from "../../../src/components/battleStrategy/MatchupCard";
import { resolveMemberDisplay } from "../../../src/components/battleStrategy/memberDisplay";
import { TYPE_ABBREVIATION, cellBackgroundColor, cellTextColor } from "../../../src/constants/effectivenessDisplay";
import { elementalColors, fontFamily, radius, spacing } from "../../../src/constants/elementalTheme";
import { getStrategyValidation, getTeamSynergy } from "../../../src/state/analysis";
import { useBattleStrategies } from "../../../src/state/battleStrategyContext";
import {
  moveArrayItem,
  refreshLeadCombinationFingerprints,
  refreshMatchupFingerprints,
  refreshThreatFingerprints,
  removeArrayItem,
} from "../../../src/state/battleStrategyEditing";
import { issuesForPath } from "../../../src/state/battleStrategyIssues";
import { confirmDestructiveAction } from "../../../src/state/confirm";
import { ARCHETYPES, DEFAULT_REGULATION, TEAM_TEXT_FIXTURES } from "../../../src/state/lookups";
import { useTeams } from "../../../src/state/teamsContext";

type TopTab = "best-leads" | "matchups" | "threats-plans";
type EntryKind = "lead" | "matchup" | "threat" | "variation";

const BLANK_TEMPLATE: Record<EntryKind, string> = {
  lead: JSON.stringify(
    {
      isPrimary: false,
      leadMembers: [],
      backlineMembers: [],
      alternativeMembers: [],
      strategyCategory: "balanced-default",
      synergyExplanation: "",
      openingPlan: "",
      openingActions: [],
      alternativeActions: [],
      contingencies: [],
    },
    null,
    2,
  ),
  matchup: JSON.stringify({ opposingArchetype: "", relevantThreats: [], tacticalAdjustments: "", winCondition: "" }, null, 2),
  threat: JSON.stringify({ description: "", defensiveAnswers: [] }, null, 2),
  variation: JSON.stringify({ kind: "partial-change", name: "", description: "", changes: [] }, null, 2),
};

function formatZodError(error: ZodError): string {
  const issue = error.issues[0];
  return issue ? `${issue.path.join(".") || "(root)"}: ${issue.message}` : "Doesn't match the expected shape.";
}

function findArchetype(name: string): ArchetypeDefinition | null {
  const normalized = normalizeName(name);
  return ARCHETYPES.find((a) => normalizeName(a.id) === normalized || normalizeName(a.name) === normalized) ?? null;
}

export default function LeadsScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getTeam, importTeam, updateMember } = useTeams();
  const { getStrategy, saveStrategy } = useBattleStrategies();
  const team = getTeam(teamId);
  const strategy = team ? getStrategy(team.id) : undefined;

  const [activeTab, setActiveTab] = useState<TopTab>("best-leads");
  const [editing, setEditing] = useState<{ kind: EntryKind; index: number | null } | null>(null);
  const [winConditionsExpanded, setWinConditionsExpanded] = useState(false);

  const synergy = useMemo(() => (team ? getTeamSynergy(team) : null), [team]);
  const strategyValidation = useMemo(
    () => (team && strategy ? getStrategyValidation(strategy, team.members, DEFAULT_REGULATION) : null),
    [team, strategy],
  );

  if (!team) {
    return (
      <ResponsiveScreen maxWidth={880}>
        <View style={styles.container}>
          <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  if (!strategy) {
    return (
      <ResponsiveScreen maxWidth={880}>
        <View style={styles.container}>
          <View style={styles.emptyStateCard}>
            <Feather name="compass" size={28} color={elementalColors.textMuted} />
            <Text style={styles.emptyStateTitle}>No battle strategy yet</Text>
            <Text style={styles.emptyStateBody}>
              Battle Strategy now shows strategy imported from an external AI (ChatGPT, Claude) rather than
              computing recommendations itself. Generate a prompt for an AI to build a team and strategy, or import
              a strategy for this team.
            </Text>
            <Button label="Generate AI Prompt" onPress={() => router.push("/generate-prompt")} />
            <Button label="Import a Strategy for This Team" onPress={() => router.push(`/team/${team.id}/reimport-strategy`)} variant="secondary" />
          </View>
        </View>
      </ResponsiveScreen>
    );
  }

  const issues = strategyValidation?.issues ?? [];

  function updateStrategyField<K extends keyof StrategyContent>(key: K, value: StrategyContent[K]) {
    if (!strategy) return;
    saveStrategy({ ...strategy, [key]: value, updatedAt: new Date().toISOString() });
  }

  const startCreate = (kind: EntryKind) => setEditing({ kind, index: null });
  const startEdit = (kind: EntryKind, index: number) => setEditing({ kind, index });
  const cancelEdit = () => setEditing(null);

  const editorInitialValue = (): string => {
    if (!editing) return "";
    if (editing.index === null) return BLANK_TEMPLATE[editing.kind];
    switch (editing.kind) {
      case "lead":
        return JSON.stringify(strategy.leadCombinations[editing.index], null, 2);
      case "matchup":
        return JSON.stringify(strategy.matchups[editing.index], null, 2);
      case "threat":
        return JSON.stringify(strategy.threats[editing.index], null, 2);
      case "variation":
        return JSON.stringify(strategy.variations[editing.index], null, 2);
    }
  };

  const handleSaveEntry = (text: string): string | null => {
    if (!editing) return "Nothing to save.";
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return "That doesn't look like valid JSON.";
    }

    const withId = <T extends { id?: string }>(entry: T): T => (entry.id ? entry : { ...entry, id: `entry-${Date.now()}` });

    switch (editing.kind) {
      case "lead": {
        const result = LeadCombinationSchema.safeParse(parsed);
        if (!result.success) return formatZodError(result.error);
        const entry = refreshLeadCombinationFingerprints(withId(result.data) as LeadCombination, team.members);
        const arr =
          editing.index === null
            ? [...strategy.leadCombinations, entry]
            : strategy.leadCombinations.map((e, i) => (i === editing.index ? entry : e));
        updateStrategyField("leadCombinations", arr);
        break;
      }
      case "matchup": {
        const result = MatchupStrategySchema.safeParse(parsed);
        if (!result.success) return formatZodError(result.error);
        const entry = refreshMatchupFingerprints(withId(result.data) as MatchupStrategy, team.members);
        const arr = editing.index === null ? [...strategy.matchups, entry] : strategy.matchups.map((e, i) => (i === editing.index ? entry : e));
        updateStrategyField("matchups", arr);
        break;
      }
      case "threat": {
        const result = ThreatEntrySchema.safeParse(parsed);
        if (!result.success) return formatZodError(result.error);
        const entry = refreshThreatFingerprints(withId(result.data) as ThreatEntry, team.members);
        const arr = editing.index === null ? [...strategy.threats, entry] : strategy.threats.map((e, i) => (i === editing.index ? entry : e));
        updateStrategyField("threats", arr);
        break;
      }
      case "variation": {
        const result = TeamVariationSchema.safeParse(parsed);
        if (!result.success) return formatZodError(result.error);
        const entry = withId(result.data) as TeamVariation;
        const arr = editing.index === null ? [...strategy.variations, entry] : strategy.variations.map((e, i) => (i === editing.index ? entry : e));
        updateStrategyField("variations", arr);
        break;
      }
    }
    setEditing(null);
    return null;
  };

  const handleRemove = (kind: EntryKind, index: number) => {
    confirmDestructiveAction("Remove this entry?", "This can't be undone.", "Remove", () => {
      switch (kind) {
        case "lead":
          updateStrategyField("leadCombinations", removeArrayItem(strategy.leadCombinations, index));
          break;
        case "matchup":
          updateStrategyField("matchups", removeArrayItem(strategy.matchups, index));
          break;
        case "threat":
          updateStrategyField("threats", removeArrayItem(strategy.threats, index));
          break;
        case "variation":
          updateStrategyField("variations", removeArrayItem(strategy.variations, index));
          break;
      }
    });
  };

  const handleMove = (kind: EntryKind, index: number, direction: -1 | 1) => {
    switch (kind) {
      case "lead":
        updateStrategyField("leadCombinations", moveArrayItem(strategy.leadCombinations, index, direction));
        break;
      case "matchup":
        updateStrategyField("matchups", moveArrayItem(strategy.matchups, index, direction));
        break;
      case "threat":
        updateStrategyField("threats", moveArrayItem(strategy.threats, index, direction));
        break;
      case "variation":
        updateStrategyField("variations", moveArrayItem(strategy.variations, index, direction));
        break;
    }
  };

  const handleImportFullTeamVariation = (variation: Extract<TeamVariation, { kind: "full-team" }>) => {
    const result = parseShowdownTeamText(variation.showdownText, TEAM_TEXT_FIXTURES, DEFAULT_REGULATION.rosterSize);
    const imported = importTeam(result.members, variation.name);
    router.push(`/team/${imported.id}`);
  };

  const handleApplyPartialChange = (change: { memberIndex: number; showdownText: string }) => {
    const result = parseShowdownTeamText(change.showdownText, TEAM_TEXT_FIXTURES, 1);
    const newMember = result.members[0];
    if (!newMember) return;
    updateMember(team.id, change.memberIndex, () => newMember);
  };

  return (
    <ResponsiveScreen maxWidth={880}>
      <View style={styles.root}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(40, insets.bottom + 24) }]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.pageSubtitle}>Imported battle strategy for this team</Text>
          <Text style={styles.headerLink} onPress={() => router.push(`/team/${team.id}/reimport-strategy`)}>
            Re-import Strategy
          </Text>
        </View>

        {activeTab === "best-leads" && (
          <View style={styles.tabBody}>
            {strategy.leadCombinations.length === 0 ? (
              <Text style={styles.helper}>This strategy has no lead combinations yet.</Text>
            ) : (
              strategy.leadCombinations.map((combo, index) => (
                <LeadCombinationCard
                  key={combo.id ?? index}
                  team={team}
                  combo={combo}
                  issues={issuesForPath(issues, ["leadCombinations", index])}
                  badgeLabel={combo.isPrimary ? "Primary Lead" : "Alternative Lead"}
                  isPrimary={combo.isPrimary}
                  teamWinConditions={{ primary: strategy.primaryWinCondition, secondary: strategy.secondaryWinCondition }}
                  onEdit={() => startEdit("lead", index)}
                  onRemove={() => handleRemove("lead", index)}
                  onMoveUp={index > 0 ? () => handleMove("lead", index, -1) : undefined}
                  onMoveDown={index < strategy.leadCombinations.length - 1 ? () => handleMove("lead", index, 1) : undefined}
                />
              ))
            )}
            {editing?.kind === "lead" && (
              <EntryJsonEditor
                title={editing.index === null ? "New lead combination" : "Edit lead combination"}
                initialValue={editorInitialValue()}
                onSave={handleSaveEntry}
                onCancel={cancelEdit}
              />
            )}
            <Button label="Add Lead Combination" variant="secondary" onPress={() => startCreate("lead")} />

            {synergy && (
              <ExpandableCard header={<Text style={styles.expandableHeader}>Team weaknesses &amp; role coverage</Text>}>
                <Text style={styles.subsectionTitle}>Redundant weaknesses</Text>
                {synergy.redundantWeaknesses.length === 0 ? (
                  <Text style={styles.helper}>No attacking type is shared as a 4x/2x weakness by 2+ roster members.</Text>
                ) : (
                  synergy.redundantWeaknesses.map((entry, index) => (
                    <View key={index} style={styles.weaknessRow}>
                      <Text
                        style={[
                          styles.weaknessBadge,
                          { backgroundColor: cellBackgroundColor(entry.multiplier), color: cellTextColor(entry.multiplier) },
                        ]}
                      >
                        {entry.multiplier}× {TYPE_ABBREVIATION[entry.attackingType]}
                      </Text>
                      <Text style={styles.weaknessDetail}>{entry.affectedMemberIndexes.length} members share this weakness</Text>
                    </View>
                  ))
                )}
                <Text style={[styles.subsectionTitle, styles.roleCoverageSpacing]}>Role coverage</Text>
                {synergy.roleCoverage.map((entry) => (
                  <View key={entry.tag} style={styles.roleRow}>
                    <Text style={[styles.rolePresence, entry.present ? styles.rolePresent : styles.roleAbsent]}>
                      {entry.present ? "✓" : "—"}
                    </Text>
                    <Text style={styles.roleLabel}>{ROLE_TAG_LABELS[entry.tag]}</Text>
                  </View>
                ))}
              </ExpandableCard>
            )}
          </View>
        )}

        {activeTab === "matchups" && (
          <View style={styles.tabBody}>
            {strategy.matchups.length === 0 ? (
              <Text style={styles.helper}>No imported matchup strategies yet.</Text>
            ) : (
              strategy.matchups.map((matchup, index) => {
                const archetype = findArchetype(matchup.opposingArchetype);
                const linkedCombination = matchup.recommendedLeadId
                  ? (strategy.leadCombinations.find((c) => c.id === matchup.recommendedLeadId) ?? null)
                  : null;
                return (
                  <View key={matchup.id ?? index} style={styles.entryGroup}>
                    <MatchupCard
                      team={team}
                      matchup={matchup}
                      archetype={archetype}
                      linkedCombination={linkedCombination}
                      onEdit={() => startEdit("matchup", index)}
                      onRemove={() => handleRemove("matchup", index)}
                      onMoveUp={index > 0 ? () => handleMove("matchup", index, -1) : undefined}
                      onMoveDown={index < strategy.matchups.length - 1 ? () => handleMove("matchup", index, 1) : undefined}
                    />
                    {archetype && (
                      <ExpandableCard header={<Text style={styles.expandableHeader}>About {archetype.name}</Text>}>
                        <Text style={styles.subsectionTitle}>Common roles</Text>
                        {archetype.commonRoles.map((line, i) => (
                          <Text key={i} style={styles.helper}>
                            • {line}
                          </Text>
                        ))}
                        <Text style={[styles.subsectionTitle, styles.roleCoverageSpacing]}>Potential weaknesses</Text>
                        {archetype.potentialWeaknesses.map((line, i) => (
                          <Text key={i} style={styles.helper}>
                            • {line}
                          </Text>
                        ))}
                      </ExpandableCard>
                    )}
                  </View>
                );
              })
            )}
            {editing?.kind === "matchup" && (
              <EntryJsonEditor
                title={editing.index === null ? "New matchup" : "Edit matchup"}
                initialValue={editorInitialValue()}
                onSave={handleSaveEntry}
                onCancel={cancelEdit}
              />
            )}
            <Button label="Add Matchup" variant="secondary" onPress={() => startCreate("matchup")} />

            <View style={styles.shortcutRow}>
              <Feather name="clipboard" size={16} color={elementalColors.primary} />
              <Text style={styles.shortcutText} onPress={() => router.push(`/team/${team.id}/scout`)}>
                Analyse a specific opponent team (Opponent Scout)
              </Text>
              <Feather name="chevron-right" size={18} color={elementalColors.textMuted} />
            </View>
          </View>
        )}

        {activeTab === "threats-plans" && (
          <View style={styles.tabBody}>
            <Pressable
              style={styles.winConditionCard}
              onPress={() => setWinConditionsExpanded((prev) => !prev)}
              accessibilityRole="button"
              aria-expanded={winConditionsExpanded}
            >
              <View style={styles.winConditionHeaderRow}>
                <Text style={styles.subsectionTitle}>Team Win Conditions</Text>
                <Feather name={winConditionsExpanded ? "chevron-up" : "chevron-down"} size={16} color={elementalColors.textMuted} />
              </View>
              <Text style={styles.helper} numberOfLines={winConditionsExpanded ? undefined : 1}>
                {strategy.primaryWinCondition}
              </Text>
              {winConditionsExpanded && strategy.secondaryWinCondition && (
                <>
                  <Text style={[styles.subsectionTitle, styles.roleCoverageSpacing]}>Secondary win condition</Text>
                  <Text style={styles.helper}>{strategy.secondaryWinCondition}</Text>
                </>
              )}
            </Pressable>

            {strategy.memberRoles.length > 0 && (
              <View>
                <Text style={styles.subsectionTitle}>Roles</Text>
                {strategy.memberRoles.map((entry, index) => {
                  const display = resolveMemberDisplay(team.members[entry.member.memberIndex]?.formId ?? null);
                  const entryIssues = issuesForPath(issues, ["memberRoles", index]);
                  return (
                    <View key={index} style={styles.roleEntryRow}>
                      {display && <PokemonPortrait sprite={display.artwork} tintType={display.types[0]} size="sm" />}
                      <View style={styles.roleEntryTextCol}>
                        <Text style={styles.roleEntryName}>{display?.name ?? entry.member.expectedPokemonName}</Text>
                        <Text style={styles.helper}>{entry.role}</Text>
                        {entryIssues.map((issue, i) => (
                          <Text key={i} style={styles.warningText}>
                            ⚠ {issue.message}
                          </Text>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            <View>
              <Text style={styles.subsectionTitle}>Key threats &amp; defensive answers</Text>
              {strategy.threats.map((threat, index) => (
                <View key={threat.id ?? index} style={styles.threatCard}>
                  <EntryToolbar
                    onEdit={() => startEdit("threat", index)}
                    onRemove={() => handleRemove("threat", index)}
                    onMoveUp={index > 0 ? () => handleMove("threat", index, -1) : undefined}
                    onMoveDown={index < strategy.threats.length - 1 ? () => handleMove("threat", index, 1) : undefined}
                  />
                  <Text style={styles.helper}>{threat.description}</Text>
                  {threat.defensiveAnswers.length > 0 && (
                    <View style={styles.backlineRow}>
                      {threat.defensiveAnswers.map((ref) => {
                        const display = resolveMemberDisplay(team.members[ref.memberIndex]?.formId ?? null);
                        if (!display) return null;
                        return (
                          <View key={ref.memberIndex} style={styles.memberChip}>
                            <PokemonPortrait sprite={display.artwork} tintType={display.types[0]} size="sm" />
                            <Text style={styles.memberChipName} numberOfLines={1}>
                              {display.name}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  )}
                  {threat.notes && <Text style={styles.helper}>{threat.notes}</Text>}
                </View>
              ))}
              {editing?.kind === "threat" && (
                <EntryJsonEditor
                  title={editing.index === null ? "New threat" : "Edit threat"}
                  initialValue={editorInitialValue()}
                  onSave={handleSaveEntry}
                  onCancel={cancelEdit}
                />
              )}
              <Button label="Add Threat" variant="secondary" onPress={() => startCreate("threat")} />
            </View>

            <View>
              <Text style={styles.subsectionTitle}>Alternative builds &amp; variations</Text>
              {strategy.variations.map((variation, index) => (
                <View key={variation.id ?? index} style={styles.threatCard}>
                  <EntryToolbar
                    onEdit={() => startEdit("variation", index)}
                    onRemove={() => handleRemove("variation", index)}
                    onMoveUp={index > 0 ? () => handleMove("variation", index, -1) : undefined}
                    onMoveDown={index < strategy.variations.length - 1 ? () => handleMove("variation", index, 1) : undefined}
                  />
                  <Text style={styles.roleEntryName}>{variation.name}</Text>
                  <Text style={styles.helper}>{variation.description}</Text>
                  {variation.kind === "full-team" ? (
                    <Button label="Import as New Team" variant="secondary" onPress={() => handleImportFullTeamVariation(variation)} />
                  ) : (
                    variation.changes.map((change, i) => {
                      const display = resolveMemberDisplay(team.members[change.memberIndex]?.formId ?? null);
                      return (
                        <View key={i} style={styles.partialChangeRow}>
                          <Text style={styles.helper}>
                            Swap slot {change.memberIndex + 1} ({display?.name ?? "unknown"})
                          </Text>
                          <Button label="Apply to This Slot" variant="secondary" onPress={() => handleApplyPartialChange(change)} />
                        </View>
                      );
                    })
                  )}
                </View>
              ))}
              {editing?.kind === "variation" && (
                <EntryJsonEditor
                  title={editing.index === null ? "New variation" : "Edit variation"}
                  initialValue={editorInitialValue()}
                  onSave={handleSaveEntry}
                  onCancel={cancelEdit}
                />
              )}
              <Button label="Add Variation" variant="secondary" onPress={() => startCreate("variation")} />
            </View>
          </View>
        )}

        <Text style={styles.caveat}>
          Imported strategic advice has not been independently verified - mechanical build legality is checked
          against this app's real data (see any flagged references above), but tactical reasoning is the external
          AI's own, not a simulated battle.
        </Text>
      </ScrollView>

      {/* Moved from above the scroll content to a fixed bottom bar - the
          main app nav lives at the bottom (AppShell.tsx), and the top
          placement made this hard to reach/tap on a tall phone. */}
      <View style={[styles.bottomTabBar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        <SegmentedControl
          options={[
            { id: "best-leads", label: "Best Leads" },
            { id: "matchups", label: "Matchups" },
            { id: "threats-plans", label: "Threats & Plans" },
          ]}
          selectedId={activeTab}
          onSelect={setActiveTab}
        />
      </View>
      </View>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  bottomTabBar: {
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
    backgroundColor: elementalColors.surface,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: "center",
  },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  emptyStateCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.lg,
    gap: spacing.sm,
    alignItems: "center",
    marginTop: spacing.lg,
  },
  emptyStateTitle: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  emptyStateBody: { fontSize: 13, color: elementalColors.textMuted, textAlign: "center", lineHeight: 18, marginBottom: spacing.sm },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pageSubtitle: { fontSize: 13, color: elementalColors.textMuted, marginBottom: spacing.xs },
  headerLink: { fontSize: 12, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.primary },
  tabBody: { gap: spacing.sm },
  entryGroup: { gap: 4 },
  helper: { fontSize: 13, color: elementalColors.textMuted, lineHeight: 18 },
  expandableHeader: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  subsectionTitle: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  roleCoverageSpacing: { marginTop: spacing.sm },
  weaknessRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  weaknessBadge: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
    minWidth: 64,
    textAlign: "center",
  },
  weaknessDetail: { fontSize: 12, color: elementalColors.textMuted },
  roleRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 4 },
  rolePresence: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, width: 16 },
  rolePresent: { color: elementalColors.success },
  roleAbsent: { color: elementalColors.textFaint },
  roleLabel: { fontSize: 12, color: elementalColors.textMuted, flex: 1 },
  shortcutRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
    marginTop: spacing.xs,
  },
  shortcutText: { flex: 1, fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.primary },
  winConditionCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.md,
    gap: 4,
  },
  winConditionHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  roleEntryRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm, marginTop: spacing.xs },
  roleEntryTextCol: { flex: 1, minWidth: 0 },
  roleEntryName: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  threatCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.sm,
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  backlineRow: { flexDirection: "row", gap: spacing.md, flexWrap: "wrap" },
  memberChip: { alignItems: "center", width: 64 },
  memberChipName: { marginTop: 2, fontSize: 11, fontFamily: fontFamily.medium, color: elementalColors.text },
  partialChangeRow: { gap: 4, marginTop: 4 },
  warningText: { fontSize: 11, color: elementalColors.warning },
  caveat: { fontSize: 11, color: elementalColors.textFaint, marginTop: spacing.sm, marginBottom: 20 },
});
