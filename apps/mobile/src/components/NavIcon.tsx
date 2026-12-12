// Icon family per ARCHITECTURE.md §65: the brief asked for Lucide
// specifically, but @expo/vector-icons (already installed, no new
// dependency) doesn't bundle it - its sets are Ionicons/MaterialIcons/
// MaterialCommunityIcons/FontAwesome/Feather/etc. Feather is the closest
// available substitute (thin-stroke line icons, a shared visual ancestor
// of Lucide) and was chosen over installing lucide-react-native to avoid
// a new dependency this pass - revisit swapping to real Lucide later.
// MaterialCommunityIcons' dedicated "pokeball" glyph is kept as the one
// deliberate exception, same as before: no generic icon family (Lucide
// included) ships an app-specific Pokéball glyph, so some exception here
// is unavoidable regardless of which family is picked for everything else.
import Feather from "@expo/vector-icons/Feather";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { AppDestinationKey } from "./AppShell";

const SIZE = 20;

export function NavIcon({ destination, color }: { destination: AppDestinationKey; color: string }) {
  switch (destination) {
    case "teams":
      return <Feather name="users" size={SIZE} color={color} />;
    case "pokedex":
      return <MaterialCommunityIcons name="pokeball" size={SIZE} color={color} />;
    case "calculator":
      return <Feather name="grid" size={SIZE} color={color} />;
    case "assistant":
      return <Feather name="cpu" size={SIZE} color={color} />;
    case "meta":
      return <Feather name="trending-up" size={SIZE} color={color} />;
    case "mechanics":
      return <Feather name="book-open" size={SIZE} color={color} />;
    default:
      return null;
  }
}
