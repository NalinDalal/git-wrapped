"use client";
import { motion } from "motion/react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

export default function TopRepos({ stats }: { stats: GitHubStats }) {
    const repos = stats.topRepositories ?? [];
    const repoStats = stats.repoStats;
    const maxTotal = Math.max(1, ...repos.map((r) => r.total));

    return (
        <div className="w-full h-full flex flex-col justify-center p-8 relative overflow-hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 max-w-xl mx-auto w-full">
                <div className="mb-6">
                    <SlideEyebrow className="mb-3">Your projects this year</SlideEyebrow>
                    <h2 className="font-display text-4xl md:text-5xl text-w-fg leading-tight">Repository Wrapped</h2>
                    <p className="text-w-muted mt-2 text-sm">
                        Top repositories by year-scoped activity (commits, PRs, issues).
                    </p>
                </div>

                {repos.length === 0 ? (
                    <div className="rounded-[var(--w-radius)] border border-w-line bg-w-surface p-6 text-w-muted">
                        No repository activity found for this year.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {repos.map((repo, i) => (
                            <motion.div
                                key={`${repo.owner}/${repo.name}`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 + i * 0.06 }}
                                className="rounded-[var(--w-radius)] border border-w-line bg-w-surface p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-[10px] text-w-muted">#{i + 1}</span>
                                            <p className="text-w-fg font-semibold truncate">{repo.name}</p>
                                            {repo.isNewThisYear && (
                                                <span className="shrink-0 rounded-full bg-w-accent/15 text-w-accent px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider">New</span>
                                            )}
                                        </div>
                                        <p className="font-mono text-[11px] text-w-muted mt-1 truncate">
                                            {repo.owner}{repo.language ? ` · ${repo.language}` : ""}
                                        </p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="font-stat text-2xl text-w-fg tabular-nums leading-none">{repo.total}</p>
                                        <p className="font-mono text-[10px] uppercase tracking-wider text-w-muted mt-1">activity</p>
                                    </div>
                                </div>
                                <div className="mt-3 h-1.5 bg-w-fg/10 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.max(4, (repo.total / maxTotal) * 100)}%` }}
                                        transition={{ delay: 0.2 + i * 0.06, duration: 0.5 }}
                                        className="h-full bg-w-accent rounded-full"
                                    />
                                </div>
                                <div className="mt-2 flex gap-3 font-mono text-[10px] text-w-muted uppercase tracking-wider">
                                    <span>{repo.commits} commits</span>
                                    <span>{repo.pullRequests} PRs</span>
                                    <span>{repo.issues} issues</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {repoStats && (
                    <div className="mt-5 grid grid-cols-3 gap-2 border-t border-w-line pt-4">
                        <div>
                            <p className="font-stat text-2xl text-w-fg tabular-nums leading-none">{repoStats.totalActiveRepos}</p>
                            <p className="font-mono text-[10px] uppercase tracking-wider text-w-muted mt-1">Active repos</p>
                        </div>
                        <div>
                            <p className="font-stat text-2xl text-w-fg tabular-nums leading-none">{repoStats.newRepos}</p>
                            <p className="font-mono text-[10px] uppercase tracking-wider text-w-muted mt-1">New</p>
                        </div>
                        <div>
                            <p className="font-stat text-2xl text-w-fg tabular-nums leading-none">{repoStats.maintainedRepos}</p>
                            <p className="font-mono text-[10px] uppercase tracking-wider text-w-muted mt-1">Maintained</p>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
