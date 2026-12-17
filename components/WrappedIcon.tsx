import {
    Award,
    Clock,
    Crown,
    Dumbbell,
    Flame,
    Languages,
    Medal,
    Moon,
    PenLine,
    Rocket,
    Star,
    Sunrise,
    Swords,
    Target,
    Telescope,
    Trophy,
    Wrench,
    Zap,
    type LucideIcon,
} from "lucide-react";
import type { WrappedIconName } from "@/types/github";
import { cn } from "@/lib/utils";

const ICONS: Record<WrappedIconName, LucideIcon> = {
    crown: Crown,
    medal: Medal,
    target: Target,
    dumbbell: Dumbbell,
    zap: Zap,
    wrench: Wrench,
    telescope: Telescope,
    flame: Flame,
    languages: Languages,
    swords: Swords,
    star: Star,
    trophy: Trophy,
    moon: Moon,
    sunrise: Sunrise,
    rocket: Rocket,
    pen: PenLine,
    clock: Clock,
};

interface WrappedIconProps {
    /** Icon key from the API/badges. Unknown legacy values fall back to an award. */
    name?: string;
    className?: string;
    strokeWidth?: number;
}

/** Line icons for ranks and achievements — theme-aware via currentColor. */
export default function WrappedIcon({ name, className, strokeWidth = 1.75 }: WrappedIconProps) {
    const Icon = ICONS[name as WrappedIconName] ?? Award;
    return <Icon aria-hidden="true" strokeWidth={strokeWidth} className={cn("w-5 h-5", className)} />;
}
