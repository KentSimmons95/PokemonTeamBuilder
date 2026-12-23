import { finalizeStrategyContent, parseEnhancedTeamImport } from "@pokemon-champions/rules-engine";
import type { BattleStrategyDocument } from "@pokemon-champions/schemas";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../../src/components/Button";
import { Chip } from "../../../src/components/Chip";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { useBattleStrategies } from "../../../src/state/battleStrategyContext";
import { elementalColors, fontFamily, radius, spacing } from "../../../src/constants/elementalTheme";
import { useBottomSafePadding } from "../../../src/hooks/useBottomSafePadding";
import { useTeams } from "../../../src/state/teamsContext";

type SectionKey = "overview" | "leadCombinations" | "matchups" | "threats" | "variations";
type Choice = "keep" | "replace";

const SECTION_LABELS: Record<SectionKey, string> = {
  overview: "Win conditions, description & playstyle",
  leadCombinations: "Lead combinations",
  matchups: "Matchups",
  threats: "Threats",
  variations: "Variations",
};

export default function ReimportStrategyScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const router = useRouter();
  const { getTeam } = useTeams();
  const { getStrategy, saveStrategy } = useBattleStrategies();
  const bottomSafePadding = useBottomSafePadding();
  const team = getTeam(teamId);
  const existing = team ? getStrategy(team.id) : undefined;

  const [text, setText] = useState("");
  const [actionableError, setActionableError] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<ReturnType<typeof finalizeStrategyContent>["content"] | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [choices, setChoices] = useState<Record<SectionKey, Choice>>({
    overview: "keep",
    leadCombinations: "keep",
    matchups: "keep",
    threats: "keep",
    variations: "keep",
  });

  if (!team) {
    return (
      <ResponsiveScreen maxWidth={720}>
        <View style={styles.container}>
          <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const handleParse = () => {
    setActionableError(null);
    setIncoming(null);
    setWarnings([]);
    const trimmed = text.trim();
    if (!trimmed) return;

    const result = parseEnhancedTeamImport(trimmed);
    if (result.kind === "not-enhanced") {
      setActionableError("This doesn't look like an Enhanced Team Import (no \"schemaVersion\" field found).");
      return;
    }
    if (result.kind === "unsupported-version") {
      setActionableError(`This import uses schema version ${JSON.stringify(result.version)}, but this app version only supports version 1.`);
      return;
    }
    if (result.kind === "invalid") {
      setActionableError(`This looks like an enhanced import, but it doesn't match the expected format: ${result.error}`);
      return;
    }

    // Re-importing here targets this team's CURRENT roster, not whatever
    // showdownText came with the pasted document - this screen only ever
    // refreshes strategy content, never the team's builds. Member
    // references are validated/fingerprinted against the real, current
    // team.members, so a mismatch surfaces as a normal stale-reference
    // warning rather than silently trusting the pasted roster.
    const { content, warnings: idWarnings } = finalizeStrategyContent(result.envelope.strategy, team.members);
    setIncoming(content);
    setWarnings(idWarnings);
  };

  const setChoice = (section: SectionKey, choice: Choice) => setChoices((prev) => ({ ...prev, [section]: choice }));

  const handleConfirm = () => {
    if (!incoming) return;
    const now = new Date().toISOString();
    const base: BattleStrategyDocument =
      existing ?? {
        teamId: team.id,
        generatedBy: "manual",
        primaryWinCondition: incoming.primaryWinCondition,
        memberRoles: [],
        leadCombinations: [],
        matchups: [],
        threats: [],
        variations: [],
        createdAt: now,
        updatedAt: now,
      };

    const merged: BattleStrategyDocument = {
      ...base,
      ...(choices.overview === "replace"
        ? {
            description: incoming.description,
            playstyle: incoming.playstyle,
            primaryWinCondition: incoming.primaryWinCondition,
            secondaryWinCondition: incoming.secondaryWinCondition,
            memberRoles: incoming.memberRoles,
          }
        : {}),
      leadCombinations: choices.leadCombinations === "replace" ? incoming.leadCombinations : base.leadCombinations,
      matchups: choices.matchups === "replace" ? incoming.matchups : base.matchups,
      threats: choices.threats === "replace" ? incoming.threats : base.threats,
      variations: choices.variations === "replace" ? incoming.variations : base.variations,
      updatedAt: now,
    };

    saveStrategy(merged);
    router.replace(`/team/${team.id}/leads`);
  };

  const countFor = (section: SectionKey): { current: number; incoming: number } => {
    if (section === "overview") return { current: existing ? 1 : 0, incoming: 1 };
    const key = section;
    return { current: existing?.[key].length ?? 0, incoming: incoming?.[key].length ?? 0 };
  };

  return (
    <ResponsiveScreen maxWidth={720}>
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: bottomSafePadding }]}>
        <Text style={styles.helper}>
          Paste an updated Enhanced Team Import for this team. Nothing is overwritten until you confirm - every
          section below defaults to keeping what's already saved.
        </Text>
        <TextInput
          style={styles.textArea}
          value={text}
          onChangeText={setText}
          placeholder="Paste an Enhanced Team Import JSON document here"
          placeholderTextColor={elementalColors.textFaint}
          multiline
          autoCorrect={false}
          autoCapitalize="none"
          textAlignVertical="top"
        />
        <Button label="Parse" onPress={handleParse} variant="secondary" />

        {actionableError && <Text style={styles.error}>{actionableError}</Text>}

        {incoming && (
          <View style={styles.previewCard}>
            {warnings.length > 0 && (
              <View style={styles.warningBlock}>
                {warnings.map((w, i) => (
                  <Text key={i} style={styles.warningText}>
                    ⚠ {w}
                  </Text>
                ))}
              </View>
            )}
            {(Object.keys(SECTION_LABELS) as SectionKey[]).map((section) => {
              const { current, incoming: incomingCount } = countFor(section);
              return (
                <View key={section} style={styles.sectionRow}>
                  <Text style={styles.sectionLabel}>{SECTION_LABELS[section]}</Text>
                  <Text style={styles.sectionCounts}>
                    Current: {current} · Imported: {incomingCount}
                  </Text>
                  <View style={styles.chipRow}>
                    <Chip label="Keep current" selected={choices[section] === "keep"} onPress={() => setChoice(section, "keep")} />
                    <Chip
                      label="Replace with imported"
                      selected={choices[section] === "replace"}
                      onPress={() => setChoice(section, "replace")}
                    />
                  </View>
                </View>
              );
            })}
            <Button label="Confirm" onPress={handleConfirm} />
          </View>
        )}
      </ScrollView>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  helper: { fontSize: 13, color: elementalColors.textMuted, lineHeight: 18 },
  textArea: {
    minHeight: 160,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    backgroundColor: elementalColors.surface,
    color: elementalColors.text,
    padding: spacing.sm,
    fontSize: 13,
    fontFamily: "monospace",
  },
  error: { fontSize: 13, color: elementalColors.danger },
  previewCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  warningBlock: { gap: 4 },
  warningText: { fontSize: 12, color: elementalColors.warning },
  sectionRow: { gap: 4, borderTopWidth: 1, borderTopColor: elementalColors.border, paddingTop: spacing.sm },
  sectionLabel: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  sectionCounts: { fontSize: 12, color: elementalColors.textMuted },
  chipRow: { flexDirection: "row", gap: 4 },
});
