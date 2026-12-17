"use client";

import { Grain, TopoLines } from "./primitives";
import type { BackdropProps } from "./types";

/** Paper scene: grain plus very subtle paper-fiber topography, no motion. */
export default function MinimalBackdrop({ seed }: BackdropProps) {
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <TopoLines seed={seed} opacity={0.04} />
            <Grain opacity={0.035} className="mix-blend-multiply" />
        </div>
    );
}
