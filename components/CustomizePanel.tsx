"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import type { ThemeId, WorldId, WrappedConfig, WrappedSlide } from "@/types/wrapped";
import { defaultWrappedConfig } from "@/wrapped.config";
import { THEME_LIST } from "@/lib/themes";
import { WORLD_LIST, WORLD_META } from "@/lib/worldModel";
import ThemeProvider from "@/components/ThemeProvider";

interface Props {
    onGenerate: (config: WrappedConfig) => void;
    theme: ThemeId;
    onThemeChange: (theme: ThemeId) => void;
    world: WorldId;
    onWorldChange: (world: WorldId) => void;
}

// All available slide types for the wrapped story
const ALL_SLIDES: { id: WrappedSlide; label: string }[] = [
    { id: "intro", label: "Introduction" },
    { id: "totalCommits", label: "Total Commits" },
    { id: "commitRank", label: "Rank" },
    { id: "topLanguages", label: "Top Languages" },
    { id: "topRepos", label: "Top Repositories" },
    { id: "mostActiveDay", label: "Most Active Day" },
    { id: "mostActiveMonth", label: "Most Active Month" },
    { id: "longestStreak", label: "Best Streak" },
    { id: "persona", label: "Persona Identity" },
    { id: "archetype", label: "Archetype & Year in One Line" },
    { id: "codingHour", label: "Coding Hour Clock" },
    { id: "commitWords", label: "Commit Message Words" },
    { id: "commitTypes", label: "Conventional Commit Pie" },
    { id: "pullRequests", label: "Pull Requests & Issues" },
    { id: "yearOverYear", label: "Year Over Year" },
    { id: "achievements", label: "Achievements" },
    { id: "world", label: "World (your year as a place)" },
    { id: "summary", label: "Summary Card" },
];

export default function CustomizePanel({ onGenerate, theme, onThemeChange, world, onWorldChange }: Props) {
    // Default to selecting all slides
    const [slides, setSlides] = useState<WrappedSlide[]>(ALL_SLIDES.map(s => s.id));

    function toggleSlide(slide: WrappedSlide) {
        setSlides((prev) =>
            prev.includes(slide)
                ? prev.filter((s) => s !== slide)
                : [...prev, slide]
        );
    }

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-wider">
                    World
                </label>
                <div className="grid gap-2" role="group" aria-label="World visualization">
                    {WORLD_LIST.map((id) => {
                        const meta = WORLD_META[id];
                        const selected = world === id;
                        return (
                            <button
                                key={id}
                                type="button"
                                onClick={() => onWorldChange(id)}
                                aria-pressed={selected}
                                className={`text-left p-3 rounded-xl border transition-colors ${
                                    selected ? "border-white bg-white/10 ring-2 ring-white/30" : "border-white/10 hover:border-white/30 bg-transparent"
                                }`}
                            >
                                <p className="font-medium text-sm text-white">{meta.name}</p>
                                <p className="text-[11px] text-white/50 mt-0.5">{meta.tagline}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-wider">
                    Theme
                </label>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Wrapped theme">
                    {THEME_LIST.map((t) => {
                        const selected = theme === t.id;
                        return (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => onThemeChange(t.id)}
                                aria-pressed={selected}
                                className={`flex text-left rounded-xl border transition-colors overflow-hidden ${
                                    selected
                                        ? "border-white ring-2 ring-white/40"
                                        : "border-white/10 hover:border-white/30"
                                }`}
                            >
                                <ThemeProvider
                                    themeId={t.id}
                                    className="flex-1 flex flex-col p-3"
                                >
                                    <div className="flex items-center gap-1.5 mb-2" aria-hidden="true">
                                        <span className="w-3 h-3 rounded-full bg-w-bg border border-w-line" />
                                        <span className="w-3 h-3 rounded-full bg-w-fg" />
                                        <span className="w-3 h-3 rounded-full bg-w-accent" />
                                    </div>
                                    <p className="font-display text-sm text-w-fg leading-tight">{t.name}</p>
                                    <p className="text-[11px] text-w-muted leading-snug mt-0.5">{t.tagline}</p>
                                </ThemeProvider>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-wider">
                    Included Slides
                </label>
                <div className="grid gap-2">
                    {ALL_SLIDES.map((slide) => (
                        <div
                            key={slide.id}
                            onClick={() => toggleSlide(slide.id)}
                            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") toggleSlide(slide.id); }}
                            role="checkbox"
                            aria-checked={slides.includes(slide.id)}
                            tabIndex={0}
                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${slides.includes(slide.id)
                                ? "bg-white/10 border-white/20"
                                : "bg-transparent border-transparent opacity-50 hover:opacity-100"
                                }`}
                        >
                            <Checkbox
                                checked={slides.includes(slide.id)}
                                onCheckedChange={() => toggleSlide(slide.id)}
                                className="border-white/50 data-[state=checked]:bg-white data-[state=checked]:text-black"
                            />
                            <span className="font-medium">{slide.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <Button
                className="w-full h-12 bg-white text-black hover:bg-gray-200 font-bold rounded-xl"
                onClick={() => onGenerate({ ...defaultWrappedConfig, theme, world, slides })}
                disabled={slides.length === 0}
            >
                Generate Story
            </Button>
        </div>
    );
}
