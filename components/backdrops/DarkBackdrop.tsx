"use client";

import { GradientMesh, Vignette } from "./primitives";
import type { BackdropProps } from "./types";

/** Midnight scene: vignette plus a slow-drifting blue gradient mesh. */
export default function DarkBackdrop(_props: BackdropProps) {
    void _props;
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <GradientMesh
                blobs={[
                    { x: 25, y: 30, size: 60, color: "color-mix(in oklab, var(--w-accent) 16%, transparent)", blur: 50, dur: 70, dx: 8, dy: 5 },
                    { x: 75, y: 65, size: 55, color: "color-mix(in oklab, var(--w-accent2) 12%, transparent)", blur: 45, dur: 80, dx: -6, dy: -4 },
                ]}
            />
            <Vignette />
        </div>
    );
}
