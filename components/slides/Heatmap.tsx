"use client";
import { motion } from "motion/react";
import { useMemo } from "react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

function getIntensity(count: number, max: number): number {
    if (count === 0) return 0;
    const ratio = count / max;
    if (ratio < 0.25) return 1;
    if (ratio < 0.5) return 2;
    if (ratio < 0.75) return 3;
    return 4;
}

const LEVELS = [
    "bg-w-fg/[0.06]",
    "bg-w-accent/25",
    "bg-w-accent/45",
    "bg-w-accent/72",
    "bg-w-accent",
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CELL = 12;
const GAP = 4;
const STEP = CELL + GAP; // 16px per week column

export default function Heatmap({ stats }: { stats: GitHubStats }) {
    const { weeks, maxCount, totalDays, activeDays } = useMemo(() => {
        const data = stats.calendarData || [];
        const max = Math.max(...data.map((d) => d.contributionCount), 1);
        const active = data.filter((d) => d.contributionCount > 0).length;

        const weekGrid: typeof data[] = [];
        for (let i = 0; i < data.length; i += 7) {
            weekGrid.push(data.slice(i, i + 7));
        }
        return { weeks: weekGrid, maxCount: max, totalDays: data.length, activeDays: active };
    }, [stats.calendarData]);

    const monthLabels = useMemo(() => {
        const labels: { month: string; weekIndex: number }[] = [];
        let lastMonth = -1;
        weeks.forEach((week, i) => {
            if (week.length === 0) return;
            // Use the first day in the week that represents the most common month in this column.
            const first = week[0];
            const month = parseInt(first.date.slice(5, 7), 10) - 1;
            if (month !== lastMonth) {
                labels.push({ month: MONTHS[month] ?? "", weekIndex: i });
                lastMonth = month;
            }
        });
        return labels;
    }, [weeks]);

    const dayLabels = ["", "Mon", "", "Wed", "", "Fri", ""];
    const gridWidth = weeks.length * STEP - GAP;
    const dayLabelWidth = 28;

    return (
        <div className="w-full h-full flex flex-col justify-center items-center p-6 md:p-8 relative overflow-hidden">
            <div className="relative z-10 w-full max-w-5xl">
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <SlideEyebrow className="mb-2">Activity</SlideEyebrow>
                    <div className="flex items-baseline gap-3">
                        <h2 className="font-stat stat-fluid tabular-nums text-6xl md:text-7xl text-w-fg leading-none">
                            {stats.totalCommits.toLocaleString()}
                        </h2>
                        <span className="text-lg md:text-xl text-w-muted">contributions</span>
                    </div>
                    <p className="text-sm text-w-muted mt-2">
                        {activeDays} active days out of {totalDays}
                    </p>
                </motion.div>

                <div className="w-full overflow-x-auto pb-2">
                    <div style={{ width: dayLabelWidth + gridWidth, minWidth: dayLabelWidth + gridWidth }}>
                        {/* Month labels aligned to actual week columns */}
                        <div className="relative h-5 mb-2" style={{ marginLeft: dayLabelWidth }}>
                            {monthLabels.map(({ month, weekIndex }) => (
                                <div
                                    key={`${month}-${weekIndex}`}
                                    className="absolute top-0 text-[10px] text-w-muted font-mono uppercase tracking-wider"
                                    style={{ left: weekIndex * STEP }}
                                >
                                    {month}
                                </div>
                            ))}
                        </div>

                        <div className="flex">
                            {/* Day labels */}
                            <div
                                className="flex flex-col shrink-0"
                                style={{ width: dayLabelWidth, gap: GAP }}
                            >
                                {dayLabels.map((label, i) => (
                                    <div
                                        key={i}
                                        className="flex items-center text-[10px] text-w-muted font-mono"
                                        style={{ height: CELL }}
                                    >
                                        {label}
                                    </div>
                                ))}
                            </div>

                            {/* Grid */}
                            <div className="flex" style={{ gap: GAP }}>
                                {weeks.map((week, wi) => (
                                    <div key={wi} className="flex flex-col" style={{ gap: GAP }}>
                                        {Array.from({ length: 7 }).map((_, di) => {
                                            const day = week[di];
                                            if (!day) {
                                                return <div key={di} style={{ width: CELL, height: CELL }} />;
                                            }
                                            const level = getIntensity(day.contributionCount, maxCount);
                                            // Progressive reveal: Jan -> Dec (left to right), with a small row shimmer.
                                            const delay = 0.15 + wi * 0.012 + di * 0.006;
                                            return (
                                                <motion.div
                                                    key={day.date}
                                                    initial={{ opacity: 0, scale: 0.6 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ delay, duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                                    className={`rounded-[3px] ${LEVELS[level]}`}
                                                    style={{ width: CELL, height: CELL }}
                                                    title={`${day.date}: ${day.contributionCount} contributions`}
                                                />
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Legend */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.9 }}
                            className="flex items-center gap-2 mt-4"
                            style={{ marginLeft: dayLabelWidth }}
                        >
                            <span className="text-[10px] text-w-muted font-mono uppercase tracking-wider">Less</span>
                            {LEVELS.map((cls, i) => (
                                <div key={i} className={`rounded-[3px] ${cls}`} style={{ width: CELL, height: CELL }} />
                            ))}
                            <span className="text-[10px] text-w-muted font-mono uppercase tracking-wider">More</span>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}
