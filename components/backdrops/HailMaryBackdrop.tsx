"use client";

import { Grain, GradientMesh, Starfield, TopoLines, Vignette } from "./primitives";
import type { BackdropProps } from "./types";

/**
 * Hail Mary scene: olive-teal sky to warm amber horizon, parallax starfield,
 * distant green planet with rim light, thin orbit arc, faint eye-chart ruling lines.
 */
export default function HailMaryBackdrop({ seed, intensity = 1 }: BackdropProps) {
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <div className="absolute inset-0 w-hailmary-cosmos" />
            <GradientMesh
                blobs={[
                    { x: 30, y: 20, size: 60, color: "color-mix(in oklab, var(--w-accent2) 18%, transparent)", blur: 40, dur: 70, dx: 6, dy: 4 },
                    { x: 75, y: 70, size: 70, color: "color-mix(in oklab, var(--w-accent) 22%, transparent)", blur: 50, dur: 85, dx: -5, dy: -6 },
                    { x: 60, y: 30, size: 40, color: "color-mix(in oklab, var(--w-fg) 6%, transparent)", blur: 30, dur: 60, dx: 4, dy: -3 },
                ]}
            />
            {intensity > 0 && <Starfield seed={seed} layers={intensity >= 2 ? 3 : 2} />}
            <div className="absolute top-[60%] right-[12%] h-10 w-10 rounded-full w-hailmary-planet" />
            <div className="absolute top-[35%] left-[10%] h-[1px] w-[78%] w-hailmary-orbit" style={{ transform: "rotate(-8deg)" }} />
            {/* faint wide-tracked "eye-chart" ruling lines near bottom */}
            <div className="absolute inset-x-0 bottom-[10%] flex flex-col gap-3 opacity-[0.05] px-8">
                {["E  M  P  T  Y", "S  P  A  C  E", "S  I  G  N  A  L"].map((t) => (
                    <div key={t} className="font-mono text-[10px] tracking-[0.6em] text-w-fg text-center">{t}</div>
                ))}
            </div>
            <TopoLines seed={seed} opacity={0.04} />
            <Grain opacity={0.04} />
            <Vignette />
        </div>
    );
}
