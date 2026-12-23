import { exportTeamToJson, serializeTeamToShowdownText } from "@pokemon-champions/rules-engine";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../../../src/components/Button";
import { Chip } from "../../../src/components/Chip";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { useBattleStrategies } from "../../../src/state/battleStrategyContext";
import { elementalColors, radius, spacing } from "../../../src/constants/elementalTheme";
import { useBottomSafePadding } from "../../../src/hooks/useBottomSafePadding";
import { ABILITIES_BY_ID, FORMS_BY_ID, ITEMS_BY_ID, MOVES_BY_ID, STAT_ALIGNMENTS_BY_ID } from "../../../src/state/lookups";
import { showAlert } from "../../../src/state/confirm";
import { useTeams } from "../../../src/state/teamsContext";

type Format = "text" | "json" | "strategy";

export default function ExportTeamScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { getTeam } = useTeams();
  const { getStrategy } = useBattleStrategies();
  const bottomSafePadding = useBottomSafePadding();
  const team = getTeam(teamId);
  const strategy = team ? getStrategy(team.id) : undefined;
  const [format, setFormat] = useState<Format>("text");

  const text = useMemo(() => {
    if (!team) return "";
    if (format === "strategy") return strategy ? JSON.stringify(strategy, null, 2) : "";
    if (format === "json") return exportTeamToJson(team);
    return serializeTeamToShowdownText(team, {
      formsById: FORMS_BY_ID,
      abilitiesById: ABILITIES_BY_ID,
      itemsById: ITEMS_BY_ID,
      movesById: MOVES_BY_ID,
      statAlignmentsById: STAT_ALIGNMENTS_BY_ID,
    });
  }, [team, strategy, format]);

  if (!team) {
    return (
      <ResponsiveScreen maxWidth={720}>
        <View style={styles.container}>
          <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const canCopy = Platform.OS === "web" && typeof navigator !== "undefined" && !!navigator.clipboard;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      showAlert("Copied", "Team copied to clipboard.");
    } catch {
      showAlert("Couldn't copy", "Select the text below and copy it manually.");
    }
  };

  return (
    <ResponsiveScreen maxWidth={720}>
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: bottomSafePadding }]}>
        <View style={styles.formatRow}>
          <Chip label="Showdown Text" selected={format === "text"} onPress={() => setFormat("text")} />
          <Chip label="JSON" selected={format === "json"} onPress={() => setFormat("json")} />
          {strategy && <Chip label="Strategy JSON" selected={format === "strategy"} onPress={() => setFormat("strategy")} />}
        </View>

        <Text selectable style={styles.textBlock}>
          {text ||
            (format === "strategy"
              ? "(This team has no imported/manual battle strategy yet.)"
              : "(This team has no Pokémon to export yet.)")}
        </Text>

        {canCopy ? (
          <Button label="Copy to Clipboard" onPress={handleCopy} />
        ) : (
          <Text style={styles.hint}>Press and hold the text above to select and copy it.</Text>
        )}
      </ScrollView>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  empty: { fontSize: 14, color: elementalColors.textMuted, textAlign: "center", padding: spacing.lg },
  formatRow: { flexDirection: "row", gap: spacing.xs },
  textBlock: {
    fontFamily: "monospace",
    fontSize: 13,
    color: elementalColors.text,
    backgroundColor: elementalColors.surface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    lineHeight: 19,
  },
  hint: { fontSize: 12, color: elementalColors.textMuted, textAlign: "center" },
});
