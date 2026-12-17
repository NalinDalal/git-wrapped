"use client";

import { createContext, useContext, useMemo } from "react";
import { MotionConfig } from "motion/react";
import { getTheme, themeStyleVars, type Theme } from "@/lib/themes";
import { cn } from "@/lib/utils";

const ThemeContext = createContext<Theme>(getTheme());

export function useTheme(): Theme {
    return useContext(ThemeContext);
}

interface ThemeProviderProps extends React.HTMLAttributes<HTMLDivElement> {
    themeId?: string | null;
    className?: string;
    children: React.ReactNode;
}

/**
 * Scopes a theme's CSS variables and exposes the resolved theme to
 * non-CSS consumers (charts, PNG export). Nests inside itself for previews.
 */
export default function ThemeProvider({ themeId, className, children, style, ...rest }: ThemeProviderProps) {
    const theme = useMemo(() => getTheme(themeId), [themeId]);

    return (
        <ThemeContext.Provider value={theme}>
            <MotionConfig reducedMotion="user">
                <div
                    data-theme={theme.id}
                    style={{ ...themeStyleVars(theme), ...style }}
                    className={cn("bg-w-bg text-w-fg font-body", className)}
                    {...rest}
                >
                    {children}
                </div>
            </MotionConfig>
        </ThemeContext.Provider>
    );
}
