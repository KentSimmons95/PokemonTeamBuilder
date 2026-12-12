import { importTeamFromJson, parseShowdownTeamText } from "@pokemon-champions/rules-engine";
import type { TeamMember } from "@pokemon-champions/schemas";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../src/components/Button";
import { ResponsiveScreen } from "../src/components/ResponsiveScreen";
import { elementalColors, fontFamily, radius, spacing } from "../src/constants/elementalTheme";
import { ABILITIES, DEFAULT_REGULATION, FORMS, FORMS_BY_ID, ITEMS, MOVES, STAT_ALIGNMENTS } from "../src/state/lookups";
import { createBlankMember } from "../src/state/seedData";
import { useTeams } from "../src/state/teamsContext";

const ROSTER_SIZE = DEFAULT_REGULATION.rosterSize;

function normalizeRosterLength(members: TeamMember[]): TeamMember[] {
  const trimmed = members.slice(0, ROSTER_SIZE);
  while (trimmed.length < ROSTER_SIZE) trimmed.push(createBlankMember());
  return trimmed;
}

export default function ImportTeamScreen() {
  const router = useRouter();
  const { importTeam } = useTeams();
  const [text, setText] = useState("");
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);

  const handlePreview = () => {
    setParseError(null);
    setMembers(null);
    setWarnings([]);
    const trimmedText = text.trim();
    if (!trimmedText) return;

    const jsonResult = importTeamFromJson(trimmedText);
    if (jsonResult.team) {
      setMembers(normalizeRosterLength(jsonResult.team.members));
      if (jsonResult.team.members.length !== ROSTER_SIZE) {
        setWarnings([`Source team had ${jsonResult.team.members.length} roster slots; adjusted to this app's ${ROSTER_SIZE}.`]);
      }
      return;
    }
    // Only treat it as a JSON error if it actually looked like JSON - a
    // Showdown-text paste will always fail JSON.parse, and that's expected,
    // not worth surfacing as an error.
    if (trimmedText.startsWith("{") || trimmedText.startsWith("[")) {
      setParseError(jsonResult.error ?? "Couldn't parse this as JSON.");
      return;
    }

    const result = parseShowdownTeamText(
      trimmedText,
      { forms: FORMS, abilities: ABILITIES, items: ITEMS, moves: MOVES, statAlignments: STAT_ALIGNMENTS },
      ROSTER_SIZE,
    );
    setMembers(result.members);
    setWarnings(result.warnings);
  };

  const handleImport = () => {
    if (!members) return;
    const imported = importTeam(members, `Imported Team ${new Date().toLocaleTimeString()}`);
    router.replace(`/team/${imported.id}`);
  };

  const resolvedCount = members?.filter((member) => member.formId !== null).length ?? 0;

  return (
    <ResponsiveScreen maxWidth={720}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.helper}>
          Paste a Pokémon Showdown-format team export (from Showdown, Pikalytics, a forum post, etc.) or JSON
          previously exported from this app.
        </Text>
        <TextInput
          style={styles.textArea}
          value={text}
          onChangeText={setText}
          placeholder={"Heatran @ Leftovers\nAbility: Flash Fire\nEVs: 252 SpA / 4 SpD / 252 Spe\nHardy Nature\n- Protect"}
          placeholderTextColor={elementalColors.textFaint}
          multiline
          autoCorrect={false}
          autoCapitalize="none"
          textAlignVertical="top"
        />
        <Button label="Preview" onPress={handlePreview} variant="secondary" />

        {parseError && <Text style={styles.error}>{parseError}</Text>}

        {members && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>
              {resolvedCount} of {ROSTER_SIZE} Pokémon resolved
            </Text>
            {members.map((member, index) => (
              <Text key={index} style={styles.previewRow}>
                {index + 1}. {member.formId ? FORMS_BY_ID[member.formId]?.name : "(empty slot)"}
              </Text>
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
            <Button label="Add to My Teams" onPress={handleImport} />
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
  warningBlock: { marginTop: spacing.sm, gap: 4 },
  warningText: { fontSize: 12, color: elementalColors.warning },
});
