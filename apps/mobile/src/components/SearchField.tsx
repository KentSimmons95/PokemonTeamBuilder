// Search input with a recognisable icon (UI_UX_Redesign.txt §6/§11;
// ARCHITECTURE.md §69) - §66's remaining deferred component, built for the
// Pokédex's search field. No "search" Feather icon was used anywhere in the
// app before this (confirmed by grep), so this is a net-new visual, not an
// extraction. Border tints to the primary accent on focus as an extra
// contrast cue beyond the existing textMuted placeholder fix (§63).
import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { elementalColors, fontFamily, radius } from "../constants/elementalTheme";

export function SearchField({
  value,
  onChangeText,
  placeholder = "Search…",
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, focused && styles.wrapperFocused]}>
      <Feather name="search" size={16} color={elementalColors.textMuted} style={styles.icon} />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={elementalColors.textMuted}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoCorrect={false}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText("")} hitSlop={8} accessibilityLabel="Clear search" accessibilityRole="button">
          <Feather name="x" size={16} color={elementalColors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  wrapperFocused: { borderColor: elementalColors.primary },
  icon: { marginTop: 1 },
  input: { flex: 1, fontSize: 14, fontFamily: fontFamily.regular, color: elementalColors.text, padding: 0 },
});
