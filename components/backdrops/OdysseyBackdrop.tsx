"use client";

import { EmberCanvas, Grain, GradientMesh, Vignette } from "./primitives";
import type { BackdropProps } from "./types";

/**
 * Odyssey scene: charcoal-brown vignette, bottom-up red-orange ember glow,
 * rising sparks, slow smoke layers. Hotter and harder-edged than Dune.
 */
export default function OdysseyBackdrop({ seed, intensity = 1 }: BackdropProps) {
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, var(--w-bg) 0%, #120806 100%)" }} />
            <GradientMesh
                blobs={[
                    { x: 50, y: 85, size: 90, color: "color-mix(in oklab, var(--w-accent) 28%, transparent)", blur: 45, dur: 55, dx: 4, dy: -5 },
                    { x: 20, y: 75, size: 50, color: "color-mix(in oklab, #b03010 25%, transparent)", blur: 40, dur: 65, dx: 6, dy: -3 },
                    { x: 80, y: 70, size: 45, color: "color-mix(in oklab, var(--w-accent2) 18%, transparent)", blur: 35, dur: 75, dx: -5, dy: -4 },
                ]}
            />
            <div className="absolute inset-0 w-odyssey-glow" />
            {/* smoke layers */}
            <div className="absolute bottom-0 left-[-10%] w-[60%] h-[40%] rounded-full" style={{ background: "radial-gradient(ellipse at center, rgba(40,20,10,0.55), transparent 70%)", filter: "blur(30px)", animation: "smoke-drift 40s ease-in-out infinite alternate" }} />
            <div className="absolute bottom-[5%] right-[-10%] w-[55%] h-[35%] rounded-full" style={{ background: "radial-gradient(ellipse at center, rgba(30,12,6,0.5), transparent 70%)", filter: "blur(28px)", animation: "smoke-drift 50s ease-in-out infinite alternate-reverse" }} />
            <EmberCanvas seed={seed} intensity={intensity} color="var(--w-accent)" />
            <Grain opacity={0.05} />
            <Vignette />
            <style>{`@keyframes smoke-drift { from { transform: translateX(0) translateY(0); } to { transform: translateX(6%) translateY(-4%); } }`}</style>
        </div>
    );
}
