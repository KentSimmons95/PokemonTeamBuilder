import Feather from "@expo/vector-icons/Feather";
import type { DamageRelevantStatKey } from "@pokemon-champions/rules-engine";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily } from "../constants/elementalTheme";

export const ATTACKER_STAGE_FIELDS: Array<{ key: DamageRelevantStatKey; label: string }> = [
  { key: "attack", label: "Atk" },
  { key: "specialAttack", label: "SpA" },
];

export const DEFENDER_STAGE_FIELDS: Array<{ key: DamageRelevantStatKey; label: string }> = [
  { key: "defense", label: "Def" },
  { key: "specialDefense", label: "SpD" },
];

function StageStepper({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const directionColor = value > 0 ? elementalColors.success : value < 0 ? elementalColors.danger : elementalColors.text;
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Pressable
        style={styles.statButton}
        onPress={() => onChange(Math.max(-6, value - 1))}
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${label} stage`}
      >
        <Text style={styles.statButtonText}>−</Text>
      </Pressable>
      <View style={styles.statValueRow}>
        {value !== 0 && <Feather name={value > 0 ? "arrow-up" : "arrow-down"} size={12} color={directionColor} />}
        <Text style={[styles.statValue, { color: directionColor }]}>{value > 0 ? `+${value}` : value}</Text>
      </View>
      <Pressable
        style={styles.statButton}
        onPress={() => onChange(Math.min(6, value + 1))}
        accessibilityRole="button"
        accessibilityLabel={`Increase ${label} stage`}
      >
        <Text style={styles.statButtonText}>+</Text>
      </Pressable>
    </View>
  );
}

interface StatStageControlsProps {
  title: string;
  fields: Array<{ key: DamageRelevantStatKey; label: string }>;
  stages: Partial<Record<DamageRelevantStatKey, number>>;
  onChange: (key: DamageRelevantStatKey, value: number) => void;
}

export function StatStageControls({ title, fields, stages, onChange }: StatStageControlsProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>{title}</Text>
      {fields.map(({ key, label }) => (
        <StageStepper key={key} label={label} value={stages[key] ?? 0} onChange={(value) => onChange(key, value)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, marginBottom: 6 },
  statRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 4 },
  statLabel: { width: 70, fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text },
  statButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  statButtonText: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  statValueRow: { width: 36, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 2 },
  statValue: { fontSize: 14, fontWeight: "600", fontFamily: fontFamily.semiBold, fontVariant: ["tabular-nums"] },
});
