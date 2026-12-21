"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CustomizePanel from "@/components/CustomizePanel";
import { useRouter } from "next/navigation";
import type { ThemeId, WorldId, WrappedConfig } from "@/types/wrapped";
import type { GitHubStats } from "@/types/github";
import { defaultWrappedConfig, getWrappedYear } from "@/wrapped.config";
import { WORLD_META } from "@/lib/worldModel";
import { Github, Play, Settings2 } from "lucide-react";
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

    async function handleFetch(e?: React.FormEvent) {
        e?.preventDefault();
        if (!username) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/stats?username=${username}`);
            if (!res.ok) {
                throw new Error(res.status === 404 ? "User not found" : "Failed to fetch stats");
            }
            const data = await res.json();
            setStats(data);
        } catch (error) {
            console.error(error);
            setError(error instanceof Error ? error.message : "An error occurred");
        }
        setLoading(false);
    }

    const handleGenerate = (config: WrappedConfig) => {
        sessionStorage.setItem("wrappedConfig", JSON.stringify(config));
        sessionStorage.setItem("wrappedStats", JSON.stringify(stats));
        router.push("/wrapped");
    };

    return (
        <main className="min-h-screen bg-[#050505] text-white relative selection:bg-white/20">

            <div className="relative z-10 container mx-auto px-4 min-h-screen flex flex-col items-center justify-center py-12">
                <AnimatePresence mode="wait">
                    {!stats ? (
                        // STATE 1: INPUT
                        <motion.div
                            key="input"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full max-w-md text-center space-y-8"
                        >
                            <div className="space-y-2">
                                <motion.div
                                    initial={{ scale: 0.9 }}
                                    animate={{ scale: 1 }}
                                    className="inline-block p-3 rounded-2xl bg-white/5 border border-white/10 mb-4"
                                >
                                    <Github className="w-8 h-8" />
                                </motion.div>
                                <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-br from-white to-white/50 bg-clip-text text-transparent">
                                    Git Wrapped
                                </h1>
                                <p className="text-white/50 text-lg">
                                    Your {wrappedYear} coding story awaits.
                                </p>
                            </div>

                            <form onSubmit={handleFetch} className="relative group">
                                <div className="relative flex gap-2 bg-[#0A0A0A] p-2 rounded-xl border border-white/10 group-hover:border-white/20 transition-colors">
                                    <Input
                                        placeholder="github_username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="bg-transparent border-none text-lg h-12 focus-visible:ring-0 placeholder:text-white/20"
                                    />
                                    <Button
                                        type="submit"
                                        disabled={loading}
                                        className="h-12 px-8 bg-white text-black hover:bg-gray-200 font-bold rounded-lg transition-all"
                                    >
                                        {loading ? (
                                            <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                                        ) : (
                                            "Reveal"
                                        )}
                                    </Button>
                                </div>
                            </form>
                            {error && (
                                <motion.p
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-red-400 text-sm mt-4"
                                >
                                    {error}
                                </motion.p>
                            )}
                        </motion.div>
                    ) : (
                        // STATE 2: PREVIEW & CUSTOMIZE
                        <motion.div
                            key="preview"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-full max-w-4xl grid md:grid-cols-2 gap-12 items-center"
                        >
                            {/* Left: The "Cover" Card, previews the selected theme */}
                            <div className="order-2 md:order-1 relative aspect-[4/5] md:aspect-square max-h-[600px] w-full">
                                <ThemeProvider
                                    themeId={theme}
                                    className="relative h-full border border-w-line rounded-[calc(var(--w-radius)_*_1.5)] overflow-hidden"
                                >
                                    <ThemeBackdrop seed={username || "git-wrapped"} />
                                    <div className="relative z-10 h-full p-8 flex flex-col justify-between">
                                        <div className="space-y-1">
                                            <p className="font-mono text-xs font-medium text-w-muted uppercase tracking-[0.25em]">{wrappedYear} Wrapped</p>
                                            <h2 className="font-display text-3xl text-w-fg">@{username}</h2>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex items-baseline gap-2">
                                                <span className="font-stat stat-fluid tabular-nums text-6xl text-w-fg leading-none">
                                                    {stats.totalCommits}
                                                </span>
                                                <span className="text-xl text-w-muted">commits</span>
                                            </div>
                                            <div className="h-1 w-full bg-w-fg/10 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: "100%" }}
                                                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                                                    className="h-full bg-w-accent"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-end">
                                            <div className="bg-w-fg/5 px-4 py-2 rounded-full border border-w-line flex items-center gap-2">
                                                <WrappedIcon name={stats.rankIcon} className="w-4 h-4 text-w-accent" />
                                                <span className="text-sm font-medium text-w-fg">{stats.rankTitle}</span>
                                            </div>
                                        </div>
                                    </div>
                                </ThemeProvider>
                            </div>

                            {/* Right: Controls */}
                            <div className="order-1 md:order-2 space-y-8 md:max-h-[80vh] md:overflow-y-auto md:pr-2">
                                <div className="space-y-2">
                                    <h2 className="text-3xl font-bold">Your Year in Code</h2>
                                    <p className="text-white/50">Ready to watch your story?</p>
                                    <p className="text-white/40 text-sm">
                                        World: <span className="text-white/70">{WORLD_META[world].name}</span> — {WORLD_META[world].tagline}
                                    </p>
                                </div>

                                <div className="flex flex-col gap-3">
                                    {/* We use a hidden generated config or a default one if CustomizePanel isn't shown */}
                                    {!showCustomize ? (
                                        <>
                                            <Button
                                                onClick={() => handleGenerate({ ...defaultWrappedConfig, theme, world, slides: ["intro", "totalCommits", "commitRank", "archetype", "codingHour", "commitTypes", "pullRequests", "yearOverYear", "world", "summary"] })}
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
                                        </>
                                    ) : (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-[#111] p-6 rounded-2xl border border-white/10"
                                        >
                                            <div className="flex justify-between items-center mb-4">
                                                <h3 className="font-semibold">Story Settings</h3>
                                                <button onClick={() => setShowCustomize(false)} className="text-xs text-white/50 hover:text-white" aria-label="Close settings">Close</button>
                                            </div>
                                            <CustomizePanel onGenerate={handleGenerate} theme={theme} onThemeChange={setTheme} world={world} onWorldChange={setWorld} />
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