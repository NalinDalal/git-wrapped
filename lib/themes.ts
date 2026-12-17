import type { CSSProperties } from "react";
import type { ThemeId } from "@/types/wrapped";
import { getWrappedYear } from "@/wrapped.config";

/**
 * Per-theme copy overrides. `{year}` placeholders are replaced when the
 * copy is resolved (see `resolveCopy`).
 */
export interface ThemeCopy {
    introSubtitle?: string;
    totalCommitsCaption?: string;
    streakCaption?: string;
    finishedEyebrow?: string;
    receiptFooter?: string;
}

export interface Theme {
    id: ThemeId;
    name: string;
    tagline: string;
    colors: {
        bg: string;
        surface: string;
        fg: string;
        muted: string;
        line: string;
        accent: string;
        accent2: string;
        onAccent: string;
        /** Light paper used for the Summary receipt / share cards */
        paper: string;
        paperInk: string;
    };
    fonts: {
        display: string;
        body: string;
        mono: string;
    };
    /** Optional stat font; defaults to the display font. */
    statFont?: string;
    /** Optional per-theme copy; falls back to DEFAULT_COPY. */
    copy?: ThemeCopy;
    /** Card radius token. Sharp for doomsday, soft for dune. */
    radius: string;
}

const GEIST = "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif";
const GEIST_MONO = "var(--font-geist-mono), ui-monospace, monospace";
const ANTON = "var(--font-anton), Impact, sans-serif";
const MARCELLUS = "var(--font-marcellus), Georgia, serif";
const INSTRUMENT = "var(--font-instrument-serif), Georgia, serif";

// New font tokens (declared in app/layout.tsx).
const MARTIAN_MONO = "var(--font-martian-mono), ui-monospace, monospace";
const MRS_SAINT_DELAFIELD = "var(--font-mrs-saint-delafield), cursive, sans-serif";
const MONTSERRAT = "var(--font-montserrat), ui-sans-serif, system-ui, sans-serif";
const PLAYFAIR = "var(--font-playfair-display), Georgia, serif";

export const THEMES: Record<ThemeId, Theme> = {
    neon: {
        id: "neon",
        name: "Neon Terminal",
        tagline: "Midnight glass and GitHub green.",
        colors: {
            bg: "#050505",
            surface: "#0E0E0F",
            fg: "#F5F5F5",
            muted: "#8A8A90",
            line: "rgba(255,255,255,0.10)",
            accent: "#39D353",
            accent2: "#58A6FF",
            onAccent: "#03110A",
            paper: "#FAFAFA",
            paperInk: "#0A0A0A",
        },
        fonts: { display: GEIST, body: GEIST, mono: GEIST_MONO },
        radius: "1rem",
    },
    dark: {
        id: "dark",
        name: "Midnight",
        tagline: "Cool blue on deep navy.",
        colors: {
            bg: "#0B0E14",
            surface: "#141A24",
            fg: "#E6EDF3",
            muted: "#7D8896",
            line: "rgba(230,237,243,0.10)",
            accent: "#58A6FF",
            accent2: "#9ECBFF",
            onAccent: "#06121F",
            paper: "#F2F4F8",
            paperInk: "#0B0E14",
        },
        fonts: { display: GEIST, body: GEIST, mono: GEIST_MONO },
        radius: "0.75rem",
    },
    minimal: {
        id: "minimal",
        name: "Paper",
        tagline: "Editorial ink on warm cream.",
        colors: {
            bg: "#F4F1EA",
            surface: "#FBF9F4",
            fg: "#16140F",
            muted: "#6E685F",
            line: "rgba(22,20,15,0.16)",
            accent: "#B4451F",
            accent2: "#16140F",
            onAccent: "#FFF8F0",
            paper: "#FFFFFF",
            paperInk: "#16140F",
        },
        fonts: { display: INSTRUMENT, body: GEIST, mono: GEIST_MONO },
        radius: "0.25rem",
    },
    doomsday: {
        id: "doomsday",
        name: "Doomsday",
        tagline: "Hazard yellow and alarm red. No survivors.",
        colors: {
            bg: "#0A0A09",
            surface: "#151513",
            fg: "#EFEFE6",
            muted: "#8C8B80",
            line: "rgba(239,239,230,0.12)",
            accent: "#F2D711",
            accent2: "#E5484D",
            onAccent: "#12110A",
            paper: "#EDEBE0",
            paperInk: "#111110",
        },
        fonts: { display: ANTON, body: GEIST, mono: GEIST_MONO },
        radius: "0rem",
    },
    dune: {
        id: "dune",
        name: "Dune",
        tagline: "Spice amber across the desert night.",
        colors: {
            bg: "#120C07",
            surface: "#1E150D",
            fg: "#F2E4CB",
            muted: "#A38D6F",
            line: "rgba(242,228,203,0.14)",
            accent: "#E3A455",
            accent2: "#5FB3D4",
            onAccent: "#1B1107",
            paper: "#F3E7CF",
            paperInk: "#1B1107",
        },
        fonts: { display: MARCELLUS, body: GEIST, mono: GEIST_MONO },
        radius: "1.5rem",
    },
    hailmary: {
        id: "hailmary",
        name: "Hail Mary",
        tagline: "Deep space, suit orange.",
        colors: {
            bg: "#0A0F0C",
            surface: "#121A15",
            fg: "#F1EFE4",
            muted: "#8E9A8A",
            line: "rgba(241,239,228,0.12)",
            accent: "#FF6A2B",
            accent2: "#9DB84A",
            onAccent: "#0A0F0C",
            paper: "#EFEBDD",
            paperInk: "#0B1210",
        },
        fonts: { display: MARTIAN_MONO, body: GEIST, mono: MARTIAN_MONO },
        statFont: MARTIAN_MONO,
        copy: {
            introSubtitle: "Mission log. One way. No return.",
            totalCommitsCaption: "Entries logged",
            streakCaption: "Transit days",
            finishedEyebrow: "Mission complete",
            receiptFooter: "— END OF TRANSMISSION —",
        },
        radius: "0.125rem",
    },
    michael: {
        id: "michael",
        name: "Michael",
        tagline: "Gold on black.",
        colors: {
            bg: "#000000",
            surface: "#0D0A06",
            fg: "#F6EBD0",
            muted: "#9A8A68",
            line: "rgba(246,235,208,0.12)",
            accent: "#F2C14E",
            accent2: "#FFE9A8",
            onAccent: "#1A1204",
            paper: "#F3E7CF",
            paperInk: "#1B1107",
        },
        // Gold display uses Playfair for readable headings; stats also Playfair.
        fonts: { display: PLAYFAIR, body: GEIST, mono: GEIST_MONO },
        statFont: PLAYFAIR,
        copy: {
            introSubtitle: "The show. The stage. The gold.",
            totalCommitsCaption: "Performances",
            streakCaption: "Encores",
            finishedEyebrow: "Curtain call",
            receiptFooter: "★ Thank you for coming ★",
        },
        radius: "0.5rem",
    },
    odyssey: {
        id: "odyssey",
        name: "Odyssey",
        tagline: "Bronze, ash and ember.",
        colors: {
            bg: "#0C0705",
            surface: "#170E09",
            fg: "#F3E3CC",
            muted: "#A58B72",
            line: "rgba(243,227,204,0.12)",
            accent: "#E8591A",
            accent2: "#C9A25A",
            onAccent: "#140803",
            paper: "#EBDDC3",
            paperInk: "#1A0F08",
        },
        fonts: { display: MONTSERRAT, body: GEIST, mono: GEIST_MONO },
        statFont: MONTSERRAT,
        copy: {
            introSubtitle: "The voyage. The fire. The bronze.",
            totalCommitsCaption: "Leagues sailed",
            streakCaption: "Days at sea",
            finishedEyebrow: "The port is reached",
            receiptFooter: "— FINIS —",
        },
        radius: "0rem",
    },
};

export const THEME_LIST: Theme[] = [
    THEMES.neon,
    THEMES.dark,
    THEMES.minimal,
    THEMES.doomsday,
    THEMES.dune,
    THEMES.hailmary,
    THEMES.michael,
    THEMES.odyssey,
];

export function getTheme(id?: string | null): Theme {
    return (id && THEMES[id as ThemeId]) || THEMES.neon;
}

/** Fallback copy used when a theme has none. `{year}` is replaced at resolve time. */
export const DEFAULT_COPY: Required<ThemeCopy> = {
    introSubtitle: "Your {year} coding story",
    totalCommitsCaption: "Commits shipped to the world",
    streakCaption: "Day streak",
    finishedEyebrow: "That's a wrap",
    receiptFooter: "THANK YOU FOR CODING",
};

/** Merge theme copy over defaults and resolve `{year}` placeholders. */
export function resolveCopy(theme: Theme): Required<ThemeCopy> {
    const merged: ThemeCopy = { ...DEFAULT_COPY, ...theme.copy };
    return {
        introSubtitle: (merged.introSubtitle ?? DEFAULT_COPY.introSubtitle).replace("{year}", String(getWrappedYear())),
        totalCommitsCaption: (merged.totalCommitsCaption ?? DEFAULT_COPY.totalCommitsCaption).replace("{year}", String(getWrappedYear())),
        streakCaption: merged.streakCaption ?? DEFAULT_COPY.streakCaption,
        finishedEyebrow: merged.finishedEyebrow ?? DEFAULT_COPY.finishedEyebrow,
        receiptFooter: merged.receiptFooter ?? DEFAULT_COPY.receiptFooter,
    };
}

export function themeStyleVars(theme: Theme): CSSProperties {
    const { colors, fonts } = theme;
    return {
        "--w-bg": colors.bg,
        "--w-surface": colors.surface,
        "--w-fg": colors.fg,
        "--w-muted": colors.muted,
        "--w-line": colors.line,
        "--w-accent": colors.accent,
        "--w-accent2": colors.accent2,
        "--w-on-accent": colors.onAccent,
        "--w-paper": colors.paper,
        "--w-paper-ink": colors.paperInk,
        "--w-font-display": fonts.display,
        "--w-font-body": fonts.body,
        "--w-font-mono": fonts.mono,
        "--w-font-stat": theme.statFont ?? fonts.display,
        "--w-radius": theme.radius,
    } as CSSProperties;
}

/** Hex (#rrggbb) -> rgba() string, for chart configs that can't read CSS vars. */
export function withAlpha(hex: string, alpha: number): string {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
