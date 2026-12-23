import type { DamageExplanation, DamageResult, KOChanceResult } from "@pokemon-champions/rules-engine";
import type { Move } from "@pokemon-champions/schemas";
import Feather from "@expo/vector-icons/Feather";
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
  // Modifier breakdown + advisory/warning text (Phase 5) - built from the
  // vendored engine's own structured RawDesc fields and this project's
  // ability-coverage registry, never from parsing a human-readable string.
  // Optional/nullable so existing non-Calculator callers of this card (if
  // any) don't need to supply it.
  explanation?: DamageExplanation | null;
  // Controlled by the caller so it can live outside this card's own layout
  // (CalculatorBody pins this as a persistent bottom bar, collapsed by
  // default - the brief's mockup shows "Damage result / View result ›", not
  // the full breakdown pinned open, which ate half the screen before this).
  expanded: boolean;
  onToggleExpanded: () => void;
}

export function DamageResultCard({ move, defenderReady, result, maxHp, koChance, explanation, expanded, onToggleExpanded }: DamageResultCardProps) {
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [breakdownExpanded, setBreakdownExpanded] = useState(false);

  const headline = result
    ? `${result.minDamage}–${result.maxDamage} dmg · ${result.minPercent}–${result.maxPercent}% HP${koChance ? ` · ${koChance.summary}` : ""}`
    : !move
      ? "Pick an attacker with at least one move."
      : !defenderReady
        ? "Pick a defender to see the damage range."
        : "Status move - no direct damage.";

  return (
    <View style={styles.card}>
      <Pressable
        style={styles.header}
        onPress={onToggleExpanded}
        accessibilityRole="button"
        aria-expanded={expanded}
        accessibilityLabel={expanded ? "Hide damage result" : "View damage result"}
      >
        <View style={styles.headerText}>
          <Text style={styles.cardTitle}>Result</Text>
          {!expanded && (
            <Text style={styles.headline} numberOfLines={2}>
              {headline}
            </Text>
          )}
        </View>
        <View style={styles.viewResultRow}>
          <Text style={styles.viewResultText}>{expanded ? "Hide result" : "View result"}</Text>
          <Feather name={expanded ? "chevron-up" : "chevron-down"} size={16} color={elementalColors.primary} />
        </View>
      </Pressable>

      {expanded && (
        <>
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
              {explanation?.blockedReason && <Text style={styles.blockedReason}>{explanation.blockedReason}</Text>}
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
          {explanation?.unsupportedWarnings.map((warning) => (
            <Text key={warning} style={styles.warningBanner}>
              ⚠ {warning}
            </Text>
          ))}
          {explanation?.advisoryNotes.map((note) => (
            <Text key={note.abilityId} style={styles.advisoryNote}>
              {note.text}
            </Text>
          ))}
          {explanation && explanation.breakdown.length > 0 && (
            <Pressable
              style={styles.breakdownToggle}
              onPress={() => setBreakdownExpanded((prev) => !prev)}
              accessibilityRole="button"
              aria-expanded={breakdownExpanded}
              accessibilityLabel={breakdownExpanded ? "Hide modifier breakdown" : "Show modifier breakdown"}
            >
              <Text style={styles.breakdownToggleText}>{breakdownExpanded ? "Hide" : "Show"} modifier breakdown</Text>
              <Feather name={breakdownExpanded ? "chevron-up" : "chevron-down"} size={14} color={elementalColors.primary} />
            </Pressable>
          )}
          {breakdownExpanded &&
            explanation?.breakdown.map((line) => (
              <Text key={line} style={styles.breakdownLine}>
                • {line}
              </Text>
            ))}
        </>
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
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  headerText: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  headline: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 2 },
  viewResultRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  viewResultText: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
  note: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 12 },
  resultBox: { padding: 16, borderRadius: radius.md, backgroundColor: elementalColors.raisedSurface, gap: 4, marginTop: 12 },
  resultRange: { fontSize: 18, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  resultPercent: { fontSize: 14, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  resultEffectiveness: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, marginTop: 4 },
  koBreakdown: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary, marginTop: 6 },
  koToggle: { fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.textMuted },
  koDetail: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 4 },
  hpBarSection: { marginTop: 12 },
  blockedReason: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 2 },
  warningBanner: {
    fontSize: 12,
    fontFamily: fontFamily.regular,
    color: elementalColors.danger,
    marginTop: 10,
  },
  advisoryNote: {
    fontSize: 12,
    fontFamily: fontFamily.regular,
    color: elementalColors.textMuted,
    marginTop: 10,
  },
  breakdownToggle: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 12 },
  breakdownToggleText: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
  breakdownLine: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 4 },
});
