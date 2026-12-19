// Same Feather-first convention as NavIcon.tsx, with the same one
// deliberate MaterialCommunityIcons exception precedent (NavIcon's
// "pokeball") - Feather has no crossed-swords glyph for Hyper Offense.
import Feather from "@expo/vector-icons/Feather";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ArchetypeDefinition } from "@pokemon-champions/schemas";

export function StrategyIcon({ archetypeId, size = 18, color }: { archetypeId: ArchetypeDefinition["id"]; size?: number; color: string }) {
  switch (archetypeId) {
    case "sun":
      return <Feather name="sun" size={size} color={color} />;
    case "rain":
      return <Feather name="cloud-rain" size={size} color={color} />;
    case "trick-room":
      return <Feather name="clock" size={size} color={color} />;
    case "tailwind":
      return <Feather name="wind" size={size} color={color} />;
    case "hyper-offense":
      return <MaterialCommunityIcons name="sword-cross" size={size} color={color} />;
    case "setup":
      return <Feather name="trending-up" size={size} color={color} />;
    case "balanced":
      return <Feather name="shuffle" size={size} color={color} />;
    default:
      return <Feather name="target" size={size} color={color} />;
  }
}
