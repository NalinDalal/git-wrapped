"use client";
import { motion } from "motion/react";
import { calculateBadges } from "@/lib/gamification";
import type { GitHubStats } from "@/types/github";
import WrappedIcon from "@/components/WrappedIcon";
import SlideEyebrow from "./SlideEyebrow";

export default function Achievements({ stats }: { stats: GitHubStats }) {
    const badges = calculateBadges(stats);
    const unlockedCount = badges.filter(b => b.unlocked).length;

    return (
        <div className="w-full h-full flex flex-col justify-center p-8 relative overflow-hidden">
            <div className="max-w-md mx-auto w-full">
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <SlideEyebrow className="mb-2">Unlocked</SlideEyebrow>
                    <div className="flex items-baseline gap-3">
                        <h2 className="font-stat stat-fluid tabular-nums text-5xl text-w-fg leading-none">{unlockedCount}</h2>
                        <span className="text-lg text-w-muted font-mono">/ {badges.length}</span>
                    </div>
                </motion.div>

                <div className="grid gap-3">
                    {badges.map((badge, index) => (
                        <motion.div
                            key={badge.id}
                            initial={{ x: -30, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: index * 0.08 }}
                            className={`relative flex items-center gap-4 p-4 rounded-[var(--w-radius)] border ${
                                badge.unlocked
                                    ? "bg-w-surface border-w-line"
                                    : "bg-transparent border-w-line opacity-50"
                            }`}
                        >
                            <div className={`w-12 h-12 shrink-0 rounded-[var(--w-radius)] flex items-center justify-center ${
                                badge.unlocked
                                    ? "bg-w-accent/15 border border-w-accent/30 text-w-accent"
                                    : "bg-w-fg/5 text-w-muted"
                            }`}>
                                <WrappedIcon name={badge.icon} className="w-5 h-5" />
                            </div>

                            <div>
                                <h3 className={`font-bold text-sm ${badge.unlocked ? "text-w-fg" : "text-w-muted"}`}>
                                    {badge.title}
                                </h3>
                                <p className="text-xs text-w-muted">{badge.description}</p>
                            </div>

                            {badge.unlocked && (
                                <motion.div
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.4 + index * 0.08 }}
                                    className="absolute right-4"
                                >
                                    <div className="w-2 h-2 bg-w-accent rounded-full" />
                                </motion.div>
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
