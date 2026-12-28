import { WrappedConfig } from "./types/wrapped";
import type { GitHubStats } from "./types/github";

/**
 * The Wrapped edition year. All data is scoped to Jan 1 – Dec 31 of this year
 * (clamped to "now" while the year is still in progress), and the UI labels
 * every stat with it. Bump this each wrapped season.
 */
export const WRAPPED_YEAR = 2026;

/** Bump when the stats payload shape/semantics change to invalidate stale cache/session data. */
export const STATS_VERSION = 7;

/** Year to display for a set of stats, falling back to the edition year. */
export function getWrappedYear(stats?: Pick<GitHubStats, "year">): number {
    return stats?.year ?? WRAPPED_YEAR;
}

export const defaultWrappedConfig: WrappedConfig = {
    theme: "neon",
    world: "towers",
    slides: [
        "intro",
        "totalCommits",
        "commitRank",
        "topLanguages",
        "topRepos",
        "archetype",
        "codingHour",
        "commitWords",
        "commitTypes",
        "pullRequests",
        "yearOverYear",
        "mostActiveDay",
        "mostActiveMonth",
        "longestStreak",
        "world",
        "summary",
    ],
    animations: "smooth",
    showHeatmap: true,
};
