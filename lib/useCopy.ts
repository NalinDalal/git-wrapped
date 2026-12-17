"use client";

import { useTheme } from "@/components/ThemeProvider";
import { resolveCopy } from "@/lib/themes";

/**
 * Returns the active theme's resolved copy map.
 * Each key falls back to the default copy when the theme has none.
 */
export function useCopy(): Required<import("@/lib/themes").ThemeCopy> {
    const theme = useTheme();
    return resolveCopy(theme);
}
