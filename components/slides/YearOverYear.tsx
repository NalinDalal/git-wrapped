"use client";
import { motion } from "motion/react";
import { TrendingDown, TrendingUp } from "lucide-react";
import type { GitHubStats } from "@/types/github";
import { getWrappedYear } from "@/wrapped.config";
import SlideEyebrow from "./SlideEyebrow";

export default function YearOverYear({ stats }: { stats: GitHubStats }) {
    const yoy = stats.yearOverYear;
    const currentYear = getWrappedYear(stats);

    if (!yoy) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 relative overflow-hidden">
                <div className="relative z-10 max-w-md text-center">
                    <SlideEyebrow className="mb-4">Year over year</SlideEyebrow>
                    <h2 className="font-display text-4xl md:text-5xl text-w-fg leading-tight">
                        No baseline yet.
                    </h2>
                    <p className="text-w-muted mt-4">
                        There&apos;s no previous year to compare {currentYear} against.
                    </p>
                </div>
            </div>
        );
    }

    const { previousYear, previousTotal, percentageChange } = yoy;
    const currentTotal = stats.totalCommits;
    const maxTotal = Math.max(previousTotal, currentTotal, 1);
    const isUp = percentageChange !== null && percentageChange > 0;
    const isDown = percentageChange !== null && percentageChange < 0;
    const prevPct = Math.max(4, (previousTotal / maxTotal) * 100);
    const currPct = Math.max(4, (currentTotal / maxTotal) * 100);

    let headline: string;
    let headlineNode: React.ReactNode;
    if (percentageChange === null) {
        headline = currentTotal > 0 ? "A brand new baseline." : "A quiet start.";
        headlineNode = <span className="text-4xl md:text-5xl">{headline}</span>;
    } else if (percentageChange === 0) {
        headline = `Dead heat with ${previousYear}.`;
        headlineNode = <span className="text-4xl md:text-5xl">{headline}</span>;
    } else if (isUp) {
        headline = `${percentageChange}% more than ${previousYear}.`;
        headlineNode = (
            <>
                <span className="font-stat tabular-nums text-6xl md:text-8xl leading-none">{Math.abs(percentageChange)}%</span>{" "}
                <span className="text-2xl md:text-3xl text-w-muted">more than {previousYear}.</span>
            </>
        );
    } else {
        headline = `${Math.abs(percentageChange)}% fewer than ${previousYear}.`;
        headlineNode = (
            <>
                <span className="font-stat tabular-nums text-6xl md:text-8xl leading-none">{Math.abs(percentageChange)}%</span>{" "}
                <span className="text-2xl md:text-3xl text-w-muted">fewer than {previousYear}.</span>
            </>
        );
    }

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-md"
            >
                <SlideEyebrow className="mb-2">Year over year</SlideEyebrow>
                <div className="flex items-start gap-3">
                    {percentageChange !== null && percentageChange !== 0 && (
                        <span className={`mt-1.5 inline-flex ${isUp ? "text-w-accent" : "text-w-accent2"}`}>
                            {isUp ? <TrendingUp className="w-7 h-7" /> : <TrendingDown className="w-7 h-7" />}
                        </span>
                    )}
                    <h2 className={`font-display leading-[1.05] ${isDown ? "text-w-accent2" : "text-w-fg"}`}>
                        {headlineNode}
                    </h2>
                </div>

                <div className="mt-10 flex items-end justify-center gap-12 h-48">
                    <div className="flex flex-col items-center justify-end h-full w-24">
                        <p className="font-mono tabular-nums text-sm text-w-muted mb-2">{previousTotal.toLocaleString()}</p>
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${prevPct}%` }}
                            transition={{ delay: 0.25, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="w-16 sm:w-20 bg-w-fg/15 border border-w-line rounded-t-[var(--w-radius)]"
                        />
                        <p className="font-mono text-xs font-bold uppercase tracking-widest text-w-muted mt-3">
                            {previousYear}
                        </p>
                    </div>

                    <div className="flex flex-col items-center justify-end h-full w-24">
                        <p className="font-mono tabular-nums text-sm text-w-fg mb-2">{currentTotal.toLocaleString()}</p>
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${currPct}%` }}
                            transition={{ delay: 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="w-16 sm:w-20 bg-w-accent rounded-t-[var(--w-radius)]"
                        />
                        <p className="font-mono text-xs font-bold uppercase tracking-widest text-w-fg mt-3">
                            {currentYear}
                        </p>
                    </div>
                </div>

                <p className="text-center text-sm text-w-muted mt-6">
                    {previousTotal === 0
                        ? "First year on the board — every commit counts."
                        : `${currentTotal.toLocaleString()} vs ${previousTotal.toLocaleString()} contributions`}
                </p>
            </motion.div>
        </div>
    );
}
