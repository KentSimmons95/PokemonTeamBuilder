import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as NavigationBar from "expo-navigation-bar";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { elementalColors } from "../src/constants/elementalTheme";
import { AssistantProvider } from "../src/state/assistantContext";
import { BattleStrategyProvider } from "../src/state/battleStrategyContext";
import { LadderUsageProvider } from "../src/state/ladderUsageContext";
import { TeamsProvider } from "../src/state/teamsContext";
import { TournamentUsageProvider } from "../src/state/tournamentUsageContext";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  // expo-navigation-bar only applies on Android. This SDK's version forces
  // edge-to-edge (the nav bar is always transparent, content draws behind
  // it - there's no backgroundColorAsync API anymore), so the only knob
  // left is icon/button style; "light" matches this always-dark-themed
  // app's chrome showing through. Unverifiable via expo start --web +
  // Playwright (no Android device in this session's loop); see
  // ARCHITECTURE.md §65.
  useEffect(() => {
    if (Platform.OS !== "android") return;
    NavigationBar.setStyle("light");
  }, []);

  // Blank navy frame instead of a system-font flash of real content - the
  // whole app's text styles assume Inter's metrics (elementalType), so a
  // visible layout jump when it swaps in would be worse than a brief blank
  // frame on first load.
  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: elementalColors.background }} />;
  }

  return (
    <SafeAreaProvider>
      {/* BattleStrategyProvider wraps TeamsProvider (not the other way
          around) so TeamsProvider's own import/duplicate/delete handlers
          can call useBattleStrategies() to keep its strategy cache in
          sync when they persist a team+strategy together - see
          ARCHITECTURE.md §86's cache-staleness fix. */}
      <BattleStrategyProvider>
        <TeamsProvider>
          <LadderUsageProvider>
            <TournamentUsageProvider>
              <AssistantProvider>
                {/* screenOptions sets the native back-header's colors for every
                    nested/detail route below (team editing, Pokémon/meta detail,
                    etc.) - the 6 primary tabs all set headerShown:false so this
                    never applies to them. */}
                <Stack
                  screenOptions={{
                    headerStyle: { backgroundColor: elementalColors.surface },
                    headerTintColor: elementalColors.text,
                    headerTitleStyle: { color: elementalColors.text },
                  }}
                >
                  <Stack.Screen name="index" options={{ title: "My Teams", headerShown: false }} />
                  <Stack.Screen name="import-team" options={{ title: "Import Team" }} />
                  <Stack.Screen name="generate-prompt" options={{ title: "Generate AI Prompt" }} />
                  <Stack.Screen name="calculator" options={{ title: "Damage Calculator", headerShown: false }} />
                  <Stack.Screen name="assistant" options={{ title: "AI Assistant", headerShown: false }} />
                  <Stack.Screen name="mechanics" options={{ title: "Mechanics Reference", headerShown: false }} />
                  <Stack.Screen name="team/[teamId]/index" options={{ headerShown: false }} />
                  <Stack.Screen name="team/[teamId]/member/[memberIndex]" options={{ title: "Pokémon Editor" }} />
                  <Stack.Screen name="team/[teamId]/analysis" options={{ title: "Analysis" }} />
                  <Stack.Screen name="team/[teamId]/leads" options={{ title: "Battle Strategy" }} />
                  <Stack.Screen name="team/[teamId]/reimport-strategy" options={{ title: "Re-import Strategy" }} />
                  <Stack.Screen name="team/[teamId]/scout" options={{ title: "Opponent Scout" }} />
                  <Stack.Screen name="team/[teamId]/calculator" options={{ title: "Damage Calculator" }} />
                  <Stack.Screen name="team/[teamId]/versions" options={{ title: "Version History" }} />
                  <Stack.Screen name="team/[teamId]/battles" options={{ title: "Battle Log" }} />
                  <Stack.Screen name="team/[teamId]/export" options={{ title: "Export Team" }} />
                  <Stack.Screen name="pokedex/index" options={{ title: "Pokédex", headerShown: false }} />
                  <Stack.Screen name="pokedex/[pokemonId]" options={{ title: "Pokédex Entry" }} />
                  <Stack.Screen name="meta/index" options={{ title: "Meta", headerShown: false }} />
                  <Stack.Screen name="meta/[pokemonId]" options={{ title: "Ladder Usage" }} />
                  <Stack.Screen name="meta/tournaments/index" options={{ title: "Meta", headerShown: false }} />
                  <Stack.Screen name="meta/tournaments/[pokemonId]" options={{ title: "Tournament Usage" }} />
                </Stack>
              </AssistantProvider>
            </TournamentUsageProvider>
          </LadderUsageProvider>
        </TeamsProvider>
      </BattleStrategyProvider>
    </SafeAreaProvider>
  );
}
