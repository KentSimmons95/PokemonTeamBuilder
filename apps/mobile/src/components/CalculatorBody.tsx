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
import type { DamageExplanation, DamageRelevantStatKey, DamageResult, KOChanceResult, Screens, StatusCondition, Terrain, Weather } from "@pokemon-champions/rules-engine";
import type { Ability, Move } from "@pokemon-champions/schemas";
import { useRef, useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { DESKTOP_BREAKPOINT } from "./AppShell";
import { useBottomSafePadding } from "../hooks/useBottomSafePadding";
import { CalculatorCaveat } from "./CalculatorCaveat";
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

// How far the user has to scroll before the standalone Calculator's
// illustrated header collapses to AppShell's plain title row (team-scoped
// Calculator has no illustrated header and ignores this). Small on purpose -
// just enough to distinguish "starting to scroll" from "at the very top",
// same spirit as app/pokedex/[pokemonId].tsx's STICKY_IDENTITY_THRESHOLD.
//
// Two thresholds, not one: a single boundary flickers the header on/off
// repeatedly whenever momentum/rubber-band scrolling settles near it (the
// offset naturally wobbles by a few px across consecutive scroll events).
// COLLAPSE_AT/EXPAND_AT create a dead zone between them so the header only
// flips once per deliberate scroll direction, not on every small jitter.
const HEADER_COLLAPSE_AT = 48;
const HEADER_EXPAND_AT = 12;

export interface CalculatorBodyProps {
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

  // Standalone-only "Mechanics reference" link; team calculator passes
  // nothing, matching each screen's existing, differing footer content.
  footer?: ReactNode;

  // Standalone-only: lets the screen collapse its illustrated ScreenHeader
  // once the user scrolls into the controls (see HEADER_COLLAPSE_THRESHOLD).
  // Fires only on actual boolean transitions, not every scroll frame.
  onScrollPastThreshold?: (past: boolean) => void;
}

export function CalculatorBody({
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
  footer,
  onScrollPastThreshold,
}: CalculatorBodyProps) {
  const [activePane, setActivePane] = useState<"attacker" | "defender" | "field">("attacker");
  const [resultExpanded, setResultExpanded] = useState(false);
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  const stickyResultBottomPadding = useBottomSafePadding();

  const isPastThresholdRef = useRef(false);
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!onScrollPastThreshold) return;
    const y = event.nativeEvent.contentOffset.y;
    if (!isPastThresholdRef.current && y > HEADER_COLLAPSE_AT) {
      isPastThresholdRef.current = true;
      onScrollPastThreshold(true);
    } else if (isPastThresholdRef.current && y < HEADER_EXPAND_AT) {
      isPastThresholdRef.current = false;
      onScrollPastThreshold(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        onScroll={onScrollPastThreshold ? handleScroll : undefined}
        scrollEventThrottle={32}
      >
        {!isDesktop && (
          <SegmentedControl
            options={[
              { id: "attacker", label: "Attacker" },
              { id: "defender", label: "Defender" },
              { id: "field", label: "Field" },
            ]}
            selectedId={activePane}
            onSelect={setActivePane}
          />
        )}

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

        {footer}
        <CalculatorCaveat />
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
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: spacing.lg },
  desktopRow: { flexDirection: "row", gap: spacing.lg, alignItems: "flex-start" },
  desktopPane: { flex: 1 },
  // Pinned below the scrollable build/field content instead of inside it -
  // the brief's "persistent damage summary... immediately accessible"
  // without scrolling past the full build configuration. DamageResultCard
  // keeps its own margin-bottom from its normal in-flow usage, which reads
  // fine as top spacing here too, so no extra padding is added.
  stickyResult: {
    paddingHorizontal: 16,
    backgroundColor: elementalColors.background,
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
  },
});
