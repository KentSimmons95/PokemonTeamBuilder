import { useRouter } from "expo-router";
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { Team } from "@pokemon-champions/schemas";
import { AppShell } from "../src/components/AppShell";
import { TeamCard } from "../src/components/TeamCard";
import { colors, radius } from "../src/constants/theme";
import { useTeams } from "../src/state/teamsContext";

export default function TeamListScreen() {
  const router = useRouter();
  const { teams, isLoading, loadError, retryLoad, addTeam, deleteTeam } = useTeams();

  if (loadError) {
    return (
      <AppShell active="teams">
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Couldn't load your teams.</Text>
          <Text style={styles.errorDetail}>{loadError}</Text>
          <Pressable style={styles.retryButton} onPress={retryLoad}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      </AppShell>
    );
  }

  if (isLoading) {
    return (
      <AppShell active="teams">
        <View style={styles.loadingContainer}>
          <ActivityIndicator />
        </View>
      </AppShell>
    );
  }

  const handleNewTeam = () => {
    const team = addTeam();
    router.push(`/team/${team.id}`);
  };

  const handleDelete = (team: Team) => {
    Alert.alert("Delete team?", `"${team.name}" will be removed.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteTeam(team.id) },
    ]);
  };

  return (
    <AppShell active="teams">
      <View style={styles.container}>
      <FlatList
        data={teams}
        keyExtractor={(team) => team.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TeamCard
            team={item}
            onPress={() => router.push(`/team/${item.id}`)}
            onDelete={() => handleDelete(item)}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No teams yet. Create one to get started.</Text>}
      />
      <Pressable style={styles.newTeamButton} onPress={handleNewTeam}>
        <Text style={styles.newTeamText}>+ New Team</Text>
      </Pressable>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  errorText: { fontSize: 16, fontWeight: "700", color: colors.danger },
  errorDetail: { fontSize: 13, color: colors.textSecondary, textAlign: "center" },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  retryButtonText: { color: colors.onPrimary, fontWeight: "700" },
  listContent: { padding: 16, gap: 12 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
  newTeamButton: {
    margin: 16,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
  },
  newTeamText: { color: colors.onPrimary, fontWeight: "700", fontSize: 15 },
});
