"use client";
import { motion } from "motion/react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

export default function MostActiveDay({ stats }: { stats: GitHubStats }) {
    const dayName = stats.mostActiveDay?.name || "Monday";
    const commitCount = stats.mostActiveDay?.commits || 0;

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
                    {commitCount} commits shipped
                </motion.p>
            </div>
        </div>
    );
}
