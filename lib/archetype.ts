import type {
    Archetype,
    CommitAnalysis,
    ContributionDay,
    GitHubStats,
} from "@/types/github";

interface ArchetypeInput {
    totalCommits: number;
    longestStreak: number;
    starsEarned: number;
    topLanguages: string[];
    calendarData?: ContributionDay[];
    year?: number;
    commitAnalysis?: CommitAnalysis;
}

const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
] as const;

const QUARTER_LABELS = ["Q1", "Q2", "Q3", "Q4"] as const;

function conventionalCount(analysis: CommitAnalysis, type: string): number {
    return analysis.conventional.find((entry) => entry.type === type)?.count ?? 0;
}

/** Pick a personality archetype from the year's shape. */
export function deriveArchetype(input: ArchetypeInput): Archetype {
    const { totalCommits, longestStreak, starsEarned, topLanguages, commitAnalysis } = input;

    if (totalCommits === 0) {
        return {
            name: "The Ghost",
            description: "No trace on the contribution graph this year. You either ship in private or rest like a legend.",
            icon: "telescope",
        };
    }

    const peakHour = commitAnalysis?.peakHour ?? -1;
    const fixCount = commitAnalysis?.messageCounts.fix ?? 0;
    const featCount = commitAnalysis ? conventionalCount(commitAnalysis, "feat") : 0;
    const weekendShare = commitAnalysis?.weekendShare ?? 0;
    const conventionalShare = commitAnalysis?.conventionalShare ?? 0;

    if (peakHour >= 0 && peakHour <= 4) {
        return {
            name: "The 3 AM Shipper",
            description: "While the world sleeps, you push. Production has seen things.",
            icon: "moon",
        };
    }
    if (peakHour >= 5 && peakHour <= 8) {
        return {
            name: "The Early Bird",
            description: "Up before the standup, shipping before the coffee cools.",
            icon: "sunrise",
        };
    }
    if (weekendShare >= 0.3) {
        return {
            name: "The Weekend Warrior",
            description: "Saturday is just another branch. Your weekends belong to the repo.",
            icon: "swords",
        };
    }
    if (fixCount >= 5 && fixCount >= featCount) {
        return {
            name: "The Refactorer",
            description: "You don't just add code — you go back and make it right.",
            icon: "wrench",
        };
    }
    if (conventionalShare >= 0.5) {
        return {
            name: "The Finisher",
            description: "Conventional commits, clean merges, no loose ends. A well-oiled merge machine.",
            icon: "rocket",
        };
    }
    if (longestStreak >= 14) {
        return {
            name: "The Machine",
            description: `${longestStreak} days in a row. Momentum is your love language.`,
            icon: "flame",
        };
    }
    if (starsEarned >= 50) {
        return {
            name: "The People's Champion",
            description: "You write code that other people actually want to star.",
            icon: "star",
        };
    }
    if (peakHour >= 18 && peakHour <= 21) {
        return {
            name: "The Evening Coder",
            description: "Day job done, side project open. Your best work happens after hours.",
            icon: "pen",
        };
    }
    if (peakHour >= 9 && peakHour <= 17) {
        return {
            name: "The 9-to-5er",
            description: "Predictable hours, dependable output. Daylight is for shipping.",
            icon: "clock",
        };
    }
    if (topLanguages.length >= 2) {
        return {
            name: "The Builder",
            description: "Steady commits across the stack, zero drama. The lights stay on because of you.",
            icon: "zap",
        };
    }
    return {
        name: "The Builder",
        description: "One commit at a time, you keep the lights on.",
        icon: "zap",
    };
}

/** One sentence that sums up the shape of the year. */
export function buildYearInOneLine(input: ArchetypeInput): string {
    const { totalCommits, topLanguages, calendarData = [], commitAnalysis } = input;
    const year = input.year ?? new Date().getFullYear();

    if (totalCommits === 0) {
        return `A quiet ${year} — your contribution graph is a blank canvas for next year.`;
    }

    const monthly = new Array<number>(12).fill(0);
    for (const day of calendarData) {
        const monthIndex = Number(day.date.slice(5, 7)) - 1;
        if (monthIndex >= 0 && monthIndex < 12) {
            monthly[monthIndex] += day.contributionCount;
        }
    }

    const quarterTotals = [0, 1, 2, 3].map((q) =>
        monthly[q * 3] + monthly[q * 3 + 1] + monthly[q * 3 + 2],
    );
    const bestQuarterIndex = quarterTotals.indexOf(Math.max(...quarterTotals));

    // Only consider months that exist in the calendar data (partial current year).
    const elapsedMonths = Math.max(
        1,
        ...calendarData.map((day) => Number(day.date.slice(5, 7))),
    );
    let quietestIndex = -1;
    let quietestCount = Infinity;
    for (let month = 0; month < elapsedMonths; month++) {
        if (monthly[month] < quietestCount) {
            quietestCount = monthly[month];
            quietestIndex = month;
        }
    }
    const bestMonthCount = Math.max(...monthly);
    const wentQuiet =
        quietestIndex >= 0 && bestMonthCount > 0 && quietestCount < bestMonthCount * 0.4;

    const language = topLanguages[0];
    const timeLabel = commitAnalysis?.peakHour != null && commitAnalysis.peakHour >= 0
        ? commitAnalysis.timeLabel
        : null;

    const opening = `You shipped hardest in ${QUARTER_LABELS[bestQuarterIndex]}`;
    const middle = wentQuiet
        ? `went quiet in ${MONTH_NAMES[quietestIndex]}`
        : "kept a steady rhythm all year";

    let ending: string;
    if (language && timeLabel === "Night Owl") {
        ending = `and did your best work in ${language} after midnight`;
    } else if (language && timeLabel === "Early Bird") {
        ending = `and did your best work in ${language} before the sun came up`;
    } else if (language) {
        ending = `and finished strong with ${language}`;
    } else if (timeLabel) {
        ending = `as a certified ${timeLabel}`;
    } else {
        ending = "and left your mark on the graph";
    }

    return `${opening}, ${middle}, ${ending}.`;
}

/** Convenience wrapper for API consumers. */
export function buildArchetypeAndLine(
    stats: Pick<GitHubStats, "totalCommits" | "longestStreak" | "starsEarned" | "topLanguages" | "calendarData" | "year" | "commitAnalysis">,
): { archetype: Archetype; yearInOneLine: string } {
    return {
        archetype: deriveArchetype(stats),
        yearInOneLine: buildYearInOneLine(stats),
    };
}
