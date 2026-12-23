import { finalizeStrategyContent, importTeamFromJson, parseEnhancedTeamImport, parseShowdownTeamText } from "@pokemon-champions/rules-engine";
import type { BattleStrategyDocument, StatAllocation, StrategyContent, Team, TeamMember, ValidationResult } from "@pokemon-champions/schemas";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { Button } from "../src/components/Button";
import { ResponsiveScreen } from "../src/components/ResponsiveScreen";
import { elementalColors, fontFamily, radius, spacing } from "../src/constants/elementalTheme";
import { useBottomSafePadding } from "../src/hooks/useBottomSafePadding";
import { getStrategyValidation } from "../src/state/analysis";
import { confirmDestructiveAction } from "../src/state/confirm";
import { DEFAULT_REGULATION, FORMS_BY_ID, TEAM_TEXT_FIXTURES } from "../src/state/lookups";
import { createBlankMember } from "../src/state/seedData";
import { useTeams } from "../src/state/teamsContext";
import { validate } from "../src/state/validate";

const ROSTER_SIZE = DEFAULT_REGULATION.rosterSize;

const STAT_LABELS: Array<[keyof StatAllocation, string]> = [
  ["hp", "HP"],
  ["attack", "Atk"],
  ["defense", "Def"],
  ["specialAttack", "SpA"],
  ["specialDefense", "SpD"],
  ["speed", "Spe"],
];

function formatStatAllocation(allocation: StatAllocation): string {
  return STAT_LABELS.map(([key, label]) => `${label} ${allocation[key]}`).join(" / ");
}

function normalizeRosterLength(members: TeamMember[]): TeamMember[] {
  const trimmed = members.slice(0, ROSTER_SIZE);
  while (trimmed.length < ROSTER_SIZE) trimmed.push(createBlankMember());
  return trimmed;
}

interface StrategyPreview {
  content: StrategyContent;
  teamName: string;
  teamDescription?: string;
  teamPlaystyle?: string;
  // Id-remap warnings (finalizeStrategyContent) + validateStrategyContent's
  // issues, already formatted for display - kept in its own "Strategy
  // warnings" section, separate from build issues, per "clearly distinguish
  // mechanically validated information from unverified strategic advice."
  messages: string[];
}

function buildDraftTeam(name: string, regulationId: string, members: TeamMember[]): Team {
  const now = new Date().toISOString();
  return { id: "draft", name, regulationId, members, createdAt: now, updatedAt: now };
}

export default function ImportTeamScreen() {
  const router = useRouter();
  const { height: windowHeight } = useWindowDimensions();
  const bottomSafePadding = useBottomSafePadding();
  const { importTeam, importTeamWithStrategy } = useTeams();
  const [text, setText] = useState("");
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [actionableError, setActionableError] = useState<string | null>(null);
  const [strategyPreview, setStrategyPreview] = useState<StrategyPreview | null>(null);
  const [buildValidation, setBuildValidation] = useState<ValidationResult | null>(null);
  const [plainImportName, setPlainImportName] = useState("");

  const handlePreview = () => {
    setParseError(null);
    setActionableError(null);
    setMembers(null);
    setWarnings([]);
    setStrategyPreview(null);
    setBuildValidation(null);
    const trimmedText = text.trim();
    if (!trimmedText) return;

    // Per "provide actionable errors for unsupported schema versions and
    // invalid enhanced imports instead of silently falling back to another
    // import format": the moment this looks like a definite enhanced-import
    // attempt (a schemaVersion key at all), stop here on failure rather
    // than trying the plain-JSON/Showdown-text paths next.
    const enhancedResult = parseEnhancedTeamImport(trimmedText);
    if (enhancedResult.kind === "unsupported-version") {
      setActionableError(
        `This import uses schema version ${JSON.stringify(enhancedResult.version)}, but this app version only supports version 1.`,
      );
      return;
    }
    if (enhancedResult.kind === "invalid") {
      setActionableError(`This looks like an enhanced import, but it doesn't match the expected format: ${enhancedResult.error}`);
      return;
    }

    if (enhancedResult.kind === "success") {
      const { envelope } = enhancedResult;
      // Unlike the opponent-scouting flows elsewhere in this app (which
      // filter out unresolved Pokemon, since a partial opponent paste is
      // normal there), this preview must keep every slot at its original
      // index - the strategy's memberIndex references depend on it, and
      // parseShowdownTeamText already preserves position for exactly this
      // reason.
      const parsedTeam = parseShowdownTeamText(envelope.showdownText, TEAM_TEXT_FIXTURES, ROSTER_SIZE);
      const regulationMessages =
        envelope.team.regulationId === DEFAULT_REGULATION.id
          ? []
          : [`Requested regulation "${envelope.team.regulationId}" isn't available in this app - using ${DEFAULT_REGULATION.name} instead.`];

      const { content, warnings: idWarnings } = finalizeStrategyContent(envelope.strategy, parsedTeam.members);
      const strategyValidation = getStrategyValidation(content, parsedTeam.members, DEFAULT_REGULATION);

      setMembers(parsedTeam.members);
      setWarnings(parsedTeam.warnings);
      setStrategyPreview({
        content,
        teamName: envelope.team.name,
        teamDescription: envelope.team.description,
        teamPlaystyle: envelope.team.playstyle,
        messages: [
          ...regulationMessages,
          ...idWarnings,
          // "info" issues (currently just unrecognized-archetype) are
          // non-actionable notes about how a matchup will render, not
          // something the user needs to review at import time - keep this
          // list focused on things worth a second look.
          ...strategyValidation.issues
            .filter((issue) => issue.severity !== "info")
            .map((issue) => `[${issue.severity}] ${issue.message}`),
        ],
      });
      setBuildValidation(validate(buildDraftTeam(envelope.team.name, DEFAULT_REGULATION.id, parsedTeam.members)));
      return;
    }

    // Not a definite enhanced-import attempt at all - fall through to the
    // existing plain-TeamSchema/Showdown-text import paths, unchanged.
    const jsonResult = importTeamFromJson(trimmedText);
    if (jsonResult.team) {
      const normalized = normalizeRosterLength(jsonResult.team.members);
      setMembers(normalized);
      if (jsonResult.team.members.length !== ROSTER_SIZE) {
        setWarnings([`Source team had ${jsonResult.team.members.length} roster slots; adjusted to this app's ${ROSTER_SIZE}.`]);
      }
      setPlainImportName(jsonResult.team.name);
      setBuildValidation(validate(buildDraftTeam(jsonResult.team.name, jsonResult.team.regulationId, normalized)));
      return;
    }
    // Only treat it as a JSON error if it actually looked like JSON - a
    // Showdown-text paste will always fail JSON.parse, and that's expected,
    // not worth surfacing as an error.
    if (trimmedText.startsWith("{") || trimmedText.startsWith("[")) {
      setParseError(jsonResult.error ?? "Couldn't parse this as JSON.");
      return;
    }

    const result = parseShowdownTeamText(trimmedText, TEAM_TEXT_FIXTURES, ROSTER_SIZE);
    const name = `Imported Team ${new Date().toLocaleTimeString()}`;
    setMembers(result.members);
    setWarnings(result.warnings);
    setPlainImportName(name);
    setBuildValidation(validate(buildDraftTeam(name, DEFAULT_REGULATION.id, result.members)));
  };

  const runImport = () => {
    if (!members) return null;
    if (strategyPreview) {
      return importTeamWithStrategy(members, strategyPreview.teamName, (teamId) => {
        const now = new Date().toISOString();
        const doc: BattleStrategyDocument = {
          ...strategyPreview.content,
          teamId,
          generatedBy: "external-ai",
          createdAt: now,
          updatedAt: now,
        };
        return doc;
      });
    }
    return importTeam(members, plainImportName || `Imported Team ${new Date().toLocaleTimeString()}`);
  };

  const handleImport = () => {
    const imported = runImport();
    if (imported) router.replace(`/team/${imported.id}`);
  };

  const handleSaveAsInvalidDraft = () => {
    confirmDestructiveAction(
      "Save as invalid draft?",
      "This team has legality errors (shown above) and isn't tournament-ready. It will still be saved so you can fix it in the normal editor.",
      "Save Anyway",
      () => {
        const imported = runImport();
        if (imported) router.replace(`/team/${imported.id}`);
      },
    );
  };

  const resolvedCount = members?.filter((member) => member.formId !== null).length ?? 0;
  const hasBuildErrors = buildValidation ? !buildValidation.valid : false;

  return (
    <ResponsiveScreen maxWidth={720}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingBottom: bottomSafePadding }]}
      >
        <Text style={styles.helper}>
          Paste a Pokémon Showdown-format team export, JSON previously exported from this app, or an Enhanced Team
          Import (a complete team plus battle strategy, generated by an external AI - see Generate AI Prompt).
        </Text>
        <TextInput
          style={[styles.textArea, { maxHeight: windowHeight * 0.5 }]}
          value={text}
          onChangeText={setText}
          placeholder={"Heatran @ Leftovers\nAbility: Flash Fire\nEVs: 252 SpA / 4 SpD / 252 Spe\nHardy Nature\n- Protect"}
          placeholderTextColor={elementalColors.textFaint}
          multiline
          scrollEnabled
          autoCorrect={false}
          autoCapitalize="none"
          textAlignVertical="top"
        />
        <Button label="Preview" onPress={handlePreview} variant="secondary" />

        {parseError && <Text style={styles.error}>{parseError}</Text>}
        {actionableError && <Text style={styles.error}>{actionableError}</Text>}

        {members && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>
              {resolvedCount} of {ROSTER_SIZE} Pokémon resolved
            </Text>
            {strategyPreview?.teamDescription && <Text style={styles.helper}>{strategyPreview.teamDescription}</Text>}
            {strategyPreview?.teamPlaystyle && <Text style={styles.helper}>Playstyle: {strategyPreview.teamPlaystyle}</Text>}
            {members.map((member, index) => (
              <View key={index}>
                <Text style={styles.previewRow}>
                  {index + 1}. {member.formId ? FORMS_BY_ID[member.formId]?.name : "(empty slot)"}
                </Text>
                {member.formId && <Text style={styles.statRow}>{formatStatAllocation(member.statAllocation)}</Text>}
              </View>
            ))}
            {warnings.length > 0 && (
              <View style={styles.warningBlock}>
                {warnings.map((warning, index) => (
                  <Text key={index} style={styles.warningText}>
                    ⚠ {warning}
                  </Text>
                ))}
              </View>
            )}

            {buildValidation && buildValidation.issues.length > 0 && (
              <View style={styles.warningBlock}>
                <Text style={styles.sectionLabel}>Mechanical legality (validated against this app's data)</Text>
                {buildValidation.issues.map((issue, index) => (
                  <Text key={index} style={issue.severity === "error" ? styles.error : styles.warningText}>
                    [{issue.severity}] {issue.message}
                  </Text>
                ))}
              </View>
            )}

            {strategyPreview && strategyPreview.messages.length > 0 && (
              <View style={styles.warningBlock}>
                <Text style={styles.sectionLabel}>Strategy warnings (imported advice - not independently verified)</Text>
                {strategyPreview.messages.map((message, index) => (
                  <Text key={index} style={styles.warningText}>
                    ⚠ {message}
                  </Text>
                ))}
              </View>
            )}

            {hasBuildErrors ? (
              <>
                <Text style={styles.error}>Fix the errors above, or save anyway as a draft to fix later in the editor.</Text>
                <Button label="Save Anyway as Invalid Draft" onPress={handleSaveAsInvalidDraft} variant="secondary" />
              </>
            ) : (
              <Button label="Add to My Teams" onPress={handleImport} />
            )}
          </View>
        )}
      </ScrollView>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  helper: { fontSize: 13, color: elementalColors.textMuted, lineHeight: 18 },
  textArea: {
    minHeight: 180,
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
    gap: spacing.xs,
  },
  previewTitle: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginBottom: spacing.xs },
  previewRow: { fontSize: 13, color: elementalColors.text },
  statRow: { fontSize: 11, color: elementalColors.textMuted, marginBottom: 2 },
  sectionLabel: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginBottom: 2 },
  warningBlock: { marginTop: spacing.sm, gap: 4 },
  warningText: { fontSize: 12, color: elementalColors.warning },
});
