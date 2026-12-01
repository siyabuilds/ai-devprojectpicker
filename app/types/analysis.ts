import { AnalysisResult } from "./index";

export const analysisStages = [
  "collecting",
  "evaluating",
  "ranking",
  "drafting",
] as const;

export type AnalysisStage = (typeof analysisStages)[number];

export type StageMetadata = {
  repositoriesFound?: number;
  repositoriesEvaluated?: number;
  repositoriesRanked?: number;
  repositoriesSelected?: number;
};

export type StageStatus = "pending" | "active" | "completed" | "failed";

export type StageState = Record<
  AnalysisStage,
  { status: StageStatus; message?: string; metadata?: StageMetadata }
>;

export type AnalysisEvent =
  | {
      type: "stage_started";
      stage: AnalysisStage;
      message: string;
    }
  | {
      type: "stage_completed";
      stage: AnalysisStage;
      message: string;
      metadata?: StageMetadata;
    }
  | {
      type: "analysis_completed";
      result: AnalysisResult;
    }
  | {
      type: "analysis_failed";
      message: string;
      stage?: AnalysisStage;
    };
