"use client";
import { motion } from "motion/react";
import { useMemo } from "react";
import { Doughnut, Line } from "react-chartjs-2";
import type { GitHubStats } from "@/types/github";
import { getWrappedYear } from "@/wrapped.config";
import { ensureChartRegistered } from "@/lib/chartSetup";
import { useTheme } from "@/components/ThemeProvider";
import { withAlpha } from "@/lib/themes";
import SlideEyebrow from "./SlideEyebrow";

ensureChartRegistered();

const FALLBACK_TYPES = [
    { type: "feat", count: 0 },
    { type: "fix", count: 0 },
    { type: "chore", count: 0 },
];

export default function CommitTypes({ stats }: { stats: GitHubStats }) {
    const analysis = stats.commitAnalysis;
    const theme = useTheme();
    const { accent, accent2, fg, muted, surface } = theme.colors;

    const palette = useMemo(
        () => [
            accent,
            accent2,
            withAlpha(fg, 0.75),
            withAlpha(accent, 0.55),
            withAlpha(accent2, 0.55),
            withAlpha(fg, 0.4),
            withAlpha(muted, 0.8),
        ],
        [accent, accent2, fg, muted],
    );

    if (!analysis || analysis.sampleSize === 0) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 relative overflow-hidden">
                <div className="relative z-10 max-w-md text-center">
                    <SlideEyebrow className="mb-4">Conventional commits</SlideEyebrow>
                    <h2 className="font-display text-4xl md:text-5xl text-w-fg leading-tight">
                        Pure vibes, no prefixes.
                    </h2>
                    <p className="text-w-muted mt-4">
                        No public commit messages were available to sort into feat, fix, and chore.
                    </p>
                </div>
            </div>
        );
    }

    const hasConventional = analysis.conventional.length > 0;
    const entries = hasConventional ? analysis.conventional : FALLBACK_TYPES;
    const totalTyped = entries.reduce((sum, entry) => sum + entry.count, 0);
    const percent = Math.round(analysis.conventionalShare * 100);

    const donutData = {
        labels: entries.map((entry) => entry.type),
        datasets: [
            {
                data: hasConventional ? entries.map((entry) => entry.count) : [1],
                backgroundColor: hasConventional ? entries.map((_, i) => palette[i % palette.length]) : [withAlpha(fg, 0.12)],
                borderColor: surface,
                borderWidth: hasConventional ? 2 : 0,
                hoverOffset: 0,
            },
        ],
    };

    const donutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
    };

    // Area chart: actual monthly commit activity from GitHub contribution calendar (real, not sampled).
    const monthly = (stats.monthlyContributions && stats.monthlyContributions.length > 0)
        ? stats.monthlyContributions
        : Array.from({ length: 12 }, (_, i) => ({ month: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i], contributions: 0 }));
    const areaData = {
        labels: monthly.map((m) => m.month),
        datasets: [
            {
                label: "Contributions",
                data: monthly.map((m) => m.contributions),
                fill: true,
                tension: 0.25,
                borderColor: accent,
                backgroundColor: withAlpha(accent, 0.2),
                pointBackgroundColor: accent,
                pointRadius: 2.5,
                pointHoverRadius: 3,
                borderWidth: 2,
            },
        ],
    };
    const areaOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: muted, font: { size: 10 } },
                border: { display: false },
            },
            y: {
                beginAtZero: true,
                grid: { color: withAlpha(fg, 0.08) },
                ticks: { color: muted, font: { size: 10 }, precision: 0 },
                border: { display: false },
            },
        },
    } as const;

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 pt-16 relative overflow-y-auto">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-4xl"
            >
                <SlideEyebrow className="mb-1">Conventional commits</SlideEyebrow>
                <h2 className="font-display text-3xl md:text-4xl text-w-fg leading-tight mb-5">
                    How you label the work.
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Donut */}
                    <div className="rounded-[var(--w-radius)] bg-w-fg/[0.03] p-5">
                        <div className="relative w-44 h-44 mx-auto">
                            <Doughnut data={donutData} options={donutOptions} />
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <p className="font-stat stat-fluid tabular-nums text-5xl md:text-6xl text-w-fg leading-none">{percent}%</p>
                                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-w-muted mt-1.5">
                                    conventional
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 pt-4">
                            {hasConventional ? (
                                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                                    {entries.map((entry, index) => {
                                        const share = totalTyped > 0 ? Math.round((entry.count / totalTyped) * 100) : 0;
                                        return (
                                            <motion.div
                                                key={entry.type}
                                                initial={{ opacity: 0, x: -8 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.15 + index * 0.05 }}
                                                className="flex items-center gap-2.5"
                                            >
                                                <span
                                                    className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                                                    style={{ backgroundColor: palette[index % palette.length] }}
                                                />
                                                <span className="font-mono text-sm text-w-fg lowercase">{entry.type}</span>
                                                <span className="ml-auto font-mono tabular-nums text-xs text-w-muted">
                                                    {share}%
                                                </span>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-center text-sm text-w-muted">
                                    None of the {analysis.sampleSize} sampled public commit messages used a <code className="font-mono text-w-fg">type:</code> prefix. Chaos mode.
                                </p>
                            )}
                            <p className="font-mono text-[9px] text-w-muted mt-3">Based on a sample of {analysis.sampleSize.toLocaleString()} public commit messages (not every commit).</p>
                        </div>
                    </div>

                    {/* Area graph */}
                    <div className="rounded-[var(--w-radius)] bg-w-fg/[0.03] p-5">
                        <div className="flex items-baseline justify-between mb-3">
                            <div>
                                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-w-muted">
                                    Monthly Contributions
                                </p>
                                <p className="font-mono text-[9px] text-w-muted mt-1">{getWrappedYear(stats)} contribution calendar</p>
                            </div>
                            <div className="text-right">
                                <p className="font-stat tabular-nums text-2xl md:text-3xl text-w-fg leading-none">
                                    {(stats.totalContributions ?? stats.totalCommits ?? 0).toLocaleString()}
                                </p>
                                <p className="font-mono text-[9px] text-w-muted mt-1 uppercase tracking-wider">total contributions</p>
                            </div>
                        </div>
                        {stats.contributionBreakdown && (
                            <p className="font-mono text-[9px] text-w-muted mb-3 leading-relaxed">
                                {stats.contributionBreakdown.commits.toLocaleString()} commits · {stats.contributionBreakdown.pullRequests.toLocaleString()} PRs · {stats.contributionBreakdown.issues.toLocaleString()} issues · {stats.contributionBreakdown.reviews.toLocaleString()} reviews · {stats.contributionBreakdown.repositories.toLocaleString()} repos
                                {stats.contributionBreakdown.restricted > 0 ? ` · ${stats.contributionBreakdown.restricted.toLocaleString()} private` : ""}
                            </p>
                        )}
                        {monthly.length === 0 ? (
                            <p className="text-sm text-w-muted">No monthly data yet.</p>
                        ) : (
                            <div className="h-[220px] md:h-[260px]">
                                <Line data={areaData} options={areaOptions} />
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
