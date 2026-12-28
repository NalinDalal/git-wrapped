"use client";
import { motion } from "motion/react";
import { useState, useMemo, useRef, useCallback, type ReactNode } from "react";
import { toPng } from "html-to-image";
import { Download } from "lucide-react";
import type { GitHubStats } from "@/types/github";
import { getWrappedYear } from "@/wrapped.config";
import { useTheme } from "@/components/ThemeProvider";
import { useCopy } from "@/lib/useCopy";

function Stamp({
    children,
    delay = 0,
    rotate = -6,
    className = "",
}: {
    children: ReactNode;
    delay?: number;
    rotate?: number;
    className?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 2.6, rotate: rotate - 10, y: -18 }}
            animate={{ opacity: 1, scale: 1, rotate, y: 0 }}
            transition={{
                default: { type: "spring", stiffness: 760, damping: 26, mass: 0.7, delay },
                opacity: { duration: 0.06, delay },
            }}
            style={{ transformOrigin: "center center" }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export default function Summary({ stats }: { stats: GitHubStats }) {
    const [mode, setMode] = useState<"card" | "receipt">("card");
    const cardRef = useRef<HTMLDivElement>(null);
    const receiptRef = useRef<HTMLDivElement>(null);
    const [downloading, setDownloading] = useState(false);
    const theme = useTheme();
    const copy = useCopy();

    const barcodeBars = useMemo(() => {
        return Array.from({ length: 20 }, (_, i) => ({
            width: i % 3 === 0 ? 4 : 2,
            opacity: i % 4 === 0 ? 0.5 : 1,
        }));
    }, []);

    const handleDownload = useCallback(async () => {
        const node = mode === "card" ? cardRef.current : receiptRef.current;
        if (!node || downloading) return;

        setDownloading(true);
        try {
            const dataUrl = await toPng(node, {
                pixelRatio: 3,
                backgroundColor: mode === "receipt" ? theme.colors.paper : theme.colors.bg,
            });
            const link = document.createElement("a");
            link.download = `git-wrapped-${stats.username || "user"}-${getWrappedYear(stats)}.png`;
            link.href = dataUrl;
            link.click();
        } catch (err) {
            console.error("Download failed:", err);
        }
        setDownloading(false);
    }, [mode, downloading, stats, theme]);

    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-center p-4 pt-4 relative overflow-y-auto">

            {/* Mode toggle + download */}
            <div className="absolute top-6 right-6 z-20 flex items-center gap-2">
                <button
                    onClick={handleDownload}
                    onPointerDown={(e) => e.stopPropagation()}
                    disabled={downloading}
                    className="p-2 rounded-full bg-w-fg/10 text-w-fg/70 hover:text-w-fg hover:bg-w-fg/20 transition-colors disabled:opacity-50"
                    aria-label="Download as image"
                >
                    <Download className="w-4 h-4" />
                </button>
                <div className="flex bg-w-fg/10 rounded-full p-1">
                    <button
                        onClick={() => setMode("card")}
                        onPointerDown={(e) => e.stopPropagation()}
                        aria-pressed={mode === "card"}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${mode === "card" ? "bg-w-fg text-w-bg" : "text-w-fg/60"}`}
                    >
                        Card
                    </button>
                    <button
                        onClick={() => setMode("receipt")}
                        onPointerDown={(e) => e.stopPropagation()}
                        aria-pressed={mode === "receipt"}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${mode === "receipt" ? "bg-w-fg text-w-bg" : "text-w-fg/60"}`}
                    >
                        Receipt
                    </button>
                </div>
            </div>

            {mode === "card" ? (
                /* ==================== CARD MODE ==================== */
                <motion.div
                    key="card"
                    initial={{ scale: 0.94, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-full max-w-2xl"
                >
                    <div ref={cardRef} className="min-h-[min(72vh,560px)] bg-w-surface border border-w-line rounded-[var(--w-radius)] p-6 md:p-8 flex flex-col justify-between gap-4">

                        {/* Header */}
                        <div className="flex items-start justify-between gap-3 pb-2">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-w-fg rounded-[calc(var(--w-radius)/1.5)] flex items-center justify-center">
                                    <svg className="w-6 h-6 text-w-bg" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="font-display text-xl text-w-fg leading-tight">Git Wrapped</h2>
                                    <p className="font-mono text-xs text-w-muted uppercase tracking-[0.2em]">{getWrappedYear(stats)} Edition</p>
                                    {stats.username && (
                                        <p className="font-mono text-sm text-w-accent mt-1">@{stats.username}</p>
                                    )}
                                </div>
                            </div>
                            <Stamp delay={0.75} rotate={-7} className="shrink-0 mt-1">
                                <div className="border-2 border-w-accent/80 text-w-accent rounded-[4px] px-2.5 py-1.5 bg-w-accent/[0.06]">
                                    <p className="font-mono text-[9px] font-black uppercase tracking-[0.22em] leading-none">Year</p>
                                    <p className="font-display text-base leading-none mt-1 tracking-wide">COMPLETE</p>
                                </div>
                            </Stamp>
                        </div>

                        {/* Stats grid -->
                        <div className="grid grid-cols-2 gap-4 py-4">
                            <div className="col-span-2 p-4 bg-w-fg/5 rounded-[var(--w-radius)]">
                                <p className="font-mono text-w-muted text-xs uppercase tracking-wider mb-2">Total Contributions</p>
                                <Stamp delay={0.2} rotate={-2} className="inline-block">
                                    <p className="font-stat stat-fluid tabular-nums text-4xl text-w-fg leading-none">{(stats.totalCommits ?? 0).toLocaleString()}</p>
                                </Stamp>
                            </div>

                            <div className="p-3 bg-w-fg/5 rounded-[var(--w-radius)]">
                                <p className="font-mono text-w-muted text-xs uppercase tracking-wider mb-2">Total Commits</p>
                                <p className="text-xl font-bold text-w-fg tabular-nums">
                                    {(stats.contributionBreakdown?.commits ?? 0).toLocaleString()}
                                </p>
                            </div>

                            <div className="p-3 bg-w-fg/5 rounded-[var(--w-radius)]">
                                <p className="font-mono text-w-muted text-xs uppercase tracking-wider mb-2">Days of Coding</p>
                                <p className="text-xl font-bold text-w-fg tabular-nums">{(stats.daysOfCoding ?? 0).toLocaleString()}</p>
                            </div>

                            <div className="p-3 bg-w-fg/5 rounded-[var(--w-radius)]">
                                <p className="font-mono text-w-muted text-xs uppercase tracking-wider mb-2">Top Lang</p>
                                <p className="text-xl font-bold text-w-accent truncate">
                                    {stats.topLanguages?.[0] || "N/A"}
                                </p>
                            </div>

                            <div className="p-3 bg-w-fg/5 rounded-[var(--w-radius)]">
                                <p className="font-mono text-w-muted text-xs uppercase tracking-wider mb-2">Best Streak</p>
                                <Stamp delay={0.45} rotate={2} className="inline-block">
                                    <p className="text-xl font-bold text-w-fg tabular-nums">{stats.longestStreak} days</p>
                                </Stamp>
                            </div>

                            <div className="col-span-2 p-3 bg-w-fg/5 rounded-[var(--w-radius)]">
                                <p className="font-mono text-w-muted text-xs uppercase tracking-wider mb-2">Most Active Date</p>
                                <p className="text-lg font-bold text-w-fg">
                                    {stats.mostActiveDate
                                        ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${stats.mostActiveDate.date}T00:00:00Z`))
                                        : "N/A"}
                                </p>
                                <p className="text-xs text-w-muted mt-1">
                                    {stats.mostActiveDate ? `${stats.mostActiveDate.contributions} contributions` : "No activity yet"}
                                </p>
                            </div>
                        </div>

                        {/* Activity review */}
                        <div className="rounded-[var(--w-radius)] p-3 bg-w-fg/[0.03]">
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-w-muted mb-3">Activity review</p>
                            {(() => {
                                const items = [
                                    { label: "Commits", value: stats.contributionBreakdown?.commits ?? stats.totalCommits ?? 0 },
                                    { label: "Pull requests", value: stats.pullRequests?.opened || 0 },
                                    { label: "Code reviews", value: stats.pullRequests?.reviewed || 0 },
                                    { label: "Issues closed", value: stats.issuesClosed || 0 },
                                ];
                                const max = Math.max(1, ...items.map((i) => i.value));
                                return (
                                    <div className="space-y-2">
                                        {items.map((item) => (
                                            <div key={item.label} className="flex items-center gap-2">
                                                <span className="w-20 font-mono text-[10px] text-w-muted uppercase tracking-wider">{item.label}</span>
                                                <div className="flex-1 h-1.5 bg-w-fg/10 rounded-full overflow-hidden">
                                                    <div className="h-full bg-w-accent rounded-full" style={{ width: `${Math.max(4, (item.value / max) * 100)}%` }} />
                                                </div>
                                                <span className="w-8 text-right font-mono text-[11px] tabular-nums text-w-fg">{item.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Footer */}
                        <div className="text-left pt-3">
                            {stats.archetype && (
                                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-w-accent mb-2">
                                    {stats.archetype.name}
                                </p>
                            )}
                            <Stamp delay={1.0} rotate={-3} className="inline-block mb-3">
                                <div className="inline-block px-3 py-1.5 rounded-full bg-w-accent text-w-on-accent font-mono font-bold text-xs uppercase tracking-wider">
                                    {stats.commitRank}
                                </div>
                            </Stamp>
                            <p className="text-w-muted text-xs">Made by <span className="text-w-fg/70">nerdev</span></p>
                        </div>
                    </div>
                </motion.div>
            ) : (
                /* ==================== RECEIPT MODE ==================== */
                <motion.div
                    key="receipt"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-full max-w-2xl"
                >
                    <div ref={receiptRef} className="bg-w-paper text-w-paper-ink font-mono p-4 md:p-6 relative overflow-y-auto">
                        {/* Jagged top */}
                        <div className="absolute inset-x-0 top-0 h-6 bg-w-paper" style={{ clipPath: "polygon(0 100%, 5% 0, 10% 100%, 15% 0, 20% 100%, 25% 0, 30% 100%, 35% 0, 40% 100%, 45% 0, 50% 100%, 55% 0, 60% 100%, 65% 0, 70% 100%, 75% 0, 80% 100%, 85% 0, 90% 100%, 95% 0, 100% 100%)" }} />

                        <div className="text-center mb-4 md:mb-6">
                            <h2 className="font-display text-xl uppercase tracking-tight">Git Wrapped</h2>
                            <p className="text-xs uppercase">{getWrappedYear(stats)} Order #001</p>
                            <p className="text-xs">Served to: @{stats.username || "developer"}</p>
                            <Stamp delay={0.75} rotate={-6} className="inline-block mt-2">
                                <span className="inline-block border border-w-paper-ink/60 px-2 py-1 text-[10px] font-black uppercase tracking-[0.2em]">Year Complete</span>
                            </Stamp>
                        </div>

                        <div className="border-t border-dashed border-w-paper-ink/20 py-3 space-y-2 text-sm uppercase">
                            <div className="flex justify-between items-center">
                                <span>Total Contributions</span>
                                <Stamp delay={0.2} rotate={-2} className="inline-block">
                                    <span className="font-bold tabular-nums">{stats.totalCommits}</span>
                                </Stamp>
                            </div>
                            <div className="flex justify-between">
                                <span>Total Commits</span>
                                <span className="font-bold tabular-nums">{(stats.contributionBreakdown?.commits ?? 0).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Days of Coding</span>
                                <span className="font-bold tabular-nums">{(stats.daysOfCoding ?? 0).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>Day Streak</span>
                                <Stamp delay={0.45} rotate={2} className="inline-block">
                                    <span className="font-bold tabular-nums">{stats.longestStreak}</span>
                                </Stamp>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>Most Active Date</span>
                                <span className="font-bold">
                                    {stats.mostActiveDate
                                        ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${stats.mostActiveDate.date}T00:00:00Z`))
                                        : "N/A"}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>Active Month</span>
                                <span className="font-bold">{stats.mostActiveMonth?.name || "N/A"}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>Top Lang</span>
                                <span className="font-bold">{stats.topLanguages?.[0] || "N/A"}</span>
                            </div>
                            {stats.archetype && (
                                <div className="flex justify-between items-center">
                                    <span>Archetype</span>
                                    <span className="font-bold">{stats.archetype.name}</span>
                                </div>
                            )}
                            <div className="flex justify-between items-center text-w-paper-ink/50">
                                <span>Sleep Lost</span>
                                <span>∞</span>
                            </div>
                        </div>

                        <div className="border-t border-dashed border-w-paper-ink/20 pt-4 pb-6 text-center">
                            <Stamp delay={1.0} rotate={-4} className="inline-block">
                                <p className="text-2xl font-black">{stats.commitRank}</p>
                            </Stamp>
                            <p className="text-[10px] mt-2">{copy.receiptFooter}</p>
                            <p className="text-[10px] mt-1 text-w-paper-ink/60">Made by nerdev</p>
                            <div className="mt-3 flex items-end justify-center gap-3">
                                <div className="opacity-80">
                                    <div className="h-6 w-28 flex gap-1 justify-center">
                                        {barcodeBars.map((bar, i) => (
                                            <div
                                                key={i}
                                                className="bg-w-paper-ink"
                                                style={{
                                                    width: bar.width,
                                                    height: "100%",
                                                    opacity: bar.opacity,
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                                {/* QR code to the profile */}
                                <div className="flex flex-col items-center gap-1">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=96x96&margin=0&data=${encodeURIComponent(`https://github.com/${stats.username || "github"}`)}`}
                                        alt={`QR code for github.com/${stats.username || "profile"}`}
                                        width={64}
                                        height={64}
                                        className="bg-white p-1"
                                        crossOrigin="anonymous"
                                    />
                                    <span className="text-[8px] uppercase tracking-wider text-w-paper-ink/60">scan profile</span>
                                </div>
                            </div>
                        </div>

                        {/* Jagged bottom */}
                        <div className="absolute inset-x-0 bottom-0 h-6 bg-w-paper" style={{ clipPath: "polygon(0 0, 5% 100%, 10% 0, 15% 100%, 20% 0, 25% 0, 30% 0, 35% 0, 40% 0, 45% 0, 50% 0, 55% 0, 60% 0, 65% 0, 70% 0, 75% 0, 80% 0, 85% 0, 90% 0, 95% 0, 100% 0)" }} />
                    </div>
                </motion.div>
            )}
        </div>
    );
}
