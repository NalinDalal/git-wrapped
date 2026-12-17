/**
 * Derive a collector serial number and a rarity label from the
 * commit-rank string (e.g. "Top 1%-3%").
 */

/** Parse the "top" percentile (0-100) out of a rank string. */
export function percentileFromRank(rank: string): number {
    const match = rank.match(/(\d+(?:\.\d+)?)/);
    if (!match) return 0;
    const value = parseFloat(match[1]);
    if (rank.startsWith("Bottom")) return Math.max(0, 100 - value);
    if (rank.startsWith("Median")) return value;
    return value;
}

/** "No. 0412 / 10000" from a 0-100 percentile. */
export function deriveSerial(percentile: number): string {
    const value = Math.max(1, Math.min(10000, Math.round(percentile * 100)));
    return `No. ${String(value).padStart(4, "0")} / 10000`;
}

/** Rarity tier for a 0-100 percentile. */
export function deriveRarity(percentile: number): string {
    if (percentile >= 1) return "LEGENDARY";
    if (percentile >= 0.5) return "EPIC";
    if (percentile >= 5) return "RARE";
    if (percentile >= 10) return "UNCOMMON";
    if (percentile >= 25) return "COMMON";
    return "STANDARD";
}
