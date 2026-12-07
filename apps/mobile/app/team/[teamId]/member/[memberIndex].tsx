import { useLocalSearchParams } from "expo-router";
import { calculateStats, MAX_TOTAL_STAT_POINTS } from "@pokemon-champions/rules-engine";
import type { StatKey } from "@pokemon-champions/schemas";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ChipRow } from "../../../../src/components/ChipRow";
import {
  ABILITIES_BY_ID,
  FORMS,
  FORMS_BY_ID,
  ITEMS,
  LEARNSETS_BY_FORM_ID,
  MOVES,
  STAT_ALIGNMENTS,
  STAT_ALIGNMENTS_BY_ID,
} from "../../../../src/state/lookups";
import { useTeams } from "../../../../src/state/teamsContext";
import { validate } from "../../../../src/state/validate";

const STAT_FIELDS: Array<{ key: StatKey; label: string }> = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "specialAttack", label: "Sp. Atk" },
  { key: "specialDefense", label: "Sp. Def" },
  { key: "speed", label: "Speed" },
];

const STAT_STEP = 4;
const MOVE_SLOTS = 4;

export default function PokemonEditorScreen() {
  const { teamId, memberIndex } = useLocalSearchParams<{ teamId: string; memberIndex: string }>();
  const { getTeam, updateMember } = useTeams();
  const team = getTeam(teamId);
  const index = Number(memberIndex);
  const member = team?.members[index];

  if (!team || !member) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Pokémon not found.</Text>
      </View>
    );
  }

  const form = FORMS_BY_ID[member.formId];
  const alignment = STAT_ALIGNMENTS_BY_ID[member.statAlignmentId];
  const result = validate(team);
  const memberIssues = result.issues.filter(
    (issue) => issue.path[0] === "members" && issue.path[1] === index,
  );

  const statTotal =
    member.statAllocation.hp +
    member.statAllocation.attack +
    member.statAllocation.defense +
    member.statAllocation.specialAttack +
    member.statAllocation.specialDefense +
    member.statAllocation.speed;

  const computed = form && alignment ? calculateStats(form.baseStats, member.statAllocation, alignment) : null;

  const learnset = form ? LEARNSETS_BY_FORM_ID[form.id] : undefined;
  const learnableMoves = learnset ? MOVES.filter((move) => learnset.moveIds.includes(move.id)) : MOVES;

  const moveSlots: Array<string | null> = Array.from(
    { length: MOVE_SLOTS },
    (_, slot) => member.moveIds[slot] ?? null,
  );

  const setMoveSlot = (slot: number, moveId: string | null) => {
    const next = [...moveSlots];
    next[slot] = moveId;
    const filtered = next.filter((id): id is string => id !== null);
    if (filtered.length === 0) return; // at least one move required
    updateMember(team.id, index, (prev) => ({ ...prev, moveIds: filtered }));
  };

  const adjustStat = (key: StatKey, delta: number) => {
    updateMember(team.id, index, (prev) => {
      const current = prev.statAllocation[key];
      const next = Math.max(0, Math.min(32, current + delta));
      return { ...prev, statAllocation: { ...prev.statAllocation, [key]: next } };
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {memberIssues.length > 0 && (
        <View style={styles.issuesBox}>
          {memberIssues.map((issue, i) => (
            <Text key={i} style={styles.issueText}>
              • {issue.message}
            </Text>
          ))}
        </View>
      )}

      <ChipRow
        label="Species / Form"
        options={FORMS}
        selectedId={member.formId}
        getId={(f) => f.id}
        getLabel={(f) => f.name}
        onSelect={(formId) => {
          if (!formId) return;
          const newForm = FORMS_BY_ID[formId];
          updateMember(team.id, index, (prev) => ({
            ...prev,
            formId,
            abilityId: newForm.abilityIds[0],
          }));
        }}
        note={form?.isMega ? undefined : "Mega forms aren't in the seed data yet — base forms only."}
      />

      <ChipRow
        label="Ability"
        options={form.abilityIds.map((id) => ABILITIES_BY_ID[id])}
        selectedId={member.abilityId}
        getId={(a) => a.id}
        getLabel={(a) => a.name}
        onSelect={(abilityId) => {
          if (!abilityId) return;
          updateMember(team.id, index, (prev) => ({ ...prev, abilityId }));
        }}
      />

      <ChipRow
        label="Held Item"
        options={ITEMS}
        selectedId={member.itemId}
        getId={(i) => i.id}
        getLabel={(i) => i.name}
        allowNone
        onSelect={(itemId) => updateMember(team.id, index, (prev) => ({ ...prev, itemId }))}
      />

      <ChipRow
        label="Stat Alignment"
        options={STAT_ALIGNMENTS}
        selectedId={member.statAlignmentId}
        getId={(a) => a.id}
        getLabel={(a) => a.name}
        onSelect={(statAlignmentId) => {
          if (!statAlignmentId) return;
          updateMember(team.id, index, (prev) => ({ ...prev, statAlignmentId }));
        }}
        note="Names are descriptive placeholders — Champions' real alignment naming wasn't confirmed this session."
      />

      <View style={styles.section}>
        <View style={styles.statHeaderRow}>
          <Text style={styles.label}>Stat Points</Text>
          <Text style={[styles.statTotal, statTotal > MAX_TOTAL_STAT_POINTS && styles.statTotalOver]}>
            {statTotal} / {MAX_TOTAL_STAT_POINTS}
          </Text>
        </View>
        {STAT_FIELDS.map(({ key, label }) => (
          <View key={key} style={styles.statRow}>
            <Text style={styles.statLabel}>{label}</Text>
            <Pressable style={styles.statButton} onPress={() => adjustStat(key, -STAT_STEP)}>
              <Text style={styles.statButtonText}>−</Text>
            </Pressable>
            <Text style={styles.statValue}>{member.statAllocation[key]}</Text>
            <Pressable style={styles.statButton} onPress={() => adjustStat(key, STAT_STEP)}>
              <Text style={styles.statButtonText}>+</Text>
            </Pressable>
            {computed && <Text style={styles.computedValue}>= {computed[key]}</Text>}
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Moves</Text>
        <Text style={styles.note}>
          Filtered to this species' verified Champions learnset — a representative subset, not guaranteed
          exhaustive (see ARCHITECTURE.md).
        </Text>
        {moveSlots.map((moveId, slot) => (
          <ChipRow
            key={slot}
            label={`Move ${slot + 1}`}
            options={learnableMoves}
            selectedId={moveId}
            getId={(m) => m.id}
            getLabel={(m) => m.name}
            allowNone
            onSelect={(id) => setMoveSlot(slot, id)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16, paddingBottom: 40 },
  empty: { textAlign: "center", color: "#888", marginTop: 40 },
  issuesBox: { padding: 12, borderRadius: 8, backgroundColor: "#fdecea", marginBottom: 16, gap: 4 },
  issueText: { fontSize: 13, color: "#d32f2f" },
  section: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "700", color: "#444", marginBottom: 6 },
  note: { fontSize: 11, color: "#999", marginBottom: 8 },
  statHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statTotal: { fontSize: 13, fontWeight: "700", color: "#2e7d32" },
  statTotalOver: { color: "#d32f2f" },
  statRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  statLabel: { width: 70, fontSize: 13 },
  statButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  statButtonText: { fontSize: 16, fontWeight: "700" },
  statValue: { width: 28, textAlign: "center", fontSize: 14, fontWeight: "600" },
  computedValue: { marginLeft: 8, fontSize: 13, color: "#666" },
});
