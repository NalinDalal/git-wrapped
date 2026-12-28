export interface ContributionDay {
  contributionCount: number;
  date: string;
  weekday: number;
}

export type WrappedIconName =
  | "crown"
  | "medal"
  | "target"
  | "dumbbell"
  | "zap"
  | "wrench"
  | "telescope"
  | "flame"
  | "languages"
  | "swords"
  | "star"
  | "trophy"
  | "moon"
  | "sunrise"
  | "rocket"
  | "pen"
  | "clock";

export interface WordCount {
  word: string;
  count: number;
}

export interface ConventionalCount {
  type: string;
  count: number;
}

export interface MonthlyMood {
  /** Three-letter month label, e.g. "Jan". */
  month: string;
  /** Average sentiment per commit that month (roughly -2..2). */
  score: number;
  commits: number;
}

export interface CommitAnalysis {
  /** Number of commits sampled with the GitHub commit search API. */
  sampleSize: number;
  /** Commit counts for each UTC hour of the day (from commit timestamps), length 24. */
  hours: number[];
  /** Hour with the most commits (UTC), or -1 when there are no commits. */
  peakHour: number;
  /** "Night Owl" | "Early Bird" | "9-to-5er" | ... (based on UTC peak hour). */
  timeLabel: string;
  /** Share of commits made on Saturday/Sunday (UTC), 0..1. */
  weekendShare: number;
  topWords: WordCount[];
  messageCounts: {
    fix: number;
    wip: number;
    final: number;
    asdf: number;
    pleaseWork: number;
  };
  conventional: ConventionalCount[];
  /** Share of sampled commits that use a conventional-commit prefix, 0..1. */
  conventionalShare: number;
  monthlyMood: MonthlyMood[];
  longestSessionMinutes: number;
  longestSessionCommits: number;
}

export interface PullRequestStats {
  opened: number;
  merged: number;
  reviewed: number;
  /** Median hours between PR creation and merge, or null when none merged. */
  medianMergeHours: number | null;
}

export interface YearOverYear {
  previousYear: number;
  previousTotal: number;
  /** Percent change vs the same period last year; null when previous total was 0. */
  percentageChange: number | null;
}

export interface Archetype {
  name: string;
  description: string;
  icon: WrappedIconName;
}

export interface RepoContributionNode {
  contributions: {
    totalCount: number;
  };
  repository: {
    name: string;
    owner: { login: string };
    url: string;
    stargazerCount: number;
    createdAt: string;
    primaryLanguage: { name: string } | null;
  };
}

export interface GraphQLResponse {
  user: {
    contributionsCollection: {
      totalCommitContributions: number;
      totalPullRequestContributions: number;
      totalPullRequestReviewContributions: number;
      totalIssueContributions: number;
      totalRepositoryContributions: number;
      restrictedContributionsCount: number;
      commitContributionsByRepository?: RepoContributionNode[];
      pullRequestContributionsByRepository?: RepoContributionNode[];
      issueContributionsByRepository?: RepoContributionNode[];
      contributionCalendar: {
        totalContributions: number;
        weeks: Array<{
          contributionDays: ContributionDay[];
        }>;
      };
    };
    previous?: {
      contributionCalendar: {
        totalContributions: number;
        weeks: Array<{
          contributionDays: ContributionDay[];
        }>;
      };
    };
    repositories: {
      nodes: Array<{
        stargazerCount: number;
        primaryLanguage: {
          name: string;
        } | null;
      }>;
    };
  };
}

export interface MonthlyContribution {
  month: string;
  contributions: number;
}

export interface ContributionBreakdown {
  totalContributions: number;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  repositories: number;
  restricted: number;
}

export interface RepoActivity {
  name: string;
  owner: string;
  url: string;
  commits: number;
  pullRequests: number;
  issues: number;
  total: number;
  language: string | null;
  stars: number;
  createdAt: string;
  isNewThisYear: boolean;
}

export interface RepoYearStats {
  /** Total repositories contributed to in the year (GitHub contributionsCollection). */
  totalActiveRepos: number;
  /** New/maintained counts are based on repositories represented in the top-category fetch (max 100/category). */
  newRepos: number;
  maintainedRepos: number;
  representedRepos?: number;
}

export interface GitHubStats {
  /** Schema version to invalidate stale cached/session payloads. */
  statsVersion?: number;
  /** Calendar year the stats were computed for (e.g. 2026). */
  year?: number;
  username?: string;
  longestStreak: number;
  /** Total contributions for the wrapped year (contribution calendar). */
  totalCommits: number;
  /** Authoritative contribution total from GitHub contributionsCollection. */
  totalContributions?: number;
  contributionBreakdown?: ContributionBreakdown;
  /** Number of days in the year with at least one contribution. */
  daysOfCoding?: number;
  /** Calendar date with the highest contribution count. */
  mostActiveDate?: {
    date: string;
    contributions: number;
    weekday: string;
  } | null;
  commitRank: string;
  rankTitle: string;
  rankIcon: WrappedIconName;
  calendarData: ContributionDay[];
  mostActiveDay: {
    name: string;
    commits: number;
  };
  mostActiveMonth: {
    name: string;
    commits: number;
  };
  starsEarned: number;
  topLanguages: string[];
  topLanguagesCount: Record<string, number>;
  /** Actual monthly contributions from the GitHub contribution calendar. */
  monthlyContributions?: MonthlyContribution[];
  commitAnalysis?: CommitAnalysis;
  pullRequests?: PullRequestStats;
  issuesClosed?: number;
  yearOverYear?: YearOverYear;
  archetype?: Archetype;
  yearInOneLine?: string;
  /** Top repositories by year-scoped contribution activity. */
  topRepositories?: RepoActivity[];
  repoStats?: RepoYearStats;
}
