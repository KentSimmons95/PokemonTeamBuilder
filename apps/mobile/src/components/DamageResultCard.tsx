import type { DamageResult } from "@pokemon-champions/rules-engine";
import type { Move } from "@pokemon-champions/schemas";
import { StyleSheet, Text, View } from "react-native";
import { colors, effectivenessColors, radius } from "../constants/theme";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function effectivenessLabel(multiplier: number): string {
  if (multiplier === 0) return "Immune";
  if (multiplier >= 2) return `${multiplier}× (super effective)`;
  if (multiplier < 1) return `${multiplier}× (resisted)`;
  return "1× (neutral)";
}

function effectivenessColor(multiplier: number): string {
  if (multiplier === 0) return effectivenessColors.immune;
  if (multiplier >= 2) return effectivenessColors.weak;
  if (multiplier < 1) return effectivenessColors.resist;
  return colors.textSecondary;
}

interface DamageResultCardProps {
  move: Move | undefined;
  defenderReady: boolean;
  result: DamageResult | null;
}

export function DamageResultCard({ move, defenderReady, result }: DamageResultCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Result</Text>
      {!move && <Text style={styles.note}>Pick an attacker with at least one move.</Text>}
      {move && !defenderReady && <Text style={styles.note}>Pick a defender to see the damage range.</Text>}
      {move && defenderReady && !result && (
        <Text style={styles.note}>{move.name} is a status move - it doesn't deal direct damage.</Text>
      )}
      {result && (
        <View style={styles.resultBox}>
          <Text style={styles.resultRange}>
            {result.minDamage} – {result.maxDamage} damage
          </Text>
          <Text style={styles.resultPercent}>
            {result.minPercent}% – {result.maxPercent}% of defender's HP
          </Text>
          <Text style={[styles.resultEffectiveness, { color: effectivenessColor(result.typeEffectivenessMultiplier) }]}>
            {capitalize(move?.type ?? "")}-type: {effectivenessLabel(result.typeEffectivenessMultiplier)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: colors.textPrimary, marginBottom: 12 },
  note: { fontSize: 13, color: colors.textMuted },
  resultBox: { padding: 16, borderRadius: radius.md, backgroundColor: colors.surfaceAlt, gap: 4, marginTop: 4 },
  resultRange: { fontSize: 18, fontWeight: "700", color: colors.textPrimary },
  resultPercent: { fontSize: 14, color: colors.textSecondary },
  resultEffectiveness: { fontSize: 13, fontWeight: "600", marginTop: 4 },
});
