import { EnrichedRepo, LightweightRepo } from "../types/github";
import { enrichRepo } from "./enrichRepo";

export async function enrichRepos(
    username: string,
    repos: LightweightRepo[],
    concurrency = 4,
): Promise<EnrichedRepo[]> {
    const results: EnrichedRepo[] = [];
    const queue = [...repos];
    const workerCount = Math.min(Math.max(concurrency, 1), queue.length);

    await Promise.all(
        Array.from({ length: workerCount }, async () => {
            while (queue.length > 0) {
                const repo = queue.shift();

                if (repo) {
                    results.push(await enrichRepo(username, repo));
                }
            }
        }),
    );

    return results;
}