import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  icon?: ReactNode;
}

export function Button({ label, onPress, variant = "primary", icon }: ButtonProps) {
  const isPrimary = variant === "primary";
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        pressed && (isPrimary ? styles.primaryPressed : styles.secondaryPressed),
      ]}
    >
      {icon}
      <Text style={[styles.label, isPrimary ? styles.labelPrimary : styles.labelSecondary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    minHeight: 48,
  },
  primary: { backgroundColor: elementalColors.primary },
  primaryPressed: { backgroundColor: elementalColors.primaryPressed },
  secondary: {
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
  },
  secondaryPressed: { backgroundColor: elementalColors.surface },
  label: { fontSize: 15, fontWeight: "700", fontFamily: fontFamily.bold },
  labelPrimary: { color: elementalColors.onPrimary },
  labelSecondary: { color: elementalColors.text },
});
