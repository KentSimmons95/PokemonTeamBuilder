import type { TournamentUsageSnapshot } from "@pokemon-champions/schemas";

/**
 * Current-tournament usage + full published-team data, pulled from Pikalytics'
 * "/ai/" markdown endpoints (which aggregate Limitless's own tournament team
 * sheets), fetched 2026-12-09 via scripts/fetchTournamentUsage.ts +
 * scripts/mergeTournamentUsage.ts (both built on src/tournamentUsageLive.ts's
 * shared fetch/mapping logic, also used at runtime by apps/mobile's weekly
 * auto-refresh - see ARCHITECTURE.md §38). Complements CURRENT_META_SNAPSHOT
 * (metaSnapshot.ts, a small hand-sampled set of teams from two tournaments) -
 * this file tracks exactly one tournament at a time (the current largest
 * completed one) with its FULL published-team list and real overall usage %
 * per Pokemon. This is only the app's bundled baseline - a live install
 * overwrites it locally (SQLite cache) via a weekly auto-refresh, so this file
 * going stale between sessions is expected, not a bug.
 */
export const CURRENT_TOURNAMENT_USAGE_SNAPSHOT: TournamentUsageSnapshot = {
  "id": "80-donuts-grand-championship-qualifier-1-bbacdc",
  "tournamentName": "[$80] Donuts Grand Championship Qualifier #1",
  "source": "Limitless",
  "date": null,
  "playerCount": 152,
  "publishedTeamCount": 152,
  "generatedAt": "2026-12-09",
  "provenance": {
    "sourceUrl": "https://www.pikalytics.com/ai/tournaments/limitless/80-donuts-grand-championship-qualifier-1-bbacdc",
    "retrievedAt": "2026-12-09",
    "effectiveVersion": "Regulation M-D",
    "verified": true,
    "notes": "Tournament usage data from Pikalytics' public '/ai/' markdown endpoints, which aggregate Limitless's own published tournament team sheets (same underlying source as the earlier hand-sampled CURRENT_META_SNAPSHOT). Pikalytics has not published rate-limit or commercial-use terms for this endpoint family (same open flag as this project's Pikalytics entry in ARCHITECTURE.md) - used here at the user's explicit direction. usagePercent is a real overall team-inclusion rate (% of all published teams in this tournament), unlike the ladder source's conditional-only percentages. No nature or Stat Point spread data is published by this source at all. 47 ranked Pokemon mapped; names without an exact match in this project's own fixtures (regional/gender/cosmetic-form variants not modeled as distinct species) were dropped rather than mapped to the wrong Pokemon: Ninetales-Alola; Indeedee-F; Tatsugiri-Curly-Mega."
  },
  "entries": [
    {
      "pokemonId": "rillaboom",
      "usageRank": 1,
      "usagePercent": 70.395,
      "moveUsage": [
        {
          "id": "grassy-glide",
          "percent": 100
        },
        {
          "id": "fake-out",
          "percent": 99.065
        },
        {
          "id": "wood-hammer",
          "percent": 95.327
        },
        {
          "id": "high-horsepower",
          "percent": 70.093
        },
        {
          "id": "u-turn",
          "percent": 29.907
        },
        {
          "id": "protect",
          "percent": 2.804
        },
        {
          "id": "low-kick",
          "percent": 0.935
        },
        {
          "id": "drain-punch",
          "percent": 0.935
        },
        {
          "id": "drum-beating",
          "percent": 0.935
        }
      ],
      "itemUsage": [
        {
          "id": "assault-vest",
          "percent": 90.654
        },
        {
          "id": "miracle-seed",
          "percent": 4.673
        },
        {
          "id": "life-orb",
          "percent": 3.738
        },
        {
          "id": "eject-button",
          "percent": 0.935
        }
      ],
      "abilityUsage": [
        {
          "id": "grassy-surge",
          "percent": 99.065
        },
        {
          "id": "overgrow",
          "percent": 0.935
        }
      ],
      "teammateUsage": [
        {
          "id": "sneasler",
          "percent": 50.467
        },
        {
          "id": "heatran",
          "percent": 46.729
        },
        {
          "id": "raichu-mega-y",
          "percent": 29.907
        },
        {
          "id": "primarina",
          "percent": 28.037
        },
        {
          "id": "froslass-mega",
          "percent": 25.234
        },
        {
          "id": "regieleki",
          "percent": 22.43
        },
        {
          "id": "whimsicott",
          "percent": 19.626
        },
        {
          "id": "incineroar",
          "percent": 19.626
        },
        {
          "id": "regidrago",
          "percent": 18.692
        },
        {
          "id": "farigiraf",
          "percent": 15.888
        },
        {
          "id": "salamence-mega",
          "percent": 14.019
        },
        {
          "id": "basculegion",
          "percent": 14.019
        }
      ]
    },
    {
      "pokemonId": "sneasler",
      "usageRank": 2,
      "usagePercent": 45.395,
      "moveUsage": [
        {
          "id": "close-combat",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 81.159
        },
        {
          "id": "dire-claw",
          "percent": 72.464
        },
        {
          "id": "fake-out",
          "percent": 47.826
        },
        {
          "id": "gunk-shot",
          "percent": 27.536
        },
        {
          "id": "rock-tomb",
          "percent": 27.536
        },
        {
          "id": "rock-slide",
          "percent": 15.942
        },
        {
          "id": "acrobatics",
          "percent": 10.145
        },
        {
          "id": "throat-chop",
          "percent": 10.145
        },
        {
          "id": "swords-dance",
          "percent": 2.899
        },
        {
          "id": "feint",
          "percent": 1.449
        },
        {
          "id": "coaching",
          "percent": 1.449
        }
      ],
      "itemUsage": [
        {
          "id": "white-herb",
          "percent": 55.072
        },
        {
          "id": "grassy-seed",
          "percent": 33.333
        },
        {
          "id": "psychic-seed",
          "percent": 7.246
        },
        {
          "id": "focus-sash",
          "percent": 2.899
        },
        {
          "id": "iron-ball",
          "percent": 1.449
        }
      ],
      "abilityUsage": [
        {
          "id": "unburden",
          "percent": 95.652
        },
        {
          "id": "poison-touch",
          "percent": 2.899
        },
        {
          "id": "pressure",
          "percent": 1.449
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 78.261
        },
        {
          "id": "heatran",
          "percent": 47.826
        },
        {
          "id": "regidrago",
          "percent": 28.986
        },
        {
          "id": "froslass-mega",
          "percent": 28.986
        },
        {
          "id": "whimsicott",
          "percent": 27.536
        },
        {
          "id": "raichu-mega-y",
          "percent": 24.638
        },
        {
          "id": "primarina",
          "percent": 23.188
        },
        {
          "id": "salamence-mega",
          "percent": 20.29
        },
        {
          "id": "regieleki",
          "percent": 20.29
        },
        {
          "id": "basculegion",
          "percent": 18.841
        },
        {
          "id": "charizard-mega-y",
          "percent": 18.841
        },
        {
          "id": "gholdengo",
          "percent": 17.391
        }
      ]
    },
    {
      "pokemonId": "heatran",
      "usageRank": 3,
      "usagePercent": 36.842,
      "moveUsage": [
        {
          "id": "earth-power",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 96.429
        },
        {
          "id": "heat-wave",
          "percent": 80.357
        },
        {
          "id": "flash-cannon",
          "percent": 60.714
        },
        {
          "id": "substitute",
          "percent": 26.786
        },
        {
          "id": "magma-storm",
          "percent": 23.214
        },
        {
          "id": "power-gem",
          "percent": 8.929
        },
        {
          "id": "heavy-slam",
          "percent": 3.571
        }
      ],
      "itemUsage": [
        {
          "id": "shuca-berry",
          "percent": 60.714
        },
        {
          "id": "life-orb",
          "percent": 19.643
        },
        {
          "id": "leftovers",
          "percent": 8.929
        },
        {
          "id": "air-balloon",
          "percent": 3.571
        },
        {
          "id": "chople-berry",
          "percent": 3.571
        },
        {
          "id": "assault-vest",
          "percent": 1.786
        },
        {
          "id": "focus-sash",
          "percent": 1.786
        }
      ],
      "abilityUsage": [
        {
          "id": "flash-fire",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 89.286
        },
        {
          "id": "sneasler",
          "percent": 58.929
        },
        {
          "id": "froslass-mega",
          "percent": 41.071
        },
        {
          "id": "raichu-mega-y",
          "percent": 37.5
        },
        {
          "id": "primarina",
          "percent": 37.5
        },
        {
          "id": "regieleki",
          "percent": 35.714
        },
        {
          "id": "salamence-mega",
          "percent": 23.214
        },
        {
          "id": "basculegion",
          "percent": 23.214
        },
        {
          "id": "floette-mega",
          "percent": 12.5
        },
        {
          "id": "garchomp",
          "percent": 12.5
        },
        {
          "id": "latias-mega",
          "percent": 10.714
        },
        {
          "id": "farigiraf",
          "percent": 8.929
        }
      ]
    },
    {
      "pokemonId": "whimsicott",
      "usageRank": 4,
      "usagePercent": 26.316,
      "moveUsage": [
        {
          "id": "tailwind",
          "percent": 100
        },
        {
          "id": "moonblast",
          "percent": 97.5
        },
        {
          "id": "encore",
          "percent": 85
        },
        {
          "id": "protect",
          "percent": 82.5
        },
        {
          "id": "taunt",
          "percent": 7.5
        },
        {
          "id": "sunny-day",
          "percent": 7.5
        },
        {
          "id": "charm",
          "percent": 5
        },
        {
          "id": "trick-room",
          "percent": 2.5
        },
        {
          "id": "fake-tears",
          "percent": 2.5
        },
        {
          "id": "dazzling-gleam",
          "percent": 2.5
        },
        {
          "id": "endeavor",
          "percent": 2.5
        },
        {
          "id": "light-screen",
          "percent": 2.5
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 85
        },
        {
          "id": "occa-berry",
          "percent": 5
        },
        {
          "id": "rocky-helmet",
          "percent": 2.5
        },
        {
          "id": "kebia-berry",
          "percent": 2.5
        },
        {
          "id": "fairy-feather",
          "percent": 2.5
        },
        {
          "id": "mental-herb",
          "percent": 2.5
        }
      ],
      "abilityUsage": [
        {
          "id": "prankster",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "regidrago",
          "percent": 77.5
        },
        {
          "id": "rillaboom",
          "percent": 52.5
        },
        {
          "id": "sneasler",
          "percent": 47.5
        },
        {
          "id": "charizard-mega-y",
          "percent": 40
        },
        {
          "id": "gholdengo",
          "percent": 35
        },
        {
          "id": "raichu-mega-y",
          "percent": 20
        },
        {
          "id": "basculegion",
          "percent": 17.5
        },
        {
          "id": "heatran-mega",
          "percent": 15
        },
        {
          "id": "farigiraf",
          "percent": 15
        },
        {
          "id": "heatran",
          "percent": 12.5
        },
        {
          "id": "garchomp",
          "percent": 12.5
        },
        {
          "id": "regieleki",
          "percent": 10
        }
      ]
    },
    {
      "pokemonId": "raichu-mega-y",
      "usageRank": 5,
      "usagePercent": 23.684,
      "moveUsage": [
        {
          "id": "zap-cannon",
          "percent": 100
        },
        {
          "id": "focus-blast",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "fake-out",
          "percent": 94.444
        },
        {
          "id": "encore",
          "percent": 5.556
        }
      ],
      "itemUsage": [
        {
          "id": "raichunite-y",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "lightning-rod",
          "percent": 97.222
        },
        {
          "id": "no-guard",
          "percent": 2.778
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 88.889
        },
        {
          "id": "heatran",
          "percent": 58.333
        },
        {
          "id": "sneasler",
          "percent": 47.222
        },
        {
          "id": "primarina",
          "percent": 38.889
        },
        {
          "id": "salamence-mega",
          "percent": 30.556
        },
        {
          "id": "basculegion",
          "percent": 27.778
        },
        {
          "id": "incineroar",
          "percent": 25
        },
        {
          "id": "whimsicott",
          "percent": 22.222
        },
        {
          "id": "floette-mega",
          "percent": 19.444
        },
        {
          "id": "farigiraf",
          "percent": 16.667
        },
        {
          "id": "regidrago",
          "percent": 16.667
        },
        {
          "id": "froslass-mega",
          "percent": 11.111
        }
      ]
    },
    {
      "pokemonId": "regidrago",
      "usageRank": 6,
      "usagePercent": 23.684,
      "moveUsage": [
        {
          "id": "dragon-energy",
          "percent": 100
        },
        {
          "id": "earth-power",
          "percent": 100
        },
        {
          "id": "draco-meteor",
          "percent": 86.111
        },
        {
          "id": "protect",
          "percent": 86.111
        },
        {
          "id": "dragon-pulse",
          "percent": 19.444
        },
        {
          "id": "ancient-power",
          "percent": 8.333
        }
      ],
      "itemUsage": [
        {
          "id": "life-orb",
          "percent": 52.778
        },
        {
          "id": "dragon-fang",
          "percent": 33.333
        },
        {
          "id": "choice-specs",
          "percent": 8.333
        },
        {
          "id": "choice-scarf",
          "percent": 5.556
        }
      ],
      "abilityUsage": [
        {
          "id": "dragons-maw",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "whimsicott",
          "percent": 86.111
        },
        {
          "id": "sneasler",
          "percent": 55.556
        },
        {
          "id": "rillaboom",
          "percent": 55.556
        },
        {
          "id": "gholdengo",
          "percent": 36.111
        },
        {
          "id": "charizard-mega-y",
          "percent": 36.111
        },
        {
          "id": "heatran-mega",
          "percent": 19.444
        },
        {
          "id": "raichu-mega-y",
          "percent": 16.667
        },
        {
          "id": "basculegion",
          "percent": 13.889
        },
        {
          "id": "farigiraf",
          "percent": 13.889
        },
        {
          "id": "froslass-mega",
          "percent": 11.111
        },
        {
          "id": "incineroar",
          "percent": 11.111
        }
      ]
    },
    {
      "pokemonId": "regieleki",
      "usageRank": 7,
      "usagePercent": 21.711,
      "moveUsage": [
        {
          "id": "volt-switch",
          "percent": 96.97
        },
        {
          "id": "thunderbolt",
          "percent": 87.879
        },
        {
          "id": "protect",
          "percent": 84.848
        },
        {
          "id": "electroweb",
          "percent": 84.848
        },
        {
          "id": "thunder-cage",
          "percent": 15.152
        },
        {
          "id": "rising-voltage",
          "percent": 9.091
        },
        {
          "id": "hyper-beam",
          "percent": 9.091
        },
        {
          "id": "wild-charge",
          "percent": 6.061
        },
        {
          "id": "electro-ball",
          "percent": 3.03
        },
        {
          "id": "round",
          "percent": 3.03
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 54.545
        },
        {
          "id": "life-orb",
          "percent": 21.212
        },
        {
          "id": "magnet",
          "percent": 15.152
        },
        {
          "id": "choice-specs",
          "percent": 9.091
        }
      ],
      "abilityUsage": [
        {
          "id": "transistor",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 72.727
        },
        {
          "id": "froslass-mega",
          "percent": 60.606
        },
        {
          "id": "heatran",
          "percent": 60.606
        },
        {
          "id": "sneasler",
          "percent": 42.424
        },
        {
          "id": "garchomp",
          "percent": 30.303
        },
        {
          "id": "primarina",
          "percent": 21.212
        },
        {
          "id": "latias-mega",
          "percent": 18.182
        },
        {
          "id": "basculegion",
          "percent": 15.152
        },
        {
          "id": "whimsicott",
          "percent": 12.121
        },
        {
          "id": "incineroar",
          "percent": 12.121
        },
        {
          "id": "heatran-mega",
          "percent": 9.091
        }
      ]
    },
    {
      "pokemonId": "primarina",
      "usageRank": 8,
      "usagePercent": 21.711,
      "moveUsage": [
        {
          "id": "hyper-voice",
          "percent": 96.97
        },
        {
          "id": "moonblast",
          "percent": 96.97
        },
        {
          "id": "protect",
          "percent": 90.909
        },
        {
          "id": "calm-mind",
          "percent": 54.545
        },
        {
          "id": "haze",
          "percent": 21.212
        },
        {
          "id": "ice-beam",
          "percent": 9.091
        },
        {
          "id": "dazzling-gleam",
          "percent": 9.091
        },
        {
          "id": "aqua-jet",
          "percent": 6.061
        },
        {
          "id": "icy-wind",
          "percent": 6.061
        },
        {
          "id": "life-dew",
          "percent": 3.03
        },
        {
          "id": "flip-turn",
          "percent": 3.03
        },
        {
          "id": "perish-song",
          "percent": 3.03
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 54.545
        },
        {
          "id": "life-orb",
          "percent": 15.152
        },
        {
          "id": "sitrus-berry",
          "percent": 15.152
        },
        {
          "id": "choice-specs",
          "percent": 6.061
        },
        {
          "id": "grassy-seed",
          "percent": 3.03
        },
        {
          "id": "assault-vest",
          "percent": 3.03
        },
        {
          "id": "mystic-water",
          "percent": 3.03
        }
      ],
      "abilityUsage": [
        {
          "id": "liquid-voice",
          "percent": 96.97
        },
        {
          "id": "torrent",
          "percent": 3.03
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 90.909
        },
        {
          "id": "heatran",
          "percent": 63.636
        },
        {
          "id": "sneasler",
          "percent": 48.485
        },
        {
          "id": "raichu-mega-y",
          "percent": 42.424
        },
        {
          "id": "salamence-mega",
          "percent": 30.303
        },
        {
          "id": "froslass-mega",
          "percent": 24.242
        },
        {
          "id": "regieleki",
          "percent": 21.212
        },
        {
          "id": "farigiraf",
          "percent": 18.182
        },
        {
          "id": "incineroar",
          "percent": 18.182
        },
        {
          "id": "latias-mega",
          "percent": 15.152
        },
        {
          "id": "gengar-mega",
          "percent": 12.121
        },
        {
          "id": "heatran-mega",
          "percent": 9.091
        }
      ]
    },
    {
      "pokemonId": "froslass-mega",
      "usageRank": 9,
      "usagePercent": 19.737,
      "moveUsage": [
        {
          "id": "blizzard",
          "percent": 100
        },
        {
          "id": "shadow-ball",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "aurora-veil",
          "percent": 86.667
        },
        {
          "id": "thunderbolt",
          "percent": 6.667
        },
        {
          "id": "taunt",
          "percent": 3.333
        },
        {
          "id": "disable",
          "percent": 3.333
        }
      ],
      "itemUsage": [
        {
          "id": "froslassite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "cursed-body",
          "percent": 83.333
        },
        {
          "id": "snow-cloak",
          "percent": 10
        },
        {
          "id": "snow-warning",
          "percent": 6.667
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 90
        },
        {
          "id": "heatran",
          "percent": 76.667
        },
        {
          "id": "sneasler",
          "percent": 66.667
        },
        {
          "id": "regieleki",
          "percent": 66.667
        },
        {
          "id": "primarina",
          "percent": 26.667
        },
        {
          "id": "garchomp",
          "percent": 23.333
        },
        {
          "id": "whimsicott",
          "percent": 13.333
        },
        {
          "id": "regidrago",
          "percent": 13.333
        },
        {
          "id": "raichu-mega-y",
          "percent": 13.333
        },
        {
          "id": "basculegion",
          "percent": 10
        },
        {
          "id": "latias-mega",
          "percent": 10
        },
        {
          "id": "kingambit",
          "percent": 6.667
        }
      ]
    },
    {
      "pokemonId": "incineroar",
      "usageRank": 10,
      "usagePercent": 19.079,
      "moveUsage": [
        {
          "id": "fake-out",
          "percent": 100
        },
        {
          "id": "flare-blitz",
          "percent": 93.103
        },
        {
          "id": "parting-shot",
          "percent": 89.655
        },
        {
          "id": "throat-chop",
          "percent": 37.931
        },
        {
          "id": "darkest-lariat",
          "percent": 31.034
        },
        {
          "id": "protect",
          "percent": 17.241
        },
        {
          "id": "taunt",
          "percent": 10.345
        },
        {
          "id": "helping-hand",
          "percent": 6.897
        },
        {
          "id": "stomping-tantrum",
          "percent": 3.448
        },
        {
          "id": "will-o-wisp",
          "percent": 3.448
        },
        {
          "id": "snarl",
          "percent": 3.448
        }
      ],
      "itemUsage": [
        {
          "id": "sitrus-berry",
          "percent": 62.069
        },
        {
          "id": "chople-berry",
          "percent": 13.793
        },
        {
          "id": "mirror-herb",
          "percent": 10.345
        },
        {
          "id": "assault-vest",
          "percent": 6.897
        },
        {
          "id": "leftovers",
          "percent": 3.448
        },
        {
          "id": "passho-berry",
          "percent": 3.448
        }
      ],
      "abilityUsage": [
        {
          "id": "intimidate",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 72.414
        },
        {
          "id": "floette-mega",
          "percent": 37.931
        },
        {
          "id": "raichu-mega-y",
          "percent": 31.034
        },
        {
          "id": "sneasler",
          "percent": 27.586
        },
        {
          "id": "primarina",
          "percent": 20.69
        },
        {
          "id": "basculegion",
          "percent": 17.241
        },
        {
          "id": "gengar-mega",
          "percent": 17.241
        },
        {
          "id": "kingambit",
          "percent": 13.793
        },
        {
          "id": "regidrago",
          "percent": 13.793
        },
        {
          "id": "whimsicott",
          "percent": 13.793
        },
        {
          "id": "regieleki",
          "percent": 13.793
        },
        {
          "id": "garchomp",
          "percent": 13.793
        }
      ]
    },
    {
      "pokemonId": "basculegion",
      "usageRank": 11,
      "usagePercent": 17.763,
      "moveUsage": [
        {
          "id": "last-respects",
          "percent": 100
        },
        {
          "id": "aqua-jet",
          "percent": 92.593
        },
        {
          "id": "wave-crash",
          "percent": 88.889
        },
        {
          "id": "flip-turn",
          "percent": 55.556
        },
        {
          "id": "protect",
          "percent": 40.741
        },
        {
          "id": "liquidation",
          "percent": 18.519
        },
        {
          "id": "soak",
          "percent": 3.704
        }
      ],
      "itemUsage": [
        {
          "id": "choice-scarf",
          "percent": 40.741
        },
        {
          "id": "life-orb",
          "percent": 14.815
        },
        {
          "id": "choice-band",
          "percent": 14.815
        },
        {
          "id": "focus-sash",
          "percent": 11.111
        },
        {
          "id": "mystic-water",
          "percent": 11.111
        },
        {
          "id": "assault-vest",
          "percent": 3.704
        },
        {
          "id": "sitrus-berry",
          "percent": 3.704
        }
      ],
      "abilityUsage": [
        {
          "id": "adaptability",
          "percent": 96.296
        },
        {
          "id": "swift-swim",
          "percent": 3.704
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 55.556
        },
        {
          "id": "heatran",
          "percent": 48.148
        },
        {
          "id": "sneasler",
          "percent": 48.148
        },
        {
          "id": "raichu-mega-y",
          "percent": 37.037
        },
        {
          "id": "floette-mega",
          "percent": 37.037
        },
        {
          "id": "whimsicott",
          "percent": 25.926
        },
        {
          "id": "kingambit",
          "percent": 22.222
        },
        {
          "id": "incineroar",
          "percent": 18.519
        },
        {
          "id": "regieleki",
          "percent": 18.519
        },
        {
          "id": "regidrago",
          "percent": 18.519
        },
        {
          "id": "charizard-mega-y",
          "percent": 18.519
        }
      ]
    },
    {
      "pokemonId": "garchomp",
      "usageRank": 12,
      "usagePercent": 16.447,
      "moveUsage": [
        {
          "id": "rock-slide",
          "percent": 96
        },
        {
          "id": "dragon-claw",
          "percent": 88
        },
        {
          "id": "stomping-tantrum",
          "percent": 80
        },
        {
          "id": "earthquake",
          "percent": 40
        },
        {
          "id": "protect",
          "percent": 40
        },
        {
          "id": "poison-jab",
          "percent": 12
        },
        {
          "id": "earth-power",
          "percent": 8
        },
        {
          "id": "flamethrower",
          "percent": 8
        },
        {
          "id": "iron-head",
          "percent": 8
        },
        {
          "id": "draco-meteor",
          "percent": 4
        },
        {
          "id": "dragon-pulse",
          "percent": 4
        },
        {
          "id": "power-gem",
          "percent": 4
        }
      ],
      "itemUsage": [
        {
          "id": "life-orb",
          "percent": 56
        },
        {
          "id": "choice-scarf",
          "percent": 28
        },
        {
          "id": "choice-band",
          "percent": 12
        },
        {
          "id": "choice-specs",
          "percent": 4
        }
      ],
      "abilityUsage": [
        {
          "id": "rough-skin",
          "percent": 96
        },
        {
          "id": "sand-veil",
          "percent": 4
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 60
        },
        {
          "id": "regieleki",
          "percent": 40
        },
        {
          "id": "sneasler",
          "percent": 32
        },
        {
          "id": "froslass-mega",
          "percent": 28
        },
        {
          "id": "heatran",
          "percent": 28
        },
        {
          "id": "charizard-mega-y",
          "percent": 24
        },
        {
          "id": "kingambit",
          "percent": 20
        },
        {
          "id": "floette-mega",
          "percent": 20
        },
        {
          "id": "whimsicott",
          "percent": 20
        },
        {
          "id": "basculegion",
          "percent": 16
        },
        {
          "id": "incineroar",
          "percent": 16
        },
        {
          "id": "primarina",
          "percent": 12
        }
      ]
    },
    {
      "pokemonId": "farigiraf",
      "usageRank": 13,
      "usagePercent": 15.132,
      "moveUsage": [
        {
          "id": "trick-room",
          "percent": 100
        },
        {
          "id": "psychic",
          "percent": 91.304
        },
        {
          "id": "helping-hand",
          "percent": 91.304
        },
        {
          "id": "protect",
          "percent": 56.522
        },
        {
          "id": "thunderbolt",
          "percent": 17.391
        },
        {
          "id": "roar",
          "percent": 8.696
        },
        {
          "id": "sunny-day",
          "percent": 8.696
        },
        {
          "id": "foul-play",
          "percent": 4.348
        },
        {
          "id": "grass-knot",
          "percent": 4.348
        },
        {
          "id": "hyper-voice",
          "percent": 4.348
        },
        {
          "id": "beat-up",
          "percent": 4.348
        },
        {
          "id": "ally-switch",
          "percent": 4.348
        }
      ],
      "itemUsage": [
        {
          "id": "sitrus-berry",
          "percent": 95.652
        },
        {
          "id": "colbur-berry",
          "percent": 4.348
        }
      ],
      "abilityUsage": [
        {
          "id": "armor-tail",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 73.913
        },
        {
          "id": "heatran-mega",
          "percent": 30.435
        },
        {
          "id": "raichu-mega-y",
          "percent": 26.087
        },
        {
          "id": "primarina",
          "percent": 26.087
        },
        {
          "id": "whimsicott",
          "percent": 26.087
        },
        {
          "id": "heatran",
          "percent": 21.739
        },
        {
          "id": "sylveon",
          "percent": 21.739
        },
        {
          "id": "camerupt-mega",
          "percent": 21.739
        },
        {
          "id": "regidrago",
          "percent": 21.739
        },
        {
          "id": "staraptor-mega",
          "percent": 17.391
        },
        {
          "id": "torkoal",
          "percent": 17.391
        },
        {
          "id": "floette-mega",
          "percent": 13.043
        }
      ]
    },
    {
      "pokemonId": "charizard-mega-y",
      "usageRank": 14,
      "usagePercent": 13.816,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "heat-wave",
          "percent": 95.238
        },
        {
          "id": "weather-ball",
          "percent": 95.238
        },
        {
          "id": "solar-beam",
          "percent": 61.905
        },
        {
          "id": "scorching-sands",
          "percent": 28.571
        },
        {
          "id": "ancient-power",
          "percent": 9.524
        },
        {
          "id": "flamethrower",
          "percent": 4.762
        },
        {
          "id": "focus-blast",
          "percent": 4.762
        }
      ],
      "itemUsage": [
        {
          "id": "charizardite-y",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "blaze",
          "percent": 85.714
        },
        {
          "id": "solar-power",
          "percent": 14.286
        }
      ],
      "teammateUsage": [
        {
          "id": "whimsicott",
          "percent": 76.19
        },
        {
          "id": "regidrago",
          "percent": 61.905
        },
        {
          "id": "sneasler",
          "percent": 61.905
        },
        {
          "id": "rillaboom",
          "percent": 61.905
        },
        {
          "id": "gholdengo",
          "percent": 47.619
        },
        {
          "id": "garchomp",
          "percent": 28.571
        },
        {
          "id": "basculegion",
          "percent": 23.81
        },
        {
          "id": "kingambit",
          "percent": 14.286
        },
        {
          "id": "farigiraf",
          "percent": 14.286
        },
        {
          "id": "floette-mega",
          "percent": 14.286
        },
        {
          "id": "venusaur",
          "percent": 9.524
        },
        {
          "id": "dondozo",
          "percent": 4.762
        }
      ]
    },
    {
      "pokemonId": "floette-mega",
      "usageRank": 15,
      "usagePercent": 13.158,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "dazzling-gleam",
          "percent": 85
        },
        {
          "id": "calm-mind",
          "percent": 80
        },
        {
          "id": "moonblast",
          "percent": 70
        },
        {
          "id": "draining-kiss",
          "percent": 40
        },
        {
          "id": "light-of-ruin",
          "percent": 25
        }
      ],
      "itemUsage": [
        {
          "id": "floettite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "flower-veil",
          "percent": 95
        },
        {
          "id": "symbiosis",
          "percent": 5
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 75
        },
        {
          "id": "incineroar",
          "percent": 55
        },
        {
          "id": "basculegion",
          "percent": 50
        },
        {
          "id": "sneasler",
          "percent": 40
        },
        {
          "id": "heatran",
          "percent": 35
        },
        {
          "id": "raichu-mega-y",
          "percent": 35
        },
        {
          "id": "garchomp",
          "percent": 25
        },
        {
          "id": "farigiraf",
          "percent": 15
        },
        {
          "id": "charizard-mega-y",
          "percent": 15
        },
        {
          "id": "whimsicott",
          "percent": 15
        },
        {
          "id": "kingambit",
          "percent": 15
        },
        {
          "id": "regirock",
          "percent": 10
        }
      ]
    },
    {
      "pokemonId": "salamence-mega",
      "usageRank": 16,
      "usagePercent": 12.5,
      "moveUsage": [
        {
          "id": "hyper-voice",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "tailwind",
          "percent": 94.737
        },
        {
          "id": "draco-meteor",
          "percent": 84.211
        },
        {
          "id": "dragon-pulse",
          "percent": 10.526
        },
        {
          "id": "breaking-swipe",
          "percent": 5.263
        },
        {
          "id": "flamethrower",
          "percent": 5.263
        }
      ],
      "itemUsage": [
        {
          "id": "salamencite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "intimidate",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 78.947
        },
        {
          "id": "sneasler",
          "percent": 73.684
        },
        {
          "id": "heatran",
          "percent": 68.421
        },
        {
          "id": "raichu-mega-y",
          "percent": 57.895
        },
        {
          "id": "primarina",
          "percent": 52.632
        },
        {
          "id": "milotic",
          "percent": 15.789
        },
        {
          "id": "incineroar",
          "percent": 15.789
        },
        {
          "id": "basculegion",
          "percent": 10.526
        },
        {
          "id": "garchomp",
          "percent": 10.526
        },
        {
          "id": "regieleki",
          "percent": 10.526
        },
        {
          "id": "excadrill",
          "percent": 10.526
        },
        {
          "id": "gholdengo",
          "percent": 10.526
        }
      ]
    },
    {
      "pokemonId": "heatran-mega",
      "usageRank": 17,
      "usagePercent": 11.842,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "earth-power",
          "percent": 94.444
        },
        {
          "id": "heat-wave",
          "percent": 94.444
        },
        {
          "id": "flash-cannon",
          "percent": 61.111
        },
        {
          "id": "magma-storm",
          "percent": 22.222
        },
        {
          "id": "heavy-slam",
          "percent": 22.222
        },
        {
          "id": "power-gem",
          "percent": 5.556
        }
      ],
      "itemUsage": [
        {
          "id": "heatranite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "flash-fire",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 83.333
        },
        {
          "id": "farigiraf",
          "percent": 38.889
        },
        {
          "id": "regidrago",
          "percent": 38.889
        },
        {
          "id": "whimsicott",
          "percent": 33.333
        },
        {
          "id": "sneasler",
          "percent": 22.222
        },
        {
          "id": "regieleki",
          "percent": 16.667
        },
        {
          "id": "primarina",
          "percent": 16.667
        },
        {
          "id": "staraptor-mega",
          "percent": 16.667
        },
        {
          "id": "garchomp",
          "percent": 16.667
        },
        {
          "id": "milotic",
          "percent": 16.667
        },
        {
          "id": "basculegion",
          "percent": 11.111
        }
      ]
    },
    {
      "pokemonId": "gholdengo",
      "usageRank": 18,
      "usagePercent": 11.184,
      "moveUsage": [
        {
          "id": "make-it-rain",
          "percent": 100
        },
        {
          "id": "shadow-ball",
          "percent": 100
        },
        {
          "id": "power-gem",
          "percent": 70.588
        },
        {
          "id": "trick",
          "percent": 64.706
        },
        {
          "id": "nasty-plot",
          "percent": 29.412
        },
        {
          "id": "protect",
          "percent": 29.412
        },
        {
          "id": "thunderbolt",
          "percent": 5.882
        }
      ],
      "itemUsage": [
        {
          "id": "choice-specs",
          "percent": 64.706
        },
        {
          "id": "life-orb",
          "percent": 23.529
        },
        {
          "id": "choice-scarf",
          "percent": 5.882
        },
        {
          "id": "metal-coat",
          "percent": 5.882
        }
      ],
      "abilityUsage": [
        {
          "id": "good-as-gold",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "whimsicott",
          "percent": 82.353
        },
        {
          "id": "regidrago",
          "percent": 76.471
        },
        {
          "id": "rillaboom",
          "percent": 76.471
        },
        {
          "id": "sneasler",
          "percent": 70.588
        },
        {
          "id": "charizard-mega-y",
          "percent": 58.824
        },
        {
          "id": "tyranitar-mega",
          "percent": 17.647
        },
        {
          "id": "excadrill",
          "percent": 17.647
        },
        {
          "id": "incineroar",
          "percent": 17.647
        },
        {
          "id": "staraptor-mega",
          "percent": 11.765
        },
        {
          "id": "raichu-mega-y",
          "percent": 11.765
        },
        {
          "id": "salamence-mega",
          "percent": 11.765
        },
        {
          "id": "milotic",
          "percent": 11.765
        }
      ]
    },
    {
      "pokemonId": "kingambit",
      "usageRank": 19,
      "usagePercent": 9.868,
      "moveUsage": [
        {
          "id": "sucker-punch",
          "percent": 100
        },
        {
          "id": "kowtow-cleave",
          "percent": 100
        },
        {
          "id": "iron-head",
          "percent": 66.667
        },
        {
          "id": "low-kick",
          "percent": 60
        },
        {
          "id": "protect",
          "percent": 40
        },
        {
          "id": "swords-dance",
          "percent": 33.333
        }
      ],
      "itemUsage": [
        {
          "id": "assault-vest",
          "percent": 53.333
        },
        {
          "id": "life-orb",
          "percent": 33.333
        },
        {
          "id": "black-glasses",
          "percent": 6.667
        },
        {
          "id": "chople-berry",
          "percent": 6.667
        }
      ],
      "abilityUsage": [
        {
          "id": "defiant",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "sneasler",
          "percent": 53.333
        },
        {
          "id": "rillaboom",
          "percent": 46.667
        },
        {
          "id": "basculegion",
          "percent": 40
        },
        {
          "id": "garchomp",
          "percent": 33.333
        },
        {
          "id": "incineroar",
          "percent": 26.667
        },
        {
          "id": "whimsicott",
          "percent": 26.667
        },
        {
          "id": "raichu-mega-y",
          "percent": 20
        },
        {
          "id": "heatran",
          "percent": 20
        },
        {
          "id": "charizard-mega-y",
          "percent": 20
        },
        {
          "id": "floette-mega",
          "percent": 20
        },
        {
          "id": "clefable",
          "percent": 13.333
        },
        {
          "id": "gengar-mega",
          "percent": 13.333
        }
      ]
    },
    {
      "pokemonId": "latias-mega",
      "usageRank": 20,
      "usagePercent": 8.553,
      "moveUsage": [
        {
          "id": "mist-ball",
          "percent": 84.615
        },
        {
          "id": "protect",
          "percent": 69.231
        },
        {
          "id": "tailwind",
          "percent": 61.538
        },
        {
          "id": "draco-meteor",
          "percent": 53.846
        },
        {
          "id": "dragon-pulse",
          "percent": 38.462
        },
        {
          "id": "calm-mind",
          "percent": 30.769
        },
        {
          "id": "recover",
          "percent": 23.077
        },
        {
          "id": "aura-sphere",
          "percent": 15.385
        },
        {
          "id": "icy-wind",
          "percent": 15.385
        },
        {
          "id": "energy-ball",
          "percent": 7.692
        }
      ],
      "itemUsage": [
        {
          "id": "latiasite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "levitate",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "sneasler",
          "percent": 61.538
        },
        {
          "id": "rillaboom",
          "percent": 61.538
        },
        {
          "id": "regieleki",
          "percent": 46.154
        },
        {
          "id": "heatran",
          "percent": 46.154
        },
        {
          "id": "primarina",
          "percent": 38.462
        },
        {
          "id": "froslass-mega",
          "percent": 23.077
        },
        {
          "id": "incineroar",
          "percent": 23.077
        },
        {
          "id": "basculegion",
          "percent": 15.385
        },
        {
          "id": "floette-mega",
          "percent": 15.385
        },
        {
          "id": "kingambit",
          "percent": 7.692
        },
        {
          "id": "meganium-mega",
          "percent": 7.692
        }
      ]
    },
    {
      "pokemonId": "milotic",
      "usageRank": 21,
      "usagePercent": 7.237,
      "moveUsage": [
        {
          "id": "scald",
          "percent": 81.818
        },
        {
          "id": "protect",
          "percent": 81.818
        },
        {
          "id": "ice-beam",
          "percent": 63.636
        },
        {
          "id": "icy-wind",
          "percent": 54.545
        },
        {
          "id": "haze",
          "percent": 45.455
        },
        {
          "id": "muddy-water",
          "percent": 18.182
        },
        {
          "id": "hypnosis",
          "percent": 18.182
        },
        {
          "id": "coil",
          "percent": 18.182
        },
        {
          "id": "recover",
          "percent": 18.182
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 54.545
        },
        {
          "id": "sitrus-berry",
          "percent": 45.455
        }
      ],
      "abilityUsage": [
        {
          "id": "competitive",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 45.455
        },
        {
          "id": "sneasler",
          "percent": 45.455
        },
        {
          "id": "latias",
          "percent": 27.273
        },
        {
          "id": "tyranitar-mega",
          "percent": 27.273
        },
        {
          "id": "excadrill",
          "percent": 27.273
        },
        {
          "id": "salamence-mega",
          "percent": 27.273
        },
        {
          "id": "heatran-mega",
          "percent": 27.273
        },
        {
          "id": "garchomp",
          "percent": 27.273
        },
        {
          "id": "incineroar",
          "percent": 18.182
        },
        {
          "id": "staraptor-mega",
          "percent": 18.182
        },
        {
          "id": "sinistcha",
          "percent": 18.182
        },
        {
          "id": "gardevoir-mega",
          "percent": 18.182
        }
      ]
    },
    {
      "pokemonId": "staraptor-mega",
      "usageRank": 22,
      "usagePercent": 6.579,
      "moveUsage": [
        {
          "id": "close-combat",
          "percent": 100
        },
        {
          "id": "brave-bird",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "tailwind",
          "percent": 60
        },
        {
          "id": "roost",
          "percent": 40
        }
      ],
      "itemUsage": [
        {
          "id": "staraptite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "intimidate",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 50
        },
        {
          "id": "farigiraf",
          "percent": 40
        },
        {
          "id": "heatran",
          "percent": 30
        },
        {
          "id": "whimsicott",
          "percent": 30
        },
        {
          "id": "tyranitar-mega",
          "percent": 30
        },
        {
          "id": "excadrill",
          "percent": 30
        },
        {
          "id": "heatran-mega",
          "percent": 30
        },
        {
          "id": "raichu-mega-y",
          "percent": 20
        },
        {
          "id": "sylveon",
          "percent": 20
        },
        {
          "id": "latias",
          "percent": 20
        },
        {
          "id": "sinistcha",
          "percent": 20
        },
        {
          "id": "milotic",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "gengar-mega",
      "usageRank": 24,
      "usagePercent": 5.921,
      "moveUsage": [
        {
          "id": "shadow-ball",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "sludge-bomb",
          "percent": 77.778
        },
        {
          "id": "perish-song",
          "percent": 55.556
        },
        {
          "id": "disable",
          "percent": 44.444
        },
        {
          "id": "haze",
          "percent": 22.222
        }
      ],
      "itemUsage": [
        {
          "id": "gengarite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "cursed-body",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 100
        },
        {
          "id": "incineroar",
          "percent": 55.556
        },
        {
          "id": "primarina",
          "percent": 44.444
        },
        {
          "id": "heatran",
          "percent": 33.333
        },
        {
          "id": "kingambit",
          "percent": 22.222
        },
        {
          "id": "sceptile-mega",
          "percent": 22.222
        },
        {
          "id": "aerodactyl",
          "percent": 22.222
        },
        {
          "id": "latias",
          "percent": 22.222
        },
        {
          "id": "sneasler",
          "percent": 11.111
        },
        {
          "id": "clefable",
          "percent": 11.111
        },
        {
          "id": "kommo-o",
          "percent": 11.111
        },
        {
          "id": "raichu-mega-y",
          "percent": 11.111
        }
      ]
    },
    {
      "pokemonId": "latias",
      "usageRank": 26,
      "usagePercent": 4.605,
      "moveUsage": [
        {
          "id": "mist-ball",
          "percent": 100
        },
        {
          "id": "tailwind",
          "percent": 85.714
        },
        {
          "id": "protect",
          "percent": 85.714
        },
        {
          "id": "draco-meteor",
          "percent": 57.143
        },
        {
          "id": "helping-hand",
          "percent": 14.286
        },
        {
          "id": "ice-beam",
          "percent": 14.286
        },
        {
          "id": "icy-wind",
          "percent": 14.286
        },
        {
          "id": "dragon-pulse",
          "percent": 14.286
        },
        {
          "id": "recover",
          "percent": 14.286
        }
      ],
      "itemUsage": [
        {
          "id": "haban-berry",
          "percent": 71.429
        },
        {
          "id": "sitrus-berry",
          "percent": 28.571
        }
      ],
      "abilityUsage": [
        {
          "id": "levitate",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 71.429
        },
        {
          "id": "milotic",
          "percent": 42.857
        },
        {
          "id": "incineroar",
          "percent": 28.571
        },
        {
          "id": "tyranitar-mega",
          "percent": 28.571
        },
        {
          "id": "excadrill",
          "percent": 28.571
        },
        {
          "id": "staraptor-mega",
          "percent": 28.571
        },
        {
          "id": "heatran",
          "percent": 28.571
        },
        {
          "id": "gengar-mega",
          "percent": 28.571
        },
        {
          "id": "glimmora-mega",
          "percent": 14.286
        },
        {
          "id": "floette-mega",
          "percent": 14.286
        },
        {
          "id": "sinistcha",
          "percent": 14.286
        }
      ]
    },
    {
      "pokemonId": "excadrill",
      "usageRank": 27,
      "usagePercent": 4.605,
      "moveUsage": [
        {
          "id": "iron-head",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "rock-slide",
          "percent": 85.714
        },
        {
          "id": "high-horsepower",
          "percent": 85.714
        },
        {
          "id": "earthquake",
          "percent": 14.286
        },
        {
          "id": "stomping-tantrum",
          "percent": 14.286
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "sand-rush",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "tyranitar-mega",
          "percent": 71.429
        },
        {
          "id": "staraptor-mega",
          "percent": 42.857
        },
        {
          "id": "milotic",
          "percent": 42.857
        },
        {
          "id": "gholdengo",
          "percent": 42.857
        },
        {
          "id": "latias",
          "percent": 28.571
        },
        {
          "id": "sinistcha",
          "percent": 28.571
        },
        {
          "id": "tyranitar",
          "percent": 28.571
        },
        {
          "id": "regieleki",
          "percent": 28.571
        },
        {
          "id": "salamence-mega",
          "percent": 28.571
        },
        {
          "id": "farigiraf",
          "percent": 14.286
        },
        {
          "id": "sylveon",
          "percent": 14.286
        },
        {
          "id": "charizard-mega-y",
          "percent": 14.286
        }
      ]
    },
    {
      "pokemonId": "sylveon",
      "usageRank": 28,
      "usagePercent": 3.947,
      "moveUsage": [
        {
          "id": "hyper-voice",
          "percent": 100
        },
        {
          "id": "hyper-beam",
          "percent": 83.333
        },
        {
          "id": "quick-attack",
          "percent": 66.667
        },
        {
          "id": "detect",
          "percent": 50
        },
        {
          "id": "moonblast",
          "percent": 33.333
        },
        {
          "id": "yawn",
          "percent": 16.667
        },
        {
          "id": "protect",
          "percent": 16.667
        },
        {
          "id": "round",
          "percent": 16.667
        },
        {
          "id": "psychic",
          "percent": 16.667
        }
      ],
      "itemUsage": [
        {
          "id": "fairy-feather",
          "percent": 50
        },
        {
          "id": "choice-specs",
          "percent": 33.333
        },
        {
          "id": "life-orb",
          "percent": 16.667
        }
      ],
      "abilityUsage": [
        {
          "id": "pixilate",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "farigiraf",
          "percent": 83.333
        },
        {
          "id": "rillaboom",
          "percent": 66.667
        },
        {
          "id": "heatran",
          "percent": 50
        },
        {
          "id": "staraptor-mega",
          "percent": 33.333
        },
        {
          "id": "froslass-mega",
          "percent": 16.667
        },
        {
          "id": "sneasler",
          "percent": 16.667
        },
        {
          "id": "basculegion",
          "percent": 16.667
        },
        {
          "id": "raichu-mega-y",
          "percent": 16.667
        },
        {
          "id": "tyranitar-mega",
          "percent": 16.667
        },
        {
          "id": "excadrill",
          "percent": 16.667
        },
        {
          "id": "charizard-mega-y",
          "percent": 16.667
        }
      ]
    },
    {
      "pokemonId": "zangoose",
      "usageRank": 30,
      "usagePercent": 3.947,
      "moveUsage": [
        {
          "id": "fake-out",
          "percent": 100
        },
        {
          "id": "facade",
          "percent": 100
        },
        {
          "id": "close-combat",
          "percent": 50
        },
        {
          "id": "protect",
          "percent": 33.333
        },
        {
          "id": "knock-off",
          "percent": 33.333
        },
        {
          "id": "detect",
          "percent": 33.333
        },
        {
          "id": "feint",
          "percent": 33.333
        },
        {
          "id": "throat-chop",
          "percent": 16.667
        }
      ],
      "itemUsage": [
        {
          "id": "toxic-orb",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "toxic-boost",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "raichu-mega-y",
          "percent": 50
        },
        {
          "id": "rillaboom",
          "percent": 50
        },
        {
          "id": "kingambit",
          "percent": 33.333
        },
        {
          "id": "froslass-mega",
          "percent": 33.333
        },
        {
          "id": "regieleki",
          "percent": 33.333
        },
        {
          "id": "heatran",
          "percent": 33.333
        },
        {
          "id": "basculegion",
          "percent": 33.333
        },
        {
          "id": "garchomp",
          "percent": 33.333
        },
        {
          "id": "farigiraf",
          "percent": 16.667
        },
        {
          "id": "camerupt-mega",
          "percent": 16.667
        },
        {
          "id": "empoleon",
          "percent": 16.667
        },
        {
          "id": "aerodactyl",
          "percent": 16.667
        }
      ]
    },
    {
      "pokemonId": "aerodactyl",
      "usageRank": 31,
      "usagePercent": 3.289,
      "moveUsage": [
        {
          "id": "rock-slide",
          "percent": 100
        },
        {
          "id": "tailwind",
          "percent": 100
        },
        {
          "id": "dual-wingbeat",
          "percent": 80
        },
        {
          "id": "protect",
          "percent": 60
        },
        {
          "id": "wide-guard",
          "percent": 40
        },
        {
          "id": "psychic-fangs",
          "percent": 20
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "unnerve",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 80
        },
        {
          "id": "heatran",
          "percent": 60
        },
        {
          "id": "froslass-mega",
          "percent": 40
        },
        {
          "id": "sceptile-mega",
          "percent": 40
        },
        {
          "id": "primarina",
          "percent": 40
        },
        {
          "id": "gengar-mega",
          "percent": 40
        },
        {
          "id": "latios",
          "percent": 20
        },
        {
          "id": "floette-mega",
          "percent": 20
        },
        {
          "id": "farigiraf",
          "percent": 20
        },
        {
          "id": "charizard-mega-y",
          "percent": 20
        },
        {
          "id": "sneasler",
          "percent": 20
        },
        {
          "id": "garchomp",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "dondozo",
      "usageRank": 32,
      "usagePercent": 3.289,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "wave-crash",
          "percent": 100
        },
        {
          "id": "order-up",
          "percent": 100
        },
        {
          "id": "earthquake",
          "percent": 40
        },
        {
          "id": "rock-slide",
          "percent": 20
        },
        {
          "id": "body-press",
          "percent": 20
        },
        {
          "id": "rest",
          "percent": 20
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "unaware",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "glimmora",
          "percent": 60
        },
        {
          "id": "dragonite",
          "percent": 40
        },
        {
          "id": "regidrago",
          "percent": 40
        },
        {
          "id": "whimsicott",
          "percent": 40
        },
        {
          "id": "incineroar",
          "percent": 40
        },
        {
          "id": "metagross-mega",
          "percent": 20
        },
        {
          "id": "regieleki",
          "percent": 20
        },
        {
          "id": "tatsugiri",
          "percent": 20
        },
        {
          "id": "charizard-mega-y",
          "percent": 20
        },
        {
          "id": "gardevoir-mega",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "gardevoir-mega",
      "usageRank": 33,
      "usagePercent": 3.289,
      "moveUsage": [
        {
          "id": "hyper-voice",
          "percent": 100
        },
        {
          "id": "expanding-force",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "calm-mind",
          "percent": 40
        },
        {
          "id": "trick-room",
          "percent": 20
        },
        {
          "id": "aura-sphere",
          "percent": 20
        },
        {
          "id": "thunderbolt",
          "percent": 20
        }
      ],
      "itemUsage": [
        {
          "id": "gardevoirite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "trace",
          "percent": 80
        },
        {
          "id": "synchronize",
          "percent": 20
        }
      ],
      "teammateUsage": [
        {
          "id": "sneasler",
          "percent": 60
        },
        {
          "id": "regidrago",
          "percent": 40
        },
        {
          "id": "talonflame",
          "percent": 40
        },
        {
          "id": "milotic",
          "percent": 40
        },
        {
          "id": "dondozo",
          "percent": 20
        },
        {
          "id": "tatsugiri",
          "percent": 20
        },
        {
          "id": "glimmora",
          "percent": 20
        },
        {
          "id": "charizard-mega-y",
          "percent": 20
        },
        {
          "id": "basculegion",
          "percent": 20
        },
        {
          "id": "dragapult",
          "percent": 20
        },
        {
          "id": "golisopod-mega",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "camerupt-mega",
      "usageRank": 34,
      "usagePercent": 3.289,
      "moveUsage": [
        {
          "id": "heat-wave",
          "percent": 100
        },
        {
          "id": "earth-power",
          "percent": 100
        },
        {
          "id": "ancient-power",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        }
      ],
      "itemUsage": [
        {
          "id": "cameruptite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "solid-rock",
          "percent": 80
        },
        {
          "id": "magma-armor",
          "percent": 20
        }
      ],
      "teammateUsage": [
        {
          "id": "farigiraf",
          "percent": 100
        },
        {
          "id": "rillaboom",
          "percent": 80
        },
        {
          "id": "raichu-mega-y",
          "percent": 40
        },
        {
          "id": "kingambit",
          "percent": 40
        },
        {
          "id": "primarina",
          "percent": 40
        },
        {
          "id": "torkoal",
          "percent": 40
        },
        {
          "id": "zangoose",
          "percent": 20
        },
        {
          "id": "incineroar",
          "percent": 20
        },
        {
          "id": "golisopod-mega",
          "percent": 20
        },
        {
          "id": "conkeldurr",
          "percent": 20
        },
        {
          "id": "regidrago",
          "percent": 20
        },
        {
          "id": "whimsicott",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "tyranitar-mega",
      "usageRank": 35,
      "usagePercent": 3.289,
      "moveUsage": [
        {
          "id": "knock-off",
          "percent": 100
        },
        {
          "id": "rock-slide",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "low-kick",
          "percent": 60
        },
        {
          "id": "high-horsepower",
          "percent": 20
        },
        {
          "id": "dragon-dance",
          "percent": 20
        }
      ],
      "itemUsage": [
        {
          "id": "tyranitarite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "sand-stream",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "excadrill",
          "percent": 100
        },
        {
          "id": "staraptor-mega",
          "percent": 60
        },
        {
          "id": "milotic",
          "percent": 60
        },
        {
          "id": "gholdengo",
          "percent": 60
        },
        {
          "id": "latias",
          "percent": 40
        },
        {
          "id": "sinistcha",
          "percent": 40
        },
        {
          "id": "farigiraf",
          "percent": 20
        },
        {
          "id": "sylveon",
          "percent": 20
        },
        {
          "id": "charizard-mega-y",
          "percent": 20
        },
        {
          "id": "whimsicott",
          "percent": 20
        },
        {
          "id": "salamence-mega",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "sinistcha",
      "usageRank": 36,
      "usagePercent": 3.289,
      "moveUsage": [
        {
          "id": "matcha-gotcha",
          "percent": 100
        },
        {
          "id": "rage-powder",
          "percent": 100
        },
        {
          "id": "strength-sap",
          "percent": 60
        },
        {
          "id": "protect",
          "percent": 60
        },
        {
          "id": "trick-room",
          "percent": 40
        },
        {
          "id": "life-dew",
          "percent": 20
        },
        {
          "id": "shadow-ball",
          "percent": 20
        }
      ],
      "itemUsage": [
        {
          "id": "rocky-helmet",
          "percent": 40
        },
        {
          "id": "occa-berry",
          "percent": 20
        },
        {
          "id": "kasib-berry",
          "percent": 20
        },
        {
          "id": "sitrus-berry",
          "percent": 20
        }
      ],
      "abilityUsage": [
        {
          "id": "hospitality",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "tyranitar-mega",
          "percent": 40
        },
        {
          "id": "excadrill",
          "percent": 40
        },
        {
          "id": "staraptor-mega",
          "percent": 40
        },
        {
          "id": "milotic",
          "percent": 40
        },
        {
          "id": "incineroar",
          "percent": 40
        },
        {
          "id": "latias",
          "percent": 20
        },
        {
          "id": "floette-mega",
          "percent": 20
        },
        {
          "id": "sneasler",
          "percent": 20
        },
        {
          "id": "kingambit",
          "percent": 20
        },
        {
          "id": "garchomp-mega-z",
          "percent": 20
        },
        {
          "id": "clefable-mega",
          "percent": 20
        },
        {
          "id": "garchomp",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "golisopod-mega",
      "usageRank": 37,
      "usagePercent": 3.289,
      "moveUsage": [
        {
          "id": "leech-life",
          "percent": 100
        },
        {
          "id": "iron-head",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 80
        },
        {
          "id": "swords-dance",
          "percent": 40
        },
        {
          "id": "drill-run",
          "percent": 20
        },
        {
          "id": "first-impression",
          "percent": 20
        },
        {
          "id": "sucker-punch",
          "percent": 20
        },
        {
          "id": "aqua-jet",
          "percent": 20
        }
      ],
      "itemUsage": [
        {
          "id": "golisopite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "emergency-exit",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "farigiraf",
          "percent": 60
        },
        {
          "id": "rillaboom",
          "percent": 60
        },
        {
          "id": "pelipper",
          "percent": 40
        },
        {
          "id": "archaludon",
          "percent": 40
        },
        {
          "id": "heatran",
          "percent": 20
        },
        {
          "id": "salamence-mega",
          "percent": 20
        },
        {
          "id": "sylveon",
          "percent": 20
        },
        {
          "id": "dragapult",
          "percent": 20
        },
        {
          "id": "sneasler",
          "percent": 20
        },
        {
          "id": "gardevoir-mega",
          "percent": 20
        },
        {
          "id": "milotic",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "archaludon",
      "usageRank": 38,
      "usagePercent": 3.289,
      "moveUsage": [
        {
          "id": "electro-shot",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 60
        },
        {
          "id": "flash-cannon",
          "percent": 60
        },
        {
          "id": "dragon-pulse",
          "percent": 60
        },
        {
          "id": "aura-sphere",
          "percent": 60
        },
        {
          "id": "draco-meteor",
          "percent": 40
        },
        {
          "id": "snarl",
          "percent": 20
        }
      ],
      "itemUsage": [
        {
          "id": "leftovers",
          "percent": 60
        },
        {
          "id": "assault-vest",
          "percent": 40
        }
      ],
      "abilityUsage": [
        {
          "id": "stamina",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "pelipper",
          "percent": 100
        },
        {
          "id": "regidrago",
          "percent": 40
        },
        {
          "id": "golisopod-mega",
          "percent": 40
        },
        {
          "id": "gardevoir-mega",
          "percent": 20
        },
        {
          "id": "talonflame",
          "percent": 20
        },
        {
          "id": "farigiraf",
          "percent": 20
        },
        {
          "id": "blastoise-mega",
          "percent": 20
        },
        {
          "id": "sableye",
          "percent": 20
        },
        {
          "id": "basculegion",
          "percent": 20
        },
        {
          "id": "floette-mega",
          "percent": 20
        },
        {
          "id": "heatran",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "pelipper",
      "usageRank": 39,
      "usagePercent": 3.289,
      "moveUsage": [
        {
          "id": "weather-ball",
          "percent": 100
        },
        {
          "id": "hurricane",
          "percent": 100
        },
        {
          "id": "wide-guard",
          "percent": 80
        },
        {
          "id": "tailwind",
          "percent": 80
        },
        {
          "id": "protect",
          "percent": 40
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 80
        },
        {
          "id": "sitrus-berry",
          "percent": 20
        }
      ],
      "abilityUsage": [
        {
          "id": "drizzle",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "archaludon",
          "percent": 100
        },
        {
          "id": "regidrago",
          "percent": 40
        },
        {
          "id": "golisopod-mega",
          "percent": 40
        },
        {
          "id": "gardevoir-mega",
          "percent": 20
        },
        {
          "id": "talonflame",
          "percent": 20
        },
        {
          "id": "farigiraf",
          "percent": 20
        },
        {
          "id": "blastoise-mega",
          "percent": 20
        },
        {
          "id": "sableye",
          "percent": 20
        },
        {
          "id": "basculegion",
          "percent": 20
        },
        {
          "id": "floette-mega",
          "percent": 20
        },
        {
          "id": "heatran",
          "percent": 20
        }
      ]
    },
    {
      "pokemonId": "latios",
      "usageRank": 40,
      "usagePercent": 2.632,
      "moveUsage": [
        {
          "id": "draco-meteor",
          "percent": 100
        },
        {
          "id": "luster-purge",
          "percent": 100
        },
        {
          "id": "aura-sphere",
          "percent": 75
        },
        {
          "id": "trick",
          "percent": 50
        },
        {
          "id": "tailwind",
          "percent": 50
        },
        {
          "id": "protect",
          "percent": 25
        }
      ],
      "itemUsage": [
        {
          "id": "choice-scarf",
          "percent": 75
        },
        {
          "id": "life-orb",
          "percent": 25
        }
      ],
      "abilityUsage": [
        {
          "id": "levitate",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "heatran",
          "percent": 50
        },
        {
          "id": "rillaboom",
          "percent": 50
        },
        {
          "id": "garchomp",
          "percent": 50
        },
        {
          "id": "floette-mega",
          "percent": 25
        },
        {
          "id": "farigiraf",
          "percent": 25
        },
        {
          "id": "aerodactyl",
          "percent": 25
        },
        {
          "id": "clefable-mega",
          "percent": 25
        },
        {
          "id": "blaziken",
          "percent": 25
        },
        {
          "id": "sinistcha",
          "percent": 25
        },
        {
          "id": "mamoswine",
          "percent": 25
        },
        {
          "id": "venusaur",
          "percent": 25
        },
        {
          "id": "charizard-mega-y",
          "percent": 25
        }
      ]
    },
    {
      "pokemonId": "glimmora",
      "usageRank": 41,
      "usagePercent": 2.632,
      "moveUsage": [
        {
          "id": "power-gem",
          "percent": 100
        },
        {
          "id": "spiky-shield",
          "percent": 100
        },
        {
          "id": "mortal-spin",
          "percent": 75
        },
        {
          "id": "sludge-bomb",
          "percent": 75
        },
        {
          "id": "earth-power",
          "percent": 50
        }
      ],
      "itemUsage": [
        {
          "id": "focus-sash",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "toxic-debris",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "dondozo",
          "percent": 75
        },
        {
          "id": "regidrago",
          "percent": 50
        },
        {
          "id": "whimsicott",
          "percent": 50
        },
        {
          "id": "tatsugiri",
          "percent": 25
        },
        {
          "id": "charizard-mega-y",
          "percent": 25
        },
        {
          "id": "gardevoir-mega",
          "percent": 25
        },
        {
          "id": "heatran-mega",
          "percent": 25
        },
        {
          "id": "pyroar-mega",
          "percent": 25
        },
        {
          "id": "sneasler",
          "percent": 25
        },
        {
          "id": "dragonite",
          "percent": 25
        }
      ]
    },
    {
      "pokemonId": "dragapult",
      "usageRank": 42,
      "usagePercent": 2.632,
      "moveUsage": [
        {
          "id": "u-turn",
          "percent": 100
        },
        {
          "id": "dragon-darts",
          "percent": 75
        },
        {
          "id": "phantom-force",
          "percent": 75
        },
        {
          "id": "breaking-swipe",
          "percent": 25
        },
        {
          "id": "steel-wing",
          "percent": 25
        },
        {
          "id": "draco-meteor",
          "percent": 25
        },
        {
          "id": "shadow-ball",
          "percent": 25
        },
        {
          "id": "hydro-pump",
          "percent": 25
        },
        {
          "id": "psychic-fangs",
          "percent": 25
        }
      ],
      "itemUsage": [
        {
          "id": "choice-band",
          "percent": 75
        },
        {
          "id": "choice-specs",
          "percent": 25
        }
      ],
      "abilityUsage": [
        {
          "id": "clear-body",
          "percent": 75
        },
        {
          "id": "infiltrator",
          "percent": 25
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 75
        },
        {
          "id": "raichu-mega-y",
          "percent": 50
        },
        {
          "id": "heatran",
          "percent": 50
        },
        {
          "id": "sneasler",
          "percent": 50
        },
        {
          "id": "heatran-mega",
          "percent": 25
        },
        {
          "id": "primarina",
          "percent": 25
        },
        {
          "id": "farigiraf",
          "percent": 25
        },
        {
          "id": "staraptor-mega",
          "percent": 25
        },
        {
          "id": "whimsicott",
          "percent": 25
        },
        {
          "id": "regieleki",
          "percent": 25
        },
        {
          "id": "froslass-mega",
          "percent": 25
        },
        {
          "id": "gardevoir-mega",
          "percent": 25
        }
      ]
    },
    {
      "pokemonId": "delphox-mega",
      "usageRank": 43,
      "usagePercent": 2.632,
      "moveUsage": [
        {
          "id": "psychic",
          "percent": 100
        },
        {
          "id": "heat-wave",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "nasty-plot",
          "percent": 75
        },
        {
          "id": "encore",
          "percent": 25
        }
      ],
      "itemUsage": [
        {
          "id": "delphoxite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "blaze",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "garchomp",
          "percent": 75
        },
        {
          "id": "sneasler",
          "percent": 50
        },
        {
          "id": "kingambit",
          "percent": 50
        },
        {
          "id": "rillaboom",
          "percent": 50
        },
        {
          "id": "salamence-mega",
          "percent": 25
        },
        {
          "id": "primarina",
          "percent": 25
        },
        {
          "id": "cobalion",
          "percent": 25
        },
        {
          "id": "grimmsnarl",
          "percent": 25
        },
        {
          "id": "incineroar",
          "percent": 25
        },
        {
          "id": "whimsicott",
          "percent": 25
        },
        {
          "id": "regidrago",
          "percent": 25
        }
      ]
    },
    {
      "pokemonId": "cobalion",
      "usageRank": 44,
      "usagePercent": 2.632,
      "moveUsage": [
        {
          "id": "body-press",
          "percent": 75
        },
        {
          "id": "protect",
          "percent": 75
        },
        {
          "id": "iron-defense",
          "percent": 75
        },
        {
          "id": "heavy-slam",
          "percent": 50
        },
        {
          "id": "quick-guard",
          "percent": 25
        },
        {
          "id": "iron-head",
          "percent": 25
        },
        {
          "id": "close-combat",
          "percent": 25
        },
        {
          "id": "stone-edge",
          "percent": 25
        },
        {
          "id": "megahorn",
          "percent": 25
        }
      ],
      "itemUsage": [
        {
          "id": "grassy-seed",
          "percent": 75
        },
        {
          "id": "choice-band",
          "percent": 25
        }
      ],
      "abilityUsage": [
        {
          "id": "justified",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 75
        },
        {
          "id": "incineroar",
          "percent": 50
        },
        {
          "id": "delphox-mega",
          "percent": 25
        },
        {
          "id": "grimmsnarl",
          "percent": 25
        },
        {
          "id": "heatran",
          "percent": 25
        },
        {
          "id": "gengar-mega",
          "percent": 25
        },
        {
          "id": "latias",
          "percent": 25
        },
        {
          "id": "regidrago",
          "percent": 25
        },
        {
          "id": "whimsicott",
          "percent": 25
        },
        {
          "id": "pelipper",
          "percent": 25
        }
      ]
    },
    {
      "pokemonId": "torkoal",
      "usageRank": 45,
      "usagePercent": 2.632,
      "moveUsage": [
        {
          "id": "eruption",
          "percent": 100
        },
        {
          "id": "earth-power",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 75
        },
        {
          "id": "heat-wave",
          "percent": 50
        },
        {
          "id": "weather-ball",
          "percent": 50
        },
        {
          "id": "helping-hand",
          "percent": 25
        }
      ],
      "itemUsage": [
        {
          "id": "charcoal",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "drought",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "farigiraf",
          "percent": 100
        },
        {
          "id": "rillaboom",
          "percent": 100
        },
        {
          "id": "primarina",
          "percent": 50
        },
        {
          "id": "camerupt-mega",
          "percent": 50
        },
        {
          "id": "staraptor-mega",
          "percent": 25
        },
        {
          "id": "heatran-mega",
          "percent": 25
        },
        {
          "id": "conkeldurr",
          "percent": 25
        },
        {
          "id": "sylveon",
          "percent": 25
        },
        {
          "id": "annihilape",
          "percent": 25
        },
        {
          "id": "houndoom-mega",
          "percent": 25
        },
        {
          "id": "garchomp",
          "percent": 25
        },
        {
          "id": "mawile-mega",
          "percent": 25
        }
      ]
    },
    {
      "pokemonId": "clefable",
      "usageRank": 46,
      "usagePercent": 1.974,
      "moveUsage": [
        {
          "id": "follow-me",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "moonblast",
          "percent": 100
        },
        {
          "id": "helping-hand",
          "percent": 66.667
        },
        {
          "id": "ice-beam",
          "percent": 33.333
        }
      ],
      "itemUsage": [
        {
          "id": "rocky-helmet",
          "percent": 66.667
        },
        {
          "id": "babiri-berry",
          "percent": 33.333
        }
      ],
      "abilityUsage": [
        {
          "id": "unaware",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 100
        },
        {
          "id": "kingambit",
          "percent": 66.667
        },
        {
          "id": "incineroar",
          "percent": 66.667
        },
        {
          "id": "basculegion",
          "percent": 33.333
        },
        {
          "id": "raichu-mega-y",
          "percent": 33.333
        },
        {
          "id": "gengar-mega",
          "percent": 33.333
        },
        {
          "id": "sneasler",
          "percent": 33.333
        },
        {
          "id": "charizard-mega-y",
          "percent": 33.333
        },
        {
          "id": "floette-mega",
          "percent": 33.333
        },
        {
          "id": "garchomp",
          "percent": 33.333
        },
        {
          "id": "farigiraf",
          "percent": 33.333
        }
      ]
    },
    {
      "pokemonId": "metagross-mega",
      "usageRank": 47,
      "usagePercent": 1.974,
      "moveUsage": [
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "psychic-fangs",
          "percent": 100
        },
        {
          "id": "stomping-tantrum",
          "percent": 66.667
        },
        {
          "id": "iron-head",
          "percent": 66.667
        },
        {
          "id": "steel-roller",
          "percent": 33.333
        },
        {
          "id": "earthquake",
          "percent": 33.333
        }
      ],
      "itemUsage": [
        {
          "id": "metagrossite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "clear-body",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "regidrago",
          "percent": 66.667
        },
        {
          "id": "whimsicott",
          "percent": 66.667
        },
        {
          "id": "dondozo",
          "percent": 33.333
        },
        {
          "id": "regieleki",
          "percent": 33.333
        },
        {
          "id": "dragonite",
          "percent": 33.333
        },
        {
          "id": "gallade",
          "percent": 33.333
        },
        {
          "id": "incineroar",
          "percent": 33.333
        },
        {
          "id": "raichu-mega-y",
          "percent": 33.333
        },
        {
          "id": "heatran-mega",
          "percent": 33.333
        },
        {
          "id": "farigiraf",
          "percent": 33.333
        }
      ]
    },
    {
      "pokemonId": "meganium-mega",
      "usageRank": 48,
      "usagePercent": 1.974,
      "moveUsage": [
        {
          "id": "solar-beam",
          "percent": 100
        },
        {
          "id": "weather-ball",
          "percent": 100
        },
        {
          "id": "protect",
          "percent": 100
        },
        {
          "id": "dazzling-gleam",
          "percent": 66.667
        },
        {
          "id": "earth-power",
          "percent": 33.333
        }
      ],
      "itemUsage": [
        {
          "id": "meganiumite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "leaf-guard",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "sneasler",
          "percent": 66.667
        },
        {
          "id": "latias-mega",
          "percent": 33.333
        },
        {
          "id": "basculegion",
          "percent": 33.333
        },
        {
          "id": "kingambit",
          "percent": 33.333
        },
        {
          "id": "regieleki",
          "percent": 33.333
        },
        {
          "id": "tyranitar",
          "percent": 33.333
        },
        {
          "id": "excadrill",
          "percent": 33.333
        },
        {
          "id": "salamence-mega",
          "percent": 33.333
        },
        {
          "id": "incineroar",
          "percent": 33.333
        },
        {
          "id": "heatran-mega",
          "percent": 33.333
        },
        {
          "id": "garchomp",
          "percent": 33.333
        }
      ]
    },
    {
      "pokemonId": "sceptile-mega",
      "usageRank": 49,
      "usagePercent": 1.974,
      "moveUsage": [
        {
          "id": "leaf-storm",
          "percent": 100
        },
        {
          "id": "dragon-pulse",
          "percent": 100
        },
        {
          "id": "earth-power",
          "percent": 100
        },
        {
          "id": "detect",
          "percent": 100
        }
      ],
      "itemUsage": [
        {
          "id": "sceptilite",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "overgrow",
          "percent": 33.333
        },
        {
          "id": "lightning-rod",
          "percent": 33.333
        }
      ],
      "teammateUsage": [
        {
          "id": "rillaboom",
          "percent": 100
        },
        {
          "id": "heatran",
          "percent": 100
        },
        {
          "id": "primarina",
          "percent": 66.667
        },
        {
          "id": "aerodactyl",
          "percent": 66.667
        },
        {
          "id": "gengar-mega",
          "percent": 66.667
        },
        {
          "id": "milotic",
          "percent": 33.333
        },
        {
          "id": "sneasler",
          "percent": 33.333
        },
        {
          "id": "froslass-mega",
          "percent": 33.333
        }
      ]
    },
    {
      "pokemonId": "tyranitar",
      "usageRank": 50,
      "usagePercent": 1.974,
      "moveUsage": [
        {
          "id": "low-kick",
          "percent": 100
        },
        {
          "id": "rock-slide",
          "percent": 100
        },
        {
          "id": "knock-off",
          "percent": 100
        },
        {
          "id": "ice-punch",
          "percent": 66.667
        },
        {
          "id": "dragon-tail",
          "percent": 33.333
        }
      ],
      "itemUsage": [
        {
          "id": "assault-vest",
          "percent": 100
        }
      ],
      "abilityUsage": [
        {
          "id": "sand-stream",
          "percent": 100
        }
      ],
      "teammateUsage": [
        {
          "id": "excadrill",
          "percent": 66.667
        },
        {
          "id": "regieleki",
          "percent": 66.667
        },
        {
          "id": "salamence-mega",
          "percent": 66.667
        },
        {
          "id": "latias-mega",
          "percent": 33.333
        },
        {
          "id": "raichu-mega-x",
          "percent": 33.333
        },
        {
          "id": "primarina",
          "percent": 33.333
        },
        {
          "id": "meganium-mega",
          "percent": 33.333
        },
        {
          "id": "incineroar",
          "percent": 33.333
        },
        {
          "id": "gliscor",
          "percent": 33.333
        },
        {
          "id": "heatran-mega",
          "percent": 33.333
        },
        {
          "id": "rillaboom",
          "percent": 33.333
        },
        {
          "id": "milotic",
          "percent": 33.333
        }
      ]
    }
  ],
  "publishedTeams": [
    {
      "player": "Shishio_Ax",
      "record": "11-1",
      "pokemonIds": [
        "raichu-mega-y",
        "salamence-mega",
        "rillaboom",
        "heatran",
        "sneasler",
        "basculegion"
      ]
    },
    {
      "player": "salt_water123",
      "record": "11-1",
      "pokemonIds": [
        "whimsicott",
        "regidrago",
        "gholdengo",
        "sneasler",
        "charizard-mega-y",
        "rillaboom"
      ]
    },
    {
      "player": "EgoDeath",
      "record": "9-2",
      "pokemonIds": [
        "basculegion",
        "kingambit",
        "rillaboom",
        "clefable",
        "raichu-mega-y",
        "incineroar"
      ]
    },
    {
      "player": "Thegame",
      "record": "8-3",
      "pokemonIds": [
        "froslass-mega",
        "heatran",
        "sneasler",
        "rillaboom",
        "basculegion",
        "sylveon"
      ]
    },
    {
      "player": "shaikhvgc786",
      "record": "9-1",
      "pokemonIds": [
        "gengar-mega",
        "incineroar",
        "rillaboom",
        "sneasler",
        "kingambit",
        "clefable"
      ]
    },
    {
      "player": "Mariosr",
      "record": "8-2",
      "pokemonIds": [
        "latios",
        "heatran",
        "rillaboom",
        "floette-mega",
        "farigiraf",
        "aerodactyl"
      ]
    },
    {
      "player": "HeatranVGC",
      "record": "8-2",
      "pokemonIds": [
        "staraptor-mega",
        "heatran",
        "rillaboom",
        "raichu-mega-y",
        "farigiraf",
        "sylveon"
      ]
    },
    {
      "player": "MatRodny",
      "record": "7-3",
      "pokemonIds": [
        "dondozo",
        "metagross-mega",
        "regieleki",
        "dragonite"
      ]
    },
    {
      "player": "PokeWarrior",
      "record": "8-1",
      "pokemonIds": [
        "froslass-mega",
        "latias-mega",
        "regieleki",
        "sneasler",
        "heatran",
        "rillaboom"
      ]
    },
    {
      "player": "MichaelderBeste",
      "record": "7-2",
      "pokemonIds": [
        "latias-mega",
        "basculegion",
        "kingambit",
        "sneasler",
        "meganium-mega"
      ]
    },
    {
      "player": "Magic_rana",
      "record": "6-3",
      "pokemonIds": [
        "dondozo",
        "tatsugiri",
        "glimmora",
        "charizard-mega-y",
        "gardevoir-mega"
      ]
    },
    {
      "player": "ElectricKing",
      "record": "6-3",
      "pokemonIds": [
        "heatran-mega",
        "regieleki",
        "rillaboom",
        "basculegion",
        "whimsicott"
      ]
    },
    {
      "player": "Gonsute",
      "record": "6-3",
      "pokemonIds": [
        "raichu-mega-y",
        "heatran-mega",
        "rillaboom",
        "primarina",
        "dragapult",
        "farigiraf"
      ]
    },
    {
      "player": "enrivgc",
      "record": "6-3",
      "pokemonIds": [
        "latias",
        "glimmora-mega",
        "incineroar",
        "rillaboom",
        "floette-mega",
        "milotic"
      ]
    },
    {
      "player": "Soraxjm",
      "record": "6-3",
      "pokemonIds": [
        "regieleki",
        "sneasler",
        "kingambit",
        "rillaboom",
        "heatran",
        "froslass-mega"
      ]
    },
    {
      "player": "PorigonG",
      "record": "6-3",
      "pokemonIds": [
        "zangoose",
        "farigiraf",
        "raichu-mega-y",
        "kingambit",
        "rillaboom",
        "camerupt-mega"
      ]
    },
    {
      "player": "J_P",
      "record": "6-2",
      "pokemonIds": [
        "regidrago",
        "gardevoir-mega",
        "sneasler",
        "talonflame",
        "basculegion"
      ]
    },
    {
      "player": "Erizabeth",
      "record": "6-2",
      "pokemonIds": [
        "gengar-mega",
        "kommo-o",
        "incineroar",
        "primarina",
        "rillaboom",
        "raichu-mega-y"
      ]
    },
    {
      "player": "DreamPrince",
      "record": "6-2",
      "pokemonIds": [
        "sneasler",
        "froslass-mega",
        "goodra",
        "incineroar",
        "primarina",
        "rillaboom"
      ]
    },
    {
      "player": "Undercover",
      "record": "6-2",
      "pokemonIds": [
        "froslass-mega",
        "latias-mega",
        "regieleki",
        "rillaboom",
        "sneasler",
        "heatran"
      ]
    },
    {
      "player": "MrBurger17",
      "record": "6-2",
      "pokemonIds": [
        "salamence-mega",
        "garchomp",
        "primarina",
        "sneasler",
        "kingambit",
        "delphox-mega"
      ]
    },
    {
      "player": "Tachyon112358",
      "record": "6-2",
      "pokemonIds": [
        "salamence-mega",
        "raichu-mega-y",
        "rillaboom",
        "primarina",
        "sneasler",
        "heatran"
      ]
    },
    {
      "player": "Mongoos19",
      "record": "6-2",
      "pokemonIds": [
        "heatran-mega",
        "whimsicott",
        "regidrago",
        "farigiraf",
        "araquanid",
        "froslass-mega"
      ]
    },
    {
      "player": "Blakdragon202",
      "record": "5-3",
      "pokemonIds": [
        "regidrago",
        "whimsicott",
        "kingambit",
        "basculegion",
        "sneasler",
        "charizard-mega-y"
      ]
    },
    {
      "player": "ItsSushiii",
      "record": "5-3",
      "pokemonIds": [
        "farigiraf",
        "sylveon",
        "tyranitar-mega",
        "excadrill",
        "charizard-mega-y"
      ]
    },
    {
      "player": "Cowboy_Lee",
      "record": "5-3",
      "pokemonIds": [
        "salamence-mega",
        "froslass-mega",
        "heatran",
        "rillaboom",
        "regieleki",
        "sneasler"
      ]
    },
    {
      "player": "Noah S",
      "record": "5-3",
      "pokemonIds": [
        "dragapult",
        "staraptor-mega",
        "raichu-mega-y",
        "heatran",
        "whimsicott",
        "rillaboom"
      ]
    },
    {
      "player": "Vailurie",
      "record": "5-3",
      "pokemonIds": [
        "salamence-mega",
        "sneasler",
        "heatran",
        "raichu-mega-y",
        "rillaboom",
        "basculegion"
      ]
    },
    {
      "player": "Zentaque",
      "record": "5-3",
      "pokemonIds": [
        "delphox-mega",
        "cobalion",
        "rillaboom",
        "grimmsnarl",
        "incineroar"
      ]
    },
    {
      "player": "Devndapplin",
      "record": "5-3",
      "pokemonIds": [
        "venusaur-mega",
        "basculegion",
        "gardevoir",
        "heatran",
        "regieleki"
      ]
    },
    {
      "player": "darxzy",
      "record": "5-3",
      "pokemonIds": [
        "heatran",
        "sneasler",
        "froslass-mega",
        "basculegion",
        "rillaboom",
        "regieleki"
      ]
    },
    {
      "player": "Quiijii",
      "record": "5-3",
      "pokemonIds": [
        "regidrago",
        "gholdengo",
        "charizard-mega-y",
        "whimsicott",
        "rillaboom",
        "sneasler"
      ]
    },
    {
      "player": "TheTired",
      "record": "4-3",
      "pokemonIds": [
        "regidrago",
        "rillaboom",
        "charizard-mega-y",
        "whimsicott",
        "gholdengo",
        "sneasler"
      ]
    },
    {
      "player": "Alanbrito",
      "record": "4-3",
      "pokemonIds": [
        "tyranitar-mega",
        "excadrill",
        "latias",
        "staraptor-mega",
        "sinistcha",
        "milotic"
      ]
    },
    {
      "player": "Gabriel Mendoza",
      "record": "4-3",
      "pokemonIds": [
        "primarina",
        "raichu-mega-y",
        "salamence-mega",
        "rillaboom",
        "sneasler",
        "heatran"
      ]
    },
    {
      "player": "CooperKid",
      "record": "4-3",
      "pokemonIds": [
        "tyranitar-mega",
        "excadrill",
        "staraptor-mega",
        "whimsicott",
        "gholdengo",
        "latias"
      ]
    },
    {
      "player": "GareX26",
      "record": "4-3",
      "pokemonIds": [
        "regidrago",
        "whimsicott",
        "sneasler",
        "froslass-mega",
        "heatran"
      ]
    },
    {
      "player": "clutcheye_3",
      "record": "4-3",
      "pokemonIds": [
        "salamence-mega",
        "raichu-mega-y",
        "sneasler",
        "rillaboom",
        "primarina",
        "heatran"
      ]
    },
    {
      "player": "Starboy Kaze",
      "record": "4-3",
      "pokemonIds": [
        "heatran",
        "rillaboom",
        "sneasler",
        "basculegion",
        "raichu-mega-y",
        "floette-mega"
      ]
    },
    {
      "player": "SolraK",
      "record": "4-3",
      "pokemonIds": [
        "froslass-mega",
        "heatran",
        "rillaboom",
        "regieleki",
        "corviknight",
        "garchomp"
      ]
    },
    {
      "player": "Blossum",
      "record": "4-3",
      "pokemonIds": [
        "charizard-mega-y",
        "excadrill-mega",
        "sneasler",
        "whimsicott",
        "regidrago",
        "basculegion"
      ]
    },
    {
      "player": "Novacast",
      "record": "4-3",
      "pokemonIds": [
        "golisopod-mega",
        "farigiraf",
        "heatran",
        "rillaboom",
        "salamence-mega",
        "sylveon"
      ]
    },
    {
      "player": "Bijo",
      "record": "4-3",
      "pokemonIds": [
        "charizard-mega-y",
        "sneasler",
        "froslass-mega",
        "rillaboom",
        "aerodactyl",
        "garchomp"
      ]
    },
    {
      "player": "YamhVGC",
      "record": "3-3",
      "pokemonIds": [
        "regieleki",
        "froslass-mega",
        "sneasler",
        "rillaboom",
        "heatran",
        "dragapult"
      ]
    },
    {
      "player": "beright",
      "record": "3-3",
      "pokemonIds": [
        "charizard-mega-y",
        "floette-mega",
        "clefable",
        "garchomp",
        "rillaboom",
        "farigiraf"
      ]
    },
    {
      "player": "Argavieso25",
      "record": "3-3",
      "pokemonIds": [
        "heatran",
        "salamence-mega",
        "primarina",
        "sneasler",
        "raichu-mega-y",
        "rillaboom"
      ]
    },
    {
      "player": "KatuaGZ",
      "record": "3-3",
      "pokemonIds": [
        "incineroar",
        "rillaboom",
        "floette-mega",
        "regirock",
        "sneasler",
        "raichu-mega-y"
      ]
    },
    {
      "player": "TheEmilyRose",
      "record": "3-3",
      "pokemonIds": [
        "heatran",
        "sneasler",
        "rillaboom",
        "primarina",
        "salamence-mega",
        "raichu-mega-y"
      ]
    },
    {
      "player": "Rik_VGC",
      "record": "3-3",
      "pokemonIds": [
        "regidrago",
        "raichu-mega-y",
        "gholdengo",
        "sneasler",
        "whimsicott",
        "rillaboom"
      ]
    },
    {
      "player": "Tricki",
      "record": "3-3",
      "pokemonIds": [
        "metagross-mega",
        "regidrago",
        "whimsicott",
        "gallade",
        "incineroar",
        "raichu-mega-y"
      ]
    }
  ]
};
