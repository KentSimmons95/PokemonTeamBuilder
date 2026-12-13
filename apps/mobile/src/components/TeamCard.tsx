// Richer My Teams row: a 6-slot sprite strip (now type-tinted per the
// Elemental Pokédex design doc - each tile is tinted toward its member's
// primary type, blended into the dark theme's navy rather than an opaque
// bright fill), regulation/format line, optional tags (reusing TeamSchema's
// existing `tags` field as a stand-in for "archetype" - no new schema
// field needed), a Mega-availability note reused directly from
// validateTeam's own "mega-availability" info issue (not recomputed here),
// the existing ValidityBadge, and a labelled overflow menu for the
// destructive delete action (confirmation still lives in the My Teams
// screen's handleDelete, same as before). "Short description" from the
// spec is deliberately not shown yet - that's the AI-generated team
// description (roadmap Phase C/D), not something to fabricate here.
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Team } from "@pokemon-champions/schemas";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { POKEMON_ICON_SPRITES } from "../constants/sprites";
import { DEFAULT_REGULATION, FORMS_BY_ID } from "../state/lookups";
import { validate } from "../state/validate";
import { OverflowMenu } from "./OverflowMenu";
import { PokemonPortrait } from "./PokemonPortrait";
import { ValidityBadge } from "./ValidityBadge";

export interface TeamCardProps {
  team: Team;
  onPress: () => void;
  onDelete: () => void;
  onExport: () => void;
}

export function TeamCard({ team, onPress, onDelete, onExport }: TeamCardProps) {
  const result = validate(team);
  const megaIssue = result.issues.find((issue) => issue.code === "mega-availability");

  // No accessibilityRole="button" here - it wraps OverflowMenu's own button,
  // and react-native-web renders role="button" as a literal <button> element,
  // which can't legally nest another <button> (invalid HTML + nested-interactive
  // a11y violation). accessibilityLabel still gives it an accessible name.
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityLabel={`View ${team.name} team details`}>
      <View style={styles.topRow}>
        <View style={styles.topRowMain}>
          <Text style={styles.teamName}>{team.name}</Text>
          <Text style={styles.teamMeta}>{DEFAULT_REGULATION.name} · Doubles</Text>
        </View>
        <ValidityBadge result={result} />
        <OverflowMenu
          actions={[
            { label: "Export team", onPress: onExport },
            { label: "Delete team", onPress: onDelete, destructive: true },
          ]}
        />
      </View>

      <View style={styles.spriteRow}>
        {team.members.map((member, index) => {
          const form = member.formId ? FORMS_BY_ID[member.formId] : undefined;
          const sprite = form ? POKEMON_ICON_SPRITES[form.pokemonId] : undefined;
          return <PokemonPortrait key={index} sprite={sprite} tintType={form?.types[0]} size="md" />;
        })}
      </View>

      {team.tags && team.tags.length > 0 && (
        <View style={styles.tagRow}>
          {team.tags.map((tag) => (
            <View key={tag} style={styles.tagPill}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {megaIssue && <Text style={styles.megaNote}>{megaIssue.message}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    padding: spacing.md,
    gap: spacing.sm,
  },
  topRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  topRowMain: { flex: 1 },
  teamName: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  teamMeta: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 2 },
  // flexWrap guards against overflow on mobile: 6 "md" (64px) portraits
  // plus 5 gaps (424px total) don't fit a phone's content width (~320-
  // 375px after page margins + card padding), only desktop's wider,
  // sidebar-adjacent column does.
  spriteRow: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  tagRow: { flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" },
  tagPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: elementalColors.raisedSurface,
  },
  tagText: { fontSize: 11, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.textMuted },
  megaNote: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, lineHeight: 15 },
});
