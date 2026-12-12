// Real vector icons (added 2026-12-12, see elementalTheme.ts's header
// comment) - replaces the earlier hand-drawn View-based glyph set now that
// @expo/vector-icons is installed. MaterialCommunityIcons has a dedicated
// "pokeball" glyph, a nice fit for this app's subject matter; everything
// else uses Ionicons' outline set for a consistent line-icon look.
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { AppDestinationKey } from "./AppShell";

const SIZE = 20;

export function NavIcon({ destination, color }: { destination: AppDestinationKey; color: string }) {
  switch (destination) {
    case "teams":
      return <Ionicons name="people-outline" size={SIZE} color={color} />;
    case "pokedex":
      return <MaterialCommunityIcons name="pokeball" size={SIZE} color={color} />;
    case "calculator":
      return <Ionicons name="calculator-outline" size={SIZE} color={color} />;
    case "assistant":
      return <Ionicons name="sparkles-outline" size={SIZE} color={color} />;
    case "meta":
      return <Ionicons name="trending-up-outline" size={SIZE} color={color} />;
    case "mechanics":
      return <Ionicons name="book-outline" size={SIZE} color={color} />;
    default:
      return null;
  }
}
