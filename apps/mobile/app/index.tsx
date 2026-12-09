import { useRouter } from "expo-router";
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { Team } from "@pokemon-champions/schemas";
import { ValidityBadge } from "../src/components/ValidityBadge";
import { colors, radius } from "../src/constants/theme";
import { useTeams } from "../src/state/teamsContext";
import { validate } from "../src/state/validate";

export default function TeamListScreen() {
  const router = useRouter();
  const { teams, isLoading, loadError, retryLoad, addTeam, deleteTeam } = useTeams();

  if (loadError) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Couldn't load your teams.</Text>
        <Text style={styles.errorDetail}>{loadError}</Text>
        <Pressable style={styles.retryButton} onPress={retryLoad}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
      </View>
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
    <View style={styles.container}>
      <View style={styles.topButtonRow}>
        <Pressable style={[styles.pokedexButton, styles.topButton]} onPress={() => router.push("/pokedex")}>
          <Text style={styles.pokedexButtonText}>Pokédex</Text>
        </Pressable>
        <Pressable style={[styles.pokedexButton, styles.topButton]} onPress={() => router.push("/calculator")}>
          <Text style={styles.pokedexButtonText}>Calculator</Text>
        </Pressable>
        <Pressable style={[styles.pokedexButton, styles.topButton]} onPress={() => router.push("/meta")}>
          <Text style={styles.pokedexButtonText}>Meta</Text>
        </Pressable>
      </View>
      <FlatList
        data={teams}
        keyExtractor={(team) => team.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => router.push(`/team/${item.id}`)}>
            <View style={styles.rowMain}>
              <Text style={styles.teamName}>{item.name}</Text>
              <Text style={styles.teamMeta}>{item.members.length} members</Text>
            </View>
            <ValidityBadge result={validate(item)} />
            <Pressable
              style={styles.deleteButton}
              onPress={(event) => {
                event.stopPropagation();
                handleDelete(item);
              }}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No teams yet. Create one to get started.</Text>}
      />
      <Pressable style={styles.newTeamButton} onPress={handleNewTeam}>
        <Text style={styles.newTeamText}>+ New Team</Text>
      </Pressable>
    </View>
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
  topButtonRow: { flexDirection: "row", gap: 12, margin: 16, marginBottom: 0 },
  pokedexButton: {
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: "center",
  },
  topButton: { flex: 1 },
  pokedexButtonText: { fontWeight: "700", fontSize: 14, color: colors.textPrimary },
  listContent: { padding: 16, gap: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  rowMain: { flex: 1 },
  teamName: { fontSize: 16, fontWeight: "600" },
  teamMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  deleteButton: { paddingHorizontal: 8, paddingVertical: 4 },
  deleteText: { color: colors.danger, fontSize: 13 },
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
