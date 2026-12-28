"use client";
import { motion } from "motion/react";
import { Star } from "lucide-react";
import { Counter } from "@/components/ui/counter";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

export default function StarsEarned({ stats }: { stats: GitHubStats }) {
    const stars = stats.starsEarned || 0;

    return (
        <div className="w-full h-full flex flex-col justify-center items-center relative overflow-hidden px-6">
            <div className="relative z-10 text-center">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 18 }}
                    className="mb-8 inline-flex"
                >
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-w-accent">
                        <Star className="w-9 h-9 text-w-on-accent fill-w-on-accent" />
                    </div>
                </motion.div>

                <SlideEyebrow className="mb-4">Repository stars</SlideEyebrow>

                <h1 className="font-stat stat-fluid tabular-nums text-[clamp(4rem,16vw,9rem)] text-w-fg tracking-tight leading-none">
                    <Counter value={stars} />
                </h1>

                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-6 text-2xl text-w-muted font-light"
                >
                    Total stars across your public repositories
                </motion.p>
            </div>
        </div>
    );
}
