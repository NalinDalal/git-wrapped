"use client";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import type { GitHubStats } from "@/types/github";
import SlideEyebrow from "./SlideEyebrow";

/**
 * Top languages as an editor-style code block: tab bar, line numbers,
 * typed lines, trailing // share comments, and a proportional bottom stripe.
 */
export default function TopLanguages({ stats }: { stats: GitHubStats }) {
    const reduced = useReducedMotion();
    const languages = useMemo(() => stats.topLanguages || [], [stats.topLanguages]);
    const counts = useMemo(() => stats.topLanguagesCount || {}, [stats.topLanguagesCount]);
    const total = Math.max(1, Object.values(counts).reduce((a, b) => a + b, 0));
    const lines = useMemo(() => languages.map((lang) => {
        const count = counts[lang] || 0;
        const share = Math.round((count / total) * 100);
        return { lang, count, share, code: `"${lang}",` };
    }), [languages, counts, total]);

    const [visible, setVisible] = useState(reduced ? lines.length : 0);
    useEffect(() => {
        if (reduced) { setVisible(lines.length); return; }
        setVisible(0);
        let i = 0;
        const id = setInterval(() => {
            i++;
            setVisible(i);
            if (i >= lines.length) clearInterval(id);
        }, 420);
        return () => clearInterval(id);
    }, [lines.length, reduced]);

    return (
        <div className="w-full h-full flex flex-col justify-center p-8 relative font-mono overflow-hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 max-w-xl mx-auto w-full">
                <div className="mb-6">
                    <SlideEyebrow className="text-w-accent mb-3">{"{/* Your stack defined you */}"}</SlideEyebrow>
                </div>

                <div className="rounded-[var(--w-radius)] border border-w-line bg-w-surface overflow-hidden">
                    {/* tab bar */}
                    <div className="flex items-center gap-2 px-3 py-2 border-b border-w-line bg-w-bg/40">
                        <div className="flex gap-1.5 mr-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-w-accent2/60" />
                            <span className="w-2.5 h-2.5 rounded-full bg-w-accent/60" />
                            <span className="w-2.5 h-2.5 rounded-full bg-w-fg/20" />
                        </div>
                        <div className="px-3 py-1 rounded-t text-xs text-w-fg bg-w-surface border border-b-0 border-w-line -mb-[9px]">stack.ts</div>
                    </div>

                    <div className="p-5 md:p-6 text-sm md:text-base overflow-x-auto">
                        <div className="text-w-muted">
                            <span className="text-w-accent2">const</span> <span className="text-w-accent">stack</span> <span className="text-w-fg">= [</span>
                        </div>
                        <div className="mt-2 space-y-1.5 min-h-[120px]">
                            {lines.length === 0 && <p className="text-w-muted pl-8">No primary languages found.</p>}
                            {lines.map((line, i) => {
                                const shown = i < visible;
                                return (
                                    <div key={line.lang} className="flex items-start gap-3 pl-2" style={{ opacity: shown ? 1 : 0, transform: shown ? "translateY(0)" : "translateY(4px)", transition: "opacity .25s ease, transform .25s ease" }}>
                                        <span className="w-5 text-right text-w-muted/60 select-none">{i + 1}</span>
                                        <span className="text-w-fg whitespace-nowrap">{line.code}</span>
                                        <span className="text-w-muted whitespace-nowrap">{`// ${line.count} repo${line.count === 1 ? "" : "s"}`}</span>
                                    </div>
                                );
                            })}
                            {visible < lines.length && !reduced && (
                                <div className="flex items-start gap-3 pl-2">
                                    <span className="w-5 text-right text-w-muted/60 select-none">{visible + 1}</span>
                                    <span className="w-[2px] h-5 bg-w-accent animate-pulse" />
                                </div>
                            )}
                        </div>
                        <div className="text-w-fg mt-2">];</div>
                    </div>

                    {/* proportional stripe */}
                    <div className="flex h-1.5 w-full">
                        {lines.map((line, i) => (
                            <div key={line.lang} style={{ width: `${Math.max(2, line.share)}%`, background: i % 2 === 0 ? "var(--w-accent)" : "var(--w-accent2)", opacity: 0.85 - i * 0.1 }} />
                        ))}
                        {lines.length === 0 && <div className="flex-1 bg-w-line" />}
                    </div>
                </div>
                <p className="font-mono text-[10px] text-w-muted mt-3 text-center">
                    Based on primary languages across your most-starred repos (not year-specific code volume).
                </p>
            </motion.div>
        </div>
    );
}
