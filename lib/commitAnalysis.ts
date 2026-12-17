import type {
    CommitAnalysis,
    ConventionalCount,
    MonthlyMood,
    WordCount,
} from "@/types/github";

export interface CommitSearchItem {
    sha?: string;
    commit?: {
        message?: string;
        author?: {
            date?: string;
        };
    };
}

const STOP_WORDS = new Set([
    "the", "and", "for", "with", "that", "this", "from", "into", "onto",
    "are", "was", "were", "has", "have", "had", "not", "but", "you", "your",
    "our", "its", "it's", "all", "any", "can", "will", "just", "more", "most",
    "some", "than", "then", "them", "they", "there", "here", "when", "what",
    "which", "who", "how", "why", "also", "only", "over", "under", "after",
    "before", "about", "using", "use", "used", "via", "per", "new", "now",
    "one", "two", "off", "out", "up", "on", "in", "to", "of", "a", "an", "is",
    "be", "by", "as", "at", "or", "if", "do", "does", "did", "so", "no", "yes",
    "feat", "chore", "docs", "style", "ci", "build", "test", "tests", "tmp",
    "merge", "branch", "pull", "request", "requests", "github", "commit",
]);

// Conventional commit prefixes that should not pollute the word cloud, but are
// still counted in the conventional-commit breakdown.
const WORD_CLOUD_IGNORE = new Set([
    "feat", "fix", "chore", "docs", "style", "refactor", "perf", "test", "ci",
    "build", "revert", "wip",
]);

const POSITIVE_WORDS = new Set([
    "fix", "fixed", "fixes", "add", "added", "adds", "feat", "feature",
    "improve", "improved", "clean", "cleanup", "refactor", "ship", "shipped",
    "done", "working", "works", "success", "nice", "better", "fast", "new",
    "update", "updated", "implement", "implemented", "complete", "completed",
    "support", "enable", "enabled", "upgrade", "upgraded", "working",
]);

const NEGATIVE_WORDS = new Set([
    "bug", "bugs", "broken", "break", "broke", "revert", "reverted", "fail",
    "failed", "failing", "error", "errors", "crash", "hotfix", "hack",
    "wip", "oops", "damn", "shit", "fuck", "sorry", "temp", "temporary",
    "disable", "disabled", "remove", "removed", "issue", "problem", "sad",
    "wrong", "revert", "revert", "stuck", "ugh", "panic", "emergency",
]);

const CONVENTIONAL_TYPES = new Set([
    "feat", "fix", "chore", "docs", "style", "refactor", "perf", "test",
    "build", "ci", "revert", "wip", "security", "deps",
]);

const LOCAL_HOUR_RE = /T(\d{2}):/;
const LOCAL_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})/;
const CONVENTIONAL_RE = /^([a-zA-Z]+)(?:\([^)]*\))?!?:\s/;
const SESSION_GAP_MS = 2 * 60 * 60 * 1000;

const MONTH_LABELS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

function localHour(iso: string): number | null {
    const match = LOCAL_HOUR_RE.exec(iso);
    if (!match) return null;
    const hour = Number(match[1]);
    return hour >= 0 && hour <= 23 ? hour : null;
}

function localDate(iso: string): { month: number; dayOfWeek: number } | null {
    const match = LOCAL_DATE_RE.exec(iso);
    if (!match) return null;
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);
    const dayOfWeek = new Date(Date.UTC(year, monthIndex, day)).getUTCDay();
    return { month: monthIndex, dayOfWeek };
}

/** Label for the hour-of-day histogram peak. */
export function getTimeLabel(peakHour: number): string {
    if (peakHour < 0) return "No commits yet";
    if (peakHour >= 22 || peakHour <= 4) return "Night Owl";
    if (peakHour >= 5 && peakHour <= 8) return "Early Bird";
    if (peakHour >= 9 && peakHour <= 17) return "9-to-5er";
    return "Evening Coder";
}

/** Analyze a sample of commit search results into wrapped-friendly stats. */
export function analyzeCommits(items: CommitSearchItem[]): CommitAnalysis {
    const hours = new Array<number>(24).fill(0);
    let weekendCommits = 0;
    const wordCounts = new Map<string, number>();
    const conventionalCounts = new Map<string, number>();
    let conventionalTotal = 0;
    const messageCounts = { fix: 0, wip: 0, final: 0, asdf: 0, pleaseWork: 0 };
    const monthlyTotals = new Array<number>(12).fill(0);
    const monthlyScore = new Array<number>(12).fill(0);
    const timestamps: number[] = [];

    for (const item of items) {
        const rawMessage = item.commit?.message ?? "";
        const message = rawMessage.toLowerCase();
        const date = item.commit?.author?.date ?? "";
        const title = rawMessage.split("\n")[0] ?? "";

        const hour = localHour(date);
        if (hour !== null) hours[hour]++;

        const local = localDate(date);
        if (local) {
            if (local.dayOfWeek === 0 || local.dayOfWeek === 6) weekendCommits++;
            monthlyTotals[local.month]++;
        }

        const time = Date.parse(date);
        if (!Number.isNaN(time)) timestamps.push(time);

        if (/\bfix(s|ed|ing)?\b/.test(message)) messageCounts.fix++;
        if (/\bwip\b/.test(message)) messageCounts.wip++;
        if (/\bfinal\d*\b/.test(message)) messageCounts.final++;
        if (/\basdf\b/.test(message)) messageCounts.asdf++;
        if (/please\s+work/.test(message)) messageCounts.pleaseWork++;

        const conventional = CONVENTIONAL_RE.exec(title);
        if (conventional) {
            const type = conventional[1].toLowerCase();
            // Ignore "SomeTitle: description" messages that merely contain a
            // colon; only known conventional-commit prefixes count.
            if (CONVENTIONAL_TYPES.has(type)) {
                conventionalCounts.set(type, (conventionalCounts.get(type) ?? 0) + 1);
                conventionalTotal++;
            }
        }

        const score = commitScore(message);
        if (local && score !== 0) monthlyScore[local.month] += score;

        const words = message.match(/[a-z][a-z'0-9]{2,}/g) ?? [];
        for (const word of words) {
            if (STOP_WORDS.has(word) || WORD_CLOUD_IGNORE.has(word)) continue;
            wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
        }
    }

    const sampleSize = items.length;
    const peakHour = hours.some((count) => count > 0)
        ? hours.indexOf(Math.max(...hours))
        : -1;

    const topWords: WordCount[] = [...wordCounts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 10)
        .map(([word, count]) => ({ word, count }));

    const conventional: ConventionalCount[] = [...conventionalCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([type, count]) => ({ type, count }));

    const monthlyMood: MonthlyMood[] = [];
    for (let month = 0; month < 12; month++) {
        if (monthlyTotals[month] === 0) continue;
        monthlyMood.push({
            month: MONTH_LABELS[month],
            score: Math.round((monthlyScore[month] / monthlyTotals[month]) * 100) / 100,
            commits: monthlyTotals[month],
        });
    }

    // Cluster commits where gaps are under two hours into a single session.
    timestamps.sort((a, b) => a - b);
    let longestSessionMinutes = 0;
    let longestSessionCommits = 0;
    let sessionStart = 0;
    let sessionCount = 0;
    let lastTime = 0;

    for (let i = 0; i < timestamps.length; i++) {
        const time = timestamps[i];
        if (i === 0 || time - lastTime > SESSION_GAP_MS) {
            sessionStart = time;
            sessionCount = 1;
        } else {
            sessionCount++;
        }
        lastTime = time;
        const minutes = Math.round((time - sessionStart) / 60000);
        if (minutes > longestSessionMinutes || (minutes === longestSessionMinutes && sessionCount > longestSessionCommits)) {
            longestSessionMinutes = minutes;
            longestSessionCommits = sessionCount;
        }
    }

    return {
        sampleSize,
        hours,
        peakHour,
        timeLabel: getTimeLabel(peakHour),
        weekendShare: sampleSize > 0 ? weekendCommits / sampleSize : 0,
        topWords,
        messageCounts,
        conventional,
        conventionalShare: sampleSize > 0 ? conventionalTotal / sampleSize : 0,
        monthlyMood,
        longestSessionMinutes,
        longestSessionCommits,
    };
}

function commitScore(message: string): number {
    const tokens = message.match(/[a-z]+/g) ?? [];
    let score = 0;
    for (const token of tokens) {
        if (POSITIVE_WORDS.has(token)) score++;
        else if (NEGATIVE_WORDS.has(token)) score--;
    }
    return score;
}
