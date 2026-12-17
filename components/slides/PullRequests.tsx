"use client";
import { motion } from "motion/react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

function formatMergeTime(hours: number): string {
    if (hours < 1) return `${Math.max(1, Math.round(hours * 60))}m`;
    if (hours < 24) {
        const rounded = Math.round(hours * 10) / 10;
        return `${rounded}h`;
    }
    const days = Math.round((hours / 24) * 10) / 10;
    return `${days}d`;
}

export default function PullRequests({ stats }: { stats: GitHubStats }) {
    const prs = stats.pullRequests;
    const issuesClosed = stats.issuesClosed ?? 0;

    if (!prs) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 relative overflow-hidden">
                <div className="relative z-10 max-w-md text-center">
                    <SlideEyebrow className="mb-4">Open source pulse</SlideEyebrow>
                    <h2 className="font-display text-4xl md:text-5xl text-w-fg leading-tight">
                        No pull requests surfaced.
                    </h2>
                    <p className="text-w-muted mt-4">
                        GitHub&apos;s search index didn&apos;t return pull request or issue activity for this year.
                    </p>
                </div>
            </div>
        );
    }

    const mergeLabel = prs.medianMergeHours === null ? "—" : formatMergeTime(prs.medianMergeHours);
    const mergeNote = prs.merged === 0
        ? "No merged PRs this year yet."
        : prs.opened > 0
            ? `${Math.round((prs.merged / prs.opened) * 100)}% of opened PRs got merged.`
            : `${prs.merged} merged in total.`;

    const cardFocus = "outline-none focus-visible:ring-2 focus-visible:ring-w-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-w-bg";

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="relative z-10 w-full max-w-3xl">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <SlideEyebrow className="mb-2">Open source pulse</SlideEyebrow>
                    <h2 className="font-display text-4xl text-w-fg leading-tight">Branches merged, threads closed.</h2>
                </motion.div>

                {/* 5-card bento: DOM/tab order matches visual reading order (1-5). */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:auto-rows-[minmax(118px,auto)]">
                    {/* 1. Opened PRs — large featured, top-left */}
                    <motion.article
                        tabIndex={0}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.06 }}
                        className={`col-span-2 md:col-span-2 md:row-span-2 bg-w-surface border border-w-line rounded-[var(--w-radius)] p-6 md:p-7 flex flex-col justify-between min-h-[220px] ${cardFocus}`}
                        aria-label={`Opened pull requests: ${prs.opened}`}
                    >
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-w-muted">Opened PRs</p>
                        <div>
                            <p className="font-stat stat-fluid tabular-nums text-6xl md:text-7xl text-w-fg leading-none">
                                {prs.opened.toLocaleString()}
                            </p>
                            <p className="text-sm text-w-muted mt-3 max-w-[28ch]">Pull requests opened this year.</p>
                        </div>
                    </motion.article>

                    {/* 2. Merged PRs — small, top-right */}
                    <motion.article
                        tabIndex={0}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.12 }}
                        className={`bg-w-surface border border-w-line rounded-[var(--w-radius)] p-5 flex flex-col justify-between ${cardFocus}`}
                        aria-label={`Merged pull requests: ${prs.merged}`}
                    >
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-w-muted">Merged PRs</p>
                        <p className="font-stat stat-fluid tabular-nums text-4xl md:text-5xl text-w-accent leading-none mt-4">{prs.merged.toLocaleString()}</p>
                    </motion.article>

                    {/* 3. Reviewed — small, middle-right */}
                    <motion.article
                        tabIndex={0}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.18 }}
                        className={`bg-w-surface border border-w-line rounded-[var(--w-radius)] p-5 flex flex-col justify-between ${cardFocus}`}
                        aria-label={`Reviewed: ${prs.reviewed}`}
                    >
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-w-muted">Reviewed</p>
                        <p className="font-stat stat-fluid tabular-nums text-4xl md:text-5xl text-w-fg leading-none mt-4">{prs.reviewed.toLocaleString()}</p>
                    </motion.article>

                    {/* 4. Issues Closed — wide, bottom-left */}
                    <motion.article
                        tabIndex={0}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.24 }}
                        className={`col-span-2 md:col-span-2 bg-w-surface border border-w-line rounded-[var(--w-radius)] p-5 md:p-6 flex items-end justify-between gap-4 ${cardFocus}`}
                        aria-label={`Issues closed: ${issuesClosed}`}
                    >
                        <div>
                            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-w-muted">Issues Closed</p>
                            <p className="text-sm text-w-muted mt-2 max-w-[28ch]">Closed loops across the year.</p>
                        </div>
                        <p className="font-stat stat-fluid tabular-nums text-5xl md:text-6xl text-w-fg leading-none">{issuesClosed.toLocaleString()}</p>
                    </motion.article>

                    {/* 5. Median Time to Merge — small, bottom-right */}
                    <motion.article
                        tabIndex={0}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className={`col-span-2 md:col-span-1 bg-w-accent/10 border border-w-line rounded-[var(--w-radius)] p-5 flex flex-col justify-between ${cardFocus}`}
                        aria-label={`Median time to merge: ${mergeLabel}`}
                    >
                        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-w-muted">Median Time to Merge</p>
                        <div className="mt-4">
                            <p className="font-stat stat-fluid tabular-nums text-4xl md:text-5xl text-w-accent leading-none">{mergeLabel}</p>
                            <p className="text-xs text-w-muted mt-3 leading-snug">{mergeNote}</p>
                        </div>
                    </motion.article>
                </div>
            </div>
        </div>
    );
}
