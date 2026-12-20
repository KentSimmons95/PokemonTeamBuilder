// Showdown-style HP bar for a single hit's roll range (Phase F,
// ARCHITECTURE.md §49/§50 - deliberately stateless, one hit from full HP,
// no turn/residual-damage concept). Shows the guaranteed-remaining portion
// (the worst-case roll, maxDamage) as a solid fill, then the additional
// amount that might remain depending on which of the 16 rolls actually
// landed as a lighter band right after it - with the two boundary
// percentages labeled directly above the bar for an at-a-glance read.
import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";

export interface HpBarProps {
  maxHp: number;
  minDamage: number;
  maxDamage: number;
}

function hpColor(percent: number): string {
  if (percent <= 20) return elementalColors.danger;
  if (percent <= 50) return elementalColors.warning;
  return elementalColors.success;
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function roundPercent(value: number): number {
  return Math.round(value * 10) / 10;
}

export function HpBar({ maxHp, minDamage, maxDamage }: HpBarProps) {
  const guaranteedRemainingPercent = clampPercent(((maxHp - maxDamage) / maxHp) * 100);
  const possibleRemainingPercent = clampPercent(((maxHp - minDamage) / maxHp) * 100);
  const uncertainBandPercent = Math.max(0, possibleRemainingPercent - guaranteedRemainingPercent);
  const lostPercent = Math.max(0, 100 - possibleRemainingPercent);
  const color = hpColor(possibleRemainingPercent);

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.labelText}>{roundPercent(guaranteedRemainingPercent)}%</Text>
        <Text style={styles.labelText}>{roundPercent(possibleRemainingPercent)}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${guaranteedRemainingPercent}%`, backgroundColor: color }]} />
        <View style={[styles.fillBand, { width: `${uncertainBandPercent}%`, backgroundColor: color }]} />
        <View style={[styles.lostFill, { width: `${lostPercent}%` }]} />
      </View>
      <Text style={styles.caption}>defender's HP remaining</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  labelRow: { flexDirection: "row", justifyContent: "space-between" },
  labelText: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  track: {
    flexDirection: "row",
    height: 14,
    borderRadius: radius.pill,
    backgroundColor: elementalColors.raisedSurface,
    overflow: "hidden",
  },
  fill: { height: "100%" },
  fillBand: { height: "100%", opacity: 0.4 },
  // The portion of HP that's definitely gone - a dim danger tint instead of
  // leaving it as bare track background, so the bar reads as a single
  // three-zone whole (safe / uncertain / lost) rather than a fill-then-blank
  // meter (UI_DesignV2/calculator.png).
  lostFill: { height: "100%", backgroundColor: elementalColors.dangerSoft },
  caption: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: spacing.xs },
});
