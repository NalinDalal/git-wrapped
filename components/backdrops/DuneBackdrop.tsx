"use client";

import { Grain, GlowHorizon } from "./primitives";
import type { BackdropProps } from "./types";

/**
 * Dune scene: horizon glow, parallax ridges with slow drift, wind-blown sand grain.
 */
export default function DuneBackdrop(_props: BackdropProps) {
    void _props;
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <GlowHorizon />
            <div className="absolute -bottom-[16%] -left-[25%] h-[34%] w-[150%] w-dune-ridge bg-w-surface opacity-50" style={{ animation: "dune-drift 60s ease-in-out infinite alternate" }} />
            <div className="absolute -bottom-[22%] -right-[30%] h-[30%] w-[140%] w-dune-ridge bg-w-surface opacity-80" style={{ animation: "dune-drift 75s ease-in-out infinite alternate-reverse" }} />
            <div className="absolute -bottom-[10%] left-[-10%] h-[20%] w-[120%] w-dune-ridge opacity-35" style={{ background: "var(--w-surface)", animation: "dune-drift 90s ease-in-out infinite alternate" }} />
            <Grain opacity={0.06} />
            <style>{`@keyframes dune-drift { from { transform: translateX(0); } to { transform: translateX(2%); } }`}</style>
        </div>
    );
}
