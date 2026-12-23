// Shared "pick a team, then pick a member from it" build source - extracted
// so the standalone Calculator (app/calculator.tsx) and the team-scoped
// Calculator (app/team/[teamId]/calculator.tsx) share one implementation
// instead of two parallel team/member-picker UIs. Caller owns the
// teamId/memberIndex state and is responsible for building the actual
// combatant from the resolved TeamMember (same as before this extraction) -
// this component only owns the picker UI, the PokemonHeroCard identity
// display, and (optionally, for attacker use) a Move dropdown restricted to
// the selected member's own moveset.
import type { ComputedStats } from "@pokemon-champions/rules-engine";
import type { StatAllocation, StatKey, Team, TeamMember } from "@pokemon-champions/schemas";
import { Pressable, StyleSheet, Text } from "react-native";
import { CategoryBadge } from "./CategoryBadge";
import { Dropdown } from "./Dropdown";
import { PokemonHeroCard } from "./PokemonHeroCard";
import { SectionCard } from "./SectionCard";
import { StatAllocationGroup } from "./StatAllocationGroup";
import { elementalColors, fontFamily } from "../constants/elementalTheme";
import { ITEM_ICON_SPRITES } from "../constants/itemSprites";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../constants/sprites";
import { TYPE_ICON_SPRITES } from "../constants/typeIcons";
import { useTeams } from "../state/teamsContext";
import { FORMS_BY_ID, ITEMS, MOVES_BY_ID, POKEMON_BY_ID } from "../state/lookups";

function membersWithForms(team: Team | undefined, requireMoves: boolean) {
  return (team?.members ?? [])
    .map((member, index) => ({ member, index, form: member.formId ? FORMS_BY_ID[member.formId] : undefined }))
    .filter((entry): entry is { member: TeamMember; index: number; form: NonNullable<typeof entry.form> } =>
      Boolean(entry.form) && (!requireMoves || entry.member.moveIds.length > 0),
    );
}

// Lets a screen resolve the actual selected TeamMember/form (to build a
// combatant from) without re-implementing the same team-lookup + filter
// logic TeamMemberSourcePicker itself uses internally.
export function resolveTeamMemberEntry(teams: Team[], teamId: string | null, memberIndex: number | null, requireMoves = false) {
  const team = teams.find((t) => t.id === teamId);
  return membersWithForms(team, requireMoves).find((entry) => entry.index === memberIndex) ?? null;
}

export interface TeamMemberSourcePickerProps {
  teamId: string | null;
  memberIndex: number | null;
  // Omit to lock the picker to `teamId` (no "Team" dropdown rendered) - used
  // by the team-scoped Calculator, which is already scoped to one team by
  // its route and has no business letting a user browse other teams there.
  onSelectTeam?: (teamId: string | null) => void;
  onSelectMember: (memberIndex: number | null) => void;
  // Attacker-only: a member with zero moves can't be an attacker, so it's
  // filtered out of the member list entirely rather than shown disabled.
  requireMoves?: boolean;
  // Attacker-only: when provided, renders a Move dropdown restricted to the
  // selected member's own moveIds (not its full learnset).
  moveId?: string | null;
  onMoveSelect?: (moveId: string | null) => void;
  // Quick-experiment Stat Points override: when provided (both of these
  // together), renders a "this session only" Stat Points editor seeded from
  // the selected member's real statAllocation. The caller owns the override
  // value and is responsible for NOT writing it back to the saved team
  // member - this component only displays/edits whatever it's given.
  // `null` means "no override yet," i.e. show the member's real build.
  statOverride?: StatAllocation | null;
  onStatOverrideChange?: (allocation: StatAllocation) => void;
  computed?: ComputedStats | null;
  // Quick-experiment Held Item override, same contract as statOverride -
  // except `undefined` (not `null`) means "no override yet," since `null`
  // is itself a legitimate real value (no item equipped).
  itemOverride?: string | null;
  onItemOverrideChange?: (itemId: string | null) => void;
}

export function TeamMemberSourcePicker({
  teamId,
  memberIndex,
  onSelectTeam,
  onSelectMember,
  requireMoves,
  moveId,
  onMoveSelect,
  statOverride,
  onStatOverrideChange,
  computed,
  itemOverride,
  onItemOverrideChange,
}: TeamMemberSourcePickerProps) {
  const { teams } = useTeams();
  const selectedTeam = teams.find((t) => t.id === teamId);
  const entries = membersWithForms(selectedTeam, !!requireMoves);
  const selectedEntry = entries.find((entry) => entry.index === memberIndex);

  const statPoints = statOverride ?? selectedEntry?.member.statAllocation ?? null;

  return (
    <>
      <PokemonHeroCard
      name={selectedEntry?.form.name ?? null}
      dexNumber={selectedEntry?.form ? POKEMON_BY_ID[selectedEntry.form.pokemonId]?.dexNumber : undefined}
      types={selectedEntry?.form.types}
      artwork={
        selectedEntry?.form
          ? (MEGA_FORM_ARTWORK_SPRITES[selectedEntry.form.id] ?? POKEMON_ARTWORK_SPRITES[selectedEntry.form.pokemonId])
          : undefined
      }
    >
      {onSelectTeam && (
        <Dropdown
          label="Team"
          options={teams}
          selectedId={teamId}
          getId={(t) => t.id}
          getLabel={(t) => t.name}
          allowNone
          noneLabel="Pick a team"
          searchable={false}
          onSelect={(id) => {
            onSelectTeam(id);
            onSelectMember(null);
            onMoveSelect?.(null);
          }}
        />
      )}
      {selectedTeam && (
        <Dropdown
          label="Team member"
          options={entries}
          selectedId={memberIndex !== null ? String(memberIndex) : null}
          getId={(entry) => String(entry.index)}
          getLabel={(entry) => entry.form.name}
          getIcon={(entry) => POKEMON_ICON_SPRITES[entry.form.pokemonId]}
          searchable={false}
          allowNone
          noneLabel="Pick a team member"
          onSelect={(id) => {
            const index = id !== null ? Number(id) : null;
            onSelectMember(index);
            const entry = entries.find((e) => e.index === index);
            onMoveSelect?.(entry?.member.moveIds[0] ?? null);
          }}
        />
      )}
      {selectedEntry && onMoveSelect && (
        <Dropdown
          label="Move"
          options={selectedEntry.member.moveIds.map((id) => MOVES_BY_ID[id]).filter((m): m is NonNullable<typeof m> => !!m)}
          selectedId={moveId ?? null}
          getId={(m) => m.id}
          getLabel={(m) => m.name}
          getIcon={(m) => TYPE_ICON_SPRITES[m.type]}
          renderBadge={(m) => <CategoryBadge category={m.category} size="sm" />}
          searchable={false}
          onSelect={onMoveSelect}
        />
      )}
      {selectedEntry && onItemOverrideChange && (
        <>
          <Dropdown
            label="Held Item"
            options={ITEMS}
            selectedId={itemOverride !== undefined ? itemOverride : selectedEntry.member.itemId}
            getId={(i) => i.id}
            getLabel={(i) => i.name}
            getIcon={(i) => ITEM_ICON_SPRITES[i.id]}
            groupBy={(i) => (i.isMegaStone ? "Mega Stone" : i.isBerry ? "Berry" : "Hold Item")}
            groupOrder={["Hold Item", "Mega Stone", "Berry"]}
            allowNone
            searchable={false}
            onSelect={onItemOverrideChange}
            note="This session only - won't change the saved team."
          />
          {itemOverride !== undefined && (
            <Pressable
              onPress={() => onItemOverrideChange(selectedEntry.member.itemId)}
              accessibilityRole="button"
              accessibilityLabel="Reset to saved item"
            >
              <Text style={styles.resetToSavedLink}>Reset to saved item</Text>
            </Pressable>
          )}
        </>
      )}
    </PokemonHeroCard>
    {selectedEntry && onStatOverrideChange && statPoints && (
      <SectionCard title="Stat Points (this session only)">
        <Text style={styles.overrideNote}>
          Adjust for quick experimentation - this won't change {selectedEntry.form.name}'s saved build.
        </Text>
        {statOverride && (
          <Pressable
            onPress={() => onStatOverrideChange(selectedEntry.member.statAllocation)}
            accessibilityRole="button"
            accessibilityLabel="Reset to saved build"
          >
            <Text style={styles.resetToSavedLink}>Reset to saved build</Text>
          </Pressable>
        )}
        <StatAllocationGroup
          statAllocation={statPoints}
          computed={computed ?? null}
          onChange={(key: StatKey, value: number) => onStatOverrideChange({ ...statPoints, [key]: value })}
          onReplaceAllocation={onStatOverrideChange}
        />
      </SectionCard>
    )}
    </>
  );
}

const styles = StyleSheet.create({
  overrideNote: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginBottom: 6 },
  resetToSavedLink: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary, marginBottom: 8 },
});
