import { fetchProfileReadme } from "@/app/lib/fetchProfileReadme";
import { fetchRepos } from "@/app/lib/fetchRepo";
import { filterRepos } from "@/app/lib/filterRepos";
import { enrichRepos } from "@/app/lib/enrichRepos";
import { generateRecommendations } from "@/app/lib/openai/generateRecommendations";
import { rankRepos } from "@/app/lib/openai/rankRepos";
import { EnrichedRepo } from "@/app/types/github";
import { AnalysisResult } from "@/app/types";
import { AnalysisEvent, AnalysisStage } from "@/app/types/analysis";

export const runtime = "nodejs";

const encoder = new TextEncoder();
const MAX_SELECTED_REPOSITORIES = 5;

function formatEvent(event: AnalysisEvent) {
  return encoder.encode(`data: ${JSON.stringify(event)}\n\n`);
}

function toAnalysisResult(recommendation: Awaited<ReturnType<typeof generateRecommendations>>): AnalysisResult {
  return {
    ...recommendation,
    projects: recommendation.projects.map((project) => ({
      ...project,
      keyMetrics: project.keySkills,
    })),
  };
}

function isValidResult(result: AnalysisResult): boolean {
  return (
    typeof result.verdict === "string" &&
    Number.isFinite(result.roleRelevancePercentage) &&
    typeof result.summary === "string" &&
    Array.isArray(result.skillGroupings) &&
    Array.isArray(result.projects) &&
    result.projects.every(
      (project) =>
        typeof project.name === "string" &&
        typeof project.url === "string" &&
        Number.isFinite(project.matchScore) &&
        typeof project.whyItMatters === "string" &&
        Array.isArray(project.cvBullets) &&
        Array.isArray(project.keyMetrics),
    )
  );
}

function publicError(error: unknown): string {
  if (error instanceof Error && error.message.includes("Missing")) {
    return "The analysis service is temporarily unavailable. Please try again later.";
  }

  return "Unable to complete repository analysis. Please verify the profile and try again.";
}

export async function POST(request: Request) {
  let input: { username?: unknown; jobDescription?: unknown };

  try {
    input = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const username = typeof input.username === "string" ? input.username.trim() : "";
  const jobDescription = typeof input.jobDescription === "string" ? input.jobDescription.trim() : "";

  if (!username || !jobDescription) {
    return Response.json(
      { error: "Username and job description are required." },
      { status: 400 },
    );
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let activeStage: AnalysisStage | undefined;
      let closed = false;

      const send = (event: AnalysisEvent) => {
        if (!closed && !request.signal.aborted) {
          controller.enqueue(formatEvent(event));
        }
      };

      const ensureConnected = () => {
        if (request.signal.aborted) {
          throw new Error("Client disconnected");
        }
      };

      const startStage = (stage: AnalysisStage, message: string) => {
        ensureConnected();
        activeStage = stage;
        send({ type: "stage_started", stage, message });
      };

      try {
        startStage("collecting", "Collecting GitHub repository signals...");
        const [repositories, profileReadme] = await Promise.all([
          fetchRepos(username),
          fetchProfileReadme(username, 3000),
        ]);
        ensureConnected();
        send({
          type: "stage_completed",
          stage: "collecting",
          message: "Repository discovery completed.",
          metadata: { repositoriesFound: repositories.length },
        });

        startStage("evaluating", "Evaluating repository evidence...");
        const candidates = filterRepos(repositories);
        const enrichedRepositories = await enrichRepos(username, candidates, 4);
        ensureConnected();
        send({
          type: "stage_completed",
          stage: "evaluating",
          message: "Repository evidence evaluated.",
          metadata: { repositoriesEvaluated: enrichedRepositories.length },
        });

        if (enrichedRepositories.length === 0) {
          throw new Error("No suitable repositories");
        }

        startStage("ranking", "Ranking work against the role requirements...");
        const rankedRepositories = await rankRepos(jobDescription, enrichedRepositories);
        const repositoriesByName = new Map(
          enrichedRepositories.map((repository) => [repository.name, repository]),
        );
        const selectedRepositories: EnrichedRepo[] = rankedRepositories
          .map((rankedRepository) => repositoriesByName.get(rankedRepository.name))
          .filter((repository): repository is EnrichedRepo => Boolean(repository))
          .slice(0, MAX_SELECTED_REPOSITORIES);

        if (selectedRepositories.length === 0) {
          throw new Error("No ranked repositories matched evaluated evidence");
        }

        ensureConnected();
        send({
          type: "stage_completed",
          stage: "ranking",
          message: "Relevant repository evidence ranked.",
          metadata: {
            repositoriesRanked: rankedRepositories.length,
            repositoriesSelected: selectedRepositories.length,
          },
        });

        startStage("drafting", "Drafting your assessment...");
        const recommendation = await generateRecommendations(
          jobDescription,
          profileReadme,
          selectedRepositories,
        );
        const result = toAnalysisResult(recommendation);

        if (!isValidResult(result)) {
          throw new Error("Invalid recommendation response");
        }

        ensureConnected();
        send({
          type: "stage_completed",
          stage: "drafting",
          message: "Assessment drafted.",
        });
        send({ type: "analysis_completed", result });
      } catch (error) {
        if (!request.signal.aborted) {
          console.error("Analysis pipeline failed", { stage: activeStage, error });
          send({ type: "analysis_failed", stage: activeStage, message: publicError(error) });
        }
      } finally {
        closed = true;
        controller.close();
      }
    },
    cancel() {
      // The request signal guards transitions after a client cancels the stream.
    },
  });

  return new Response(stream, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}
