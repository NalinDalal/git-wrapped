"use client";
import { motion } from "motion/react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

function formatPeakDate(dateStr: string): string {
    const date = new Date(`${dateStr}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
    }).format(date);
}

export default function MostActiveDay({ stats }: { stats: GitHubStats }) {
    const dayName = stats.mostActiveDay?.name || "Monday";
    const commitCount = stats.mostActiveDay?.commits || 0;
    const peak = stats.mostActiveDate;

    return (
        <div className="w-full h-full flex flex-col justify-center items-center relative overflow-hidden px-6">
            <div className="relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <SlideEyebrow className="mb-8">Your power day</SlideEyebrow>
                </motion.div>

                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 20 }}
                    className="inline-block px-8 py-5 rounded-[var(--w-radius)] bg-w-accent mb-8"
                >
                    <h1 className="font-display text-6xl md:text-7xl text-w-on-accent leading-none">
                        {dayName}
                    </h1>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.45 }}
                    className="text-xl text-w-muted"
                >
                    {commitCount} contributions on an average {dayName.toLowerCase()}
                </motion.p>

                {peak && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.65 }}
                        className="mt-8 inline-flex flex-col items-center rounded-[var(--w-radius)] border border-w-line bg-w-fg/5 px-6 py-4"
                    >
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-w-muted">Date of most commits</p>
                        <p className="mt-2 text-2xl font-semibold text-w-fg tabular-nums">{peak.contributions} contributions</p>
                        <p className="mt-1 text-sm text-w-muted">{formatPeakDate(peak.date)}</p>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
