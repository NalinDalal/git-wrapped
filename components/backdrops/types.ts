import type { ThemeId } from "@/types/wrapped";

/** Props for every theme backdrop scene. */
export interface BackdropProps {
    /** Deterministic seed (GitHub username) so each user gets a unique variation. */
    seed: string;
    /** 0 = static/minimal, 1 = default, 2 = richer. Auto-reduced on slow frames. */
    intensity?: 0 | 1 | 2;
}

/** A backdrop component for a theme. */
export type BackdropComponent = (props: BackdropProps) => React.ReactElement | null;

export type BackdropRegistry = Record<ThemeId, BackdropComponent>;
