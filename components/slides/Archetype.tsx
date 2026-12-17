"use client";
import { motion } from "motion/react";
import type { GitHubStats } from "@/types/github";
import { buildYearInOneLine, deriveArchetype } from "@/lib/archetype";
import WrappedIcon from "@/components/WrappedIcon";
import SlideEyebrow from "./SlideEyebrow";

export default function Archetype({ stats }: { stats: GitHubStats }) {
    const archetype = stats.archetype ?? deriveArchetype(stats);
    const oneLine = stats.yearInOneLine ?? buildYearInOneLine(stats);

    const chips = [
        stats.topLanguages?.[0],
        stats.longestStreak > 0 ? `${stats.longestStreak}-day streak` : null,
        stats.commitAnalysis?.timeLabel,
    ].filter((chip): chip is string => Boolean(chip));

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full max-w-md bg-w-surface border border-w-line rounded-[var(--w-radius)] p-7 md:p-8"
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 190, damping: 18 }}
                    className="w-14 h-14 rounded-[var(--w-radius)] bg-w-accent text-w-on-accent flex items-center justify-center mb-5"
                >
                    <WrappedIcon name={archetype.icon} className="w-7 h-7" strokeWidth={2} />
                </motion.div>

                <SlideEyebrow className="text-w-accent mb-2">Your archetype</SlideEyebrow>
                <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 }}
                    className="font-display text-4xl md:text-5xl text-w-fg leading-[1.05]"
                >
                    {archetype.name}
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-w-muted mt-3 leading-relaxed"
                >
                    {archetype.description}
                </motion.p>

                {chips.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex flex-wrap gap-2 mt-5"
                    >
                        {chips.map((chip) => (
                            <span
                                key={chip}
                                className="font-mono text-[11px] text-w-muted border border-w-line rounded-full px-3 py-1"
                            >
                                {chip}
                            </span>
                        ))}
                    </motion.div>
                )}

                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="border-t border-w-line mt-6 pt-5"
                >
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-w-muted mb-2">
                        Your year in one line
                    </p>
                    <p className="font-body text-base md:text-lg text-w-fg leading-relaxed">
                        {oneLine}
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
}
