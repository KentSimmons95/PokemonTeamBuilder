import { createServer } from "node:http";
import { SCHEMAS_PACKAGE_VERSION } from "@pokemon-champions/schemas";
import { RULES_ENGINE_PACKAGE_VERSION } from "@pokemon-champions/rules-engine";
import { DATA_PACKAGE_VERSION } from "@pokemon-champions/data";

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
      packages: {
        schemas: SCHEMAS_PACKAGE_VERSION,
        rulesEngine: RULES_ENGINE_PACKAGE_VERSION,
        data: DATA_PACKAGE_VERSION,
      },
    }),
  );
});

server.listen(port, () => {
  console.log(`server placeholder listening on port ${port}`);
});
