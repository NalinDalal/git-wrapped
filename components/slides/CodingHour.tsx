"use client";
import { motion } from "motion/react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

function formatHour(hour: number): string {
    if (hour === 0) return "12 AM";
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return "12 PM";
    return `${hour - 12} PM`;
}

function formatDuration(minutes: number): string {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest > 0 ? `${hours}h ${rest}m` : `${hours}h`;
}

const TICK_HOURS = [0, 6, 12, 18] as const;

export default function CodingHour({ stats }: { stats: GitHubStats }) {
    const analysis = stats.commitAnalysis;

    if (!analysis || analysis.sampleSize === 0 || analysis.peakHour < 0) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 relative overflow-hidden">
                <div className="relative z-10 max-w-md text-center">
                    <SlideEyebrow className="mb-4">Your coding hour</SlideEyebrow>
                    <h2 className="font-display text-4xl md:text-5xl text-w-fg leading-tight">
                        Nocturnal, but offline.
                    </h2>
                    <p className="text-w-muted mt-4">
                        GitHub&apos;s commit search didn&apos;t return public commits for this year, so there&apos;s no clock to read yet.
                    </p>
                </div>
            </div>
        );
    }

    const { hours, peakHour, timeLabel, weekendShare, longestSessionMinutes, longestSessionCommits, sampleSize } = analysis;
    const maxCount = Math.max(...hours, 1);
    const center = 160;
    const innerRadius = 84;
    const maxBarLength = 42;
    const weekendPercent = Math.round(weekendShare * 100);

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-md text-center"
            >
                <SlideEyebrow className="mb-1">Your coding hour</SlideEyebrow>
                <p className="text-sm text-w-muted mb-2">When the commits actually happen</p>

                <div className="relative w-full max-w-[280px] aspect-square mx-auto my-2">
                    <svg viewBox="0 0 320 320" className="w-full h-full" aria-hidden="true">
                        {/* Inner ring */}
                        <circle cx={center} cy={center} r={innerRadius} fill="none" stroke="var(--w-line)" strokeWidth={1} />

                        {hours.map((count, hour) => {
                            const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
                            const cos = Math.cos(angle);
                            const sin = Math.sin(angle);
                            const ratio = count / maxCount;
                            const length = count > 0 ? 10 + ratio * maxBarLength : 6;
                            const isPeak = hour === peakHour;
                            return (
                                <motion.line
                                    key={hour}
                                    x1={center + cos * innerRadius}
                                    y1={center + sin * innerRadius}
                                    x2={center + cos * (innerRadius + length)}
                                    y2={center + sin * (innerRadius + length)}
                                    stroke={isPeak ? "var(--w-accent)" : count > 0 ? "var(--w-fg)" : "var(--w-line)"}
                                    strokeOpacity={isPeak ? 1 : count > 0 ? 0.35 + ratio * 0.45 : 0.9}
                                    strokeWidth={isPeak ? 9 : 6}
                                    strokeLinecap="round"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.15 + hour * 0.018, duration: 0.35 }}
                                />
                            );
                        })}

                        {TICK_HOURS.map((hour) => {
                            const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
                            const x = center + Math.cos(angle) * (innerRadius + maxBarLength + 20);
                            const y = center + Math.sin(angle) * (innerRadius + maxBarLength + 20);
                            return (
                                <text
                                    key={hour}
                                    x={x}
                                    y={y}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    className="fill-current text-w-muted font-mono"
                                    fontSize={11}
                                >
                                    {String(hour).padStart(2, "0")}
                                </text>
                            );
                        })}
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <motion.p
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3, type: "spring", stiffness: 180, damping: 18 }}
                            className="font-stat stat-fluid text-5xl text-w-fg leading-none"
                        >
                            {formatHour(peakHour)}
                        </motion.p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-w-muted mt-1">UTC</p>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-w-accent mt-2"
                        >
                            {timeLabel}
                        </motion.p>
                    </div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="grid grid-cols-3 gap-2 mt-4 border-t border-w-line pt-4"
                >
                    <div>
                        <p className="font-stat stat-fluid tabular-nums text-2xl text-w-fg leading-none">{weekendPercent}%</p>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-w-muted mt-1.5">Weekend</p>
                    </div>
                    <div className="border-x border-w-line">
                        <p className="font-display tabular-nums text-2xl text-w-fg leading-none">
                            {formatDuration(longestSessionMinutes)}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-w-muted mt-1.5">
                            Longest session
                        </p>
                    </div>
                    <div>
                        <p className="font-display tabular-nums text-2xl text-w-fg leading-none">
                            {longestSessionCommits}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-w-muted mt-1.5">
                            Session commits
                        </p>
                    </div>
                </motion.div>

                <p className="font-mono text-[10px] text-w-muted mt-4">
                    Based on a sample of {sampleSize.toLocaleString()} public commit{sampleSize === 1 ? "" : "s"} from GitHub (not every commit). Hours shown in UTC.
                </p>
            </motion.div>
        </div>
    );
}
