"use client";
import { motion } from "motion/react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

const MESSAGE_TILES = [
    { key: "fix", label: "fix" },
    { key: "wip", label: "wip" },
    { key: "final", label: "final" },
    { key: "asdf", label: "asdf" },
    { key: "pleaseWork", label: "please work" },
] as const;

export default function CommitWords({ stats }: { stats: GitHubStats }) {
    const analysis = stats.commitAnalysis;

    if (!analysis || analysis.sampleSize === 0) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 relative overflow-hidden">
                <div className="relative z-10 max-w-md text-center">
                    <SlideEyebrow className="mb-4">Commit messages</SlideEyebrow>
                    <h2 className="font-display text-4xl md:text-5xl text-w-fg leading-tight">
                        Words left unsaid.
                    </h2>
                    <p className="text-w-muted mt-4">
                        GitHub&apos;s commit search didn&apos;t return public commits for this year, so there are no messages to read.
                    </p>
                </div>
            </div>
        );
    }

    const { topWords, messageCounts, monthlyMood, sampleSize } = analysis;
    const maxWordCount = topWords.length > 0 ? topWords[0].count : 1;
    const maxAbsMood = Math.max(...monthlyMood.map((m) => Math.abs(m.score)), 0.5);

    // Area-chart path for emotional arc
    const chartW = 320;
    const chartH = 90;
    const padX = 14;
    const padY = 18;
    const baseY = chartH / 2;
    const usableW = chartW - padX * 2;
    const usableH = (chartH / 2) - padY;
    const points = monthlyMood.map((m, i) => {
        const x = padX + (monthlyMood.length === 1 ? usableW / 2 : (i / (monthlyMood.length - 1)) * usableW);
        const y = baseY - (m.score / maxAbsMood) * usableH;
        return { x, y, m };
    });
    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    const areaPath = points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseY} L ${points[0].x.toFixed(1)} ${baseY} Z`
        : "";

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 pt-16 relative overflow-y-auto">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-3xl"
            >
                <div className="flex items-end justify-between gap-4 mb-4">
                    <div>
                        <SlideEyebrow className="mb-1">Commit messages</SlideEyebrow>
                        <h2 className="font-display text-3xl md:text-4xl text-w-fg leading-tight">
                            What you actually typed.
                        </h2>
                    </div>
                    <p className="font-mono text-[10px] text-w-muted text-right shrink-0">
                        Sample of {sampleSize.toLocaleString()} public commit message{sampleSize === 1 ? "" : "s"}
                    </p>
                </div>

                {/* Bento grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {/* Word cloud - big tile */}
                    <div className="col-span-2 md:col-span-2 row-span-2 rounded-[var(--w-radius)] border border-w-line bg-w-surface/70 p-5 flex flex-wrap items-center justify-center content-center gap-x-4 gap-y-2 min-h-[220px]">
                        {topWords.length === 0 && (
                            <p className="text-w-muted text-sm">Not enough words to build a cloud.</p>
                        )}
                        {topWords.map((word, index) => {
                            const ratio = word.count / maxWordCount;
                            const fontSize = Math.round(16 + ratio * 40);
                            return (
                                <motion.span
                                    key={word.word}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 + index * 0.05 }}
                                    className="font-display leading-none"
                                    style={{
                                        fontSize: `${fontSize}px`,
                                        color: index === 0 ? "var(--w-accent)" : "var(--w-fg)",
                                        opacity: index === 0 ? 1 : 0.45 + ratio * 0.55,
                                    }}
                                    title={`${word.count} mentions`}
                                >
                                    {word.word}
                                </motion.span>
                            );
                        })}
                    </div>

                    {/* Commit confession tiles */}
                    {MESSAGE_TILES.map((tile, i) => {
                        const count = messageCounts[tile.key];
                        return (
                            <motion.div
                                key={tile.key}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15 + i * 0.04 }}
                                className="rounded-[var(--w-radius)] border-0 px-3 py-4 bg-w-surface/60"
                            >
                                <p className="font-mono text-[9px] uppercase tracking-wider text-w-muted mb-2">{tile.label}</p>
                                <p className="font-stat stat-fluid tabular-nums text-3xl leading-none text-w-fg">
                                    {count}
                                </p>
                            </motion.div>
                        );
                    })}

                    {/* Emotional arc - wide bento tile (area chart) */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.35 }}
                        className="col-span-2 md:col-span-3 rounded-[var(--w-radius)] border border-w-line bg-w-surface/70 p-4"
                    >
                        <div className="flex items-baseline justify-between mb-2">
                            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-w-muted">
                                Emotional arc
                            </p>
                            <p className="font-mono text-[9px] text-w-muted">mood per commit</p>
                        </div>
                        {monthlyMood.length === 0 ? (
                            <p className="text-sm text-w-muted">No monthly mood data yet.</p>
                        ) : (
                            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-[120px]" role="img" aria-label="Monthly commit sentiment across the year">
                                <defs>
                                    <linearGradient id="moodArea" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="var(--w-accent)" stopOpacity="0.45" />
                                        <stop offset="100%" stopColor="var(--w-accent)" stopOpacity="0.02" />
                                    </linearGradient>
                                </defs>
                                <line x1={padX} y1={baseY} x2={chartW - padX} y2={baseY} stroke="var(--w-line)" strokeWidth={1} />
                                {areaPath && <path d={areaPath} fill="url(#moodArea)" />}
                                {linePath && <path d={linePath} fill="none" stroke="var(--w-accent)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />}
                                {points.map((p) => (
                                    <g key={p.m.month}>
                                        <circle cx={p.x} cy={p.y} r={2.6} fill="var(--w-accent)" />
                                        <text x={p.x} y={chartH - 2} textAnchor="middle" className="fill-current text-w-muted font-mono" fontSize={8}>
                                            {p.m.month}
                                        </text>
                                    </g>
                                ))}
                            </svg>
                        )}
                    </motion.div>

                    {/* Small summary tile */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="col-span-2 md:col-span-1 rounded-[var(--w-radius)] border border-w-line bg-w-surface/60 p-4 flex flex-col justify-between"
                    >
                        <p className="font-mono text-[9px] uppercase tracking-wider text-w-muted">Top word</p>
                        <p className="font-display text-2xl text-w-accent mt-2 break-words">{topWords[0]?.word || "—"}</p>
                        <p className="font-mono text-[10px] text-w-muted mt-3">{topWords[0]?.count || 0} mentions</p>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
}
