"use client";
import { motion } from "motion/react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

const monthAbbr: Record<string, string> = {
    January: "JAN", February: "FEB", March: "MAR", April: "APR",
    May: "MAY", June: "JUN", July: "JUL", August: "AUG",
    September: "SEP", October: "OCT", November: "NOV", December: "DEC",
};

export default function MostActiveMonth({ stats }: { stats: GitHubStats }) {
    const monthName = stats.mostActiveMonth?.name || "January";
    const commitCount = stats.mostActiveMonth?.commits || 0;

    return (
        <div className="w-full h-full flex flex-col justify-center items-center relative overflow-hidden px-6">
            <div className="relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <SlideEyebrow className="mb-8">Peak performance</SlideEyebrow>
                </motion.div>

                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 20 }}
                    className="mb-6"
                >
                    <div className="font-display text-8xl md:text-9xl text-w-accent leading-none tracking-tight">
                        {monthAbbr[monthName] || "JAN"}
                    </div>
                </motion.div>

                <motion.h2
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="font-display text-3xl text-w-fg mb-4"
                >
                    {monthName}
                </motion.h2>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-w-fg/5 border border-w-line"
                >
                    <span className="font-mono text-sm text-w-fg tabular-nums">{commitCount} commits</span>
                </motion.div>
            </div>
        </div>
    );
}
