"use client";

import { useTheme } from "./ThemeProvider";
import { backdrops } from "./backdrops";
import type { BackdropProps } from "./backdrops";

/**
 * Per-theme ambient layer. Delegates to a registered backdrop component.
 * Sits behind slide content (absolute, pointer-events-none, aria-hidden).
 */
export default function ThemeBackdrop({ seed = "git-wrapped", intensity = 1 }: Partial<BackdropProps>) {
    const theme = useTheme();
    const Comp = backdrops[theme.id];
    if (!Comp) return null;
    return <Comp seed={seed} intensity={intensity} />;
}
