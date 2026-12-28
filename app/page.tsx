"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CustomizePanel from "@/components/CustomizePanel";
import { useRouter } from "next/navigation";
import type { ThemeId, WorldId, WrappedConfig } from "@/types/wrapped";
import type { GitHubStats } from "@/types/github";
import { defaultWrappedConfig, getWrappedYear } from "@/wrapped.config";
import { WORLD_META } from "@/lib/worldModel";
import { ArrowLeft, Github, Play, Settings2 } from "lucide-react";
import ThemeProvider from "@/components/ThemeProvider";
import ThemeBackdrop from "@/components/ThemeBackdrop";
import WrappedIcon from "@/components/WrappedIcon";

export default function Home() {
    const [username, setUsername] = useState("");
    const [stats, setStats] = useState<GitHubStats | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showCustomize, setShowCustomize] = useState(false);
    const [theme, setTheme] = useState<ThemeId>(defaultWrappedConfig.theme);
    const [world, setWorld] = useState<WorldId>(defaultWrappedConfig.world);
    const router = useRouter();
    const wrappedYear = getWrappedYear(stats ?? undefined);

    async function handleFetch(e?: React.FormEvent, nameOverride?: string) {
        e?.preventDefault();
        const name = (nameOverride ?? username).trim();
        if (!name) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/stats?username=${encodeURIComponent(name)}`);
            if (!res.ok) {
                const body = await res.json().catch(() => null);
                throw new Error(body?.error || (res.status === 404 ? "User not found" : "Failed to fetch stats"));
            }
            const data = await res.json();
            setStats(data);
            setShowCustomize(false);
            const url = new URL(window.location.href);
            url.searchParams.set("u", name);
            window.history.replaceState(null, "", url.toString());
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const fromUrl = (params.get("u") || params.get("username") || "").trim();
        if (fromUrl) {
            setUsername(fromUrl);
            void handleFetch(undefined, fromUrl);
        }
        // Run once on mount; URL is the initial deep-link source.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleGenerate = (config: WrappedConfig) => {
        sessionStorage.setItem("wrappedConfig", JSON.stringify(config));
        sessionStorage.setItem("wrappedStats", JSON.stringify(stats));
        router.push("/wrapped");
    };

    const handleBack = () => {
        setStats(null);
        setError(null);
        setShowCustomize(false);
        const url = new URL(window.location.href);
        url.searchParams.delete("u");
        url.searchParams.delete("username");
        window.history.replaceState(null, "", url.toString());
    };

    return (
        <main className="min-h-screen bg-[#050505] text-white relative overflow-hidden selection:bg-white/20">
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute -top-32 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
                <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-white/[0.03] blur-3xl" />
            </div>

            <div className="relative z-10 container mx-auto px-4 min-h-screen flex flex-col items-center justify-center py-12">
                <AnimatePresence mode="wait">
                    {!stats ? (
                        <motion.div
                            key="input"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="w-full max-w-md text-center space-y-8"
                        >
                            <div className="space-y-3">
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                    className="inline-flex p-3 rounded-2xl bg-white/5 border border-white/10 mb-2"
                                >
                                    <Github className="w-8 h-8" />
                                </motion.div>
                                <p className="font-mono text-xs font-medium text-white/40 uppercase tracking-[0.25em]">
                                    {wrappedYear} Edition
                                </p>
                                <h1 className="text-5xl sm:text-6xl font-black tracking-tighter bg-gradient-to-br from-white to-white/50 bg-clip-text text-transparent">
                                    Git Wrapped
                                </h1>
                                <p className="text-white/55 text-lg leading-relaxed">
                                    Your {wrappedYear} coding story, told like it matters.
                                </p>
                            </div>

                            <form onSubmit={handleFetch} className="space-y-3">
                                <div className="relative flex gap-2 bg-[#0A0A0A] p-2 rounded-xl border border-white/10 hover:border-white/20 focus-within:border-white/25 transition-colors">
                                    <label htmlFor="github-username" className="sr-only">GitHub username</label>
                                    <Input
                                        id="github-username"
                                        placeholder="GitHub username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        autoCapitalize="off"
                                        autoCorrect="off"
                                        spellCheck={false}
                                        autoFocus
                                        className="bg-transparent border-none text-lg h-12 focus-visible:ring-0 placeholder:text-white/25"
                                    />
                                    <Button
                                        type="submit"
                                        disabled={loading || !username.trim()}
                                        className="h-12 px-7 bg-white text-black hover:bg-gray-200 font-bold rounded-lg transition-all disabled:opacity-50"
                                    >
                                        {loading ? (
                                            <span className="flex items-center gap-2">
                                                <span className="w-4 h-4 border-2 border-black/25 border-t-black rounded-full animate-spin" />
                                                Loading
                                            </span>
                                        ) : (
                                            "Reveal"
                                        )}
                                    </Button>
                                </div>
                                <p className="text-xs text-white/30">
                                    Public GitHub profile. Stats are scoped to {wrappedYear}.
                                </p>
                            </form>

                            {error && (
                                <motion.p
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-red-400 text-sm"
                                    role="alert"
                                >
                                    {error}
                                </motion.p>
                            )}

                            <p className="text-xs text-white/25 pt-2">
                                Made by <span className="text-white/45">nerdev</span>
                            </p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="preview"
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="w-full max-w-4xl grid md:grid-cols-2 gap-10 md:gap-12 items-center"
                        >
                            <div className="order-2 md:order-1 relative aspect-[4/5] md:aspect-square max-h-[600px] w-full">
                                <ThemeProvider
                                    themeId={theme}
                                    className="relative h-full border border-w-line rounded-[calc(var(--w-radius)_*_1.5)] overflow-hidden shadow-2xl shadow-black/40"
                                >
                                    <ThemeBackdrop seed={username || "git-wrapped"} />
                                    <div className="relative z-10 h-full p-8 flex flex-col justify-between">
                                        <div className="space-y-1">
                                            <p className="font-mono text-xs font-medium text-w-muted uppercase tracking-[0.25em]">{wrappedYear} Wrapped</p>
                                            <h2 className="font-display text-3xl text-w-fg">@{stats.username ?? username}</h2>
                                        </div>

                                        <div className="space-y-5">
                                            <div className="flex items-baseline gap-2">
                                                <span className="font-stat stat-fluid tabular-nums text-6xl text-w-fg leading-none">
                                                    {stats.totalCommits}
                                                </span>
                                                <span className="text-xl text-w-muted">contributions</span>
                                            </div>
                                            <div className="h-1 w-full bg-w-fg/10 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: "100%" }}
                                                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                                                    className="h-full bg-w-accent"
                                                />
                                            </div>
                                            <div className="grid grid-cols-3 gap-3 pt-1">
                                                <div>
                                                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-w-muted">Commits</p>
                                                    <p className="mt-1 text-lg font-semibold text-w-fg tabular-nums">{(stats.contributionBreakdown?.commits ?? 0).toLocaleString()}</p>
                                                </div>
                                                <div>
                                                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-w-muted">Days coded</p>
                                                    <p className="mt-1 text-lg font-semibold text-w-fg tabular-nums">{(stats.daysOfCoding ?? 0).toLocaleString()}</p>
                                                </div>
                                                <div>
                                                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-w-muted">Streak</p>
                                                    <p className="mt-1 text-lg font-semibold text-w-fg tabular-nums">{stats.longestStreak}d</p>
                                                </div>
                                            </div>
                                            <p className="text-sm text-w-muted">
                                                Peak day: <span className="text-w-fg">{stats.mostActiveDate ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${stats.mostActiveDate.date}T00:00:00Z`)) : "N/A"}</span>
                                                {stats.mostActiveDate ? <span className="text-w-muted"> ({stats.mostActiveDate.contributions})</span> : null}
                                                {" · "}Top lang: <span className="text-w-fg">{stats.topLanguages[0] ?? "—"}</span>
                                            </p>
                                        </div>

                                        <div className="flex justify-between items-end gap-4">
                                            <div className="bg-w-fg/5 px-4 py-2 rounded-full border border-w-line flex items-center gap-2">
                                                <WrappedIcon name={stats.rankIcon} className="w-4 h-4 text-w-accent" />
                                                <span className="text-sm font-medium text-w-fg">{stats.rankTitle}</span>
                                            </div>
                                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-w-muted">
                                                {WORLD_META[world].name}
                                            </p>
                                        </div>
                                    </div>
                                </ThemeProvider>
                            </div>

                            <div className="order-1 md:order-2 space-y-8 md:max-h-[80vh] md:overflow-y-auto md:pr-2">
                                <div className="space-y-3">
                                    <button
                                        type="button"
                                        onClick={handleBack}
                                        className="inline-flex items-center gap-2 text-sm text-white/45 hover:text-white transition-colors"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        Change user
                                    </button>
                                    <div className="space-y-2">
                                        <h2 className="text-3xl font-bold tracking-tight">Your year in code</h2>
                                        <p className="text-white/55">
                                            Ready to watch <span className="text-white/80">@{stats.username ?? username}</span>&apos;s {wrappedYear} story?
                                        </p>
                                        <p className="text-white/40 text-sm">
                                            World: <span className="text-white/70">{WORLD_META[world].name}</span> — {WORLD_META[world].tagline}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3">
                                    {!showCustomize ? (
                                        <>
                                            <Button
                                                onClick={() => handleGenerate({ ...defaultWrappedConfig, theme, world })}
                                                className="h-14 text-lg bg-white text-black hover:bg-gray-200 rounded-xl font-bold flex items-center gap-2 justify-center group"
                                            >
                                                <Play className="w-5 h-5 fill-current group-hover:scale-110 transition-transform" />
                                                Play Wrapped
                                            </Button>
                                            <Button
                                                variant="outline"
                                                onClick={() => setShowCustomize(true)}
                                                className="h-14 text-lg bg-transparent text-white border-white/10 hover:bg-white/10 hover:text-white rounded-xl flex items-center gap-2 justify-center"
                                            >
                                                <Settings2 className="w-5 h-5" />
                                                Customize
                                            </Button>
                                            <p className="text-xs text-white/35 text-center pt-1">
                                                Pick a theme and world, or customize the slide lineup.
                                            </p>
                                        </>
                                    ) : (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-[#111] p-6 rounded-2xl border border-white/10"
                                        >
                                            <div className="flex justify-between items-center mb-4">
                                                <h3 className="font-semibold">Story settings</h3>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowCustomize(false)}
                                                    className="text-xs text-white/50 hover:text-white transition-colors"
                                                >
                                                    Close
                                                </button>
                                            </div>
                                            <CustomizePanel
                                                onGenerate={handleGenerate}
                                                theme={theme}
                                                onThemeChange={setTheme}
                                                world={world}
                                                onWorldChange={setWorld}
                                            />
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </main>
    );
}
