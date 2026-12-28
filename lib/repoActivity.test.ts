import { describe, expect, test } from "bun:test";
import { aggregateRepoActivity } from "./repoActivity";

const repo = (owner: string, name: string, opts?: { stars?: number; createdAt?: string; language?: string | null; url?: string }) => ({
  name,
  owner: { login: owner },
  url: opts?.url ?? `https://github.com/${owner}/${name}`,
  stargazerCount: opts?.stars ?? 0,
  createdAt: opts?.createdAt ?? "2024-01-01T00:00:00Z",
  primaryLanguage: opts?.language === null ? null : { name: opts?.language ?? "TypeScript" },
});

const node = (owner: string, name: string, totalCount: number, opts?: Parameters<typeof repo>[2]) => ({
  contributions: { totalCount },
  repository: repo(owner, name, opts),
});

describe("aggregateRepoActivity", () => {
  test("merges duplicate repos across contribution categories", () => {
    const result = aggregateRepoActivity({
      year: 2026,
      totalRepositoryContributions: 1,
      commitRepos: [node("octo", "app", 10)],
      pullRequestRepos: [node("octo", "app", 3)],
      issueRepos: [node("octo", "app", 2)],
    });

    expect(result.topRepositories).toHaveLength(1);
    expect(result.topRepositories[0]).toMatchObject({
      owner: "octo",
      name: "app",
      commits: 10,
      pullRequests: 3,
      issues: 2,
      total: 15,
    });
  });

  test("classifies new vs maintained by creation year", () => {
    const result = aggregateRepoActivity({
      year: 2026,
      totalRepositoryContributions: 2,
      commitRepos: [
        node("octo", "new-repo", 5, { createdAt: "2026-03-01T00:00:00Z" }),
        node("octo", "old-repo", 8, { createdAt: "2023-03-01T00:00:00Z" }),
      ],
    });

    expect(result.topRepositories.find((r) => r.name === "new-repo")?.isNewThisYear).toBe(true);
    expect(result.topRepositories.find((r) => r.name === "old-repo")?.isNewThisYear).toBe(false);
    expect(result.repoStats.newRepos).toBe(1);
    expect(result.repoStats.maintainedRepos).toBe(1);
    expect(result.repoStats.representedRepos).toBe(2);
  });

  test("ranks by combined yearly activity", () => {
    const result = aggregateRepoActivity({
      year: 2026,
      commitRepos: [
        node("octo", "commits-only", 20),
        node("octo", "mixed", 10),
      ],
      pullRequestRepos: [node("octo", "mixed", 12)],
      issueRepos: [node("octo", "mixed", 5)],
      limit: 5,
    });

    expect(result.topRepositories.map((r) => r.name)).toEqual(["mixed", "commits-only"]);
    expect(result.topRepositories[0].total).toBe(27);
  });

  test("includes a repo outside one category top list when combined input contains it", () => {
    // Aggregation should include any repo present in the provided candidate set.
    // (API completeness depends on fetch coverage; this guards merge/ranking logic.)
    const commitRepos = Array.from({ length: 100 }, (_, i) => node("octo", `commit-${i}`, 100 - i));
    const prRepos = [node("octo", "pr-heavy", 50)];
    const issueRepos = [node("octo", "pr-heavy", 60)];

    const result = aggregateRepoActivity({
      year: 2026,
      commitRepos,
      pullRequestRepos: prRepos,
      issueRepos,
      limit: 5,
    });

    expect(result.topRepositories[0]).toMatchObject({ name: "pr-heavy", total: 110 });
  });

  test("uses authoritative totalRepositoryContributions for active repo count", () => {
    const result = aggregateRepoActivity({
      year: 2026,
      totalRepositoryContributions: 137,
      commitRepos: [node("octo", "a", 1), node("octo", "b", 2)],
    });

    expect(result.repoStats.totalActiveRepos).toBe(137);
    expect(result.repoStats.representedRepos).toBe(2);
  });
});
