export type WrappedSlide =
    | "intro"
    | "totalCommits"
    | "commitRank"
    | "topLanguages"
    | "topRepos"
    | "mostActiveDay"
    | "mostActiveMonth"
    | "longestStreak"
    | "starsEarned"
    | "summary"
    | "persona"
    | "achievements"
    | "heatmap"
    | "world"
    | "codingHour"
    | "commitWords"
    | "commitTypes"
    | "pullRequests"
    | "yearOverYear"
    | "archetype";

export type ThemeId =
    | "neon"
    | "dark"
    | "minimal"
    | "doomsday"
    | "dune"
    | "hailmary"
    | "michael"
    | "odyssey";

export type WorldId = "towers" | "matrix" | "cyberpunk" | "galaxy";

export interface WrappedConfig {
    theme: ThemeId;
    world: WorldId;
    slides: WrappedSlide[];
    animations: "smooth" | "fast" | "none";
    showHeatmap: boolean;
}
