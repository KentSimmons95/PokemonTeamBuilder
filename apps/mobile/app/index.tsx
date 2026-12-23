import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import type { Team } from "@pokemon-champions/schemas";
import { AppShell } from "../src/components/AppShell";
import { Button } from "../src/components/Button";
import { EmptyState } from "../src/components/EmptyState";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { TeamCard } from "../src/components/TeamCard";
import { elementalColors, fontFamily, spacing } from "../src/constants/elementalTheme";
import { useBottomSafePadding } from "../src/hooks/useBottomSafePadding";
import { POKEMON_ARTWORK_SPRITES } from "../src/constants/sprites";
import { confirmDestructiveAction } from "../src/state/confirm";
import { useTeams } from "../src/state/teamsContext";

const header = (
  <ScreenHeader title="My Teams" backgroundImage={require("../assets/headers/teams-sunset.webp")} pokemonOverlay={POKEMON_ARTWORK_SPRITES["charizard"]} />
);

export default function TeamListScreen() {
  const router = useRouter();
  const { teams, isLoading, loadError, retryLoad, addTeam, deleteTeam } = useTeams();
  const listBottomPadding = useBottomSafePadding();

  if (loadError) {
    return (
      <AppShell active="teams" header={header}>
        <StatusBar style="light" />
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Couldn't load your teams.</Text>
          <Text style={styles.errorDetail}>{loadError}</Text>
          <Button label="Retry" onPress={retryLoad} />
        </View>
      </AppShell>
    );
  }

  if (isLoading) {
    return (
      <AppShell active="teams" header={header}>
        <StatusBar style="light" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={elementalColors.primary} />
        </View>
      </AppShell>
    );
  }

  const handleNewTeam = () => {
    const team = addTeam();
    router.push(`/team/${team.id}`);
  };

  const handleDelete = (team: Team) => {
    confirmDestructiveAction("Delete team?", `"${team.name}" will be removed.`, "Delete", () => deleteTeam(team.id));
  };

  return (
    <AppShell active="teams" header={header}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <FlatList
          data={teams}
          keyExtractor={(team) => team.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
          renderItem={({ item }) => (
            <TeamCard
              team={item}
              onPress={() => router.push(`/team/${item.id}`)}
              onDelete={() => handleDelete(item)}
              onExport={() => router.push(`/team/${item.id}/export`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState title="No teams yet" message="Create one to get started." />
          }
        />
        <View style={styles.actionsContainer}>
          <Button label="Generate AI Prompt" onPress={() => router.push("/generate-prompt")} variant="secondary" />
          <View style={styles.newTeamRow}>
            <View style={styles.newTeamButtonItem}>
              <Button label="Import Team" onPress={() => router.push("/import-team")} variant="secondary" />
            </View>
            <View style={styles.newTeamButtonItem}>
              <Button label="+ New Team" onPress={handleNewTeam} />
            </View>
          </View>
        </View>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  loadingContainer: {
    flex: 1,
    backgroundColor: elementalColors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  errorText: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.danger },
  errorDetail: { fontSize: 13, color: elementalColors.textMuted, textAlign: "center" },
  listContent: { padding: spacing.lg, gap: spacing.md },
  // One shared margin around the whole action group (instead of each row
  // margining itself) so the gap between "Generate AI Prompt" and the
  // Import/New Team row matches the gap below that row to the nav bar,
  // rather than doubling up.
  actionsContainer: { margin: spacing.lg, gap: spacing.lg },
  newTeamRow: { flexDirection: "row", gap: spacing.sm },
  newTeamButtonItem: { flex: 1 },
});
