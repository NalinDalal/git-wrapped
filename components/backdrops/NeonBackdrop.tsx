"use client";

import { GradientMesh } from "./primitives";
import type { BackdropProps } from "./types";

/** Neon Terminal: dark base with faint green/blue mesh blobs drifting. */
export default function NeonBackdrop(_props: BackdropProps) {
    void _props;
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <GradientMesh
                blobs={[
                    { x: 20, y: 70, size: 55, color: "color-mix(in oklab, var(--w-accent) 12%, transparent)", blur: 55, dur: 65, dx: 7, dy: -5 },
                    { x: 78, y: 25, size: 50, color: "color-mix(in oklab, var(--w-accent2) 10%, transparent)", blur: 50, dur: 75, dx: -6, dy: 6 },
                ]}
            />
        </div>
    );
}
