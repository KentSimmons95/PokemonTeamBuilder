// "Stat Points" block (UI_DesignV2/stat allocation.png): a compact table
// showing all six stats at once - progress bar per row, -/+ steppers (tap or
// press-and-hold), direct numeric entry, and a running final-stat column -
// replacing the earlier one-big-slider-per-stat layout. Shared between
// ManualPokemonFields (Calculator) and the Pokémon Editor screen (same as
// before - see git history for the original single-slider version this
// replaced).
import { useEffect, useRef, useState, type ComponentProps, type ComponentType } from "react";
import Feather from "@expo/vector-icons/Feather";
import { MAX_TOTAL_STAT_POINTS, type ComputedStats } from "@pokemon-champions/rules-engine";
import type { BoostableStatKey, StatAllocation, StatKey } from "@pokemon-champions/schemas";
import { Pressable as RNPressable, StyleSheet, Text, TextInput, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { confirmDestructiveAction } from "../state/confirm";
import { ChipRow } from "./ChipRow";

// react-native's generated types omit `delayPressIn` (web-only in practice -
// react-native-web's actual Pressable runtime does read it, see
// PressResponder.js's DEFAULT_PRESS_DELAY_MS). Needed below: RNW's Pressable
// defaults onPressIn to a 50ms disambiguation delay, so a genuine quick tap
// (<50ms, common on touchscreens) on the +/- steppers never fires it at all -
// confirmed via a click-test where only holds >=~50ms registered. Cast once
// here rather than `as any` at every call site.
const Pressable = RNPressable as ComponentType<ComponentProps<typeof RNPressable> & { delayPressIn?: number }>;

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

const ZERO_ALLOCATION: StatAllocation = {
  hp: 0,
  attack: 0,
  defense: 0,
  specialAttack: 0,
  specialDefense: 0,
  speed: 0,
};

// Generic, fixed 66-point archetype starting points - not sourced from any
// real/verified meta build data (no per-Pokémon usage data exists in this
// app's data model today; see ARCHITECTURE.md for that gap). Each is a
// reasonable, legal (sum 66, max 32/stat) jumping-off point a player is
// expected to retune for their specific Pokémon's base stats and role.
const STAT_PRESETS: Array<{ id: string; label: string; allocation: StatAllocation }> = [
  { id: "physical", label: "Physical", allocation: { hp: 2, attack: 32, defense: 0, specialAttack: 0, specialDefense: 0, speed: 32 } },
  { id: "special", label: "Special", allocation: { hp: 2, attack: 0, defense: 0, specialAttack: 32, specialDefense: 0, speed: 32 } },
  { id: "defensive", label: "Defensive", allocation: { hp: 32, attack: 0, defense: 17, specialAttack: 0, specialDefense: 17, speed: 0 } },
  { id: "trickroom", label: "Trick Room", allocation: { hp: 32, attack: 17, defense: 0, specialAttack: 17, specialDefense: 0, speed: 0 } },
];

function clamp(value: number): number {
  if (Number.isNaN(value)) return MIN_STAT_POINTS;
  return Math.max(MIN_STAT_POINTS, Math.min(MAX_STAT_POINTS, Math.round(value)));
}

// "Latest ref" pattern: a press-and-hold +/- button schedules a repeating
// timer once, but each tick must still read the *current* value/handler (not
// the ones captured when the hold started), or holding would just repeat
// the same +1 from the original value instead of accumulating.
function useHoldRepeat(getNext: () => number, apply: (value: number) => void) {
  const getNextRef = useRef(getNext);
  const applyRef = useRef(apply);
  getNextRef.current = getNext;
  applyRef.current = apply;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    timeoutRef.current = null;
    intervalRef.current = null;
  };
  const start = () => {
    applyRef.current(getNextRef.current());
    timeoutRef.current = setTimeout(() => {
      intervalRef.current = setInterval(() => applyRef.current(getNextRef.current()), 80);
    }, 350);
  };
  useEffect(() => stop, []);
  return { start, stop };
}

function StatRow({
  fieldLabel,
  value,
  computedValue,
  direction,
  onChange,
}: {
  fieldLabel: string;
  value: number;
  computedValue?: number;
  direction?: "up" | "down";
  onChange: (value: number) => void;
}) {
  const [draftText, setDraftText] = useState<string | null>(null);
  const decrement = useHoldRepeat(() => clamp(value - 1), onChange);
  const increment = useHoldRepeat(() => clamp(value + 1), onChange);
  const directionColor =
    direction === "up" ? elementalColors.success : direction === "down" ? elementalColors.danger : undefined;

  return (
    <View style={styles.row}>
      <View style={styles.labelColumn}>
        <View style={styles.labelWithIndicator}>
          <Text style={styles.statLabel}>{fieldLabel}</Text>
          {direction === "up" && <Feather name="chevron-up" size={13} color={elementalColors.success} />}
          {direction === "down" && <Feather name="chevron-down" size={13} color={elementalColors.danger} />}
        </View>
        <View style={styles.rowProgressTrack}>
          <View style={[styles.rowProgressFill, { width: `${(value / MAX_STAT_POINTS) * 100}%` }]} />
        </View>
      </View>

      <View style={styles.stepperCluster}>
        <Pressable
          style={styles.button}
          onPressIn={decrement.start}
          onPressOut={decrement.stop}
          delayPressIn={0}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${fieldLabel}`}
        >
          <Text style={styles.buttonText}>−</Text>
        </Pressable>
        <TextInput
          style={styles.valueInput}
          value={draftText ?? String(value)}
          keyboardType="number-pad"
          selectTextOnFocus
          onChangeText={(text) => setDraftText(text.replace(/[^0-9]/g, "").slice(0, 2))}
          onFocus={() => setDraftText(String(value))}
          onBlur={() => {
            onChange(clamp(draftText ? Number.parseInt(draftText, 10) : 0));
            setDraftText(null);
          }}
          accessibilityLabel={`${fieldLabel} points`}
        />
        <Pressable
          style={styles.button}
          onPressIn={increment.start}
          onPressOut={increment.stop}
          delayPressIn={0}
          hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={`Increase ${fieldLabel}`}
        >
          <Text style={styles.buttonText}>+</Text>
        </Pressable>
      </View>

      <Text style={[styles.computed, directionColor && { color: directionColor }]}>
        {computedValue ?? "—"}
      </Text>
    </View>
  );
}

export interface StatAllocationGroupProps {
  statAllocation: StatAllocation;
  computed: ComputedStats | null;
  onChange: (key: StatKey, value: number) => void;
  // Bulk replace, used by Reset/Undo and the quick-allocation presets below -
  // separate from onChange (single-stat) since both need to swap the whole
  // StatAllocation object atomically rather than one key at a time.
  onReplaceAllocation: (allocation: StatAllocation) => void;
  increasedStat?: BoostableStatKey | null;
  decreasedStat?: BoostableStatKey | null;
}

export function StatAllocationGroup({
  statAllocation,
  computed,
  onChange,
  onReplaceAllocation,
  increasedStat,
  decreasedStat,
}: StatAllocationGroupProps) {
  const [undoState, setUndoState] = useState<{ label: string; previous: StatAllocation } | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
  }, []);

  const statTotal =
    statAllocation.hp +
    statAllocation.attack +
    statAllocation.defense +
    statAllocation.specialAttack +
    statAllocation.specialDefense +
    statAllocation.speed;
  const remaining = MAX_TOTAL_STAT_POINTS - statTotal;
  const progressPercent = Math.min(100, (statTotal / MAX_TOTAL_STAT_POINTS) * 100);

  const replaceWithUndo = (next: StatAllocation, undoLabel: string) => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoState({ label: undoLabel, previous: statAllocation });
    onReplaceAllocation(next);
    undoTimerRef.current = setTimeout(() => setUndoState(null), 6000);
  };

  const handleReset = () => {
    confirmDestructiveAction(
      "Reset Stat Points?",
      "This clears all six stats back to 0.",
      "Reset",
      () => replaceWithUndo(ZERO_ALLOCATION, "Reset to 0"),
    );
  };

  const handlePreset = (presetId: string | null) => {
    const preset = STAT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    confirmDestructiveAction(
      `Apply ${preset.label} preset?`,
      "This replaces your current Stat Points allocation. Treat it as a starting point, not a final build - adjust for this Pokémon's own base stats and role.",
      "Apply",
      () => replaceWithUndo(preset.allocation, `Applied ${preset.label}`),
    );
  };

  const handleUndo = () => {
    if (!undoState) return;
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    onReplaceAllocation(undoState.previous);
    setUndoState(null);
  };

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>Stat Points</Text>
        <Pressable style={styles.resetButton} onPress={handleReset} accessibilityRole="button" accessibilityLabel="Reset Stat Points">
          <Feather name="rotate-ccw" size={13} color={elementalColors.textMuted} />
          <Text style={styles.resetButtonText}>Reset</Text>
        </Pressable>
      </View>

      <View style={styles.totalsRow}>
        <Text style={[styles.total, statTotal > MAX_TOTAL_STAT_POINTS && styles.totalOver]}>
          {statTotal} / {MAX_TOTAL_STAT_POINTS}
        </Text>
        <View style={[styles.remainingBadge, remaining < 0 && styles.remainingBadgeOver]}>
          <Text style={[styles.remainingBadgeText, remaining < 0 && styles.totalOver]}>
            {remaining < 0 ? `${-remaining} over` : `${remaining} available`}
          </Text>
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

      {undoState && (
        <View style={styles.undoBar}>
          <Text style={styles.undoBarText}>{undoState.label}</Text>
          <Pressable onPress={handleUndo} accessibilityRole="button" accessibilityLabel="Undo">
            <Text style={styles.undoBarAction}>Undo</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.columnHeaderRow}>
        <Text style={styles.columnHeaderStat}>Stat</Text>
        <Text style={styles.columnHeaderPoints}>Points</Text>
        <Text style={styles.columnHeaderFinal}>Final</Text>
      </View>

      {STAT_FIELDS.map(({ key, label }) => (
        <StatRow
          key={key}
          fieldLabel={label}
          value={statAllocation[key]}
          computedValue={computed ? computed[key] : undefined}
          direction={key === increasedStat ? "up" : key === decreasedStat ? "down" : undefined}
          onChange={(value) => onChange(key, value)}
        />
      ))}

      <Text style={styles.note}>Final stats account for the selected nature and build.</Text>

      <ChipRow
        label="Quick allocation"
        options={STAT_PRESETS}
        selectedId={null}
        getId={(p) => p.id}
        getLabel={(p) => p.label}
        onSelect={handlePreset}
        size="sm"
        wrap
        note="Generic starting points, not verified meta builds - retune for this Pokémon."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.lg },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  resetButton: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 2, paddingHorizontal: 4 },
  resetButtonText: { fontSize: 12, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.textMuted },

  totalsRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm, marginTop: 6 },
  total: { fontSize: 20, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, fontVariant: ["tabular-nums"] },
  totalOver: { color: elementalColors.danger },
  remainingBadge: { backgroundColor: elementalColors.successSoft, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  remainingBadgeOver: { backgroundColor: elementalColors.dangerSoft },
  remainingBadgeText: { fontSize: 11, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.success },

  progressTrack: { height: 4, borderRadius: 2, backgroundColor: elementalColors.raisedSurface, overflow: "hidden", marginTop: 8, marginBottom: 10 },
  progressFill: { height: "100%" },

  undoBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: elementalColors.primarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    marginBottom: 8,
  },
  undoBarText: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.text },
  undoBarAction: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },

  columnHeaderRow: { flexDirection: "row", alignItems: "center", marginBottom: 2, paddingHorizontal: 2 },
  columnHeaderStat: { flex: 1, fontSize: 10, fontFamily: fontFamily.medium, color: elementalColors.textFaint, textTransform: "uppercase" },
  columnHeaderPoints: {
    width: 96,
    textAlign: "center",
    fontSize: 10,
    fontFamily: fontFamily.medium,
    color: elementalColors.textFaint,
    textTransform: "uppercase",
  },
  columnHeaderFinal: {
    width: 40,
    textAlign: "right",
    fontSize: 10,
    fontFamily: fontFamily.medium,
    color: elementalColors.textFaint,
    textTransform: "uppercase",
  },

  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  labelColumn: { flex: 1, gap: 4 },
  labelWithIndicator: { flexDirection: "row", alignItems: "center", gap: 2 },
  statLabel: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text },
  rowProgressTrack: { height: 3, borderRadius: 1.5, backgroundColor: elementalColors.raisedSurface, overflow: "hidden" },
  rowProgressFill: { height: "100%", backgroundColor: elementalColors.primary },

  stepperCluster: { width: 96, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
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
  valueInput: {
    width: 30,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
    fontFamily: fontFamily.semiBold,
    color: elementalColors.text,
    fontVariant: ["tabular-nums"],
    padding: 0,
  },
  computed: {
    width: 40,
    textAlign: "right",
    fontSize: 13,
    fontFamily: fontFamily.regular,
    color: elementalColors.textMuted,
    fontVariant: ["tabular-nums"],
  },

  note: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 6, marginBottom: 10 },
});
