// Unifies the "Stat Points" block that was duplicated near-verbatim
// between ManualPokemonFields.tsx (Calculator) and the Pokémon Editor
// screen (UI_UX_Redesign.txt §11/§5/§7; ARCHITECTURE.md §66) - header with
// total/MAX_TOTAL_STAT_POINTS, 6 rows each with label/-/value/+/computed-
// value/slider, plus the Editor's isDesktop 2-column grid variant the
// Calculator never had. Both call sites previously duplicated the 0-32
// clamp and STAT_FIELDS list too; both now live here.
import Feather from "@expo/vector-icons/Feather";
import { MAX_TOTAL_STAT_POINTS, type ComputedStats } from "@pokemon-champions/rules-engine";
import type { BoostableStatKey, StatAllocation, StatKey } from "@pokemon-champions/schemas";
import Slider from "@react-native-community/slider";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, spacing } from "../constants/elementalTheme";

const STAT_FIELDS: Array<{ key: StatKey; label: string }> = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "specialAttack", label: "Sp. Atk" },
  { key: "specialDefense", label: "Sp. Def" },
  { key: "speed", label: "Speed" },
];

const MIN_STAT_POINTS = 0;
const MAX_STAT_POINTS = 32;

function clamp(value: number): number {
  return Math.max(MIN_STAT_POINTS, Math.min(MAX_STAT_POINTS, Math.round(value)));
}

export interface StatAllocationGroupProps {
  statAllocation: StatAllocation;
  computed: ComputedStats | null;
  onChange: (key: StatKey, value: number) => void;
  isDesktop?: boolean;
  // The active Stat Alignment's boosted/hindered stat (NatureGrid lets the
  // user pick this but never reflects it anywhere else) - purely additive
  // directional indicators, doesn't affect the 0-32/66-point limits above.
  increasedStat?: BoostableStatKey | null;
  decreasedStat?: BoostableStatKey | null;
}

export function StatAllocationGroup({
  statAllocation,
  computed,
  onChange,
  isDesktop = false,
  increasedStat,
  decreasedStat,
}: StatAllocationGroupProps) {
  const statTotal =
    statAllocation.hp +
    statAllocation.attack +
    statAllocation.defense +
    statAllocation.specialAttack +
    statAllocation.specialDefense +
    statAllocation.speed;
  const remaining = MAX_TOTAL_STAT_POINTS - statTotal;
  const progressPercent = Math.min(100, (statTotal / MAX_TOTAL_STAT_POINTS) * 100);

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>Stat Points</Text>
        <View style={styles.headerFigures}>
          <Text style={[styles.total, statTotal > MAX_TOTAL_STAT_POINTS && styles.totalOver]}>
            {statTotal} / {MAX_TOTAL_STAT_POINTS}
          </Text>
          <Text style={[styles.remaining, remaining < 0 && styles.totalOver]}>{remaining} left</Text>
        </View>
      </View>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${progressPercent}%`, backgroundColor: statTotal > MAX_TOTAL_STAT_POINTS ? elementalColors.danger : elementalColors.success },
          ]}
        />
      </View>
      <View style={isDesktop ? styles.gridDesktop : undefined}>
        {STAT_FIELDS.map(({ key, label }) => (
          <View key={key} style={[styles.block, isDesktop && styles.blockDesktop]}>
            <View style={styles.row}>
              <View style={styles.labelWithIndicator}>
                <Text style={styles.statLabel}>{label}</Text>
                {key === increasedStat && <Feather name="chevron-up" size={14} color={elementalColors.success} />}
                {key === decreasedStat && <Feather name="chevron-down" size={14} color={elementalColors.danger} />}
              </View>
              <Pressable
                style={styles.button}
                onPress={() => onChange(key, clamp(statAllocation[key] - 1))}
                accessibilityRole="button"
                accessibilityLabel={`Decrease ${label}`}
              >
                <Text style={styles.buttonText}>−</Text>
              </Pressable>
              <Text style={styles.value}>{statAllocation[key]}</Text>
              <Pressable
                style={styles.button}
                onPress={() => onChange(key, clamp(statAllocation[key] + 1))}
                accessibilityRole="button"
                accessibilityLabel={`Increase ${label}`}
              >
                <Text style={styles.buttonText}>+</Text>
              </Pressable>
              {computed && <Text style={styles.computed}>= {computed[key]}</Text>}
            </View>
            <Slider
              style={styles.slider}
              minimumValue={MIN_STAT_POINTS}
              maximumValue={MAX_STAT_POINTS}
              step={1}
              value={statAllocation[key]}
              onValueChange={(value) => onChange(key, clamp(value))}
              minimumTrackTintColor={elementalColors.primary}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.lg },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, marginBottom: 6 },
  headerFigures: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm },
  total: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.success, fontVariant: ["tabular-nums"] },
  remaining: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted, fontVariant: ["tabular-nums"] },
  totalOver: { color: elementalColors.danger },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: elementalColors.raisedSurface, overflow: "hidden", marginTop: 6, marginBottom: 8 },
  progressFill: { height: "100%" },
  gridDesktop: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  block: { paddingVertical: 2 },
  blockDesktop: { width: "48%" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 4 },
  labelWithIndicator: { width: 70, flexDirection: "row", alignItems: "center", gap: 2 },
  statLabel: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text },
  slider: { marginLeft: 70, marginTop: -4, marginBottom: 2 },
  button: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  value: {
    width: 28,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
    fontFamily: fontFamily.semiBold,
    color: elementalColors.text,
    fontVariant: ["tabular-nums"],
  },
  computed: { marginLeft: 8, fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted, fontVariant: ["tabular-nums"] },
});
