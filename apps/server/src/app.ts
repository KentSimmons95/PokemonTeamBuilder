import type Anthropic from "@anthropic-ai/sdk";
import { POKEMON_FIXTURE, REGULATION_FIXTURE } from "@pokemon-champions/data";
import { TeamSchema } from "@pokemon-champions/schemas";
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
}

export function buildApp({ anthropicClient, logger = true }: BuildAppOptions): FastifyInstance {
  const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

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
        }),
        response: {
          200: z.object({
            reply: z.string(),
            toolCalls: z.array(z.object({ name: z.string(), input: z.unknown() })),
          }),
        },
      },
    },
    async (request) => {
      const { team, message } = request.body;
      return runAgentTurn(anthropicClient, team, message);
    },
  );

  return app;
}
