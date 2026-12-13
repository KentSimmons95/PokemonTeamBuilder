import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import type { PokemonType } from "@pokemon-champions/schemas";
import { badgeTint, fontFamily, muteWithNavy } from "../constants/elementalTheme";
import { TYPE_COLORS } from "../constants/typeColors";
import { TYPE_ICON_SPRITES } from "../constants/typeIcons";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// Color-coded type pill(s) for a form's 1-2 types, reusing the same
// TYPE_COLORS palette the move picker already uses - keeps type color
// meaning consistent everywhere a type appears in the app. Softened per
// user feedback (2026-12-12): a navy-blended tint background (same
// muteWithNavy helper TeamCard's roster strip already uses) with the
// type's own saturated color as the text/icon tint, instead of an opaque
// bright fill with white text - every call site sits on a dark
// elementalColors background by this point (see ARCHITECTURE.md), so no
// light-theme variant is needed.
export function TypeBadgeRow({
  types,
  size = "md",
  style,
}: {
  types: readonly PokemonType[];
  size?: "sm" | "md";
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.row, style]}>
      {types.map((type) => {
        const tint = TYPE_COLORS[type];
        return (
          <View
            key={type}
            style={[
              styles.badge,
              size === "sm" && styles.badgeSm,
              { backgroundColor: muteWithNavy(tint, 0.3), borderColor: muteWithNavy(tint, 0.55) },
            ]}
          >
            {TYPE_ICON_SPRITES[type] && (
              <Image source={TYPE_ICON_SPRITES[type]} style={[styles.icon, size === "sm" && styles.iconSm]} resizeMode="contain" />
            )}
            <Text style={[styles.badgeText, size === "sm" && styles.badgeTextSm, { color: badgeTint(tint) }]}>{capitalize(type)}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 6 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeSm: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 9 },
  badgeText: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold },
  badgeTextSm: { fontSize: 10 },
  icon: { width: 14, height: 14 },
  iconSm: { width: 11, height: 11 },
});
