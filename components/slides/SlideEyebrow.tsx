import { cn } from "@/lib/utils";

interface SlideEyebrowProps {
    children: React.ReactNode;
    className?: string;
}

/** Shared label style across every slide and theme. */
export default function SlideEyebrow({ children, className }: SlideEyebrowProps) {
    return (
        <p className={cn("font-mono text-xs font-bold uppercase tracking-[0.25em] text-w-muted", className)}>
            {children}
        </p>
    );
}
