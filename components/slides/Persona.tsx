"use client";
import { motion } from "motion/react";
import { calculatePersona } from "@/lib/gamification";
import { ensureChartRegistered } from "@/lib/chartSetup";
import { Radar } from "react-chartjs-2";
import type { GitHubStats } from "@/types/github";
import { useTheme } from "@/components/ThemeProvider";
import { withAlpha } from "@/lib/themes";
import SlideEyebrow from "./SlideEyebrow";

ensureChartRegistered();

export default function Persona({ stats }: { stats: GitHubStats }) {
    const persona = calculatePersona(stats);
    const theme = useTheme();
    const { accent, accent2, fg } = theme.colors;

    const data = {
        labels: ["Commits", "Languages", "Streak", "Stars"],
        datasets: [
            {
                label: "Power Stats",
                data: [
                    persona.power.strength,
                    persona.power.agility,
                    persona.power.endurance,
                    persona.power.wisdom,
                ],
                backgroundColor: withAlpha(accent, 0.18),
                borderColor: accent,
                borderWidth: 2,
                pointBackgroundColor: accent2,
                pointBorderColor: accent2,
            },
        ],
    };

    const options = {
        scales: {
            r: {
                angleLines: { color: withAlpha(fg, 0.12) },
                grid: { color: withAlpha(fg, 0.12) },
                pointLabels: { color: fg, font: { size: 12 } },
                ticks: { display: false, maxTicksLimit: 5 },
                suggestedMin: 0,
                suggestedMax: 100,
            },
        },
        plugins: { legend: { display: false } },
    };

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 w-full max-w-md bg-w-surface border border-w-line rounded-[var(--w-radius)] p-6"
            >
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <SlideEyebrow className="text-w-accent mb-1">Class detected</SlideEyebrow>
                        <motion.h1
                            initial={{ y: 12, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.15 }}
                            className="font-display text-4xl text-w-fg leading-tight"
                        >
                            {persona.characterClass}
                        </motion.h1>
                    </div>
                </div>

                <div className="w-full aspect-square max-h-[250px] mx-auto mb-6">
                    <Radar data={data} options={options} />
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-center space-y-4"
                >
                    <p className="text-w-muted text-sm italic">&#34;{persona.quote}&#34;</p>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono text-w-muted mt-4 border-t border-w-line pt-4">
                        <div className="bg-w-fg/5 p-2 rounded-[calc(var(--w-radius)/2)]">Commits: <span className="text-w-fg">{persona.power.strength}</span></div>
                        <div className="bg-w-fg/5 p-2 rounded-[calc(var(--w-radius)/2)]">Languages: <span className="text-w-fg">{persona.power.agility}</span></div>
                        <div className="bg-w-fg/5 p-2 rounded-[calc(var(--w-radius)/2)]">Streak: <span className="text-w-fg">{persona.power.endurance}</span></div>
                        <div className="bg-w-fg/5 p-2 rounded-[calc(var(--w-radius)/2)]">Stars: <span className="text-w-fg">{persona.power.wisdom}</span></div>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}
