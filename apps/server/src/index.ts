import Anthropic from "@anthropic-ai/sdk";
import "dotenv/config";
import { buildApp } from "./app.js";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error(
    "ANTHROPIC_API_KEY is not set. Copy .env.example to .env and fill in a key from https://console.anthropic.com/.",
  );
  process.exit(1);
}

const port = Number(process.env.PORT ?? 3000);

const app = buildApp({ anthropicClient: new Anthropic() });

app.listen({ port }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
});
