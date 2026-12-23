// Phase D: a log of AI-accepted edits for one team (never manual edits,
// see ARCHITECTURE.md §48). "Revert" restores the team's live state to an
// older snapshot silently - it does not itself create a new version.
import { summarizeBattleRecords } from "@pokemon-champions/rules-engine";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { BattleRecord, TeamVersion } from "@pokemon-champions/schemas";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { elementalColors, fontFamily, radius, spacing } from "../../../src/constants/elementalTheme";
import { useBottomSafePadding } from "../../../src/hooks/useBottomSafePadding";
import { confirmDestructiveAction } from "../../../src/state/confirm";
import { loadBattleRecords, loadTeamVersions } from "../../../src/state/storage";
import { useTeams } from "../../../src/state/teamsContext";

export default function TeamVersionsScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const router = useRouter();
  const { getTeam, restoreTeamFromSnapshot } = useTeams();
  const listBottomPadding = useBottomSafePadding();
  const team = getTeam(teamId);
  const [versions, setVersions] = useState<TeamVersion[]>([]);
  const [battleRecords, setBattleRecords] = useState<BattleRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadTeamVersions(teamId), loadBattleRecords(teamId)])
      .then(([loadedVersions, loadedBattleRecords]) => {
        if (cancelled) return;
        setVersions(loadedVersions.slice().reverse());
        setBattleRecords(loadedBattleRecords);
      })
      .catch((error) => console.error(`Failed to load versions for team "${teamId}"`, error))
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [teamId]);

  if (!team) {
    return (
      <ResponsiveScreen maxWidth={720}>
        <View style={styles.container}>
          <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const handleRevert = (version: TeamVersion) => {
    confirmDestructiveAction(
      "Revert to this version?",
      `"${team.name}" will be replaced with this version's roster. This does not create a new history entry.`,
      "Revert",
      () => {
        restoreTeamFromSnapshot(team.id, version.snapshot);
        router.back();
      },
    );
  };

  return (
    <ResponsiveScreen maxWidth={720}>
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={elementalColors.primary} />
        </View>
      ) : (
        <FlatList
          data={versions}
          keyExtractor={(version) => version.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No AI-accepted edits yet. Accepting a change the assistant proposes creates an entry here.
            </Text>
          }
          renderItem={({ item }) => {
            const versionBattles = summarizeBattleRecords(
              battleRecords.filter((record) => record.versionId === item.id),
            );
            return (
              <View style={styles.row}>
                <Text style={styles.summary}>{item.summary}</Text>
                <Text style={styles.timestamp}>{new Date(item.createdAt).toLocaleString()}</Text>
                {versionBattles.total > 0 && (
                  <Text style={styles.battleBadge}>
                    {versionBattles.wins}W-{versionBattles.losses}L-{versionBattles.draws}D ·{" "}
                    {(versionBattles.winRate * 100).toFixed(1)}% win rate
                  </Text>
                )}
                <Pressable
                  style={styles.revertButton}
                  onPress={() => handleRevert(item)}
                  accessibilityRole="button"
                  accessibilityLabel="Revert to this version"
                >
                  <Text style={styles.revertButtonText}>Revert to this version</Text>
                </Pressable>
              </View>
            );
          }}
        />
      )}
    </View>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  listContent: { padding: spacing.lg, gap: spacing.md },
  empty: { fontSize: 14, color: elementalColors.textMuted, textAlign: "center", padding: spacing.lg },
  row: {
    backgroundColor: elementalColors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  summary: { fontSize: 14, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  timestamp: { fontSize: 12, color: elementalColors.textMuted },
  battleBadge: { fontSize: 12, color: elementalColors.textMuted },
  revertButton: {
    marginTop: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: elementalColors.border,
    alignItems: "center",
  },
  revertButtonText: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.primary },
});
