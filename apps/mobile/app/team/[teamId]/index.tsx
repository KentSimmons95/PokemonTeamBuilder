import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { ValidationIssue } from "@pokemon-champions/schemas";
import { TypeBadgeRow } from "../../../src/components/TypeBadge";
import { FORMS_BY_ID, ITEMS_BY_ID, STAT_ALIGNMENTS_BY_ID } from "../../../src/state/lookups";
import { createBlankMember } from "../../../src/state/seedData";
import { useTeams } from "../../../src/state/teamsContext";
import { validate } from "../../../src/state/validate";

const SEVERITY_COLOR: Record<ValidationIssue["severity"], string> = {
  error: "#d32f2f",
  warning: "#ed6c02",
  info: "#1976d2",
};

export default function TeamDetailScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const router = useRouter();
  const { getTeam, renameTeam, deleteTeam, duplicateTeam, updateMember } = useTeams();
  const team = getTeam(teamId);
  const [nameDraft, setNameDraft] = useState(team?.name ?? "");

  if (!team) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
      </View>
    );
  }

  const result = validate(team);

  const handleDelete = () => {
    Alert.alert("Delete team?", `"${team.name}" will be removed.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteTeam(team.id);
          router.back();
        },
      },
    ]);
  };

  const handleDuplicate = () => {
    const copy = duplicateTeam(team.id);
    if (copy) router.push(`/team/${copy.id}`);
  };

  const handleRemoveMember = (index: number, name: string) => {
    Alert.alert("Remove Pokémon?", `"${name}" will be cleared from this slot. You can pick a new one afterward.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => updateMember(team.id, index, () => createBlankMember()),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TextInput
          style={styles.nameInput}
          value={nameDraft}
          onChangeText={setNameDraft}
          onBlur={() => {
            if (nameDraft.trim().length > 0) renameTeam(team.id, nameDraft.trim());
            else setNameDraft(team.name);
          }}
        />
        <View style={styles.headerActions}>
          <Pressable style={styles.headerButton} onPress={() => router.push(`/team/${team.id}/analysis`)}>
            <Text style={styles.headerButtonText}>Analysis</Text>
          </Pressable>
          <Pressable style={styles.headerButton} onPress={handleDuplicate}>
            <Text style={styles.headerButtonText}>Duplicate</Text>
          </Pressable>
          <Pressable style={[styles.headerButton, styles.deleteButton]} onPress={handleDelete}>
            <Text style={[styles.headerButtonText, styles.deleteButtonText]}>Delete</Text>
          </Pressable>
        </View>
      </View>

      {result.issues.length > 0 && (
        <View style={styles.issuesBox}>
          {result.issues.map((issue, index) => (
            <Text key={index} style={[styles.issueText, { color: SEVERITY_COLOR[issue.severity] }]}>
              • {issue.message}
            </Text>
          ))}
        </View>
      )}

      <FlatList
        data={team.members}
        keyExtractor={(_, index) => String(index)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: member, index }) => {
          const form = member.formId ? FORMS_BY_ID[member.formId] : undefined;
          const item = member.itemId ? ITEMS_BY_ID[member.itemId] : null;
          const alignment = member.statAlignmentId ? STAT_ALIGNMENTS_BY_ID[member.statAlignmentId] : null;

          if (!form) {
            return (
              <Pressable
                style={[styles.memberRow, styles.memberRowEmpty]}
                onPress={() => router.push(`/team/${team.id}/member/${index}`)}
              >
                <Text style={styles.memberEmptyText}>Empty slot — tap to add a Pokémon</Text>
              </Pressable>
            );
          }

          return (
            <Pressable
              style={styles.memberRow}
              onPress={() => router.push(`/team/${team.id}/member/${index}`)}
            >
              <View style={styles.memberHeaderRow}>
                <View style={styles.memberNameRow}>
                  <Text style={styles.memberName}>{form.name}</Text>
                  <TypeBadgeRow types={form.types} size="sm" />
                </View>
                <Pressable
                  style={styles.removeButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleRemoveMember(index, form.name);
                  }}
                >
                  <Text style={styles.removeButtonText}>Remove</Text>
                </Pressable>
              </View>
              <Text style={styles.memberMeta}>
                {item?.name ?? "No item"} · {alignment?.name ?? "No alignment"} · {member.moveIds.length}{" "}
                move{member.moveIds.length === 1 ? "" : "s"}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  empty: { textAlign: "center", color: "#888", marginTop: 40 },
  header: { padding: 16, gap: 10, borderBottomWidth: 1, borderBottomColor: "#eee" },
  nameInput: { fontSize: 20, fontWeight: "700", padding: 0 },
  headerActions: { flexDirection: "row", gap: 10 },
  headerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  headerButtonText: { fontSize: 13, fontWeight: "600", color: "#333" },
  deleteButton: { backgroundColor: "#fdecea" },
  deleteButtonText: { color: "#d32f2f" },
  issuesBox: { padding: 16, gap: 4, backgroundColor: "#fafafa" },
  issueText: { fontSize: 13 },
  listContent: { padding: 16, gap: 10 },
  memberRow: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#f2f2f2",
  },
  memberRowEmpty: { backgroundColor: "#fafafa", borderWidth: 1, borderColor: "#eee", borderStyle: "dashed" },
  memberEmptyText: { fontSize: 13, color: "#999", fontStyle: "italic" },
  memberHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  memberNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  memberName: { fontSize: 15, fontWeight: "600" },
  memberMeta: { fontSize: 12, color: "#666", marginTop: 4 },
  removeButton: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: "#fdecea" },
  removeButtonText: { fontSize: 11, fontWeight: "600", color: "#d32f2f" },
});
