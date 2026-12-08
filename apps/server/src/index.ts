import { createServer } from "node:http";
import { POKEMON_FIXTURE, REGULATION_FIXTURE } from "@pokemon-champions/data";
import { validateStatAllocation } from "@pokemon-champions/rules-engine";

// Placeholder entrypoint only. The real server will expose typed AI
// tool-calling handlers (GetTeam, ValidateTeam, CalculateDamage, ...) backed
// by @pokemon-champions/rules-engine and @pokemon-champions/data. HTTP
// framework and AI provider wiring are deliberately not chosen yet.

const port = process.env.PORT ?? 3000;

const server = createServer((_req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      status: "ok",
      // Proves the server can resolve and call into the shared workspace
      // packages, not just typecheck against them.
      loadedPokemonCount: POKEMON_FIXTURE.length,
      loadedRegulations: REGULATION_FIXTURE.map((r) => r.id),
      sampleStatAllocationCheck: validateStatAllocation({
        hp: 32,
        attack: 32,
        defense: 2,
        specialAttack: 0,
        specialDefense: 0,
        speed: 0,
      }),
    }),
  );
});

server.listen(port, () => {
  console.log(`server placeholder listening on port ${port}`);
});
