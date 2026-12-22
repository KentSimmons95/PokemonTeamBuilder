// A complete, fixture-verified worked example of the Enhanced Team Import
// format (schemas/src/enhancedTeamImport.ts) - passes full team legality
// and every battleStrategyValidation.ts rule (see
// packages/rules-engine/src/__tests__/fixtures/battleStrategyWorkedExample.ts,
// the source of truth this was copied from). Embedded as a few-shot sample
// in the Generate AI Prompt screen so an external AI sees exactly the
// expected shape, including the parts easy to get wrong: no duplicate
// held items, only one Mega-capable Pokémon ever brought together in a
// single plan (with plannedMegaMember saying which), contingencies that
// only reference Pokémon already in their own plan's brought set, and a
// partial-change variation whose showdownText is a complete build, not an
// abbreviated diff.
export const ENHANCED_IMPORT_EXAMPLE = `{
  "schemaVersion": 1,
  "team": {
    "name": "Sun Momentum",
    "description": "Drought sun core with a flex Mega slot (Charizard Y or Latias), never both at once.",
    "regulationId": "regulation-m-d",
    "playstyle": "Weather-control offense with a speed-control backup plan"
  },
  "showdownText": "Torkoal @ Heat Rock\\nAbility: Drought\\nEVs: 252 HP / 4 SpD / 252 Def\\nBold Nature\\n- Eruption\\n- Heat Wave\\n- Protect\\n- Helping Hand\\n\\nCharizard-Mega-Y @ Charizardite Y\\nAbility: Drought\\nEVs: 4 HP / 252 SpA / 252 Spe\\nTimid Nature\\n- Heat Wave\\n- Solar Beam\\n- Air Slash\\n- Protect\\n\\nWhimsicott @ Focus Sash\\nAbility: Prankster\\nEVs: 252 HP / 4 Def / 252 Spe\\nTimid Nature\\n- Tailwind\\n- Moonblast\\n- Encore\\n- Protect\\n\\nSneasler @ White Herb\\nAbility: Unburden\\nEVs: 4 HP / 252 Atk / 252 Spe\\nJolly Nature\\n- Close Combat\\n- Gunk Shot\\n- Fake Out\\n- Protect\\n\\nRegieleki @ Choice Scarf\\nAbility: Transistor\\nEVs: 4 HP / 252 SpA / 252 Spe\\nTimid Nature\\n- Thunderbolt\\n- Electroweb\\n- Volt Switch\\n- Rising Voltage\\n\\nLatias-Mega @ Latiasite\\nAbility: Levitate\\nEVs: 252 HP / 4 SpD / 252 Spe\\nTimid Nature\\n- Dragon Pulse\\n- Mist Ball\\n- Calm Mind\\n- Recover",
  "strategy": {
    "description": "Sun core backed by a Tailwind/priority fallback if the sun-setter dies early.",
    "playstyle": "Weather-control offense with a speed-control backup plan",
    "primaryWinCondition": "Torkoal's Drought activates automatically on switch-in (not via any move); Mega Charizard Y closes the game under sun.",
    "secondaryWinCondition": "Pivot to Whimsicott's Tailwind plus Regieleki's Choice Scarf speed if the setter is lost early.",
    "memberRoles": [
      { "member": { "memberIndex": 0, "expectedPokemonName": "Torkoal" }, "role": "Sun-setter" },
      { "member": { "memberIndex": 1, "expectedPokemonName": "Mega Charizard Y" }, "role": "Primary sun sweeper (flex Mega, Plan A)" },
      { "member": { "memberIndex": 2, "expectedPokemonName": "Whimsicott" }, "role": "Speed control" },
      { "member": { "memberIndex": 3, "expectedPokemonName": "Sneasler" }, "role": "Fake Out support" },
      { "member": { "memberIndex": 4, "expectedPokemonName": "Regieleki" }, "role": "Choice Scarf revenge-killer" },
      { "member": { "memberIndex": 5, "expectedPokemonName": "Mega Latias" }, "role": "Late-game Calm Mind cleaner (flex Mega, Plan B)" }
    ],
    "leadCombinations": [
      {
        "id": "sun-lead-primary",
        "isPrimary": true,
        "leadMembers": [
          { "memberIndex": 0, "expectedPokemonName": "Torkoal" },
          { "memberIndex": 3, "expectedPokemonName": "Sneasler" }
        ],
        "backlineMembers": [
          { "memberIndex": 1, "expectedPokemonName": "Mega Charizard Y" },
          { "memberIndex": 2, "expectedPokemonName": "Whimsicott" }
        ],
        "plannedMegaMember": { "memberIndex": 1, "expectedPokemonName": "Mega Charizard Y" },
        "alternativeMembers": [
          { "memberIndex": 4, "expectedPokemonName": "Regieleki" },
          { "memberIndex": 5, "expectedPokemonName": "Mega Latias" }
        ],
        "title": "Sun offense",
        "shortSummary": "Fake Out opener into a Drought sun sweep.",
        "openingSummary": "Fake Out their lead, then Protect or Eruption before Mega Evolving.",
        "goodAgainst": ["Balance", "Slower offense"],
        "cautionAgainst": ["Rain", "Dedicated weather removal"],
        "strategyCategory": "weather-control",
        "synergyExplanation": "Sneasler's Fake Out buys a free turn while Torkoal's Drought is already active from the moment it's sent out.",
        "openingPlan": "Fake Out the scarier opposing lead, then Protect or Eruption with Torkoal depending on the read, before bringing in Mega Charizard Y.",
        "openingActions": [
          { "member": { "memberIndex": 3, "expectedPokemonName": "Sneasler" }, "action": "Fake Out the faster/scarier opposing lead", "moveName": "Fake Out" },
          { "member": { "memberIndex": 0, "expectedPokemonName": "Torkoal" }, "action": "Protect if the read is uncertain, otherwise Eruption while at full HP", "moveName": "Protect" }
        ],
        "alternativeActions": ["Lead Helping Hand into Sneasler's Close Combat instead if the opposing lead is already frail."],
        "useWhen": "Opponent has no immediate way to pressure Torkoal through Fake Out flinch before sun is active.",
        "avoidWhen": "Opponent leads two Pokémon that can both threaten a one-shot on Torkoal on the first turn.",
        "contingencies": [
          { "trigger": "Torkoal is knocked out before it acts", "plan": "Whimsicott sets Tailwind instead to regain a speed advantage, and Sneasler/Mega Charizard Y pressure directly without a sun boost." },
          { "trigger": "Mega Charizard Y is removed early", "plan": "Rely on Sneasler's Close Combat/Gunk Shot and Whimsicott's Tailwind/Encore to control pace instead of a late sun sweep." }
        ]
      },
      {
        "id": "speed-control-alt",
        "isPrimary": false,
        "leadMembers": [
          { "memberIndex": 2, "expectedPokemonName": "Whimsicott" },
          { "memberIndex": 4, "expectedPokemonName": "Regieleki" }
        ],
        "backlineMembers": [
          { "memberIndex": 3, "expectedPokemonName": "Sneasler" },
          { "memberIndex": 5, "expectedPokemonName": "Mega Latias" }
        ],
        "plannedMegaMember": { "memberIndex": 5, "expectedPokemonName": "Mega Latias" },
        "alternativeMembers": [
          { "memberIndex": 0, "expectedPokemonName": "Torkoal" },
          { "memberIndex": 1, "expectedPokemonName": "Mega Charizard Y" }
        ],
        "title": "Speed control offense",
        "shortSummary": "Tailwind-supported Regieleki pressure.",
        "openingSummary": "Tailwind turn 1 behind Electroweb pressure.",
        "goodAgainst": ["Trick Room", "Slower teams"],
        "cautionAgainst": ["Opposing Tailwind", "Priority-heavy teams"],
        "strategyCategory": "speed-control",
        "synergyExplanation": "Tailwind plus Regieleki's already-high Choice Scarf speed seizes the speed tier immediately, useful when leading sun is too risky; Mega Latias' Calm Mind doesn't depend on the weather at all.",
        "openingPlan": "Tailwind turn 1 behind Regieleki's Electroweb pressure, then let Mega Latias clean up once threats are reduced.",
        "openingActions": [
          { "member": { "memberIndex": 2, "expectedPokemonName": "Whimsicott" }, "action": "Tailwind", "moveName": "Tailwind" },
          { "member": { "memberIndex": 4, "expectedPokemonName": "Regieleki" }, "action": "Electroweb for spread damage and a speed drop", "moveName": "Electroweb" }
        ],
        "alternativeActions": ["Encore a setup attempt instead of Tailwind if the opponent's plan depends on one sweeper."],
        "useWhen": "Opponent's team is faster than Torkoal/Charizard Y without sun up.",
        "avoidWhen": "Opponent has reliable, unconditional priority that ignores the Tailwind speed tier entirely.",
        "contingencies": [
          { "trigger": "Regieleki is removed before it can pressure the opposing side", "plan": "Shift to Mega Latias' Calm Mind behind Sneasler's Fake Out support instead of relying on raw speed." }
        ]
      }
    ],
    "matchups": [
      {
        "opposingArchetype": "Trick Room",
        "recommendedLeadId": "speed-control-alt",
        "relevantThreats": ["A Trick Room setter reversing our speed tiers for several turns"],
        "tacticalAdjustments": "Lean on Regieleki's natural speed and Sneasler's Fake Out to pressure the setter immediately - Mega Latias' Calm Mind still works the same regardless of turn order.",
        "winCondition": "Remove the setter within the first two turns, or simply out-damage behind Latias' bulk if it doesn't matter.",
        "alternativeApproach": "Avoid leading the sun plan (Plan A) into a known Trick Room team - its payoff is too slow."
      },
      {
        "opposingArchetype": "Rain teams",
        "recommendedLeadId": "sun-lead-primary",
        "relevantThreats": ["Their own weather-setter directly overwriting our sun"],
        "tacticalAdjustments": "Prioritize removing their rain-setter over protecting our own sun-setter if forced to choose - sun provides nothing once rain overwrites it.",
        "winCondition": "Win the weather war, then execute Mega Charizard Y's sun-boosted sweep as normal.",
        "alternativeApproach": "Fall back to the speed-control plan (Plan B) if the weather war is clearly lost."
      }
    ],
    "threats": [
      {
        "description": "An opposing Trick Room setter reversing our speed tiers",
        "defensiveAnswers": [{ "memberIndex": 4, "expectedPokemonName": "Regieleki" }, { "memberIndex": 3, "expectedPokemonName": "Sneasler" }],
        "notes": "Both can threaten a fast KO on common Trick Room setters before Trick Room comes online."
      },
      {
        "description": "Fast priority removing Torkoal before sun is active",
        "defensiveAnswers": [{ "memberIndex": 5, "expectedPokemonName": "Mega Latias" }],
        "notes": "Latias can switch into most priority users and threaten back with Dragon Pulse regardless of which plan is in use."
      }
    ],
    "variations": [
      {
        "kind": "partial-change",
        "name": "Dire Claw over Fake Out",
        "description": "When playing from behind against slower, bulkier teams where the Fake Out flinch chance matters less than raw disruption, swap Sneasler's Fake Out for Dire Claw's status chance.",
        "changes": [
          { "memberIndex": 3, "showdownText": "Sneasler @ White Herb\\nAbility: Unburden\\nEVs: 4 HP / 252 Atk / 252 Spe\\nJolly Nature\\n- Close Combat\\n- Gunk Shot\\n- Dire Claw\\n- Protect" }
        ]
      }
    ]
  }
}`;
