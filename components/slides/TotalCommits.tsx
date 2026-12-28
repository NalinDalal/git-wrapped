"use client";
import { motion } from "motion/react";
import { Counter } from "@/components/ui/counter";
import type { GitHubStats } from "@/types/github";
import { getWrappedYear } from "@/wrapped.config";
import SlideEyebrow from "./SlideEyebrow";
import { useCopy } from "@/lib/useCopy";

export default function TotalCommits({ stats }: { stats: GitHubStats }) {
    const copy = useCopy();
    const commitCount = stats.contributionBreakdown?.commits ?? stats.totalCommits;
    const daysOfCoding = stats.daysOfCoding ?? 0;

    return (
        <div className="w-full h-full flex flex-col justify-center items-center p-8 relative overflow-hidden">
            {/* Background image */}
            <div className="absolute inset-0 z-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80"
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-cover opacity-30 scale-105"
                    loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-w-bg/70 via-w-bg/50 to-w-bg/85" />
            </div>
            {/* Expanding rings */}
            <div className="absolute inset-0 flex items-center justify-center z-[1]">
                {[...Array(18)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute rounded-full border border-w-line"
                        initial={{ width: 0, height: 0, opacity: 0 }}
                        animate={{
                            width: ["0vw", "150vw"],
                            height: ["0vh", "150vh"],
                            opacity: [0, 0.5, 0],
                        }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeIn",
                            delay: i * 0.15,
                        }}
                    />
                ))}
            </div>

            <div className="relative z-10 text-center px-6">
                <SlideEyebrow className="mb-6">{getWrappedYear(stats)} activity</SlideEyebrow>

                <h1 className="font-stat stat-fluid tabular-nums text-[clamp(4rem,16vw,9rem)] text-w-fg tracking-tight leading-none">
                    <Counter value={stats.totalCommits} />
                </h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="mt-6 text-xl md:text-2xl text-w-muted font-light"
                >
                    {copy.totalCommitsCaption}
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.0 }}
                    className="mt-10 grid grid-cols-2 gap-3 max-w-sm mx-auto text-left"
                >
                    <div className="rounded-[var(--w-radius)] border border-w-line bg-w-fg/5 px-4 py-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-w-muted">Total commits</p>
                        <p className="mt-1 text-2xl font-semibold text-w-fg tabular-nums">{commitCount.toLocaleString()}</p>
                    </div>
                    <div className="rounded-[var(--w-radius)] border border-w-line bg-w-fg/5 px-4 py-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-w-muted">Days of coding</p>
                        <p className="mt-1 text-2xl font-semibold text-w-fg tabular-nums">{daysOfCoding.toLocaleString()}</p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
