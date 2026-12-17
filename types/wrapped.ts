export type WrappedSlide =
    | "intro"
    | "totalCommits"
    | "commitRank"
    | "topLanguages"
    | "mostActiveDay"
    | "mostActiveMonth"
    | "longestStreak"
    | "starsEarned"
    | "summary"
    | "persona"
    | "achievements"
    | "heatmap"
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

export interface WrappedConfig {
    theme: ThemeId;
    slides: WrappedSlide[];
    animations: "smooth" | "fast" | "none";
    showHeatmap: boolean;
}
