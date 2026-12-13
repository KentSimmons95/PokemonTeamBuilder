// Shared 6-slot roster overview strip (UI refinement brief, "My Teams" /
// "AI Assistant" boards): a responsive row of equal-width portrait tiles
// when the available width fits them, else a balanced two-row grid (e.g.
// 3x2 for a full 6-member roster) - never an uncontrolled flex-wrap that
// could break as 4+2. Replaces the near-identical ad hoc `flexWrap`
// spriteRow previously duplicated in TeamCard.tsx and
// AssistantTeamCard.tsx, including their shared sprite/tint lookup.
import { useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import type { TeamMember } from "@pokemon-champions/schemas";
import { spacing } from "../constants/elementalTheme";
import { POKEMON_ICON_SPRITES } from "../constants/sprites";
import { FORMS_BY_ID } from "../state/lookups";
import { PokemonPortrait } from "./PokemonPortrait";

const GAP = spacing.sm;
// Below this, a single-row tile is too small to read a type tint/sprite
// clearly - fall back to the two-row grid instead of shrinking further.
const MIN_ROW_TILE_SIZE = 40;
// Tile size used by the two-row grid fallback - matches PokemonPortrait's
// existing "md" size so it reads the same as the row layout at normal
// widths.
const GRID_TILE_SIZE = 64;
// Below this member count a single row never needs the grid fallback -
// there's always enough width for 3 or fewer readable tiles.
const GRID_FALLBACK_MIN_MEMBERS = 4;

export interface RosterGridProps {
  members: TeamMember[];
}

function portraitProps(member: TeamMember) {
  const form = member.formId ? FORMS_BY_ID[member.formId] : undefined;
  return { sprite: form ? POKEMON_ICON_SPRITES[form.pokemonId] : undefined, tintType: form?.types[0] };
}

// Splits into two rows as evenly as possible, first row getting the extra
// slot on an odd count - e.g. 6 -> 3+3, 5 -> 3+2, never a lopsided 4+2.
function splitBalanced<T>(items: T[]): [T[], T[]] {
  const firstCount = Math.ceil(items.length / 2);
  return [items.slice(0, firstCount), items.slice(firstCount)];
}

export function RosterGrid({ members }: RosterGridProps) {
  const [width, setWidth] = useState(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  if (members.length === 0) {
    return <View onLayout={handleLayout} />;
  }

  const rowTileSize = width > 0 ? (width - GAP * (members.length - 1)) / members.length : GRID_TILE_SIZE;
  const useGrid = members.length >= GRID_FALLBACK_MIN_MEMBERS && width > 0 && rowTileSize < MIN_ROW_TILE_SIZE;

  if (!useGrid) {
    return (
      <View onLayout={handleLayout} style={styles.row}>
        {members.map((member, index) => (
          <PokemonPortrait key={index} {...portraitProps(member)} size={width > 0 ? rowTileSize : "md"} />
        ))}
      </View>
    );
  }

  const [firstRow, secondRow] = splitBalanced(members);
  const offset = firstRow.length;
  return (
    <View onLayout={handleLayout} style={styles.grid}>
      <View style={styles.gridRow}>
        {firstRow.map((member, index) => (
          <PokemonPortrait key={index} {...portraitProps(member)} size={GRID_TILE_SIZE} />
        ))}
      </View>
      <View style={styles.gridRow}>
        {secondRow.map((member, index) => (
          <PokemonPortrait key={offset + index} {...portraitProps(member)} size={GRID_TILE_SIZE} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: GAP },
  grid: { gap: GAP },
  gridRow: { flexDirection: "row", gap: GAP },
});
