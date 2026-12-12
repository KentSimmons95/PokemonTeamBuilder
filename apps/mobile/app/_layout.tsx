import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AssistantProvider } from "../src/state/assistantContext";
import { LadderUsageProvider } from "../src/state/ladderUsageContext";
import { TeamsProvider } from "../src/state/teamsContext";
import { TournamentUsageProvider } from "../src/state/tournamentUsageContext";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <TeamsProvider>
        <LadderUsageProvider>
          <TournamentUsageProvider>
            <AssistantProvider>
              <Stack>
                <Stack.Screen name="index" options={{ title: "My Teams", headerShown: false }} />
                <Stack.Screen name="calculator" options={{ title: "Damage Calculator", headerShown: false }} />
                <Stack.Screen name="assistant" options={{ title: "AI Assistant", headerShown: false }} />
                <Stack.Screen name="mechanics" options={{ title: "Mechanics Reference", headerShown: false }} />
                <Stack.Screen name="team/[teamId]/index" options={{ title: "Team" }} />
                <Stack.Screen name="team/[teamId]/member/[memberIndex]" options={{ title: "Pokémon Editor" }} />
                <Stack.Screen name="team/[teamId]/analysis" options={{ title: "Analysis" }} />
                <Stack.Screen name="team/[teamId]/calculator" options={{ title: "Damage Calculator" }} />
                <Stack.Screen name="team/[teamId]/versions" options={{ title: "Version History" }} />
                <Stack.Screen name="team/[teamId]/battles" options={{ title: "Battle Log" }} />
                <Stack.Screen name="pokedex/index" options={{ title: "Pokédex", headerShown: false }} />
                <Stack.Screen name="pokedex/[pokemonId]" options={{ title: "Pokédex Entry" }} />
                <Stack.Screen name="meta/index" options={{ title: "Meta", headerShown: false }} />
                <Stack.Screen name="meta/tournaments/index" options={{ title: "Meta", headerShown: false }} />
              </Stack>
            </AssistantProvider>
          </TournamentUsageProvider>
        </LadderUsageProvider>
      </TeamsProvider>
    </SafeAreaProvider>
  );
}
