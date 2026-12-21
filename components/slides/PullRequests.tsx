"use client";
import { motion, useMotionValue, useTransform, animate } from "motion/react";
import { useEffect, useState } from "react";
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

function CountUp({ value, delay = 0 }: { value: number; delay?: number }) {
    const mv = useMotionValue(0);
    const rounded = useTransform(mv, (v) => Math.round(v).toLocaleString());
    const [out, setOut] = useState("0");
    useEffect(() => {
        const controls = animate(mv, value, { duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] });
        const unsub = rounded.on("change", (v) => setOut(v));
        return () => { controls.stop(); unsub(); };
    }, [value, delay, mv, rounded]);
    return <span>{out}</span>;
}

function MergeClock({ hours }: { hours: number | null }) {
    // Map time to a hand position: faster merges point "earlier" (near 12/1), slower sweep around.
    const pct = hours === null ? 0 : Math.max(0.06, Math.min(1, hours / 72)); // 0..72h scale
    const angle = -90 + pct * 320; // start near top
    const r = 18;
    const cx = 24;
    const cy = 24;
    const rad = (angle * Math.PI) / 180;
    const x2 = cx + Math.cos(rad) * (r - 6);
    const y2 = cy + Math.sin(rad) * (r - 6);
    return (
        <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2" />
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--w-accent)" strokeOpacity="0.25" strokeWidth="2"
                strokeDasharray={`${Math.max(4, pct * 113)} 113`} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} />
            {[0, 90, 180, 270].map((a) => {
                const rr = (a * Math.PI) / 180;
                return <line key={a} x1={cx + Math.cos(rr) * 15} y1={cy + Math.sin(rr) * 15} x2={cx + Math.cos(rr) * 17.5} y2={cy + Math.sin(rr) * 17.5} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />;
            })}
            <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="var(--w-accent)" strokeWidth="2" strokeLinecap="round">
                <animateTransform attributeName="transform" type="rotate" from={`-90 ${cx} ${cy}`} to={`${angle} ${cx} ${cy}`} dur="0.9s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1" keyTimes="0;1" />
            </line>
            <circle cx={cx} cy={cy} r="2" fill="var(--w-accent)" />
        </svg>
    );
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
    const mergeRate = prs.opened > 0 ? Math.round((prs.merged / prs.opened) * 100) : 0;
    const mergeNote = prs.merged === 0
        ? "No merged PRs this year yet."
        : prs.opened > 0
            ? `${mergeRate}% of opened PRs got merged.`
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
                        aria-label={`Opened pull requests: ${prs.opened}. ${mergeRate}% merged.`}
                    >
                        <div className="flex items-start justify-between gap-4">
                            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-w-muted">Opened PRs</p>
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-w-accent">{mergeRate}% merged</p>
                        </div>
                        <div>
                            <p className="font-stat stat-fluid tabular-nums text-6xl md:text-7xl text-w-fg leading-none">
                                <CountUp value={prs.opened} delay={0.1} />
                            </p>
                            <p className="text-sm text-w-muted mt-3 max-w-[28ch]">Pull requests opened this year.</p>

                            {/* Merge-rate visualization connecting opened -> merged */}
                            <div className="mt-6 max-w-sm">
                                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-w-muted mb-2">
                                    <span>Opened {prs.opened.toLocaleString()}</span>
                                    <span className="text-w-accent">Merged {prs.merged.toLocaleString()}</span>
                                </div>
                                <div className="h-2 rounded-full bg-w-fg/10 overflow-hidden">
                                    <motion.div
                                        className="h-full rounded-full bg-w-accent"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(100, mergeRate)}%` }}
                                        transition={{ delay: 0.45, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                                    />
                                </div>
                                <p className="text-xs text-w-muted mt-2">{mergeNote}</p>
                            </div>
                        </div>
                    </motion.article>

                    {/* 2. Merged PRs — strongest green card */}
                    <motion.article
                        tabIndex={0}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.12 }}
                        className={`bg-w-accent text-w-on-accent border border-w-accent/60 rounded-[var(--w-radius)] p-5 flex flex-col justify-between shadow-[0_0_0_1px_color-mix(in_oklab,var(--w-accent)_35%,transparent)] ${cardFocus}`}
                        aria-label={`Merged pull requests: ${prs.merged}`}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">Merged PRs</p>
                            <span className="inline-flex items-center rounded-full bg-w-on-accent/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider">
                                {mergeRate}%
                            </span>
                        </div>
                        <p className="font-stat stat-fluid tabular-nums text-4xl md:text-5xl leading-none mt-4">
                            <CountUp value={prs.merged} delay={0.2} />
                        </p>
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
                        <p className="font-stat stat-fluid tabular-nums text-4xl md:text-5xl text-w-fg leading-none mt-4">
                            <CountUp value={prs.reviewed} delay={0.28} />
                        </p>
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
                        <p className="font-stat stat-fluid tabular-nums text-5xl md:text-6xl text-w-fg leading-none">
                            <CountUp value={issuesClosed} delay={0.34} />
                        </p>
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
                        <div className="flex items-start justify-between gap-3">
                            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-w-muted">Median Time to Merge</p>
                            <span className="text-w-muted"><MergeClock hours={prs.medianMergeHours} /></span>
                        </div>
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
