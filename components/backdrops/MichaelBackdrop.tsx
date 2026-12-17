"use client";

import { Grain, GradientMesh, Vignette, useMotionAllowed } from "./primitives";
import type { BackdropProps } from "./types";

/**
 * Michael scene: pure black, breathing gold bloom, diagonal specular streaks,
 * fine gold dust particles drifting upward.
 */
export default function MichaelBackdrop({ seed, intensity = 1 }: BackdropProps) {
    const allow = useMotionAllowed();
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#000]">
            <GradientMesh
                blobs={[
                    { x: 50, y: 48, size: 75, color: "color-mix(in oklab, var(--w-accent) 20%, transparent)", blur: 60, dur: 50, dx: 3, dy: 3 },
                    { x: 30, y: 60, size: 45, color: "color-mix(in oklab, var(--w-accent2) 12%, transparent)", blur: 50, dur: 70, dx: -4, dy: 2 },
                    { x: 70, y: 35, size: 35, color: "color-mix(in oklab, var(--w-accent) 10%, transparent)", blur: 40, dur: 60, dx: 2, dy: -3 },
                ]}
            />
            <div className="absolute inset-0 w-michael-bloom" style={{ animation: allow ? "michael-breathe 12s ease-in-out infinite alternate" : undefined }} />
            {/* specular streaks */}
            <div className="absolute top-[-20%] left-[20%] h-[160%] w-[1px] w-michael-streak" style={{ transform: "rotate(12deg)", animation: allow ? "streak-sweep 14s ease-in-out infinite" : undefined }} />
            <div className="absolute top-[-20%] left-[55%] h-[160%] w-[1px] w-michael-streak" style={{ transform: "rotate(15deg)", opacity: 0.06, animation: allow ? "streak-sweep 16s ease-in-out infinite 4s" : undefined }} />
            <div className="absolute top-[-20%] left-[78%] h-[160%] w-[1px] w-michael-streak" style={{ transform: "rotate(10deg)", opacity: 0.04, animation: allow ? "streak-sweep 18s ease-in-out infinite 8s" : undefined }} />
            {intensity > 0 && <GoldDust seed={seed} />}
            <Grain opacity={0.035} />
            <Vignette />
            <style>{`
                @keyframes michael-breathe { from { transform: scale(1); opacity: .8; } to { transform: scale(1.08); opacity: 1; } }
                @keyframes streak-sweep { 0%,100% { opacity: 0.02; transform: rotate(12deg) translateX(0); } 50% { opacity: 0.10; transform: rotate(12deg) translateX(20px); } }
            `}</style>
        </div>
    );
}

function GoldDust({ seed }: { seed: string }) {
    const allow = useMotionAllowed();
    // deterministic static positions, animated via CSS
    const dots = Array.from({ length: 24 }, (_, i) => {
        const n = (seed.charCodeAt(i % Math.max(1, seed.length)) + i * 37) % 100;
        return { left: (n * 1.7) % 100, top: (n * 2.3) % 100, size: 1 + (n % 3), delay: (n % 20) / 2, dur: 10 + (n % 10) };
    });
    return (
        <div className="absolute inset-0 overflow-hidden">
            {dots.map((d, i) => (
                <span key={i} className="absolute rounded-full" style={{
                    left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size,
                    background: "var(--w-accent2)", opacity: 0.25,
                    animation: allow ? `gold-rise ${d.dur}s linear infinite` : undefined,
                    animationDelay: `${d.delay}s`,
                }} />
            ))}
            <style>{`@keyframes gold-rise { from { transform: translateY(0); opacity: 0; } 20% { opacity: .35; } to { transform: translateY(-120px); opacity: 0; } }`}</style>
        </div>
    );
}
