import Anthropic from "@anthropic-ai/sdk";
import "dotenv/config";
import { buildApp } from "./app.js";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error(
    "ANTHROPIC_API_KEY is not set. Copy .env.example to .env and fill in a key from https://console.anthropic.com/.",
  );
  process.exit(1);
}

if (!process.env.ASSISTANT_SHARED_SECRET) {
  console.error(
    "ASSISTANT_SHARED_SECRET is not set. This gates POST /api/chat - required since this server is reachable over a public tunnel. Generate one (e.g. `node -e \"console.log(require('crypto').randomBytes(24).toString('base64url'))\"`) and set it in .env and in apps/mobile/src/constants/backendConfig.ts.",
  );
  process.exit(1);
}

const port = Number(process.env.PORT ?? 3000);

const app = buildApp({ anthropicClient: new Anthropic(), sharedSecret: process.env.ASSISTANT_SHARED_SECRET });

app.listen({ port, host: "0.0.0.0" }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
});
