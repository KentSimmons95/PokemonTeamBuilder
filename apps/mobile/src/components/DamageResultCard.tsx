import type { DamageResult, KOChanceResult } from "@pokemon-champions/rules-engine";
import type { Move } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius } from "../constants/elementalTheme";
import { effectivenessColors } from "../constants/theme";
import { HpBar } from "./HpBar";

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
  return elementalColors.textMuted;
}

function hkoLabel(hits: number): string {
  return hits === 1 ? "OHKO" : `${hits}HKO`;
}

// Renders koChance's own entries/guaranteedAt directly rather than just its
// summary string, so earlier non-guaranteed hit counts stay visible too
// (e.g. "0% chance to OHKO · Guaranteed 2HKO"), matching how Showdown/
// Smogon-calc present a KO breakdown rather than a single headline number.
function formatKOBreakdown(koChance: KOChanceResult): string {
  return koChance.entries
    .map((entry) => (koChance.guaranteedAt === entry.hits ? `Guaranteed ${hkoLabel(entry.hits)}` : `${entry.percent}% chance to ${hkoLabel(entry.hits)}`))
    .join(" · ");
}

interface DamageResultCardProps {
  move: Move | undefined;
  defenderReady: boolean;
  result: DamageResult | null;
  maxHp?: number;
  koChance?: KOChanceResult | null;
}

export function DamageResultCard({ move, defenderReady, result, maxHp, koChance }: DamageResultCardProps) {
  const [detailsExpanded, setDetailsExpanded] = useState(false);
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
          {koChance && (
            <Pressable
              onPress={() => setDetailsExpanded((prev) => !prev)}
              accessibilityRole="button"
              aria-expanded={detailsExpanded}
              accessibilityLabel={detailsExpanded ? "Hide KO chance details" : "Show KO chance details"}
            >
              <Text style={styles.koBreakdown}>
                {koChance.summary} <Text style={styles.koToggle}>{detailsExpanded ? "Hide details" : "Show details"}</Text>
              </Text>
              {detailsExpanded && <Text style={styles.koDetail}>{formatKOBreakdown(koChance)}</Text>}
            </Pressable>
          )}
        </View>
      )}
      {result && maxHp !== undefined && result.typeEffectivenessMultiplier > 0 && (
        <View style={styles.hpBarSection}>
          <HpBar maxHp={maxHp} minDamage={result.minDamage} maxDamage={result.maxDamage} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: elementalColors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginBottom: 12 },
  note: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  resultBox: { padding: 16, borderRadius: radius.md, backgroundColor: elementalColors.raisedSurface, gap: 4, marginTop: 4 },
  resultRange: { fontSize: 18, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  resultPercent: { fontSize: 14, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  resultEffectiveness: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, marginTop: 4 },
  koBreakdown: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary, marginTop: 6 },
  koToggle: { fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.textMuted },
  koDetail: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 4 },
  hpBarSection: { marginTop: 12 },
});
