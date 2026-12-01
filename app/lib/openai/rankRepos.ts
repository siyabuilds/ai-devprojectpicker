import { EnrichedRepo, LightweightRepo } from "../../types/github";
import { RankedRepo } from "../../types/recommendation";
import { getOpenAIClient, getOpenAIModel } from "./client";
import { rankReposSchema } from "./schemas";
import { rankReposSystemPrompt } from "./prompts/rankReposPrompt";

export async function rankRepos(
  jobDescription: string,
  repositories: Array<LightweightRepo | EnrichedRepo>,
): Promise<RankedRepo[]> {
  const openai = getOpenAIClient();

  const response = await openai.responses.create({
    model: getOpenAIModel(),

    reasoning: {
      effort: "medium",
    },

    instructions: rankReposSystemPrompt,

    input: [
      {
        role: "user",
        content: JSON.stringify({
          jobDescription,
          repositories,
        }),
      },
    ],

    text: {
      format: {
        type: "json_schema",
        ...rankReposSchema,
      },
    },
  });

  if (!response.output_text) {
    throw new Error("No response from OpenAI");
  }

  const output = JSON.parse(response.output_text) as {
    repositories: RankedRepo[];
  };

  return output.repositories.sort(
    (a: RankedRepo, b: RankedRepo) => b.relevanceScore - a.relevanceScore,
  );
}
