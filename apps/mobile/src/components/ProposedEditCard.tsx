import type { ProposedTeamEdit, Team } from "@pokemon-champions/schemas";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ProposedEditStatus } from "../state/assistantContext";
import { diffTeamMember } from "../state/teamMemberDiff";
import { colors, radius, spacing } from "../constants/theme";

// Diffs against the team's CURRENT live state each render, not a snapshot
// frozen at proposal time - if the user manually edits a slot after the AI
// proposes a change to it, this shows what Accept would do right now, not
// what the AI originally compared against. Edge case, not handled further.
export function ProposedEditCard({
  team,
  edit,
  status,
  onAccept,
  onReject,
}: {
  team: Team;
  edit: ProposedTeamEdit;
  status: ProposedEditStatus;
  onAccept: () => void;
  onReject: () => void;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.summary}>{edit.summary}</Text>
      {edit.changes.map((change) => {
        const before = team.members[change.memberIndex];
        if (!before) return null;
        const fieldDiffs = diffTeamMember(before, change.newMember);
        return (
          <View key={change.memberIndex} style={styles.memberBlock}>
            <Text style={styles.memberLabel}>Slot {change.memberIndex + 1}</Text>
            {fieldDiffs.map((diff) => (
              <View key={diff.field} style={styles.fieldRow}>
                <Text style={styles.fieldName}>{diff.field}</Text>
                <Text style={styles.fieldValue}>
                  {diff.before} <Text style={styles.arrow}>→</Text> {diff.after}
                </Text>
              </View>
            ))}
          </View>
        );
      })}

      {status === "pending" && (
        <View style={styles.actionRow}>
          <Pressable style={styles.rejectButton} onPress={onReject}>
            <Text style={styles.rejectButtonText}>Reject</Text>
          </Pressable>
          <Pressable style={styles.acceptButton} onPress={onAccept}>
            <Text style={styles.acceptButtonText}>Accept</Text>
          </Pressable>
        </View>
      )}
      {status === "accepted" && <Text style={styles.statusAccepted}>✓ Accepted</Text>}
      {status === "rejected" && <Text style={styles.statusRejected}>Rejected</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  summary: { fontSize: 13, fontWeight: "700", color: colors.textPrimary },
  memberBlock: { gap: 2 },
  memberLabel: { fontSize: 12, fontWeight: "700", color: colors.textSecondary, marginTop: spacing.xs },
  fieldRow: { flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" },
  fieldName: { fontSize: 12, color: colors.textMuted, width: 90 },
  fieldValue: { fontSize: 12, color: colors.textPrimary, flex: 1 },
  arrow: { color: colors.textMuted },
  actionRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.xs },
  rejectButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  rejectButtonText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  acceptButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: "center",
  },
  acceptButtonText: { fontSize: 13, fontWeight: "700", color: colors.onPrimary },
  statusAccepted: { fontSize: 12, fontWeight: "700", color: colors.success },
  statusRejected: { fontSize: 12, fontWeight: "600", color: colors.textMuted },
});
