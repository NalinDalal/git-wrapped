"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { prng } from "./seed";

/** Hook: returns false when animations should pause (reduced motion or hidden tab). */
export function useMotionAllowed(): boolean {
    const reduced = useReducedMotion();
    const [hidden, setHidden] = useState(false);
    useEffect(() => {
        const onVis = () => setHidden(document.visibilityState === "hidden");
        onVis();
        document.addEventListener("visibilitychange", onVis);
        return () => document.removeEventListener("visibilitychange", onVis);
    }, []);
    return !reduced && !hidden;
}

/** Hook: auto-reduces intensity one level when frame time is high. */
export function useAutoIntensity(requested: 0 | 1 | 2): 0 | 1 | 2 {
    const [level, setLevel] = useState<0 | 1 | 2>(requested);
    useEffect(() => { setLevel(requested); }, [requested]);
    useEffect(() => {
        if (requested === 0) return;
        let frames = 0;
        let slow = 0;
        let last = performance.now();
        let raf = 0;
        const tick = (now: number) => {
            const dt = now - last;
            last = now;
            frames++;
            if (dt > 32) slow++;
            if (frames >= 60) {
                if (slow > 12) setLevel((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : l));
                frames = 0;
                slow = 0;
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [requested]);
    return level;
}

/** SVG noise grain overlay. */
export function Grain({ opacity = 0.05, className = "" }: { opacity?: number; className?: string }) {
    return <div aria-hidden="true" className={`absolute inset-0 w-grain ${className}`} style={{ opacity }} />;
}

/** Radial vignette. */
export function Vignette({ className = "" }: { className?: string }) {
    return <div aria-hidden="true" className={`absolute inset-0 w-vignette ${className}`} />;
}

/** A soft glowing horizon gradient layer. */
export function GlowHorizon({ className = "" }: { className?: string }) {
    return <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[55%] w-dune-horizon ${className}`} />;
}

type Blob = { x: number; y: number; size: number; color: string; blur: number; dur: number; dx: number; dy: number };

/**
 * Animated gradient mesh: several blurred radial blobs drifting slowly.
 * Colors should be CSS color values (use theme tokens via CSS vars in className/style).
 */
export function GradientMesh({
    blobs,
    className = "",
}: {
    blobs: Blob[];
    className?: string;
}) {
    const allow = useMotionAllowed();
    return (
        <div aria-hidden="true" className={`absolute inset-0 overflow-hidden ${className}`}>
            {blobs.map((b, i) => (
                <div
                    key={i}
                    className="absolute rounded-full"
                    style={{
                        left: `${b.x}%`,
                        top: `${b.y}%`,
                        width: `${b.size}%`,
                        height: `${b.size}%`,
                        background: `radial-gradient(circle at 30% 30%, ${b.color}, transparent 70%)`,
                        filter: `blur(${b.blur}px)`,
                        transform: "translate(-50%, -50%)",
                        animation: allow ? `mesh-drift-${i % 3} ${b.dur}s ease-in-out infinite alternate` : undefined,
                        // custom properties for drift
                        ["--dx" as string]: `${b.dx}%`,
                        ["--dy" as string]: `${b.dy}%`,
                    }}
                />
            ))}
            <style>{`
                @keyframes mesh-drift-0 { from { transform: translate(-50%,-50%) translate3d(0,0,0) scale(1); } to { transform: translate(-50%,-50%) translate3d(var(--dx),var(--dy),0) scale(1.08); } }
                @keyframes mesh-drift-1 { from { transform: translate(-50%,-50%) translate3d(0,0,0) scale(1); } to { transform: translate(-50%,-50%) translate3d(calc(var(--dx)*-1),var(--dy),0) scale(0.95); } }
                @keyframes mesh-drift-2 { from { transform: translate(-50%,-50%) translate3d(0,0,0) scale(1); } to { transform: translate(-50%,-50%) translate3d(var(--dx),calc(var(--dy)*-1),0) scale(1.05); } }
            `}</style>
        </div>
    );
}

/**
 * Deterministic starfield with 2-3 parallax layers.
 */
export function Starfield({ seed, layers = 3 }: { seed: string; layers?: number }) {
    const allow = useMotionAllowed();
    const stars = useMemo(() => {
        const r = prng(seed + "|stars");
        return Array.from({ length: layers }, (_, layer) => {
            const count = 18 + layer * 10;
            return Array.from({ length: count }, () => ({
                x: r() * 100,
                y: r() * 100,
                s: 1 + r() * 2.2,
                o: 0.25 + r() * 0.6,
            }));
        });
    }, [seed, layers]);

    return (
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
            {stars.map((layer, li) => (
                <div
                    key={li}
                    className="absolute inset-0"
                    style={{
                        animation: allow ? `star-drift ${60 + li * 20}s linear infinite` : undefined,
                        opacity: 0.6 + li * 0.15,
                    }}
                >
                    {layer.map((s, i) => (
                        <span
                            key={i}
                            className="absolute rounded-full"
                            style={{
                                left: `${s.x}%`,
                                top: `${s.y}%`,
                                width: s.s,
                                height: s.s,
                                opacity: s.o,
                                background: "var(--w-fg)",
                            }}
                        />
                    ))}
                </div>
            ))}
            <style>{`@keyframes star-drift { from { transform: translate3d(0,0,0); } to { transform: translate3d(-3%, 1%, 0); } }`}</style>
        </div>
    );
}

/**
 * Canvas ember/spark particles rising upward. Capped for perf.
 */
export function EmberCanvas({
    seed,
    intensity = 1,
    color = "var(--w-accent)",
}: {
    seed: string;
    intensity?: 0 | 1 | 2;
    color?: string;
}) {
    const ref = useRef<HTMLCanvasElement>(null);
    const allow = useMotionAllowed();
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        let raf = 0;
        let running = true;
        const r = prng(seed + "|embers");
        const isMobile = window.innerWidth < 768;
        const count = intensity === 0 ? 0 : Math.min(isMobile ? 40 : 90, intensity === 2 ? 90 : 55);
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            canvas.width = Math.floor(rect.width * dpr);
            canvas.height = Math.floor(rect.height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number };
        const W = () => canvas.getBoundingClientRect().width;
        const H = () => canvas.getBoundingClientRect().height;
        const make = (): P => ({
            x: r() * W(),
            y: H() + r() * 40,
            vx: (r() - 0.5) * 0.3,
            vy: -(0.2 + r() * 0.6),
            life: 0,
            max: 120 + r() * 180,
            size: 1 + r() * 2.5,
        });
        const particles: P[] = Array.from({ length: count }, () => {
            const p = make();
            p.y = r() * H();
            p.life = r() * p.max;
            return p;
        });

        // resolve color to a computable value
        const resolveColor = () => {
            const s = getComputedStyle(canvas);
            return s.color || "#E8591A";
        };

        const tick = () => {
            if (!running) return;
            const w = W();
            const h = H();
            ctx.clearRect(0, 0, w, h);
            const c = resolveColor();
            for (const p of particles) {
                p.x += p.vx + Math.sin(p.life * 0.02) * 0.15;
                p.y += p.vy;
                p.life++;
                const alpha = Math.max(0, 1 - p.life / p.max) * 0.8;
                ctx.globalAlpha = alpha;
                ctx.fillStyle = c;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                if (p.life >= p.max || p.y < -10) Object.assign(p, make());
            }
            ctx.globalAlpha = 1;
            raf = requestAnimationFrame(tick);
        };

        if (allow && count > 0) raf = requestAnimationFrame(tick);
        else {
            // draw a static frame
            const w = W(); const h = H(); const c = resolveColor();
            ctx.clearRect(0, 0, w, h);
            for (const p of particles.slice(0, Math.floor(count / 2))) {
                ctx.globalAlpha = 0.25;
                ctx.fillStyle = c;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        const onVis = () => {
            if (document.visibilityState === "hidden") { running = false; cancelAnimationFrame(raf); }
            else if (allow && count > 0) { running = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
        };
        document.addEventListener("visibilitychange", onVis);
        return () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", onVis); };
    }, [allow, intensity, seed]);

    return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full" style={{ color }} />;
}

/** Simple SVG topo/contour lines, deterministic. */
export function TopoLines({ seed, opacity = 0.1 }: { seed: string; opacity?: number }) {
    const lines = useMemo(() => {
        const r = prng(seed + "|topo");
        const out: string[] = [];
        const rows = 8;
        for (let i = 0; i < rows; i++) {
            const yBase = 15 + (i * 75) / rows;
            let d = `M -5 ${yBase.toFixed(2)}`;
            let x = -5;
            while (x <= 105) {
                x += 8 + r() * 10;
                const y = yBase + (r() - 0.5) * 10;
                const cx = x - 5 - r() * 3;
                const cy = yBase + (r() - 0.5) * 12;
                d += ` Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`;
            }
            out.push(d);
        }
        return out;
    }, [seed]);
    return (
        <svg aria-hidden="true" className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ opacity }}>
            {lines.map((d, i) => (
                <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth="0.18" />
            ))}
        </svg>
    );
}
