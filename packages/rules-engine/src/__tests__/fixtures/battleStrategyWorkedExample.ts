import {
  ABILITY_FIXTURE,
  ITEM_FIXTURE,
  MOVE_FIXTURE,
  POKEMON_FORM_FIXTURE,
  STAT_ALIGNMENT_FIXTURE,
} from "@pokemon-champions/data";
import type { StrategyContent } from "@pokemon-champions/schemas";
import type { TeamTextFixtures } from "../../teamTextFormat.js";

// The corrected worked example from the plan (BattleStratDoc/doc.txt §7) -
// six real, fixture-verified Pokemon under Regulation M-D (doubles,
// bringCount 4, megaLimitPerBattle 1). No two members share a held item;
// each plan brings only one of the two Mega-capable members
// (Mega Charizard Y / Mega Latias); every contingency only names members
// already inside its own plan's brought set.
export const WORKED_EXAMPLE_SHOWDOWN_TEXT = [
  "Torkoal @ Heat Rock\nAbility: Drought\nEVs: 252 HP / 4 SpD / 252 Def\nBold Nature\n- Eruption\n- Heat Wave\n- Protect\n- Helping Hand",
  "Charizard-Mega-Y @ Charizardite Y\nAbility: Drought\nEVs: 4 HP / 252 SpA / 252 Spe\nTimid Nature\n- Heat Wave\n- Solar Beam\n- Air Slash\n- Protect",
  "Whimsicott @ Focus Sash\nAbility: Prankster\nEVs: 252 HP / 4 Def / 252 Spe\nTimid Nature\n- Tailwind\n- Moonblast\n- Encore\n- Protect",
  "Sneasler @ White Herb\nAbility: Unburden\nEVs: 4 HP / 252 Atk / 252 Spe\nJolly Nature\n- Close Combat\n- Gunk Shot\n- Fake Out\n- Protect",
  "Regieleki @ Choice Scarf\nAbility: Transistor\nEVs: 4 HP / 252 SpA / 252 Spe\nTimid Nature\n- Thunderbolt\n- Electroweb\n- Volt Switch\n- Rising Voltage",
  "Latias-Mega @ Latiasite\nAbility: Levitate\nEVs: 252 HP / 4 SpD / 252 Spe\nTimid Nature\n- Dragon Pulse\n- Mist Ball\n- Calm Mind\n- Recover",
].join("\n\n");

export const WORKED_EXAMPLE_TEAM_TEXT_FIXTURES: TeamTextFixtures = {
  forms: POKEMON_FORM_FIXTURE,
  abilities: ABILITY_FIXTURE,
  items: ITEM_FIXTURE,
  moves: MOVE_FIXTURE,
  statAlignments: STAT_ALIGNMENT_FIXTURE,
};

const ref = (memberIndex: number, expectedPokemonName: string) => ({ memberIndex, expectedPokemonName });

export function buildWorkedExampleStrategyContent(): StrategyContent {
  return {
    description: "Sun core with a flex Mega slot.",
    playstyle: "Weather-control offense with a speed-control backup plan",
    primaryWinCondition: "Torkoal's Drought activates automatically on switch-in; Mega Charizard Y closes the game under sun.",
    secondaryWinCondition: "Pivot to Whimsicott's Tailwind plus Regieleki's Choice Scarf speed if the setter is lost early.",
    memberRoles: [
      { member: ref(0, "Torkoal"), role: "Sun-setter" },
      { member: ref(1, "Mega Charizard Y"), role: "Primary sun sweeper" },
      { member: ref(2, "Whimsicott"), role: "Speed control" },
      { member: ref(3, "Sneasler"), role: "Fake Out support" },
      { member: ref(4, "Regieleki"), role: "Choice Scarf revenge-killer" },
      { member: ref(5, "Mega Latias"), role: "Late-game Calm Mind cleaner" },
    ],
    leadCombinations: [
      {
        id: "sun-lead-primary",
        isPrimary: true,
        leadMembers: [ref(0, "Torkoal"), ref(3, "Sneasler")],
        backlineMembers: [ref(1, "Mega Charizard Y"), ref(2, "Whimsicott")],
        plannedMegaMember: ref(1, "Mega Charizard Y"),
        alternativeMembers: [ref(4, "Regieleki"), ref(5, "Mega Latias")],
        strategyCategory: "weather-control",
        synergyExplanation: "Fake Out buys a turn while Drought is already active.",
        openingPlan: "Fake Out the scarier lead, then Protect or Eruption with Torkoal.",
        openingActions: [
          { member: ref(3, "Sneasler"), action: "Fake Out", moveName: "Fake Out" },
          { member: ref(0, "Torkoal"), action: "Protect if unsure", moveName: "Protect" },
        ],
        alternativeActions: ["Lead Helping Hand into Close Combat if the opposing lead is frail."],
        useWhen: "No immediate threat to Torkoal before sun is active.",
        avoidWhen: "Opponent can double into Torkoal turn 1.",
        contingencies: [{ trigger: "Torkoal is knocked out before it acts", plan: "Whimsicott sets Tailwind instead." }],
      },
      {
        id: "speed-control-alt",
        isPrimary: false,
        leadMembers: [ref(2, "Whimsicott"), ref(4, "Regieleki")],
        backlineMembers: [ref(3, "Sneasler"), ref(5, "Mega Latias")],
        plannedMegaMember: ref(5, "Mega Latias"),
        alternativeMembers: [ref(0, "Torkoal"), ref(1, "Mega Charizard Y")],
        strategyCategory: "speed-control",
        synergyExplanation: "Tailwind plus Choice Scarf speed seizes the tier immediately.",
        openingPlan: "Tailwind turn 1 behind Electroweb pressure.",
        openingActions: [
          { member: ref(2, "Whimsicott"), action: "Tailwind", moveName: "Tailwind" },
          { member: ref(4, "Regieleki"), action: "Electroweb", moveName: "Electroweb" },
        ],
        alternativeActions: [],
        contingencies: [{ trigger: "Regieleki is removed early", plan: "Shift to Mega Latias' Calm Mind behind Sneasler's Fake Out." }],
      },
    ],
    matchups: [
      {
        opposingArchetype: "Trick Room",
        recommendedLeadId: "speed-control-alt",
        relevantThreats: ["A Trick Room setter reversing our speed tiers"],
        tacticalAdjustments: "Pressure the setter immediately.",
        winCondition: "Remove the setter in the first two turns.",
      },
      {
        opposingArchetype: "Rain teams",
        recommendedLeadId: "sun-lead-primary",
        relevantThreats: ["Their own weather-setter overwriting our sun"],
        tacticalAdjustments: "Prioritize removing their rain-setter.",
        winCondition: "Win the weather war, then sweep as normal.",
      },
    ],
    threats: [
      { description: "An opposing Trick Room setter", defensiveAnswers: [ref(4, "Regieleki"), ref(3, "Sneasler")] },
      { description: "Fast priority removing Torkoal before sun is active", defensiveAnswers: [ref(5, "Mega Latias")] },
    ],
    variations: [
      {
        kind: "partial-change",
        name: "Dire Claw over Fake Out",
        description: "Trade the Fake Out opener for Dire Claw's status chance.",
        // A full replacement build for this one slot (EVs/nature/all four
        // moves), not just the one move that changed - applying this
        // swaps the whole Pokemon at memberIndex 3, so an abbreviated
        // block would silently wipe its EVs/nature/other moves too.
        changes: [
          {
            memberIndex: 3,
            showdownText:
              "Sneasler @ White Herb\nAbility: Unburden\nEVs: 4 HP / 252 Atk / 252 Spe\nJolly Nature\n- Close Combat\n- Gunk Shot\n- Dire Claw\n- Protect",
          },
        ],
      },
    ],
  };
}
