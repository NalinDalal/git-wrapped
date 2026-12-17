"use client";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import React from "react";
import type { GitHubStats } from "@/types/github";
import { getWrappedYear } from "@/wrapped.config";
import { useTheme } from "@/components/ThemeProvider";
import { deriveRarity, deriveSerial, percentileFromRank } from "@/lib/rankInfo";

/** 3D tilt rank card with foil sheen, serial/rarity, and per-theme frame. */
export default function CommitRank({ stats }: { stats: GitHubStats }) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const theme = useTheme();

    const mouseX = useSpring(x, { stiffness: 50, damping: 20 });
    const mouseY = useSpring(y, { stiffness: 50, damping: 20 });

    const rotateX = useTransform(mouseY, [-0.5, 0.5], ["12deg", "-12deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-12deg", "12deg"]);
    const sheenX = useTransform(mouseX, [-0.5, 0.5], ["20%", "80%"]);
    const sheenY = useTransform(mouseY, [-0.5, 0.5], ["20%", "80%"]);
    const sheen = useMotionTemplate`radial-gradient(circle at ${sheenX} ${sheenY}, color-mix(in oklab, var(--w-accent) 28%, transparent) 0%, color-mix(in oklab, var(--w-accent2) 18%, transparent) 35%, transparent 65%)`;

    function handleMouseMove(e: React.MouseEvent) {
        const rect = e.currentTarget.getBoundingClientRect();
        const xPct = (e.clientX - rect.left) / rect.width - 0.5;
        const yPct = (e.clientY - rect.top) / rect.height - 0.5;
        x.set(xPct);
        y.set(yPct);
    }

    const percentile = percentileFromRank(stats.commitRank || "0");
    const serial = deriveSerial(percentile);
    const rarity = deriveRarity(percentile);

    return (
        <div
            className="w-full h-full flex items-center justify-center overflow-hidden relative"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => { x.set(0); y.set(0); }}
        >
            {/* Background rings (like intro) */}
            {[...Array(4)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute rounded-full border border-w-line"
                    initial={{ width: 100, height: 100, opacity: 0 }}
                    animate={{ width: [100, 780], height: [100, 780], opacity: [0.5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, delay: i * 0.9, ease: "easeOut" }}
                />
            ))}
            <motion.div
                style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                className="relative z-10 w-[88%] max-w-md aspect-[3/4]"
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 bg-w-surface border border-w-line rounded-[var(--w-radius)] overflow-hidden"
                >
                    {/* Card background image (like intro/total commits) */}
                    <div className="absolute inset-0 z-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80"
                            alt=""
                            aria-hidden="true"
                            className="w-full h-full object-cover opacity-25 scale-105"
                            loading="eager"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-w-bg/70 via-w-bg/45 to-w-bg/85" />
                    </div>
                    <RankFrame themeId={theme.id} />
                    <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 mix-blend-screen" style={{ background: sheen, opacity: 0.9 }} />
                    <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 z-20"
                        style={{ background: "linear-gradient(100deg, transparent, color-mix(in oklab, var(--w-accent2) 35%, transparent), transparent)" }}
                        initial={{ x: "0%" }}
                        animate={{ x: "500%" }}
                        transition={{ duration: 1.2, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    />

                    <div className="h-full flex flex-col justify-between p-10 relative z-10">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-mono text-xs uppercase tracking-[0.25em] text-w-muted font-bold">Rank</p>
                                <p className="font-mono text-sm text-w-muted">#{getWrappedYear(stats)}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-mono text-[10px] text-w-muted mt-1">{serial}</p>
                            </div>
                        </div>

                        <div className="space-y-4 text-center">
                            <p className="text-lg text-w-muted font-medium tracking-wide uppercase">You reached the</p>
                            <h1 className="font-display text-5xl md:text-6xl text-w-fg leading-[0.95]">
                                {stats.rankTitle || stats.commitRank}
                            </h1>
                            <p className="font-stat stat-fluid tabular-nums text-w-accent">{stats.commitRank}</p>
                            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-w-muted">{rarity}</p>
                        </div>

                        <div className="space-y-4">
                            <div className="h-1.5 w-full bg-w-fg/10 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: "100%" }}
                                    transition={{ delay: 0.4, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                                    className="h-full bg-w-accent rounded-full"
                                />
                            </div>
                            <p className="text-center text-sm text-w-muted">
                                Top contributor percentile
                            </p>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}

function RankFrame({ themeId }: { themeId: string }) {
    if (themeId === "doomsday") {
        return <div aria-hidden="true" className="absolute inset-2 border border-w-accent/30 pointer-events-none"><div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-w-accent" /><div className="absolute -top-1 -right-1 w-6 h-6 border-t-2 border-r-2 border-w-accent" /><div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-2 border-l-2 border-w-accent" /><div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-w-accent" /></div>;
    }
    if (themeId === "dune") {
        return <div aria-hidden="true" className="absolute inset-3 border border-w-accent/40 rounded-[calc(var(--w-radius)-6px)] pointer-events-none"><div className="absolute inset-2 border border-w-accent2/25 rounded-[calc(var(--w-radius)-10px)]" /></div>;
    }
    if (themeId === "minimal") {
        return <div aria-hidden="true" className="absolute inset-3 border border-w-line pointer-events-none" style={{ boxShadow: "inset 0 1px 2px rgba(0,0,0,0.08)" }} />;
    }
    if (themeId === "hailmary") {
        return <div aria-hidden="true" className="absolute top-4 right-4 pointer-events-none text-right"><p className="font-mono text-[8px] tracking-[0.2em] text-w-muted">CREW-ID</p><div className="mt-1 flex gap-[2px] justify-end">{Array.from({ length: 12 }, (_, i) => <span key={i} className="w-[2px] bg-w-muted/60" style={{ height: 8 + (i % 4) * 3 }} />)}</div></div>;
    }
    if (themeId === "michael") {
        return <div aria-hidden="true" className="absolute inset-3 border border-w-accent/50 rounded-[calc(var(--w-radius)-6px)] pointer-events-none" style={{ boxShadow: "inset 0 1px 0 rgba(255,233,168,0.25), 0 0 20px rgba(242,193,78,0.08)" }} />;
    }
    if (themeId === "odyssey") {
        return <div aria-hidden="true" className="absolute inset-3 border border-w-accent2/35 pointer-events-none"><div className="absolute top-1 left-1 w-3 h-3 border-t border-l border-w-accent2/60" /><div className="absolute top-1 right-1 w-3 h-3 border-t border-r border-w-accent2/60" /><div className="absolute bottom-1 left-1 w-3 h-3 border-b border-l border-w-accent2/60" /><div className="absolute bottom-1 right-1 w-3 h-3 border-b border-r border-w-accent2/60" /></div>;
    }
    return null;
}
