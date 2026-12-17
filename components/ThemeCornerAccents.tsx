"use client";

import type { ThemeId } from "@/types/wrapped";

type Props = { themeId: ThemeId };

/**
 * Original, subtle theme-evocative corner accents (no film-prop assets, no copyrighted imagery).
 * Adds atmosphere/depth without competing with the central card.
 */
export default function ThemeCornerAccents({ themeId }: Props) {
  const common = "pointer-events-none absolute inset-0 z-[1] overflow-hidden";
  return (
    <div className={common} aria-hidden="true">
      {/* Upper-left atmosphere */}
      <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-30"
        style={{ background: "radial-gradient(circle at 30% 30%, var(--w-accent), transparent 65%)" }} />
      <div className="absolute top-8 left-8 w-40 h-40 opacity-[0.18]">
        <TopLeftMotif themeId={themeId} />
      </div>

      {/* Upper-right atmosphere (balances controls) */}
      <div className="absolute -top-16 right-0 w-[320px] h-[320px] rounded-full blur-3xl opacity-20"
        style={{ background: "radial-gradient(circle at 70% 20%, var(--w-accent-2), transparent 70%)" }} />
      <div className="absolute top-10 right-10 w-28 h-28 opacity-[0.12] hidden md:block">
        <TopRightMotif themeId={themeId} />
      </div>

      {/* Lower-right motif */}
      <div className="absolute bottom-6 right-6 md:bottom-10 md:right-10 w-44 h-44 md:w-56 md:h-56 opacity-[0.14]">
        <BottomRightMotif themeId={themeId} />
      </div>

      {/* subtle grain */}
      <div className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.7) 0.5px, transparent 0.5px)", backgroundSize: "4px 4px" }} />
    </div>
  );
}

function TopLeftMotif({ themeId }: { themeId: ThemeId }) {
  const stroke = "var(--w-accent)";
  if (themeId === "hailmary") return (
    <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
      <circle cx="50" cy="50" r="26" stroke={stroke} strokeWidth="0.8" />
      <circle cx="50" cy="50" r="40" stroke={stroke} strokeWidth="0.5" opacity="0.6" />
      <path d="M10 70 L90 30" stroke={stroke} strokeWidth="0.5" opacity="0.5" />
      <circle cx="78" cy="34" r="2.5" fill={stroke} />
      <circle cx="22" cy="66" r="1.5" fill={stroke} opacity="0.7" />
    </svg>
  );
  if (themeId === "odyssey") return (
    <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
      <path d="M20 80 L20 35 L30 25 L40 35 L40 80 M60 80 L60 35 L70 25 L80 35 L80 80 M15 80 H85 M15 35 H45 M55 35 H85" stroke={stroke} strokeWidth="0.8" />
    </svg>
  );
  if (themeId === "doomsday") return (
    <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
      <path d="M10 30 H90 M10 50 H90 M10 70 H90" stroke={stroke} strokeWidth="0.6" opacity="0.5" />
      <path d="M20 10 L40 90 M45 10 L65 90 M70 10 L90 90" stroke={stroke} strokeWidth="0.8" />
    </svg>
  );
  // michael / neon / dark / dune / minimal
  return (
    <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
      <circle cx="50" cy="50" r="30" stroke={stroke} strokeWidth="0.7" />
      <path d="M50 10 V90 M10 50 H90" stroke={stroke} strokeWidth="0.4" opacity="0.6" />
      <circle cx="50" cy="50" r="6" fill={stroke} opacity="0.25" />
    </svg>
  );
}

function TopRightMotif({ themeId }: { themeId: ThemeId }) {
  const stroke = "var(--w-accent-2)";
  return (
    <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
      {themeId === "neon" || themeId === "hailmary" ? (
        <>
          <path d="M10 20 H90 M10 40 H70 M10 60 H50 M10 80 H30" stroke={stroke} strokeWidth="0.8" />
        </>
      ) : themeId === "doomsday" ? (
        <path d="M20 20 L80 20 L80 80 L20 80 Z M35 35 L65 65 M65 35 L35 65" stroke={stroke} strokeWidth="0.8" />
      ) : (
        <>
          <circle cx="70" cy="30" r="18" stroke={stroke} strokeWidth="0.7" />
          <circle cx="70" cy="30" r="8" stroke={stroke} strokeWidth="0.5" opacity="0.6" />
        </>
      )}
    </svg>
  );
}

function BottomRightMotif({ themeId }: { themeId: ThemeId }) {
  const stroke = "var(--w-accent)";
  if (themeId === "hailmary") return (
    <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
      <path d="M60 15 L72 45 L105 45 L78 64 L88 95 L60 75 L32 95 L42 64 L15 45 L48 45 Z" stroke={stroke} strokeWidth="0.8" />
      <circle cx="60" cy="60" r="10" stroke={stroke} strokeWidth="0.6" opacity="0.6" />
    </svg>
  );
  if (themeId === "odyssey") return (
    <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
      <path d="M60 100 V30 M35 55 Q60 25 85 55" stroke={stroke} strokeWidth="1" />
      <path d="M30 95 H90" stroke={stroke} strokeWidth="0.8" />
      <path d="M45 100 L35 70 M75 100 L85 70" stroke={stroke} strokeWidth="0.7" opacity="0.7" />
    </svg>
  );
  if (themeId === "dune") return (
    <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
      <path d="M10 85 Q35 60 60 75 T110 60" stroke={stroke} strokeWidth="0.9" />
      <path d="M10 100 Q35 75 60 90 T110 75" stroke={stroke} strokeWidth="0.6" opacity="0.6" />
      <circle cx="85" cy="35" r="14" stroke={stroke} strokeWidth="0.7" opacity="0.6" />
    </svg>
  );
  if (themeId === "doomsday") return (
    <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
      <path d="M60 20 L95 95 H25 Z" stroke={stroke} strokeWidth="1" />
      <path d="M60 45 V70 M60 78 V82" stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
  if (themeId === "michael") return (
    <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
      <path d="M25 75 C25 45 45 30 60 30 C75 30 95 45 95 75" stroke={stroke} strokeWidth="0.9" />
      <path d="M20 75 H100" stroke={stroke} strokeWidth="0.9" />
      <path d="M60 30 V18" stroke={stroke} strokeWidth="0.8" opacity="0.7" />
    </svg>
  );
  // neon/dark/minimal
  return (
    <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
      <path d="M20 90 L20 30 L60 20 L100 30 L100 90 L60 100 Z" stroke={stroke} strokeWidth="0.8" />
      <path d="M20 30 L60 45 L100 30 M60 45 V100" stroke={stroke} strokeWidth="0.6" opacity="0.6" />
    </svg>
  );
}
