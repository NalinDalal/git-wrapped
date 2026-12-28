import { NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";
import type {
  CommitAnalysis,
  ContributionDay,
  GitHubStats,
  GraphQLResponse,
  PullRequestStats,
  WrappedIconName,
  YearOverYear,
} from "@/types/github";
import { analyzeCommits, type CommitSearchItem } from "@/lib/commitAnalysis";
import { buildArchetypeAndLine } from "@/lib/archetype";
import { STATS_VERSION, WRAPPED_YEAR } from "@/wrapped.config";

const FIRST_GITHUB_YEAR = 2008;

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60_000;
const RATE_LIMIT_MAX = 10;

// Successful responses are cached briefly so repeat views / refreshes don't
// hammer the GitHub search API (which has a strict secondary rate limit).
const STATS_CACHE_TTL = 10 * 60_000;
const STATS_CACHE_MAX = 500;
const statsCache = new Map<string, { data: GitHubStats; expires: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= RATE_LIMIT_MAX) return false;

  record.count++;
  return true;
}

/**
 * Assigns a fun tier label based on total contributions.
 * This is an estimate/interpretation (not a measured GitHub population percentile).
 */
function getCommitRank(totalCommits: number): { percentile: string; title: string; icon: WrappedIconName } {
  if (totalCommits >= 5000) return { percentile: "5,000+ contributions", title: "The Legend", icon: "crown" };
  if (totalCommits >= 2000) return { percentile: "2,000+ contributions", title: "The Elite", icon: "medal" };
  if (totalCommits >= 1000) return { percentile: "1,000+ contributions", title: "The Specialist", icon: "target" };
  if (totalCommits >= 500) return { percentile: "500+ contributions", title: "The Workhorse", icon: "dumbbell" };
  if (totalCommits >= 200) return { percentile: "200+ contributions", title: "The Regular", icon: "zap" };
  if (totalCommits >= 50) return { percentile: "50+ contributions", title: "The Contributor", icon: "wrench" };
  return { percentile: "Under 50 contributions", title: "The Observer", icon: "telescope" };
}

// Constants for date formatting
const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

interface SocialStats {
  merged: number;
  medianMergeHours: number | null;
  issuesClosed: number;
}

/**
 * Fetch commit messages/timestamps from GitHub commit search API.
 * Pulls up to 100 commits per quarter (up to 400 across the year) so the hour
 * histogram, word cloud, and commit-type breakdown cover the full year.
 * Note: GitHub search API returns indexed public commits (max 1000 total).
 */
async function fetchCommitAnalysis(
  octokit: Octokit,
  username: string,
  year: number,
  toDate: string,
): Promise<CommitAnalysis | undefined> {
  const quarters: Array<{ from: string; to: string }> = [];
  for (let q = 0; q < 4; q++) {
    const start = `${year}-${String(q * 3 + 1).padStart(2, "0")}-01`;
    let end = new Date(Date.UTC(year, q * 3 + 3, 0)).toISOString().slice(0, 10);
    if (end > toDate) end = toDate;
    if (start > end) continue;
    quarters.push({ from: start, to: end });
  }

  const settled = await Promise.allSettled(
    quarters.map(async (quarter, index) => {
      // Small stagger avoids firing four search requests in the same instant.
      if (index > 0) await new Promise((resolve) => setTimeout(resolve, index * 350));
      const result = await octokit.rest.search.commits({
        q: `author:${username} author-date:${quarter.from}..${quarter.to}`,
        sort: "author-date",
        order: "desc",
        per_page: 100,
      });
      return (result.data.items ?? []) as unknown as CommitSearchItem[];
    }),
  );

  const seen = new Set<string>();
  const items: CommitSearchItem[] = [];
  for (const result of settled) {
    if (result.status === "rejected") {
      console.error("Commit search window failed:", result.reason);
      continue;
    }
    for (const item of result.value) {
      if (item.sha) {
        if (seen.has(item.sha)) continue;
        seen.add(item.sha);
      }
      items.push(item);
    }
  }

  // If every window failed, leave commit analysis undefined so the UI can
  // show the "search unavailable" state instead of claiming zero commits.
  if (items.length === 0 && settled.every((result) => result.status === "rejected")) {
    return undefined;
  }
  return analyzeCommits(items);
}

/** Pull requests merged and issues closed during the wrapped year. */
async function fetchSocialStats(
  octokit: Octokit,
  username: string,
  year: number,
  toDate: string,
): Promise<SocialStats | null> {
  try {
    // Sequential on purpose: firing both search queries at once trips GitHub's
    // secondary (burst) rate limit more often than it saves time.
    const mergedResult = await octokit.rest.search.issuesAndPullRequests({
      q: `type:pr author:${username} is:merged merged:${year}-01-01..${toDate}`,
      sort: "created",
      order: "desc",
      per_page: 100,
    });
    const closedIssuesResult = await octokit.rest.search.issuesAndPullRequests({
      q: `type:issue author:${username} is:closed closed:${year}-01-01..${toDate}`,
      per_page: 1,
    });

    const items = mergedResult.data.items as unknown as Array<{
      created_at: string;
      closed_at: string | null;
      pull_request?: { merged_at?: string | null };
    }>;

    const durations = items
      .map((item) => {
        const mergedAt = item.pull_request?.merged_at ?? item.closed_at;
        const created = Date.parse(item.created_at);
        const merged = mergedAt ? Date.parse(mergedAt) : NaN;
        return merged - created;
      })
      .filter((ms) => Number.isFinite(ms) && ms >= 0)
      .sort((a, b) => a - b);

    let medianMs: number | null = null;
    if (durations.length > 0) {
      const mid = Math.floor(durations.length / 2);
      medianMs = durations.length % 2 === 0
        ? (durations[mid - 1] + durations[mid]) / 2
        : durations[mid];
    }

    return {
      merged: mergedResult.data.total_count,
      medianMergeHours:
        medianMs === null ? null : Math.round((medianMs / 3_600_000) * 10) / 10,
      issuesClosed: closedIssuesResult.data.total_count,
    };
  } catch (error) {
    console.error("PR/issue search failed:", error);
    return null;
  }
}

/**
 * GitHub Stats API endpoint
 * Fetches and processes a user's GitHub statistics including:
 * - Contribution data
 * - Commit patterns
 * - Repository stars
 * - Programming languages
 *
 * @param request - Incoming HTTP request with 'username' query parameter
 * @returns JSON response with processed GitHub statistics
 */
export async function GET(request: Request): Promise<NextResponse> {
  try {
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0] || "unknown";

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 },
      );
    }

    const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
    if (!GITHUB_TOKEN) {
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 },
      );
    }

    const octokit = new Octokit({ auth: GITHUB_TOKEN });

    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username || !/^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(username) || username.length > 39) {
      return NextResponse.json(
        { error: "Username parameter is required" },
        { status: 400 },
      );
    }

    // Resolve the wrapped year: explicit ?year=YYYY (2008..current), else the edition year.
    const currentYear = new Date().getFullYear();
    const yearParam = Number(searchParams.get("year"));
    const year =
      Number.isInteger(yearParam) && yearParam >= FIRST_GITHUB_YEAR && yearParam <= currentYear
        ? yearParam
        : WRAPPED_YEAR;

    const cacheKey = `v${STATS_VERSION}:${username.toLowerCase()}:${year}`;
    const cached = statsCache.get(cacheKey);
    if (cached && cached.expires > Date.now() && cached.data.statsVersion === STATS_VERSION) {
      return NextResponse.json(cached.data);
    }

    // Scope the contributions query to Jan 1 – Dec 31 of the wrapped year.
    // For the in-progress year, stop at "now" instead of a future date.
    const rangeStart = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
    const rangeEnd =
      year === currentYear
        ? new Date()
        : new Date(Date.UTC(year, 11, 31, 23, 59, 59));
    const from = rangeStart.toISOString();
    const to = rangeEnd.toISOString();
    const toDate = rangeEnd.toISOString().slice(0, 10);

    // Previous calendar year, for the year-over-year comparison.
    const previousYear = year - 1;
    const prevFrom = new Date(Date.UTC(previousYear, 0, 1, 0, 0, 0)).toISOString();
    const prevTo = new Date(Date.UTC(previousYear, 11, 31, 23, 59, 59)).toISOString();

    // GraphQL query to fetch user's GitHub data
    const query = `
      query($username: String!, $from: DateTime!, $to: DateTime!, $prevFrom: DateTime!, $prevTo: DateTime!) {
        user(login: $username) {
          contributionsCollection(from: $from, to: $to) {
            totalCommitContributions
            totalPullRequestContributions
            totalPullRequestReviewContributions
            totalIssueContributions
            totalRepositoryContributions
            restrictedContributionsCount
            commitContributionsByRepository(maxRepositories: 100) {
              contributions { totalCount }
              repository {
                name
                owner { login }
                url
                stargazerCount
                createdAt
                primaryLanguage { name }
              }
            }
            pullRequestContributionsByRepository(maxRepositories: 100) {
              contributions { totalCount }
              repository {
                name
                owner { login }
                url
                stargazerCount
                createdAt
                primaryLanguage { name }
              }
            }
            issueContributionsByRepository(maxRepositories: 100) {
              contributions { totalCount }
              repository {
                name
                owner { login }
                url
                stargazerCount
                createdAt
                primaryLanguage { name }
              }
            }
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  contributionCount
                  date
                  weekday
                }
              }
            }
          }
          previous: contributionsCollection(from: $prevFrom, to: $prevTo) {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  contributionCount
                  date
                  weekday
                }
              }
            }
          }
          repositories(first: 100, orderBy: {field: STARGAZERS, direction: DESC}) {
            nodes {
              stargazerCount
              primaryLanguage {
                name
              }
            }
          }
        }
      }
    `;

    // Run the GraphQL profile query and the search-API lookups in parallel so
    // the wrapped isn't waiting on them back to back.
    const [graphqlResponse, commitAnalysis, social] = await Promise.all([
      octokit.graphql(query, { username, from, to, prevFrom, prevTo }) as Promise<GraphQLResponse>,
      fetchCommitAnalysis(octokit, username, year, toDate),
      fetchSocialStats(octokit, username, year, toDate),
    ]);
    const userData = graphqlResponse.user;

    // Process contribution data for the wrapped year only.
    // contributionCalendar returns whole weeks around the range, so days from
    // the neighbouring years can leak in — filter by date string to avoid
    // timezone drift, then sort chronologically for streak calculation.
    const yearPrefix = `${year}-`;
    const contributionDays = userData.contributionsCollection.contributionCalendar.weeks
      .flatMap((week) => week.contributionDays)
      .filter((day) => day.date.startsWith(yearPrefix))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Calculate monthly contribution statistics
    const monthlyCommits: Record<string, number> = {};
    contributionDays.forEach((day: ContributionDay) => {
      const monthKey = day.date.slice(5, 7);
      monthlyCommits[monthKey] =
        (monthlyCommits[monthKey] || 0) + day.contributionCount;
    });

    // Calculate daily contribution patterns
    const dailyCommits: Record<string, number> = {};
    contributionDays.forEach((day: ContributionDay) => {
      dailyCommits[day.weekday] =
        (dailyCommits[day.weekday] || 0) + day.contributionCount;
    });

    // Find peak activity periods
    const sortedMonths = Object.entries(monthlyCommits).sort(
      ([, a], [, b]) => b - a,
    );

    const sortedDays = Object.entries(dailyCommits).sort(
      ([, a], [, b]) => b - a,
    );

    // Calculate repository statistics
    const totalStars = userData.repositories.nodes.reduce(
      (acc, repo) => acc + repo.stargazerCount,
      0,
    );

    // Process programming language statistics
    const languages = userData.repositories.nodes.reduce<Record<string, number>>(
      (acc, repo) => {
        if (repo.primaryLanguage?.name) {
          acc[repo.primaryLanguage.name] =
            (acc[repo.primaryLanguage.name] || 0) + 1;
        }
        return acc;
      },
      {},
    );

    const topLanguages = Object.entries(languages)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([lang]) => lang);

    const topLanguagesCount = Object.fromEntries(
      Object.entries(languages)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
    );

    // Calculate contribution streaks
    let currentStreak = 0;
    let maxStreak = 0;
    for (const day of contributionDays) {
      if (day.contributionCount > 0) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }

    // Sum the filtered days so the headline total matches the wrapped year
    // (contributionCalendar.totalContributions includes wrap-around week days outside the year).
    const totalCommits = contributionDays.reduce(
      (sum, day) => sum + day.contributionCount,
      0,
    );
    const daysOfCoding = contributionDays.filter((day) => day.contributionCount > 0).length;
    const peakDate = contributionDays.reduce<ContributionDay | null>((best, day) => {
      if (!best || day.contributionCount > best.contributionCount) return day;
      return best;
    }, null);
    const mostActiveDate =
      peakDate && peakDate.contributionCount > 0
        ? {
            date: peakDate.date,
            contributions: peakDate.contributionCount,
            weekday: WEEKDAY_NAMES[peakDate.weekday],
          }
        : null;

    const contributionBreakdown = {
      totalContributions: totalCommits,
      commits: userData.contributionsCollection.totalCommitContributions,
      pullRequests: userData.contributionsCollection.totalPullRequestContributions,
      issues: userData.contributionsCollection.totalIssueContributions,
      reviews: userData.contributionsCollection.totalPullRequestReviewContributions,
      repositories: userData.contributionsCollection.totalRepositoryContributions,
      restricted: userData.contributionsCollection.restrictedContributionsCount,
    };

    const sortedWeeks = contributionDays.length / 7 || 1;

    // Year-scoped repository activity (from contributionsCollection).
    const repoMap = new Map<string, {
      name: string; owner: string; url: string; commits: number; pullRequests: number; issues: number;
      language: string | null; stars: number; createdAt: string;
    }>();
    const upsertRepo = (node: { contributions: { totalCount: number }; repository: { name: string; owner: { login: string }; url: string; stargazerCount: number; createdAt: string; primaryLanguage: { name: string } | null } }, field: "commits" | "pullRequests" | "issues") => {
      const repo = node.repository;
      const key = `${repo.owner.login}/${repo.name}`.toLowerCase();
      const existing = repoMap.get(key) ?? {
        name: repo.name,
        owner: repo.owner.login,
        url: repo.url,
        commits: 0,
        pullRequests: 0,
        issues: 0,
        language: repo.primaryLanguage?.name ?? null,
        stars: repo.stargazerCount ?? 0,
        createdAt: repo.createdAt,
      };
      existing[field] += node.contributions.totalCount;
      if (!existing.language && repo.primaryLanguage?.name) existing.language = repo.primaryLanguage.name;
      repoMap.set(key, existing);
    };
    for (const node of userData.contributionsCollection.commitContributionsByRepository ?? []) upsertRepo(node, "commits");
    for (const node of userData.contributionsCollection.pullRequestContributionsByRepository ?? []) upsertRepo(node, "pullRequests");
    for (const node of userData.contributionsCollection.issueContributionsByRepository ?? []) upsertRepo(node, "issues");

    const topRepositories = [...repoMap.values()]
      .map((repo) => ({
        ...repo,
        total: repo.commits + repo.pullRequests + repo.issues,
        isNewThisYear: repo.createdAt.startsWith(`${year}-`),
      }))
      .sort((a, b) => b.total - a.total || b.commits - a.commits || a.name.localeCompare(b.name))
      .slice(0, 5);

    const representedRepos = [...repoMap.values()];
    const repoStats = {
      // Authoritative year-scoped count from GitHub; repoMap is limited to top 100 per category.
      totalActiveRepos: userData.contributionsCollection.totalRepositoryContributions || repoMap.size,
      newRepos: representedRepos.filter((r) => r.createdAt.startsWith(`${year}-`)).length,
      maintainedRepos: representedRepos.filter((r) => !r.createdAt.startsWith(`${year}-`)).length,
      representedRepos: repoMap.size,
    };

    // Year-over-year comparison against the previous calendar year.
    let yearOverYear: YearOverYear | undefined;
    if (userData.previous) {
      const previousPrefix = `${previousYear}-`;
      const previousDays = userData.previous.contributionCalendar.weeks
        .flatMap((week) => week.contributionDays)
        .filter((day) => day.date.startsWith(previousPrefix));
      const previousTotal = previousDays.reduce(
        (sum, day) => sum + day.contributionCount,
        0,
      );
      yearOverYear = {
        previousYear,
        previousTotal,
        percentageChange:
          previousTotal > 0
            ? Math.round(((totalCommits - previousTotal) / previousTotal) * 100)
            : null,
      };
    }

    // Commit messages / PRs / issues come from GitHub's search API and are
    // best-effort: if the search index or rate limit gets in the way the rest
    // of the wrapped still renders.
    const pullRequests: PullRequestStats | undefined = social
      ? {
          opened: userData.contributionsCollection.totalPullRequestContributions,
          merged: social.merged,
          reviewed: userData.contributionsCollection.totalPullRequestReviewContributions,
          medianMergeHours: social.medianMergeHours,
        }
      : undefined;

    // Prepare and return the final statistics
    const rank = getCommitRank(totalCommits);
    const monthlyContributions = MONTH_NAMES.map((month, i) => {
      const key = String(i + 1).padStart(2, "0");
      return { month, contributions: monthlyCommits[key] || 0 };
    });

    const stats: GitHubStats = {
      statsVersion: STATS_VERSION,
      year,
      username,
      longestStreak: maxStreak,
      totalCommits,
      totalContributions: totalCommits,
      contributionBreakdown,
      daysOfCoding,
      mostActiveDate,
      commitRank: rank.percentile,
      rankTitle: rank.title,
      rankIcon: rank.icon,
      calendarData: contributionDays,
      mostActiveDay: sortedDays.length > 0
        ? {
            name: WEEKDAY_NAMES[parseInt(sortedDays[0][0])],
            commits: Math.round(sortedDays[0][1] / sortedWeeks),
          }
        : { name: "N/A", commits: 0 },
      mostActiveMonth: sortedMonths.length > 0
        ? {
            name: MONTH_NAMES[parseInt(sortedMonths[0][0]) - 1],
            commits: sortedMonths[0][1],
          }
        : { name: "N/A", commits: 0 },
      starsEarned: totalStars,
      topLanguages,
      topLanguagesCount,
      monthlyContributions,
      commitAnalysis,
      pullRequests,
      issuesClosed: social?.issuesClosed,
      yearOverYear,
      topRepositories,
      repoStats,
    };

    const { archetype, yearInOneLine } = buildArchetypeAndLine(stats);
    stats.archetype = archetype;
    stats.yearInOneLine = yearInOneLine;

    if (statsCache.size >= STATS_CACHE_MAX) {
      const now = Date.now();
      for (const [key, entry] of statsCache) {
        if (entry.expires <= now) statsCache.delete(key);
      }
      if (statsCache.size >= STATS_CACHE_MAX) statsCache.clear();
    }
    statsCache.set(cacheKey, { data: stats, expires: Date.now() + STATS_CACHE_TTL });

    return NextResponse.json(stats);
  } catch (error: unknown) {
    console.error("Error fetching GitHub stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch GitHub statistics" },
      { status: 500 },
    );
  }
}
