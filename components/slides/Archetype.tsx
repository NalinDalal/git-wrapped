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
                className="relative z-10 w-full max-w-md bg-w-surface/90 border border-w-line rounded-[var(--w-radius)] p-8 md:p-10 shadow-[0_20px_80px_rgba(0,0,0,0.35)] backdrop-blur-sm overflow-hidden"
            >
                <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(120% 80% at 10% 0%, color-mix(in srgb, var(--w-accent) 18%, transparent), transparent 55%), radial-gradient(80% 60% at 90% 100%, color-mix(in srgb, var(--w-accent-2) 14%, transparent), transparent 60%)" }} />
                <div className="absolute inset-0 pointer-events-none opacity-[0.04]" style={{ backgroundImage: "linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize: "100% 28px" }} />
                <div className="relative">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 190, damping: 18 }}
                    className="w-14 h-14 rounded-[var(--w-radius)] bg-w-accent text-w-on-accent flex items-center justify-center mb-6 shadow-[0_0_0_1px_color-mix(in_srgb,var(--w-accent)_40%,transparent),0_12px_30px_color-mix(in_srgb,var(--w-accent)_25%,transparent)]"
                >
                    <WrappedIcon name={archetype.icon} className="w-7 h-7" strokeWidth={1.8} />
                </motion.div>

                <SlideEyebrow className="text-w-accent/90 mb-3">Your archetype</SlideEyebrow>
                <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 }}
                    className="font-display text-5xl md:text-6xl text-w-fg leading-[0.95] tracking-tight max-w-[10ch]"
                >
                    {archetype.name}
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-w-muted mt-5 leading-relaxed text-[15px] md:text-base max-w-[32ch]"
                >
                    {archetype.description}
                </motion.p>

                {chips.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex flex-wrap gap-2 mt-6"
                    >
                        {chips.map((chip) => (
                            <span
                                key={chip}
                                className="font-mono text-[10px] uppercase tracking-[0.12em] text-w-muted/90 border border-w-line/80 bg-w-fg/[0.02] rounded-full px-3 py-1.5"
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
                    className="border-t border-w-line/80 mt-7 pt-5"
                >
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-w-muted mb-2">
                        Your year in one line
                    </p>
                    <p className="font-body text-base md:text-lg text-w-fg/95 leading-relaxed max-w-[28ch]">
                        {oneLine}
                    </p>
                    <p className="font-mono text-[9px] text-w-muted mt-3">Playful interpretation based on your GitHub stats.</p>
                </motion.div>
                </div>
            </motion.div>
        </div>
    );
}
