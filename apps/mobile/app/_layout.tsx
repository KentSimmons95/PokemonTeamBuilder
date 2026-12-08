import { Stack } from "expo-router";
import { TeamsProvider } from "../src/state/teamsContext";

export default function RootLayout() {
  return (
    <TeamsProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: "My Teams" }} />
        <Stack.Screen name="calculator" options={{ title: "Damage Calculator" }} />
        <Stack.Screen name="team/[teamId]/index" options={{ title: "Team" }} />
        <Stack.Screen name="team/[teamId]/member/[memberIndex]" options={{ title: "Pokémon Editor" }} />
        <Stack.Screen name="team/[teamId]/analysis" options={{ title: "Analysis" }} />
        <Stack.Screen name="team/[teamId]/calculator" options={{ title: "Damage Calculator" }} />
        <Stack.Screen name="pokedex/index" options={{ title: "Pokédex" }} />
        <Stack.Screen name="pokedex/[pokemonId]" options={{ title: "Pokédex Entry" }} />
      </Stack>
    </TeamsProvider>
  );
}
