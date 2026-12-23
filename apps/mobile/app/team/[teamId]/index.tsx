import Feather from "@expo/vector-icons/Feather";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ValidationIssue } from "@pokemon-champions/schemas";
import { OverflowMenu } from "../../../src/components/OverflowMenu";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { TeamRosterCard } from "../../../src/components/TeamRosterCard";
import { ValidityBadge } from "../../../src/components/ValidityBadge";
import { elementalColors, fontFamily, radius, spacing } from "../../../src/constants/elementalTheme";
import { useBottomSafePadding } from "../../../src/hooks/useBottomSafePadding";
import { confirmDestructiveAction } from "../../../src/state/confirm";
import { DEFAULT_REGULATION, FORMS_BY_ID } from "../../../src/state/lookups";
import { createBlankMember } from "../../../src/state/seedData";
import { useTeams } from "../../../src/state/teamsContext";
import { validate } from "../../../src/state/validate";

const SEVERITY_COLOR: Record<ValidationIssue["severity"], string> = {
  error: elementalColors.danger,
  warning: elementalColors.warning,
  info: elementalColors.primary,
};

// Compact icon+label toolbar entry (design doc §4) - kept local to this
// screen rather than extracted to a shared IconButton: §66 only calls for
// building a composite once its host screen needs it, and this screen's
// one real composite ask is TeamRosterCard (ARCHITECTURE.md §67).
function ToolbarButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.toolbarButton} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <Feather name={icon} size={18} color={elementalColors.primary} />
      <Text style={styles.toolbarButtonText}>{label}</Text>
    </Pressable>
  );
}

export default function TeamDetailScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const listBottomPadding = useBottomSafePadding();
  const { getTeam, renameTeam, deleteTeam, duplicateTeam, updateMember } = useTeams();
  const team = getTeam(teamId);
  const [nameDraft, setNameDraft] = useState(team?.name ?? "");
  const [isEditingName, setIsEditingName] = useState(false);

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
  // mega-availability is an informational note, not a problem to flag - the
  // Mega-evolution limit is a known game rule, not a team issue.
  const visibleIssues = result.issues.filter((issue) => issue.code !== "mega-availability");
  const filledCount = team.members.filter((member) => member.formId).length;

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

  const handleRemoveMember = (index: number) => {
    const member = team.members[index];
    const form = member.formId ? FORMS_BY_ID[member.formId] : undefined;
    confirmDestructiveAction(
      "Remove Pokémon?",
      `"${form?.name ?? "This Pokémon"}" will be cleared from this slot. You can pick a new one afterward.`,
      "Remove",
      () => updateMember(team.id, index, () => createBlankMember()),
    );
  };

  return (
    <ResponsiveScreen maxWidth={720}>
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
        <View style={styles.headerTopRow}>
          <Pressable onPress={() => router.back()} hitSlop={8} style={styles.backButton} accessibilityLabel="Back" accessibilityRole="button">
            <Feather name="chevron-left" size={24} color={elementalColors.text} />
          </Pressable>
          {isEditingName ? (
            <TextInput
              autoFocus
              style={styles.nameInput}
              value={nameDraft}
              onChangeText={setNameDraft}
              onBlur={() => {
                setIsEditingName(false);
                if (nameDraft.trim().length > 0) renameTeam(team.id, nameDraft.trim());
                else setNameDraft(team.name);
              }}
            />
          ) : (
            // Tap-to-edit instead of an always-live TextInput - a long
            // default name (e.g. "Imported Team 3:16:42 PM") has nowhere to
            // go in an uncontrolled single-line input: web clips its tail
            // silently, native Android auto-scrolls to the caret and shows
            // the tail instead, cutting the start off entirely. A plain
            // Text with ellipsizeMode truncates predictably on both.
            <Pressable
              style={styles.nameTextWrap}
              onPress={() => setIsEditingName(true)}
              accessibilityRole="button"
              accessibilityLabel={`Edit team name, currently ${nameDraft}`}
            >
              <Text style={styles.nameText} numberOfLines={1} ellipsizeMode="tail">
                {nameDraft}
              </Text>
            </Pressable>
          )}
          <OverflowMenu
            actions={[
              { label: "Duplicate team", onPress: handleDuplicate },
              { label: "Export team", onPress: () => router.push(`/team/${team.id}/export`) },
              { label: "Delete team", onPress: handleDelete, destructive: true },
            ]}
          />
        </View>

        <View style={styles.headerMetaRow}>
          <Text style={styles.headerMetaText}>
            {DEFAULT_REGULATION.name} · Doubles · {filledCount}/{team.members.length} Pokémon
          </Text>
          <ValidityBadge result={result} />
        </View>

        <View style={styles.toolbar}>
          <ToolbarButton icon="activity" label="Analysis" onPress={() => router.push(`/team/${team.id}/analysis`)} />
          <ToolbarButton icon="grid" label="Calculator" onPress={() => router.push(`/team/${team.id}/calculator`)} />
          {/* History/Battles/Scout hidden for now (unused, ate toolbar
              space) - routes still exist, just not linked from here. */}
          <ToolbarButton icon="users" label="Leads" onPress={() => router.push(`/team/${team.id}/leads`)} />
        </View>
      </View>

      {visibleIssues.length > 0 && (
        <View style={styles.issuesBox}>
          {visibleIssues.map((issue, index) => (
            <Text key={index} style={[styles.issueText, { color: SEVERITY_COLOR[issue.severity] }]}>
              • {issue.message}
            </Text>
          ))}
        </View>
      )}

      <FlatList
        data={team.members}
        keyExtractor={(_, index) => String(index)}
        contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
        renderItem={({ item: member, index }) => (
          <TeamRosterCard
            member={member}
            onPress={() => router.push(`/team/${team.id}/member/${index}`)}
            onRemove={() => handleRemoveMember(index)}
          />
        )}
      />
    </View>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  header: {
    // paddingTop is supplied inline (insets.top + spacing.lg) so the title
    // row clears a real device's status bar/notch instead of a fixed
    // spacing.lg that only ever worked on a zero-inset (e.g. web) viewport.
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: elementalColors.border,
  },
  headerTopRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  backButton: { padding: 2 },
  // minWidth: 0 is required alongside flex: 1 here - without it, react-
  // native-web's underlying <input> keeps its content-based min-width
  // floor and refuses to shrink to share the row with its siblings,
  // pushing the trailing OverflowMenu off-screen on narrow viewports.
  nameInput: { flex: 1, minWidth: 0, fontSize: 22, fontWeight: "700", fontFamily: fontFamily.bold, padding: 0, color: elementalColors.text },
  nameTextWrap: { flex: 1, minWidth: 0 },
  nameText: { fontSize: 22, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  headerMetaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  headerMetaText: { flex: 1, fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  toolbar: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.xs },
  toolbarButton: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: elementalColors.raisedSurface,
  },
  toolbarButtonText: { fontSize: 11, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  issuesBox: { padding: 16, gap: 4, backgroundColor: elementalColors.surface },
  issueText: { fontSize: 13 },
  listContent: { padding: 16, gap: 10 },
});
