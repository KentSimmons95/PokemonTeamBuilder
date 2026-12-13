// Small icon + label, semantic-color status indicator (UI_UX_Redesign.txt
// §11; ARCHITECTURE.md §66) - generalizes two previously-separate ad hoc
// patterns: ValidityBadge's opaque-pill 3-state badge and mechanics.tsx's
// inline TIER_COLOR/TIER_LABEL badge. Uses the same muted/bordered
// treatment as TypeBadgeRow (`muteWithNavy`-blended background, tint-
// colored text/icon) rather than the old opaque bright fill, matching
// both §3's "smaller status indicator" and §10's "smaller, muted status
// indicators" asks as one shared visual language.
import Feather from "@expo/vector-icons/Feather";
import { StyleSheet, Text, View } from "react-native";
import { badgeTint, elementalColors, fontFamily, muteWithNavy } from "../constants/elementalTheme";

export type StatusTone = "success" | "warning" | "danger" | "neutral";

const TONE_COLOR: Record<StatusTone, string> = {
  success: elementalColors.success,
  warning: elementalColors.warning,
  danger: elementalColors.danger,
  neutral: elementalColors.textFaint,
};

const TONE_ICON: Record<StatusTone, keyof typeof Feather.glyphMap> = {
  success: "check",
  warning: "alert-triangle",
  danger: "x-circle",
  neutral: "info",
};

export function StatusBadge({
  label,
  tone,
  size = "md",
}: {
  label: string;
  tone: StatusTone;
  size?: "sm" | "md";
}) {
  const tint = TONE_COLOR[tone];
  return (
    <View
      style={[
        styles.badge,
        size === "sm" && styles.badgeSm,
        { backgroundColor: muteWithNavy(tint, 0.3), borderColor: muteWithNavy(tint, 0.55) },
      ]}
    >
      <Feather name={TONE_ICON[tone]} size={size === "sm" ? 11 : 13} color={badgeTint(tint)} />
      <Text style={[styles.text, size === "sm" && styles.textSm, { color: badgeTint(tint) }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  badgeSm: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 9 },
  text: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold },
  textSm: { fontSize: 10 },
});
