import type { RepoActivity, RepoYearStats } from "../types/github";

export interface RepoContributionNodeLike {
  contributions: { totalCount: number };
  repository: {
    name: string;
    owner: { login: string };
    url: string;
    stargazerCount: number;
    createdAt: string;
    primaryLanguage: { name: string } | null;
  };
}

export interface AggregateRepoActivityInput {
  year: number;
  totalRepositoryContributions?: number;
  commitRepos?: RepoContributionNodeLike[];
  pullRequestRepos?: RepoContributionNodeLike[];
  issueRepos?: RepoContributionNodeLike[];
  limit?: number;
}

export interface AggregateRepoActivityResult {
  topRepositories: RepoActivity[];
  repoStats: RepoYearStats;
}

function repoKey(owner: string, name: string): string {
  return `${owner}/${name}`.toLowerCase();
}

export function aggregateRepoActivity({
  year,
  totalRepositoryContributions,
  commitRepos = [],
  pullRequestRepos = [],
  issueRepos = [],
  limit = 5,
}: AggregateRepoActivityInput): AggregateRepoActivityResult {
  const repoMap = new Map<string, {
    name: string; owner: string; url: string; commits: number; pullRequests: number; issues: number;
    language: string | null; stars: number; createdAt: string;
  }>();

  const upsert = (node: RepoContributionNodeLike, field: "commits" | "pullRequests" | "issues") => {
    const repo = node.repository;
    const key = repoKey(repo.owner.login, repo.name);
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
    if (!existing.url) existing.url = repo.url;
    repoMap.set(key, existing);
  };

  for (const node of commitRepos) upsert(node, "commits");
  for (const node of pullRequestRepos) upsert(node, "pullRequests");
  for (const node of issueRepos) upsert(node, "issues");

  const representedRepos = [...repoMap.values()];
  const topRepositories = representedRepos
    .map((repo) => ({
      ...repo,
      total: repo.commits + repo.pullRequests + repo.issues,
      isNewThisYear: repo.createdAt.startsWith(`${year}-`),
    }))
    .sort((a, b) => b.total - a.total || b.commits - a.commits || a.name.localeCompare(b.name))
    .slice(0, limit);

  const totalActiveRepos = typeof totalRepositoryContributions === "number" && totalRepositoryContributions > 0
    ? totalRepositoryContributions
    : repoMap.size;

  return {
    topRepositories,
    repoStats: {
      totalActiveRepos,
      newRepos: representedRepos.filter((r) => r.createdAt.startsWith(`${year}-`)).length,
      maintainedRepos: representedRepos.filter((r) => !r.createdAt.startsWith(`${year}-`)).length,
      representedRepos: repoMap.size,
    },
  };
}
