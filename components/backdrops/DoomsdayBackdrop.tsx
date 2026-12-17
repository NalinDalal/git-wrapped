"use client";

import { Vignette, useMotionAllowed } from "./primitives";
import type { BackdropProps } from "./types";

/** Doomsday scene: scanlines, vignette, slow scan bar, rare flicker, hazard stripe. */
export default function DoomsdayBackdrop(_props: BackdropProps) {
    void _props;
    const allow = useMotionAllowed();
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <div className="absolute inset-0 w-scanlines" />
            <Vignette />
            {allow && <div className="absolute inset-x-0 h-[18%] bg-gradient-to-b from-transparent via-[color-mix(in_oklab,var(--w-fg)_4%,transparent)] to-transparent" style={{ animation: "scan-roll 9s linear infinite" }} />}
            <div className="absolute inset-x-0 bottom-0 h-1.5 w-hazard opacity-80" />
            <style>{`@keyframes scan-roll { from { transform: translateY(-120%); } to { transform: translateY(700%); } }`}</style>
        </div>
    );
}
