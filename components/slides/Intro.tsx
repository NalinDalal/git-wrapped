"use client";
import { motion } from "motion/react";
import { Github } from "lucide-react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";
import { useCopy } from "@/lib/useCopy";

export default function Intro({ stats }: { stats: GitHubStats }) {
    const copy = useCopy();
    return (
        <div className="w-full h-full flex flex-col justify-center items-center relative overflow-hidden">
            {/* Expanding rings: quiet, single accent */}
            {[...Array(4)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute rounded-full border border-w-line"
                    initial={{ width: 100, height: 100, opacity: 0 }}
                    animate={{
                        width: [100, 780],
                        height: [100, 780],
                        opacity: [0.6, 0],
                    }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        delay: i * 0.9,
                        ease: "easeOut",
                    }}
                />
            ))}

            <div className="relative z-10 text-center px-6">
                <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 18 }}
                    className="inline-flex p-5 rounded-full bg-w-fg/5 border border-w-line mb-8"
                >
                    <Github className="w-14 h-14 text-w-fg" />
                </motion.div>

                <SlideEyebrow className="mb-4">Year in review</SlideEyebrow>

                <motion.h1
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="font-display text-7xl md:text-8xl text-w-fg tracking-tight leading-[0.95] mb-4"
                >
                    Git Wrapped
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-2xl text-w-muted font-light"
                >
                    {copy.introSubtitle}
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="mt-12 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-w-fg/5 border border-w-line"
                >
                    <span className="text-w-muted font-mono">@</span>
                    <span className="text-w-fg font-bold">{stats.username || "developer"}</span>
                </motion.div>
            </div>
        </div>
    );
}
