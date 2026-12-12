import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { ValidationIssue } from "@pokemon-champions/schemas";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { TypeBadgeRow } from "../../../src/components/TypeBadge";
import { elementalColors, radius } from "../../../src/constants/elementalTheme";
import { POKEMON_ICON_SPRITES } from "../../../src/constants/sprites";
import { confirmDestructiveAction } from "../../../src/state/confirm";
import { FORMS_BY_ID, ITEMS_BY_ID, STAT_ALIGNMENTS_BY_ID } from "../../../src/state/lookups";
import { createBlankMember } from "../../../src/state/seedData";
import { useTeams } from "../../../src/state/teamsContext";
import { validate } from "../../../src/state/validate";

const SEVERITY_COLOR: Record<ValidationIssue["severity"], string> = {
  error: elementalColors.danger,
  warning: elementalColors.warning,
  info: elementalColors.primary,
};

export default function TeamDetailScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const router = useRouter();
  const { getTeam, renameTeam, deleteTeam, duplicateTeam, updateMember } = useTeams();
  const team = getTeam(teamId);
  const [nameDraft, setNameDraft] = useState(team?.name ?? "");

  if (!team) {
    return (
      <ResponsiveScreen maxWidth={720}>
        <View style={styles.container}>
          <Text style={styles.empty}>Team not found. It may have been deleted.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const result = validate(team);

  const handleDelete = () => {
    confirmDestructiveAction("Delete team?", `"${team.name}" will be removed.`, "Delete", () => {
      deleteTeam(team.id);
      router.back();
    });
  };

  const handleDuplicate = () => {
    const copy = duplicateTeam(team.id);
    if (copy) router.push(`/team/${copy.id}`);
  };

  const handleRemoveMember = (index: number, name: string) => {
    confirmDestructiveAction(
      "Remove Pokémon?",
      `"${name}" will be cleared from this slot. You can pick a new one afterward.`,
      "Remove",
      () => updateMember(team.id, index, () => createBlankMember()),
    );
  };

  return (
    <ResponsiveScreen maxWidth={720}>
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
          <Pressable style={styles.headerButton} onPress={() => router.push(`/team/${team.id}/calculator`)}>
            <Text style={styles.headerButtonText}>Calculator</Text>
          </Pressable>
          <Pressable style={styles.headerButton} onPress={() => router.push(`/team/${team.id}/versions`)}>
            <Text style={styles.headerButtonText}>History</Text>
          </Pressable>
          <Pressable style={styles.headerButton} onPress={() => router.push(`/team/${team.id}/battles`)}>
            <Text style={styles.headerButtonText}>Battles</Text>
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
                  {POKEMON_ICON_SPRITES[form.pokemonId] && (
                    <Image source={POKEMON_ICON_SPRITES[form.pokemonId]} style={styles.memberIcon} resizeMode="contain" />
                  )}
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
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  header: { padding: 16, gap: 10, borderBottomWidth: 1, borderBottomColor: elementalColors.border },
  nameInput: { fontSize: 20, fontWeight: "700", padding: 0, color: elementalColors.text },
  headerActions: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  headerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
  },
  headerButtonText: { fontSize: 13, fontWeight: "600", color: elementalColors.text },
  deleteButton: { backgroundColor: elementalColors.dangerSoft },
  deleteButtonText: { color: elementalColors.danger },
  issuesBox: { padding: 16, gap: 4, backgroundColor: elementalColors.surface },
  issueText: { fontSize: 13 },
  listContent: { padding: 16, gap: 10 },
  memberRow: {
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: elementalColors.surface,
    borderWidth: 1,
    borderColor: elementalColors.border,
  },
  memberRowEmpty: {
    backgroundColor: elementalColors.surface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderStyle: "dashed",
  },
  memberEmptyText: { fontSize: 13, color: elementalColors.textMuted, fontStyle: "italic" },
  memberHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  memberNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  memberIcon: { width: 28, height: 28 },
  memberName: { fontSize: 15, fontWeight: "600", color: elementalColors.text },
  memberMeta: { fontSize: 12, color: elementalColors.textMuted, marginTop: 4 },
  removeButton: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: elementalColors.dangerSoft },
  removeButtonText: { fontSize: 11, fontWeight: "600", color: elementalColors.danger },
});
