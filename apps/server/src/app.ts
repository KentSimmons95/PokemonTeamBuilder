import type Anthropic from "@anthropic-ai/sdk";
import cors from "@fastify/cors";
import { POKEMON_FIXTURE, REGULATION_FIXTURE } from "@pokemon-champions/data";
import { BattleRecordSchema, TeamSchema } from "@pokemon-champions/schemas";
import Fastify, { type FastifyInstance } from "fastify";
import {
  type ZodTypeProvider,
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import { z } from "zod";
import { runAgentTurn } from "./ai/agent.js";

export interface BuildAppOptions {
  anthropicClient: Anthropic;
  logger?: boolean;
  // Gates POST /api/chat behind a static bearer token the mobile client
  // also hardcodes (apps/mobile/src/constants/backendConfig.ts). Undefined
  // leaves the route open - used by existing tests that don't exercise
  // auth at all, and matches the app's pre-auth behavior. This is not real
  // user authentication (no accounts, nothing per-user) - it just raises
  // the bar above "anyone who has the public tunnel URL" while the Claude
  // API usage it gates is a single developer's own credits.
  sharedSecret?: string;
}

export function buildApp({ anthropicClient, logger = true, sharedSecret }: BuildAppOptions): FastifyInstance {
  const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();

  // Reflects any request origin - the mobile client's web build runs from
  // whatever port Expo's dev server picks, and this is a single-developer
  // POC tunnel with no cookie/credential-based auth to protect, so there's
  // no fixed origin list to allowlist against.
  app.register(cors, { origin: true });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  if (sharedSecret) {
    app.addHook("onRequest", async (request, reply) => {
      if (request.routeOptions.url !== "/api/chat") return;
      const header = request.headers.authorization;
      if (header !== `Bearer ${sharedSecret}`) {
        reply.code(401).send({ error: "Unauthorized" });
      }
    });
  }

  app.get(
    "/health",
    {
      schema: {
        response: {
          200: z.object({
            status: z.literal("ok"),
            loadedPokemonCount: z.number(),
            loadedRegulations: z.array(z.string()),
          }),
        },
      },
    },
    async () => ({
      status: "ok" as const,
      loadedPokemonCount: POKEMON_FIXTURE.length,
      loadedRegulations: REGULATION_FIXTURE.map((regulation) => regulation.id),
    }),
  );

  app.post(
    "/api/chat",
    {
      schema: {
        body: z.object({
          team: TeamSchema,
          message: z.string().min(1),
          battleRecords: z.array(BattleRecordSchema).default([]),
        }),
        response: {
          200: z.object({
            reply: z.string(),
            toolCalls: z.array(z.object({ name: z.string(), input: z.unknown(), result: z.unknown() })),
          }),
        },
      },
    },
    async (request) => {
      const { team, message, battleRecords } = request.body;
      return runAgentTurn(anthropicClient, team, message, battleRecords);
    },
  );

  return app;
}
