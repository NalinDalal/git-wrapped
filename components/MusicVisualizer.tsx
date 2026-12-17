"use client";

import { useEffect, useRef } from "react";

type Props = {
  /** The audio element (kept for API; Web Audio frequency analysis requires CORS-enabled sources). */
  audioRef: React.RefObject<HTMLAudioElement | null>;
  active: boolean;
};

/**
 * Subtle waveform visualization.
 * Note: real frequency analysis via createMediaElementSource taints/silences
 * cross-origin audio without CORS headers. Current track sources don't provide
 * CORS, so we render a lively canvas animation when active (not a CSS loop)
 * and keep playback untouched.
 */
export default function MusicVisualizer({ active }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = 220;
    const h = 56;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bars = 32;
    const gap = 3;
    const barW = (w - gap * (bars - 1)) / bars;
    let t = 0;

    const draw = () => {
      g.clearRect(0, 0, w, h);
      t += 0.016;
      for (let i = 0; i < bars; i++) {
        const phase = i * 0.55;
        const wave = active
          ? 0.18 + 0.55 * Math.abs(Math.sin(t * 2.2 + phase)) * (0.55 + 0.45 * Math.sin(t * 0.9 + i * 0.2))
          : 0.08 + (i % 5) * 0.015;
        const barH = Math.max(2, wave * (h - 6));
        const x = i * (barW + gap);
        const y = h - barH;
        g.fillStyle = `rgba(255,255,255,${active ? 0.18 + wave * 0.45 : 0.12})`;
        g.fillRect(x, y, barW, barH);
      }
      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active]);

  return (
    <div className="pointer-events-none select-none">
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-w-muted/70 mb-2">Now playing</p>
      <canvas ref={canvasRef} style={{ width: 220, height: 56 }} aria-hidden="true" />
    </div>
  );
}
