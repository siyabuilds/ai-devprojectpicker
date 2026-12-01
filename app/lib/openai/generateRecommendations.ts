import { EnrichedRepo } from "../../types/github";
import { Recommendation } from "../../types/recommendation";

import { getOpenAIClient, getOpenAIModel } from "./client";

import { recommendationSchema } from "./schemas";

import { recommendationSystemPrompt } from "./prompts/recommendationPrompt";

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isRecommendation(value: unknown): value is Recommendation {
    if (!value || typeof value !== "object") {
        return false;
    }

    const recommendation = value as Record<string, unknown>;
    const validVerdicts = new Set([
        "Strong Fit for This Role",
        "Decent, but needs improvement",
        "Weak match — likely to struggle getting interviews",
    ]);

    return (
        typeof recommendation.verdict === "string" &&
        validVerdicts.has(recommendation.verdict) &&
        typeof recommendation.roleRelevancePercentage === "number" &&
        typeof recommendation.summary === "string" &&
        Array.isArray(recommendation.skillGroupings) &&
        recommendation.skillGroupings.every(
            (group) =>
                Boolean(group) &&
                typeof group === "object" &&
                typeof (group as Record<string, unknown>).category === "string" &&
                isStringArray((group as Record<string, unknown>).skills),
        ) &&
        Array.isArray(recommendation.projects) &&
        recommendation.projects.every(
            (project) =>
                Boolean(project) &&
                typeof project === "object" &&
                typeof (project as Record<string, unknown>).name === "string" &&
                typeof (project as Record<string, unknown>).url === "string" &&
                typeof (project as Record<string, unknown>).matchScore === "number" &&
                typeof (project as Record<string, unknown>).whyItMatters === "string" &&
                isStringArray((project as Record<string, unknown>).cvBullets) &&
                isStringArray((project as Record<string, unknown>).keySkills),
        )
    );
}

export async function generateRecommendations(
    jobDescription: string,
    profileReadme: string,
    repositories: EnrichedRepo[],
): Promise<Recommendation> {
    const openai = getOpenAIClient();

    const response = await openai.responses.create({
        model: getOpenAIModel(),

        reasoning: {
            effort: "high",
        },

        instructions: recommendationSystemPrompt,

        input: [
            {
                role: "user",
                content: JSON.stringify({
                    jobDescription,
                    profileReadme,
                    repositories,
                }),
            },
        ],

        text: {
            format: {
                type: "json_schema",
                ...recommendationSchema,
            },
        },
    });

    if (!response.output_text) {
        throw new Error(
            "No recommendation response received from OpenAI",
        );
    }

    const recommendation: unknown = JSON.parse(response.output_text);

    if (!isRecommendation(recommendation)) {
        throw new Error("OpenAI returned an invalid recommendation response");
    }

    return recommendation;
}