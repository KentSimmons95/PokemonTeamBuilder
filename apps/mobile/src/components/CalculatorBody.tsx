// Shared Attacker/Defender/Field/Result skeleton for both calculator
// screens (standalone app/calculator.tsx and in-team
// app/team/[teamId]/calculator.tsx), which previously duplicated this
// exact structure (tabs, desktop two-column layout, stat-stage controls,
// metronome chip row, field conditions, result, caveat) with only their
// attacker/defender build-source content actually differing. Each screen
// keeps 100% of its own state/handlers/calculation logic untouched and
// passes its build-source UI in as `attackerSource`/`defenderSource` - this
// is a structural move of the shared JSX, not a behavior change.
//
// Also makes the damage summary persistent (UI refinement brief,
// "Calculator and analysis": a sticky result bar rendered outside the
// scrollable build-config area, visible regardless of which pane/tab is
// open, instead of requiring a scroll past both builds + field conditions
// to see it.
import Feather from "@expo/vector-icons/Feather";
import type { DamageExplanation, DamageRelevantStatKey, DamageResult, KOChanceResult, Screens, StatusCondition, Terrain, Weather } from "@pokemon-champions/rules-engine";
import type { Ability, Move } from "@pokemon-champions/schemas";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { DESKTOP_BREAKPOINT } from "./AppShell";
import { useBottomSafePadding } from "../hooks/useBottomSafePadding";
import { ChipRow } from "./ChipRow";
import { CombatantBattleStateControls } from "./CombatantBattleStateControls";
import { DamageResultCard } from "./DamageResultCard";
import { FieldConditionsCard } from "./FieldConditionsCard";
import { SectionCard } from "./SectionCard";
import { SegmentedControl } from "./SegmentedControl";
import { ATTACKER_STAGE_FIELDS, DEFENDER_STAGE_FIELDS, StatStageControls } from "./StatStageControls";
import { elementalColors, spacing } from "../constants/elementalTheme";

// One combatant's worth of the new structured battle-state inputs (Phase
// 4/5 of the Champions-engine integration) - grouped into one prop per
// side rather than ~8 more flat props each, since CalculatorBody already
// takes a large flat prop list for the pre-existing field conditions.
export interface CombatantBattleStateProps {
  ability: Ability | undefined;
  maxHp: number | undefined;
  hpPercent: number;
  onHpPercentChange: (percent: number) => void;
  abilityActive: boolean;
  onAbilityActiveChange: (value: boolean) => void;
  disguiseIntact: boolean;
  onDisguiseIntactChange: (value: boolean) => void;
}

export interface FieldBattleStateProps {
  defenderStatus: StatusCondition;
  onDefenderStatusChange: (status: StatusCondition) => void;
  attackerFireBoostActive: boolean;
  onAttackerFireBoostActiveChange: (value: boolean) => void;
  defenderHasSubstitute: boolean;
  onDefenderHasSubstituteChange: (value: boolean) => void;
  defenderAllyHasFriendGuard: boolean;
  onDefenderAllyHasFriendGuardChange: (value: boolean) => void;
}

export const METRONOME_USE_OPTIONS: Array<{ id: number; label: string }> = [
  { id: 1, label: "1st (none)" },
  { id: 2, label: "2nd (+20%)" },
  { id: 3, label: "3rd (+40%)" },
  { id: 4, label: "4th (+60%)" },
  { id: 5, label: "5th (+80%)" },
  { id: 6, label: "6th+ (+100%)" },
];

export interface CalculatorBodyProps {
  // Inverts attacker/defender (stateless - caller owns swapping its own
  // state and re-deriving a move for the incoming attacker).
  onSwap: () => void;
  attackerSource: ReactNode;
  attackerStages: Partial<Record<DamageRelevantStatKey, number>>;
  onAttackerStageChange: (key: DamageRelevantStatKey, value: number) => void;
  isMetronomeHeld: boolean;
  metronomeUses: number;
  onMetronomeUsesSelect: (id: string | null) => void;

  defenderSource: ReactNode;
  defenderStages: Partial<Record<DamageRelevantStatKey, number>>;
  onDefenderStageChange: (key: DamageRelevantStatKey, value: number) => void;

  weather: Weather;
  onWeatherChange: (weather: Weather) => void;
  terrain: Terrain;
  onTerrainChange: (terrain: Terrain) => void;
  screens: Screens;
  onScreensChange: (screens: Screens) => void;
  isCriticalHit: boolean;
  onCriticalHitChange: (value: boolean) => void;
  isSpreadMove: boolean;
  onSpreadMoveChange: (value: boolean) => void;
  attackerStatus: StatusCondition;
  onAttackerStatusChange: (status: StatusCondition) => void;
  weatherSuggestion?: { weather: Weather; label: string } | null;
  fieldBattleState: FieldBattleStateProps;

  attackerBattleState: CombatantBattleStateProps;
  defenderBattleState: CombatantBattleStateProps;

  move: Move | undefined;
  defenderReady: boolean;
  result: DamageResult | null;
  maxHp?: number;
  koChance?: KOChanceResult | null;
  explanation?: DamageExplanation | null;

  // False for the standalone Calculator (app/calculator.tsx), which renders
  // this inside AppShell - AppShell's own bottom tab bar directly below
  // already reserves real device safe-area space, so the sticky result bar
  // here only needs a small fixed gap, not another device-inset lookup
  // stacked on top of it. True (default) for the team-scoped Calculator
  // (app/team/[teamId]/calculator.tsx), which has no tab bar below it and
  // genuinely is the last thing before the physical screen edge.
  reserveBottomSafeArea?: boolean;
}

export function CalculatorBody({
  onSwap,
  reserveBottomSafeArea = true,
  attackerSource,
  attackerStages,
  onAttackerStageChange,
  isMetronomeHeld,
  metronomeUses,
  onMetronomeUsesSelect,
  defenderSource,
  defenderStages,
  onDefenderStageChange,
  weather,
  onWeatherChange,
  terrain,
  onTerrainChange,
  screens,
  onScreensChange,
  isCriticalHit,
  onCriticalHitChange,
  isSpreadMove,
  onSpreadMoveChange,
  attackerStatus,
  onAttackerStatusChange,
  weatherSuggestion,
  fieldBattleState,
  attackerBattleState,
  defenderBattleState,
  move,
  defenderReady,
  result,
  maxHp,
  koChance,
  explanation,
}: CalculatorBodyProps) {
  const [activePane, setActivePane] = useState<"attacker" | "defender" | "field">("attacker");
  const [resultExpanded, setResultExpanded] = useState(false);
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  // Only looked up for the team-scoped Calculator (reserveBottomSafeArea,
  // see its own doc comment) - a much smaller floor/buffer than the shared
  // default (40/+24, tuned for a screen's outermost edge) since this bar
  // isn't the outermost thing on that screen either, just closer to it
  // than the standalone Calculator's copy.
  const safeAreaBottomPadding = useBottomSafePadding({ minimum: spacing.md, buffer: spacing.xs });
  const stickyResultBottomPadding = reserveBottomSafeArea ? safeAreaBottomPadding : spacing.sm;

  return (
    <View style={styles.root}>
      <View style={styles.tabBar}>
        <View style={styles.tabBarRow}>
          {!isDesktop && (
            <View style={styles.tabBarSegmented}>
              <SegmentedControl
                options={[
                  { id: "attacker", label: "Attacker" },
                  { id: "defender", label: "Defender" },
                  { id: "field", label: "Field" },
                ]}
                selectedId={activePane}
                onSelect={setActivePane}
              />
            </View>
          )}
          <Pressable
            style={styles.swapButton}
            onPress={onSwap}
            accessibilityRole="button"
            accessibilityLabel="Swap attacker and defender"
          >
            <Feather name="repeat" size={18} color={elementalColors.primary} />
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={isDesktop && styles.desktopRow}>
          {(isDesktop || activePane === "attacker") && (
            <View style={isDesktop && styles.desktopPane}>
              <SectionCard title="Attacker">
                {attackerSource}
                <StatStageControls
                  title="Stat Stages"
                  fields={ATTACKER_STAGE_FIELDS}
                  stages={attackerStages}
                  onChange={onAttackerStageChange}
                />
                {isMetronomeHeld && (
                  <ChipRow
                    label="Metronome: times used in a row"
                    options={METRONOME_USE_OPTIONS}
                    selectedId={String(metronomeUses)}
                    getId={(o) => String(o.id)}
                    getLabel={(o) => o.label}
                    onSelect={onMetronomeUsesSelect}
                  />
                )}
                <CombatantBattleStateControls {...attackerBattleState} />
              </SectionCard>
            </View>
          )}

          {(isDesktop || activePane === "defender") && (
            <View style={isDesktop && styles.desktopPane}>
              <SectionCard title="Defender">
                {defenderSource}
                <StatStageControls
                  title="Stat Stages"
                  fields={DEFENDER_STAGE_FIELDS}
                  stages={defenderStages}
                  onChange={onDefenderStageChange}
                />
                <CombatantBattleStateControls {...defenderBattleState} />
              </SectionCard>
            </View>
          )}
        </View>

        {(isDesktop || activePane === "field") && (
          <FieldConditionsCard
            weather={weather}
            onWeatherChange={onWeatherChange}
            terrain={terrain}
            onTerrainChange={onTerrainChange}
            screens={screens}
            onScreensChange={onScreensChange}
            isCriticalHit={isCriticalHit}
            onCriticalHitChange={onCriticalHitChange}
            isSpreadMove={isSpreadMove}
            onSpreadMoveChange={onSpreadMoveChange}
            attackerStatus={attackerStatus}
            onAttackerStatusChange={onAttackerStatusChange}
            weatherSuggestion={weatherSuggestion}
            {...fieldBattleState}
          />
        )}
      </ScrollView>

      <View style={[styles.stickyResult, { paddingBottom: stickyResultBottomPadding }]}>
        <DamageResultCard
          move={move}
          defenderReady={defenderReady}
          result={result}
          maxHp={maxHp}
          koChance={koChance}
          explanation={explanation}
          expanded={resultExpanded}
          onToggleExpanded={() => setResultExpanded((prev) => !prev)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Explicit fill rather than relying on an ancestor's background - the
  // standalone Calculator screen gets one for free from AppShell, but the
  // team-scoped route (app/team/[teamId]/calculator.tsx) only wraps this in
  // ResponsiveScreen, which is a no-op below the desktop breakpoint. Without
  // this, the gap around the Attacker/Defender SegmentedControl (and any
  // other uncovered margin) showed the native screen's default white.
  root: { flex: 1, backgroundColor: elementalColors.background },
  // Pinned above the scrollable area (a flex sibling, not a ScrollView
  // child) so the Attacker/Defender/Field tabs stay reachable regardless of
  // scroll position.
  tabBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: elementalColors.border,
    backgroundColor: elementalColors.background,
  },
  tabBarRow: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: spacing.sm },
  tabBarSegmented: { flex: 1 },
  swapButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: spacing.lg },
  desktopRow: { flexDirection: "row", gap: spacing.lg, alignItems: "flex-start" },
  desktopPane: { flex: 1 },
  // Pinned below the scrollable build/field content instead of inside it -
  // the brief's "persistent damage summary... immediately accessible"
  // without scrolling past the full build configuration.
  stickyResult: {
    paddingHorizontal: 16,
    paddingTop: spacing.sm,
    backgroundColor: elementalColors.background,
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
  },
});
