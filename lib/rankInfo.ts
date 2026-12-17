/**
 * Playful collector labels derived from total contributions.
 * Fun/interpretive only — not a population ranking or percentile.
 */

/** Playful serial derived from total contributions (not a ranking). */
export function deriveSerial(totalCommits: number): string {
    const value = Math.max(1, Math.min(9999, Math.round(totalCommits)));
    return `No. ${String(value).padStart(4, "0")} / 2026`;
}

/** Playful milestone badge based on contribution volume (not a percentile). */
export function deriveRarity(totalCommits: number): string {
    if (totalCommits >= 5000) return "ALL-TIMER";
    if (totalCommits >= 2000) return "HEAVY HITTER";
    if (totalCommits >= 1000) return "ON A ROLL";
    if (totalCommits >= 500) return "BUILDING";
    return "GETTING STARTED";
}

