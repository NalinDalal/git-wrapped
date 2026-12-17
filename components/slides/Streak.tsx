"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";
import { useCopy } from "@/lib/useCopy";
import { useTheme } from "@/components/ThemeProvider";

/**
 * Longest streak slide ("the chain").
 * - <= 30 days: row/grid of day cells lighting up sequentially.
 * - > 30 days: 53-week strip with an SVG path animated along the streak range.
 * - Big number counts up in sync. Final cell pulses. Reduced motion shows static final state.
 */
export default function Streak({ stats }: { stats: GitHubStats }) {
    const copy = useCopy();
    const reduced = useReducedMotion();
    const days = Math.max(0, stats.longestStreak || 0);
    const [lit, setLit] = useState(0);

    useEffect(() => {
        if (reduced) return;
        const total = 1600;
        const start = performance.now();
        let raf = 0;
        const tick = (now: number) => {
            const p = Math.min(1, (now - start) / total);
            setLit(Math.round(p * days));
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [days, reduced]);

    const shown = reduced ? days : lit;

    return (
        <div className="w-full h-full flex flex-col justify-center items-center relative overflow-hidden px-6">
            <div className="relative z-10 text-center w-full max-w-md">
                <SlideEyebrow className="mb-6">Longest streak</SlideEyebrow>

                <h1 className="font-stat stat-fluid tabular-nums text-[clamp(3.5rem,18vw,10rem)] text-w-fg tracking-tight leading-none">
                    {shown}
                </h1>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-w-accent text-w-on-accent font-mono font-bold text-sm md:text-base uppercase tracking-[0.25em] px-6 py-3 rounded-[var(--w-radius)] inline-block mt-2"
                >
                    {copy.streakCaption}
                </motion.div>

                <div className="mt-10">
                    {days > 30 ? (
                        <WeekStrip days={days} lit={shown} reduced={!!reduced} />
                    ) : (
                        <DayCells days={days} lit={shown} reduced={!!reduced} />
                    )}
                </div>

                <StreakTwist days={days} lit={shown} />
            </div>
        </div>
    );
}

function DayCells({ days, lit, reduced }: { days: number; lit: number; reduced: boolean }) {
    const cells = Math.max(days, 1);
    return (
        <div className="flex flex-wrap gap-2 justify-center max-w-sm mx-auto">
            {Array.from({ length: cells }, (_, i) => {
                const on = i < lit;
                const isLast = i === lit - 1 && lit === days && days > 0;
                return (
                    <motion.div
                        key={i}
                        className={`h-4 w-4 rounded-[2px] border ${on ? "bg-w-accent border-w-accent" : "bg-w-fg/5 border-w-line"}`}
                        animate={!reduced && isLast ? { scale: [1, 1.35, 1] } : { scale: 1 }}
                        transition={{ duration: 0.5, repeat: !reduced && isLast ? Infinity : 0, repeatDelay: 1.2 }}
                    />
                );
            })}
        </div>
    );
}

function WeekStrip({ days, lit, reduced }: { days: number; lit: number; reduced: boolean }) {
    // 53 weeks * 7 days = 371 cells; show the streak range as a path along a 53-col grid.
    const cols = 53;
    const rows = 7;
    const total = cols * rows;
    const litClamped = Math.min(days, total);
    const progress = litClamped > 0 ? Math.min(1, lit / litClamped) : 0;

    // Build a path that snakes down columns for the streak length.
    const path = useMemo(() => {
        const cell = 6;
        const gap = 2;
        const x0 = 10;
        const y0 = 10;
        let d = "";
        for (let i = 0; i < litClamped; i++) {
            const col = Math.floor(i / rows);
            const row = i % rows;
            const x = x0 + col * (cell + gap) + cell / 2;
            const y = y0 + row * (cell + gap) + cell / 2;
            d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
        }
        return d || "M 10 10";
    }, [litClamped]);

    const width = 10 + cols * 8 + 10;
    const height = 10 + rows * 8 + 10;

    return (
        <div className="w-full overflow-hidden">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label={`${days} day streak`}>
                {/* background grid */}
                {Array.from({ length: cols * rows }, (_, i) => {
                    const col = Math.floor(i / rows);
                    const row = i % rows;
                    const x = 10 + col * 8;
                    const y = 10 + row * 8;
                    const inRange = i < litClamped;
                    return <rect key={i} x={x} y={y} width={5} height={5} rx={1} className={inRange ? "fill-w-accent/15" : "fill-w-fg/5"} />;
                })}
                {/* streak path */}
                <motion.path
                    d={path}
                    fill="none"
                    stroke="var(--w-accent)"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: reduced ? 1 : 0 }}
                    animate={{ pathLength: reduced ? 1 : progress }}
                    transition={{ duration: reduced ? 0 : 0.1, ease: "linear" }}
                />
            </svg>
            <p className="font-mono text-[10px] text-w-muted mt-2 uppercase tracking-wider">{litClamped} days shown as a 53-week strip</p>
        </div>
    );
}

function StreakTwist({ days, lit }: { days: number; lit: number }) {
    const theme = useTheme();
    const id = theme.id;
    const reduced = useReducedMotion();
    if (reduced) return null;
    if (id === "doomsday") {
        return <p className="mt-4 font-mono text-[10px] tracking-[0.3em] text-w-accent/80">T-minus {Math.max(0, days - lit)} days</p>;
    }
    if (id === "dune") {
        return (
            <div className="mt-4 flex justify-center gap-1">
                {Array.from({ length: 8 }, (_, i) => <span key={i} className="w-1 h-1 rounded-full bg-w-accent/60" style={{ animation: `streak-rise ${2 + i * 0.2}s linear infinite`, animationDelay: `${i * 0.15}s` }} />)}
                <style>{`@keyframes streak-rise { from { transform: translateY(0); opacity:.6; } to { transform: translateY(-14px); opacity:0; } }`}</style>
            </div>
        );
    }
    if (id === "hailmary") {
        return <p className="mt-4 font-mono text-[10px] tracking-[0.25em] text-w-muted">TRANSIT DAY {lit} / {days}</p>;
    }
    if (id === "odyssey") {
        return (
            <div className="mt-4 flex justify-center gap-2">
                {Array.from({ length: 5 }, (_, i) => <span key={i} className="w-1.5 h-1.5 rounded-full bg-w-accent" style={{ opacity: 0.3 + i * 0.15, animation: `streak-rise ${1.8 + i * 0.2}s linear infinite` }} />)}
                <style>{`@keyframes streak-rise { from { transform: translateY(0); opacity:.8; } to { transform: translateY(-12px); opacity:0; } }`}</style>
            </div>
        );
    }
    if (id === "michael") {
        return <div className="mt-4 h-[2px] w-40 mx-auto bg-gradient-to-r from-transparent via-w-accent to-transparent opacity-70" />;
    }
    return null;
}


