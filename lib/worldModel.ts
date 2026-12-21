import type { GitHubStats, ContributionDay } from "@/types/github";
import type { WorldId } from "@/types/wrapped";

export interface WorldDay {
  date: string;
  count: number;
  intensity: 0 | 1 | 2 | 3 | 4;
  weekday: number;
  month: number; // 0-11
  dayIndex: number; // 0-based in year array
  inStreak: boolean;
  isBusiest: boolean;
}

export interface WorldMonth {
  index: number;
  label: string;
  total: number;
  activeDays: number;
}

export interface WorldLandmark {
  type: "busiest" | "streak" | "month" | "quiet";
  label: string;
  value: string;
  date?: string;
}

export interface WorldModel {
  year: number;
  username: string;
  worldId: WorldId;
  days: WorldDay[];
  months: WorldMonth[];
  landmarks: WorldLandmark[];
  total: number;
  maxCount: number;
  activeDays: number;
  longestStreak: number;
  busiestDay?: WorldDay;
  topLanguages: string[];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function intensityFor(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || max <= 0) return 0;
  const r = count / max;
  if (r < 0.25) return 1;
  if (r < 0.5) return 2;
  if (r < 0.75) return 3;
  return 4;
}

function computeStreakFlags(days: ContributionDay[]): boolean[] {
  // mark days that are part of the longest streak; if tie, mark the latest longest
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;
  for (let i = 0; i < days.length; i++) {
    if (days[i].contributionCount > 0) {
      if (curLen === 0) curStart = i;
      curLen++;
      if (curLen >= bestLen) {
        bestLen = curLen;
        bestStart = curStart;
      }
    } else {
      curLen = 0;
      curStart = -1;
    }
  }
  const flags = new Array(days.length).fill(false);
  if (bestStart >= 0 && bestLen > 0) {
    for (let i = bestStart; i < bestStart + bestLen; i++) flags[i] = true;
  }
  return flags;
}

export function buildWorldModel(stats: GitHubStats, worldId: WorldId): WorldModel {
  const raw = (stats.calendarData || []).slice().sort((a, b) => a.date.localeCompare(b.date));
  const maxCount = Math.max(1, ...raw.map((d) => d.contributionCount));
  const streakFlags = computeStreakFlags(raw);
  let busiestIdx = 0;
  for (let i = 1; i < raw.length; i++) {
    if (raw[i].contributionCount > raw[busiestIdx].contributionCount) busiestIdx = i;
  }

  const days: WorldDay[] = raw.map((d, i) => {
    const month = Math.max(0, Math.min(11, parseInt(d.date.slice(5, 7), 10) - 1));
    return {
      date: d.date,
      count: d.contributionCount,
      intensity: intensityFor(d.contributionCount, maxCount),
      weekday: d.weekday ?? new Date(d.date + "T00:00:00Z").getUTCDay(),
      month,
      dayIndex: i,
      inStreak: streakFlags[i],
      isBusiest: i === busiestIdx && d.contributionCount > 0,
    };
  });

  const monthTotals = new Array(12).fill(0);
  const monthActive = new Array(12).fill(0);
  for (const d of days) {
    monthTotals[d.month] += d.count;
    if (d.count > 0) monthActive[d.month]++;
  }
  const months: WorldMonth[] = MONTHS.map((label, index) => ({
    index,
    label,
    total: monthTotals[index],
    activeDays: monthActive[index],
  }));

  const busiest = days[busiestIdx];
  const topMonthIndex = monthTotals.indexOf(Math.max(...monthTotals));
  const landmarks: WorldLandmark[] = [];
  if (busiest && busiest.count > 0) {
    landmarks.push({ type: "busiest", label: "Busiest day", value: `${busiest.count} contributions`, date: busiest.date });
  }
  landmarks.push({ type: "streak", label: "Longest streak", value: `${stats.longestStreak} days` });
  landmarks.push({ type: "month", label: "Peak month", value: `${MONTH_FULL[topMonthIndex]} (${monthTotals[topMonthIndex]})` });

  return {
    year: stats.year ?? new Date().getUTCFullYear(),
    username: stats.username || "developer",
    worldId,
    days,
    months,
    landmarks,
    total: stats.totalCommits || days.reduce((s, d) => s + d.count, 0),
    maxCount,
    activeDays: days.filter((d) => d.count > 0).length,
    longestStreak: stats.longestStreak || 0,
    busiestDay: busiest?.count > 0 ? busiest : undefined,
    topLanguages: stats.topLanguages || [],
  };
}

export function formatDate(date: string): string {
  const d = new Date(date + "T00:00:00Z");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export const WORLD_META: Record<WorldId, { name: string; tagline: string; description: string }> = {
  towers: {
    name: "Contribution Towers",
    tagline: "Your year, built tower by tower.",
    description: "Each day rises as a tower. Busy days climb higher. Your year becomes a city skyline you built.",
  },
  matrix: {
    name: "Matrix",
    tagline: "Your year, decoded in the signal.",
    description: "Each day is a signal pulse. Busy days burn brighter. Streaks become unbroken data streams.",
  },
  cyberpunk: {
    name: "Cyberpunk City",
    tagline: "Your year, built as a neon city.",
    description: "Each day raises a building. Busy days glow brighter. Streaks light up districts.",
  },
  galaxy: {
    name: "Galaxy",
    tagline: "Your year, mapped as a constellation.",
    description: "Each day becomes a star. Activity controls brightness. Streaks form constellations.",
  },
};

export const WORLD_LIST: WorldId[] = ["towers", "matrix", "cyberpunk", "galaxy"];
