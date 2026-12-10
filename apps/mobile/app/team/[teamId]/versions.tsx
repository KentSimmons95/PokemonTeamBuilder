// Phase D: a log of AI-accepted edits for one team (never manual edits,
// see ARCHITECTURE.md §48). "Revert" restores the team's live state to an
// older snapshot silently - it does not itself create a new version.
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { TeamVersion } from "@pokemon-champions/schemas";
import { colors, radius, spacing } from "../../../src/constants/theme";
import { confirmDestructiveAction } from "../../../src/state/confirm";
import { loadTeamVersions } from "../../../src/state/storage";
import { useTeams } from "../../../src/state/teamsContext";

export default function TeamVersionsScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const router = useRouter();
  const { getTeam, restoreTeamFromSnapshot } = useTeams();
  const team = getTeam(teamId);
  const [versions, setVersions] = useState<TeamVersion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    loadTeamVersions(teamId)
      .then((loaded) => {
        if (!cancelled) setVersions(loaded.slice().reverse());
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
      <View style={styles.container}>
        <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
      </View>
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
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator />
        </View>
      ) : (
        <FlatList
          data={versions}
          keyExtractor={(version) => version.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No AI-accepted edits yet. Accepting a change the assistant proposes creates an entry here.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.summary}>{item.summary}</Text>
              <Text style={styles.timestamp}>{new Date(item.createdAt).toLocaleString()}</Text>
              <Pressable style={styles.revertButton} onPress={() => handleRevert(item)}>
                <Text style={styles.revertButtonText}>Revert to this version</Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  listContent: { padding: spacing.lg, gap: spacing.md },
  empty: { fontSize: 14, color: colors.textMuted, textAlign: "center", padding: spacing.lg },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  summary: { fontSize: 14, fontWeight: "600", color: colors.textPrimary },
  timestamp: { fontSize: 12, color: colors.textMuted },
  revertButton: {
    marginTop: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  revertButtonText: { fontSize: 13, fontWeight: "600", color: colors.primary },
});
