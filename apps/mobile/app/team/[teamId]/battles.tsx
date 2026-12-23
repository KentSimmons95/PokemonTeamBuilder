// Phase E: battle tracking + notes. Every +/- tap creates a minimal
// BattleRecord (result only); a "detailed" entry is the same record with
// notes filled in afterward - there's no separate running counter, win
// rate/streak are always derived from the record list (decided with the
// user; see ARCHITECTURE.md's Phase E entry). New records are tagged to
// the team's most recent AI-accepted version if one exists, matching the
// spec's "associated battle records" per version.
import type { BattleRecord, BattleResult } from "@pokemon-champions/schemas";
import { summarizeBattleRecords } from "@pokemon-champions/rules-engine";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { elementalColors, fontFamily, radius, spacing } from "../../../src/constants/elementalTheme";
import { useBottomSafePadding } from "../../../src/hooks/useBottomSafePadding";
import { confirmDestructiveAction } from "../../../src/state/confirm";
import { DEFAULT_REGULATION } from "../../../src/state/lookups";
import { deleteBattleRecord, loadBattleRecords, loadTeamVersions, saveBattleRecord } from "../../../src/state/storage";
import { useTeams } from "../../../src/state/teamsContext";

const RESULT_LABEL: Record<BattleResult, string> = { win: "Win", loss: "Loss", draw: "Draw" };
const RESULT_LABEL_PLURAL: Record<BattleResult, string> = { win: "Wins", loss: "Losses", draw: "Draws" };
const RESULT_COLOR: Record<BattleResult, string> = {
  win: elementalColors.success,
  loss: elementalColors.danger,
  draw: elementalColors.textMuted,
};

function newBattleId(): string {
  return `battle-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function TeamBattlesScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { getTeam } = useTeams();
  const listBottomPadding = useBottomSafePadding();
  const team = getTeam(teamId);
  const [records, setRecords] = useState<BattleRecord[]>([]);
  const [currentVersionId, setCurrentVersionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadBattleRecords(teamId), loadTeamVersions(teamId)])
      .then(([loadedRecords, loadedVersions]) => {
        if (cancelled) return;
        setRecords(loadedRecords);
        setCurrentVersionId(loadedVersions.length > 0 ? loadedVersions[loadedVersions.length - 1].id : null);
      })
      .catch((error) => console.error(`Failed to load battle records for team "${teamId}"`, error))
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

  const summary = summarizeBattleRecords(records);
  const regulationName = team.regulationId === DEFAULT_REGULATION.id ? DEFAULT_REGULATION.name : team.regulationId;

  const handleTap = async (result: BattleResult) => {
    const record: BattleRecord = {
      id: newBattleId(),
      teamId: team.id,
      versionId: currentVersionId,
      result,
      createdAt: new Date().toISOString(),
    };
    setRecords((prev) => [...prev, record]);
    await saveBattleRecord(record);
  };

  const handleUndo = (result: BattleResult) => {
    const mostRecent = records
      .filter((record) => record.result === result)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    if (!mostRecent) return;
    confirmDestructiveAction(
      `Remove this ${RESULT_LABEL[result].toLowerCase()}?`,
      "Removes the most recently logged one. Use this to correct a mis-tap.",
      "Remove",
      async () => {
        setRecords((prev) => prev.filter((record) => record.id !== mostRecent.id));
        await deleteBattleRecord(mostRecent.id);
      },
    );
  };

  const handleNotesChange = (id: string, notes: string) => {
    setRecords((prev) => prev.map((record) => (record.id === id ? { ...record, notes } : record)));
  };

  const handleNotesBlur = async (record: BattleRecord) => {
    await saveBattleRecord(record);
  };

  const handleDelete = (record: BattleRecord) => {
    confirmDestructiveAction(
      "Delete this battle record?",
      "This removes the result and any notes attached to it.",
      "Delete",
      async () => {
        setRecords((prev) => prev.filter((candidate) => candidate.id !== record.id));
        await deleteBattleRecord(record.id);
      },
    );
  };

  const historyDescending = records.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <ResponsiveScreen maxWidth={720}>
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={elementalColors.primary} />
        </View>
      ) : (
        <FlatList
          data={historyDescending}
          keyExtractor={(record) => record.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
          ListHeaderComponent={
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>
                {team.name} · {regulationName}
              </Text>
              {summary.total > 0 ? (
                <>
                  <Text style={styles.winRate}>{(summary.winRate * 100).toFixed(1)}% win rate</Text>
                  {summary.currentStreak && summary.currentStreak.count > 1 && (
                    <Text style={styles.streak}>
                      Current streak: {summary.currentStreak.count} {RESULT_LABEL[summary.currentStreak.result].toLowerCase()}
                      {summary.currentStreak.count === 1 ? "" : "s"}
                    </Text>
                  )}
                </>
              ) : (
                <Text style={styles.empty}>No battles logged yet.</Text>
              )}
              <View style={styles.tallyRow}>
                {(["win", "loss", "draw"] as BattleResult[]).map((result) => {
                  const count = result === "win" ? summary.wins : result === "loss" ? summary.losses : summary.draws;
                  return (
                    <View key={result} style={styles.tallyGroup}>
                      <Text style={[styles.tallyLabel, { color: RESULT_COLOR[result] }]}>
                        {RESULT_LABEL_PLURAL[result]} {count}
                      </Text>
                      <View style={styles.tallyButtons}>
                        <Pressable
                          style={styles.tallyButton}
                          onPress={() => handleUndo(result)}
                          accessibilityRole="button"
                          accessibilityLabel={`Undo last ${RESULT_LABEL_PLURAL[result]} tally`}
                        >
                          <Text style={styles.tallyButtonText}>-</Text>
                        </Pressable>
                        <Pressable
                          style={styles.tallyButton}
                          onPress={() => handleTap(result)}
                          accessibilityRole="button"
                          accessibilityLabel={`Add ${RESULT_LABEL_PLURAL[result]} tally`}
                        >
                          <Text style={styles.tallyButtonText}>+</Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          }
          renderItem={({ item: record }) => (
            <View style={styles.row}>
              <View style={styles.rowHeader}>
                <Text style={[styles.resultBadge, { color: RESULT_COLOR[record.result] }]}>
                  {RESULT_LABEL[record.result]}
                </Text>
                <Text style={styles.timestamp}>{new Date(record.createdAt).toLocaleString()}</Text>
                <Pressable onPress={() => handleDelete(record)} accessibilityRole="button" accessibilityLabel="Delete battle record">
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
              <TextInput
                style={styles.notesInput}
                value={record.notes ?? ""}
                onChangeText={(text) => handleNotesChange(record.id, text)}
                onBlur={() => handleNotesBlur(record)}
                placeholder="Opponent archetype, your leads, difficult matchups, reasons for the result..."
                placeholderTextColor={elementalColors.textMuted}
                multiline
              />
            </View>
          )}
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
  empty: { fontSize: 14, color: elementalColors.textMuted, textAlign: "center" },
  summaryCard: {
    backgroundColor: elementalColors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  summaryTitle: { fontSize: 15, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  winRate: { fontSize: 22, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  streak: { fontSize: 13, color: elementalColors.textMuted },
  tallyRow: { flexDirection: "row", gap: spacing.lg, marginTop: spacing.sm, flexWrap: "wrap" },
  tallyGroup: { gap: spacing.xs },
  tallyLabel: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold },
  tallyButtons: { flexDirection: "row", gap: spacing.xs },
  tallyButton: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  tallyButtonText: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  row: {
    backgroundColor: elementalColors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  rowHeader: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  resultBadge: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold },
  timestamp: { fontSize: 12, color: elementalColors.textMuted, flex: 1 },
  deleteText: { fontSize: 12, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.danger },
  notesInput: {
    fontSize: 13,
    color: elementalColors.text,
    minHeight: 20,
  },
});
