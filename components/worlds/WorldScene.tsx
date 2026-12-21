"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Download, Pause, Play } from "lucide-react";
import { toPng } from "html-to-image";
import type { WorldModel, WorldDay } from "@/lib/worldModel";
import { formatDate, WORLD_META } from "@/lib/worldModel";

type Props = {
  model: WorldModel;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function useAnimatedProgress(total: number) {
  const [progress, setProgress] = useState(0); // 0..1
  const [playing, setPlaying] = useState(true);
  const raf = useRef<number>(0);
  const last = useRef<number>(0);

  useEffect(() => {
    if (!playing) return;
    const tick = (t: number) => {
      if (!last.current) last.current = t;
      const dt = t - last.current;
      last.current = t;
      setProgress((p) => {
        const next = p + dt / 4500; // ~4.5s full build
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf.current);
      last.current = 0;
    };
  }, [playing]);

  const revealCount = Math.round(progress * total);
  return { progress, setProgress, playing, setPlaying, revealCount };
}

function Legend({ model }: { model: WorldModel }) {
  const meta = WORLD_META[model.worldId];
  const labels = model.worldId === "matrix"
    ? { low: "noise", high: "signal", streak: "stream" }
    : model.worldId === "cyberpunk"
      ? { low: "dark", high: "live", streak: "streak" }
      : model.worldId === "towers"
        ? { low: "quiet", high: "peak", streak: "streak" }
        : { low: "dim", high: "bright", streak: "constellation" };
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-mono uppercase tracking-wider text-w-muted">
      <span className="text-w-fg/80">{meta.name}</span>
      <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-w-accent/30" />{labels.low}</span>
      <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-w-accent" />{labels.high}</span>
      <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-w-accent2" />{labels.streak}</span>
    </div>
  );
}

function Tooltip({ day, x, y }: { day: WorldDay; x: number; y: number }) {
  return (
    <div
      className="pointer-events-none absolute z-30 px-3 py-2 rounded-lg border border-w-line bg-w-bg/90 backdrop-blur-md shadow-lg"
      style={{ left: x, top: y, transform: "translate(-50%, -110%)" }}
    >
      <p className="font-mono text-[10px] text-w-muted uppercase tracking-wider">{formatDate(day.date)}</p>
      <p className="text-sm text-w-fg font-semibold">{day.count} contribution{day.count === 1 ? "" : "s"}</p>
      {day.inStreak && <p className="text-[10px] text-w-accent2 font-mono">part of longest streak</p>}
    </div>
  );
}

export default function WorldScene({ model }: Props) {
  const { progress, setProgress, playing, setPlaying, revealCount } = useAnimatedProgress(model.days.length);
  const [hovered, setHovered] = useState<{ day: WorldDay; x: number; y: number } | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const vizRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  const visibleDays = useMemo(() => {
    const n = clamp(revealCount, 0, model.days.length);
    const set = new Set<number>();
    for (let i = 0; i < n; i++) set.add(i);
    return set;
  }, [revealCount, model.days.length]);

  const visibleCount = useMemo(() => {
    let t = 0;
    for (let i = 0; i < revealCount && i < model.days.length; i++) t += model.days[i].count;
    return t;
  }, [revealCount, model.days]);

  const handleExport = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(exportRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: getComputedStyle(exportRef.current).getPropertyValue("--w-bg").trim() || "#050505",
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${model.username}-${model.year}-${model.worldId}-world.png`;
      a.click();
    } catch (e) {
      console.error("Export failed", e);
    } finally {
      setExporting(false);
    }
  };

  const meta = WORLD_META[model.worldId];

  const onScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlaying(false);
    setProgress(Number(e.target.value) / 1000);
  };

  const stopNav = (e: React.PointerEvent | React.MouseEvent | React.TouchEvent) => e.stopPropagation();

  return (
    <div className="w-full h-full flex flex-col justify-center items-center px-4 sm:px-6 pt-20 pb-6 relative overflow-hidden">
      <div className="relative z-10 w-full max-w-6xl" ref={exportRef}>
        <div className="flex items-end justify-between gap-4 mb-3 sm:mb-4">
          <div>
            <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="font-mono text-[10px] uppercase tracking-[0.25em] text-w-muted mb-1">
              Your year as a world
            </motion.p>
            <motion.h2 initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="font-display text-2xl sm:text-4xl text-w-fg leading-none">
              {meta.name}
            </motion.h2>
          </div>
          <div className="text-right shrink-0">
            <p className="font-stat stat-fluid tabular-nums text-3xl sm:text-5xl text-w-fg leading-none">{visibleCount.toLocaleString()}</p>
            <p className="text-[10px] font-mono uppercase tracking-wider text-w-muted mt-1">contributions built</p>
          </div>
        </div>

        <div className="relative rounded-2xl border border-w-line bg-w-fg/[0.03] overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 50% 0%, color-mix(in oklab, var(--w-accent) 12%, transparent), transparent 65%)" }} />
          <div className="relative p-2 sm:p-4" ref={vizRef} onPointerDown={stopNav} onPointerUp={stopNav}>
            {model.worldId === "towers" && <TowersWorld model={model} visibleDays={visibleDays} onHover={setHovered} containerRef={vizRef} />}
            {model.worldId === "matrix" && <MatrixWorld model={model} visibleDays={visibleDays} onHover={setHovered} containerRef={vizRef} />}
            {model.worldId === "cyberpunk" && <CityWorld model={model} visibleDays={visibleDays} onHover={setHovered} containerRef={vizRef} />}
            {model.worldId === "galaxy" && <GalaxyWorld model={model} visibleDays={visibleDays} onHover={setHovered} containerRef={vizRef} />}
            <AnimatePresence>
              {hovered && <Tooltip day={hovered.day} x={hovered.x} y={hovered.y} />}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-3 sm:mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 flex-1">
            <button
              onPointerDown={stopNav}
              onClick={(e) => { e.stopPropagation(); setPlaying((p) => !p); if (progress >= 1) { setProgress(0); setPlaying(true); } }}
              className="p-2 rounded-full bg-w-fg/5 border border-w-line text-w-fg hover:bg-w-fg/10 transition-colors"
              aria-label={playing ? "Pause world build" : "Play world build"}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1000}
              value={Math.round(progress * 1000)}
              onChange={onScrub}
              onPointerDown={stopNav}
              onPointerUp={stopNav}
              onTouchStart={stopNav}
              onTouchEnd={stopNav}
              className="w-full accent-[var(--w-accent)] h-1.5 cursor-pointer"
              aria-label="World timeline"
            />
            <span className="font-mono text-[10px] text-w-muted tabular-nums w-12 text-right">{Math.round(progress * 100)}%</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <Legend model={model} />
            <button
              onPointerDown={stopNav}
              onClick={(e) => { e.stopPropagation(); handleExport(); }}
              disabled={exporting}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-w-fg/5 border border-w-line text-w-muted hover:text-w-fg hover:bg-w-fg/10 transition-colors text-xs font-mono uppercase tracking-wider disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              {exporting ? "Saving..." : "Save PNG"}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-w-muted">
          {model.landmarks.map((l) => (
            <span key={l.type} className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-w-accent" />
              <span className="font-mono uppercase tracking-wider text-[10px]">{l.label}</span>
              <span className="text-w-fg/80">{l.value}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function monthLabels(days: WorldDay[]) {
  const labels: { label: string; index: number }[] = [];
  let last = -1;
  for (let i = 0; i < days.length; i += 7) {
    const m = days[i]?.month ?? -1;
    if (m !== last) { labels.push({ label: MONTHS[m], index: i / 7 }); last = m; }
  }
  return labels;
}

function TowersWorld({ model, visibleDays, onHover, containerRef }: { model: WorldModel; visibleDays: Set<number>; onHover: (v: { day: WorldDay; x: number; y: number } | null) => void; containerRef: RefObject<HTMLDivElement | null> }) {
  const days = model.days;
  const cols = Math.ceil(days.length / 7); // weeks
  // Camera chosen so the 53-week calendar reads as a city block (wide) with depth (7 weekdays),
  // not a thin diagonal strip.
  const yaw = 0.62;
  const elev = 0.60;
  const scale = 26;
  const gap = 0.16;
  const maxH = 7.2;
  const minH = 0.45;
  const ca = Math.cos(yaw), sa = Math.sin(yaw), ce = Math.cos(elev), se = Math.sin(elev);
  const project = (x: number, y: number, z: number) => {
    const xr = x * ca - y * sa;
    const yr = x * sa + y * ca;
    return [xr * scale, (yr * se - z * ce) * scale] as const;
  };
  const heightFor = (count: number) => {
    if (count <= 0) return 0.10;
    return minH + (count / Math.max(1, model.maxCount)) * maxH;
  };

  // month start week indices for street/label markers
  const monthStarts: { label: string; week: number }[] = [];
  let lastMonth = -1;
  for (let i = 0; i < days.length; i += 7) {
    const m = days[i]?.month ?? -1;
    if (m !== lastMonth && m >= 0) { monthStarts.push({ label: MONTHS[m], week: Math.floor(i / 7) }); lastMonth = m; }
  }

  type Face = { points: string; shade: number };
  type Tower = { day: WorldDay; faces: Face[]; topPts: string; cx: number; cy: number; topY: number; depth: number };
  const towers: Tower[] = [];

  for (let i = 0; i < days.length; i++) {
    const day = days[i];
    const week = Math.floor(i / 7);
    const weekday = i % 7; // 0=Sun ... 6=Sat
    const x0 = week + gap, x1 = week + 1 - gap;
    const y0 = weekday + gap, y1 = weekday + 1 - gap;
    const h = heightFor(day.count);
    const depth = (week + 0.5) * sa + (weekday + 0.5) * ca;
    const p = (x:number,y:number,z:number) => project(x - cols / 2, y - 3.5, z);
    const topFace = [[x0,y0,h],[x1,y0,h],[x1,y1,h],[x0,y1,h]].map(([x,y,z])=>p(x,y,z));
    const rightFace = [[x1,y0,0],[x1,y1,0],[x1,y1,h],[x1,y0,h]].map(([x,y,z])=>p(x,y,z));
    const leftFace  = [[x0,y0,0],[x0,y1,0],[x0,y1,h],[x0,y0,h]].map(([x,y,z])=>p(x,y,z));
    const frontFace = [[x0,y1,0],[x1,y1,0],[x1,y1,h],[x0,y1,h]].map(([x,y,z])=>p(x,y,z));
    const backFace  = [[x0,y0,0],[x1,y0,0],[x1,y0,h],[x0,y0,h]].map(([x,y,z])=>p(x,y,z));
    const pts = (arr: readonly (readonly number[])[]) => arr.map(([x,y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const cxp = (topFace[0][0]+topFace[2][0])/2;
    const cyp = (topFace[0][1]+topFace[2][1])/2;
    const topY = Math.min(...topFace.map(pt => pt[1]));
    const sideA = sa >= 0 ? rightFace : leftFace;
    const sideAShade = 0.72;
    const sideB = ca >= 0 ? frontFace : backFace;
    const sideBShade = 0.56;
    towers.push({
      day, depth, cx: cxp, cy: cyp, topY, topPts: pts(topFace),
      faces: [
        { points: pts(sideB), shade: sideBShade },
        { points: pts(sideA), shade: sideAShade },
        { points: pts(topFace), shade: 1.0 },
      ],
    });
  }
  towers.sort((a,b)=>a.depth-b.depth);

  // bounds
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  const addPt = (x:number,y:number) => { minX=Math.min(minX,x); maxX=Math.max(maxX,x); minY=Math.min(minY,y); maxY=Math.max(maxY,y); };
  for (const t of towers) for (const f of t.faces) for (const pair of f.points.split(" ")) { const [x,y]=pair.split(",").map(Number); addPt(x,y); }
  const platePtsArr = [[-0.6,-0.6],[cols+0.6,-0.6],[cols+0.6,7.6],[-0.6,7.6]].map(([x,y])=>project(x-cols/2,y-3.5,0));
  for (const [x,y] of platePtsArr) addPt(x,y);
  // include month labels in bounds
  for (const ms of monthStarts) {
    const [lx,ly] = project(ms.week - cols/2, 8.6 - 3.5, 0);
    addPt(lx, ly+10);
  }
  const padX=24; const padY=26;
  const vb = `${minX-padX} ${minY-padY} ${(maxX-minX)+padX*2} ${(maxY-minY)+padY*2}`;
  const plate = platePtsArr.map(([x,y])=>`${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  return (
    <svg viewBox={vb} className="w-full h-auto block" onMouseLeave={() => onHover(null)}>
      <defs>
        <linearGradient id="tower-plate" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--w-fg)" stopOpacity="0.07" />
          <stop offset="100%" stopColor="var(--w-fg)" stopOpacity="0.015" />
        </linearGradient>
      </defs>

      {/* Ground plate */}
      <polygon points={plate} fill="url(#tower-plate)" stroke="var(--w-line)" strokeWidth="0.8" />

      {/* Month labels along the front edge */}
      {monthStarts.map((ms) => {
        const [lx, ly] = project(ms.week - cols/2, 8.1 - 3.5, 0);
        return (
          <text key={`${ms.label}-${ms.week}`} x={lx.toFixed(1)} y={ly.toFixed(1)} fontSize="7" fill="currentColor" className="text-w-muted" style={{ fontFamily: "var(--w-font-mono)" }}>
            {ms.label}
          </text>
        );
      })}

      {/* Subtle month divider lines on the plate */}
      {monthStarts.filter((_, i) => i > 0).map((ms) => {
        const a = project(ms.week - cols/2, -0.6 - 3.5, 0);
        const b = project(ms.week - cols/2, 7.6 - 3.5, 0);
        return <line key={`div-${ms.week}`} x1={a[0].toFixed(1)} y1={a[1].toFixed(1)} x2={b[0].toFixed(1)} y2={b[1].toFixed(1)} stroke="var(--w-fg)" strokeOpacity="0.06" strokeWidth="0.8" strokeDasharray="2 3" />;
      })}

      {towers.map((t) => {
        const i = t.day.dayIndex;
        const visible = visibleDays.has(i);
        const level = t.day.intensity;
        const isMilestone = t.day.isBusiest;
        const isStreak = t.day.inStreak && level > 0;
        // Color meaning: green/accent = normal activity; accent2/blue = meaningful milestones (busiest/streak peak context).
        const base = isMilestone || (isStreak && level >= 3) ? "var(--w-accent2)" : "var(--w-accent)";
        const baseOpacity = level === 0 ? 0.08 : 0.26 + level * 0.17;
        // Height communicates contribution count: level 0 is a flat lot, level 4 is a skyscraper.
        return (
          <g key={t.day.date}
            onMouseEnter={(e) => { const svg = e.currentTarget.ownerSVGElement as SVGSVGElement; const rect = svg.getBoundingClientRect(); const crect = containerRef.current?.getBoundingClientRect(); const ox = crect ? rect.left - crect.left : 0; const oy = crect ? rect.top - crect.top : 0; const [vx,vy,vw,vh] = vb.split(" ").map(Number); onHover({ day: t.day, x: ox + ((t.cx - vx) / vw) * rect.width, y: oy + ((t.topY - vy) / vh) * rect.height }); }}
            onMouseMove={(e) => { const svg = e.currentTarget.ownerSVGElement as SVGSVGElement; const rect = svg.getBoundingClientRect(); const crect = containerRef.current?.getBoundingClientRect(); const ox = crect ? rect.left - crect.left : 0; const oy = crect ? rect.top - crect.top : 0; const [vx,vy,vw,vh] = vb.split(" ").map(Number); onHover({ day: t.day, x: ox + ((t.cx - vx) / vw) * rect.width, y: oy + ((t.topY - vy) / vh) * rect.height }); }}
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0px)" : "translateY(16px)",
              transition: "transform 0.6s cubic-bezier(.2,.7,.2,1), opacity 0.35s ease",
            }}
          >
            {t.faces.map((f, idx) => (
              <polygon
                key={idx}
                points={f.points}
                fill={base}
                fillOpacity={Math.min(0.98, baseOpacity * f.shade + (idx === 2 ? 0.10 : 0))}
                stroke={level === 0 ? "var(--w-line)" : base}
                strokeOpacity={level === 0 ? 0.18 : (isMilestone ? 0.55 : 0.20)}
                strokeWidth={isMilestone && idx === 2 ? "1" : "0.6"}
              />
            ))}
            {isMilestone && visible && (
              <g>
                <circle cx={t.cx.toFixed(1)} cy={(t.topY - 5).toFixed(1)} r="2.6" fill="var(--w-accent2)">
                  <animate attributeName="opacity" values="0.95;0.2;0.95" dur="1.8s" repeatCount="indefinite" />
                </circle>
                <line x1={t.cx.toFixed(1)} y1={t.topY.toFixed(1)} x2={t.cx.toFixed(1)} y2={(t.topY - 4).toFixed(1)} stroke="var(--w-accent2)" strokeOpacity="0.6" strokeWidth="0.8" />
              </g>
            )}
            <polygon points={t.topPts} fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}

function MatrixWorld({ model, visibleDays, onHover, containerRef }: { model: WorldModel; visibleDays: Set<number>; onHover: (v: { day: WorldDay; x: number; y: number } | null) => void; containerRef: RefObject<HTMLDivElement | null> }) {
  const days = model.days;
  const cols = Math.ceil(days.length / 7);
  const cellW = 18;
  const cellH = 20;
  const top = 28;
  const left = 18;
  const width = left + cols * cellW + 10;
  const height = top + 7 * cellH + 24;
  const labels = monthLabels(days);
  const glyphs = "01アイウエオカキクケコサシスセソタチツテトナニヌネノﾊﾋﾌﾍﾎ<>/{}[]+*#";
  const glyph = (i: number) => glyphs[Math.floor((Math.sin(i * 999) * 10000 % 1 + 1) % 1 * glyphs.length) % glyphs.length];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block" onMouseLeave={() => onHover(null)}>
      <defs>
        <linearGradient id="matrix-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--w-accent)" stopOpacity="0.10" />
          <stop offset="100%" stopColor="var(--w-accent)" stopOpacity="0.01" />
        </linearGradient>
        <filter id="matrix-glow">
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="scan" x="0" y="0" width="4" height="4" patternUnits="userSpaceOnUse">
          <line x1="0" y1="2" x2="4" y2="2" stroke="var(--w-fg)" strokeOpacity="0.03" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="0" y="0" width={width} height={height} fill="url(#matrix-bg)" rx="12" />
      <rect x="0" y="0" width={width} height={height} fill="url(#scan)" rx="12" />
      {labels.map((l) => (
        <text key={l.label + l.index} x={left + l.index * cellW} y={14} fontSize="7" fill="currentColor" className="text-w-muted" style={{ fontFamily: "var(--w-font-mono)" }}>{l.label}</text>
      ))}
      {/* subtle vertical data streams per column */}
      {Array.from({ length: cols }).map((_, col) => {
        const x = left + col * cellW + cellW / 2;
        const streamH = 18 + ((Math.sin(col * 1.7) + 1) / 2) * (7 * cellH - 18);
        return (
          <g key={`stream-${col}`}>
            <line x1={x} y1={top} x2={x} y2={top + 7 * cellH} stroke="var(--w-accent)" strokeOpacity="0.05" strokeWidth="1" />
            <line x1={x} y1={top} x2={x} y2={top + streamH} stroke="var(--w-accent)" strokeOpacity="0.08" strokeWidth="1.2" strokeDasharray="2 4">
              <animate attributeName="stroke-dashoffset" values="0;-24" dur={`${3 + (col % 5) * 0.4}s`} repeatCount="indefinite" />
            </line>
          </g>
        );
      })}
      {/* falling rain accents */}
      {Array.from({ length: Math.max(8, Math.floor(cols / 4)) }).map((_, k) => {
        const col = (k * 4 + 2) % cols;
        const x = left + col * cellW + cellW / 2;
        const dur = 3.5 + (k % 5) * 0.6;
        const delay = (k % 7) * 0.4;
        return (
          <text key={`rain-${k}`} x={x + ((k % 2) ? 4 : -4)} y={top} fontSize="6" fill="var(--w-accent)" fillOpacity="0.22" style={{ fontFamily: "var(--w-font-mono)" }}>
            {glyph(k * 37)}
            <animate attributeName="y" values={`${top - 10};${top + 7 * cellH + 10}`} dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
            <animate attributeName="fill-opacity" values="0;0.28;0" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
          </text>
        );
      })}
      {days.map((day, i) => {
        const col = Math.floor(i / 7);
        const row = i % 7;
        const x = left + col * cellW + cellW / 2;
        const y = top + row * cellH + cellH / 2;
        const visible = visibleDays.has(i);
        const level = day.intensity;
        const base = day.isBusiest ? "var(--w-accent2)" : "var(--w-accent)";
        const opacity = !visible ? 0.06 : level === 0 ? 0.16 : 0.30 + level * 0.18;
        const size = level === 0 ? 6 : 7 + level * 1.2;
        const trail = level === 0 ? 0 : level + 1;
        return (
          <g key={day.date}
            onMouseEnter={(e) => { const svg = e.currentTarget.ownerSVGElement as SVGSVGElement; const rect = svg.getBoundingClientRect(); const crect = containerRef.current?.getBoundingClientRect(); const ox = crect ? rect.left - crect.left : 0; const oy = crect ? rect.top - crect.top : 0; onHover({ day, x: ox + (x / width) * rect.width, y: oy + ((y - 8) / height) * rect.height }); }}
            onMouseMove={(e) => { const svg = e.currentTarget.ownerSVGElement as SVGSVGElement; const rect = svg.getBoundingClientRect(); const crect = containerRef.current?.getBoundingClientRect(); const ox = crect ? rect.left - crect.left : 0; const oy = crect ? rect.top - crect.top : 0; onHover({ day, x: ox + (x / width) * rect.width, y: oy + ((y - 8) / height) * rect.height }); }}
          >
            {/* trail above active cells */}
            {visible && trail > 0 && Array.from({ length: trail }).map((_, t) => {
              const ty = y - (t + 1) * 4;
              if (ty < top - 2) return null;
              return <text key={t} x={x} y={ty} fontSize={5} textAnchor="middle" fill={base} fillOpacity={Math.max(0.05, 0.18 - t * 0.04)} style={{ fontFamily: "var(--w-font-mono)" }}>{glyph(i * 10 + t)}</text>;
            })}
            {/* glow halo for strong days */}
            {visible && level >= 3 && <circle cx={x} cy={y} r={7 + level} fill={base} fillOpacity={0.08} filter="url(#matrix-glow)" />}
            {/* cell */}
            {level === 0 ? (
              <circle cx={x} cy={y} r={1.6} fill={base} fillOpacity={opacity} />
            ) : (
              <g>
                <rect x={x - 6} y={y - 7} width={12} height={14} rx="2" fill={base} fillOpacity={opacity * 0.18} stroke={base} strokeOpacity={opacity * 0.7} strokeWidth="0.7" />
                <text x={x} y={y + 3} fontSize={size} textAnchor="middle" fill={base} fillOpacity={Math.min(1, opacity + 0.25)} style={{ fontFamily: "var(--w-font-mono)", fontWeight: 700 }}>
                  {glyph(i)}
                </text>
              </g>
            )}
            {/* streak connector */}
            {day.inStreak && visible && i % 7 < 6 && days[i + 1]?.inStreak && (
              <line x1={x} y1={y + 7} x2={x} y2={y + cellH - 7} stroke="var(--w-accent2)" strokeOpacity="0.35" strokeWidth="1.2" />
            )}
            {day.isBusiest && visible && (
              <circle cx={x} cy={y} r={10} fill="none" stroke="var(--w-accent2)" strokeOpacity="0.9" strokeWidth="0.9">
                <animate attributeName="r" values="9;12;9" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="stroke-opacity" values="0.9;0.15;0.9" dur="1.8s" repeatCount="indefinite" />
              </circle>
            )}
            <rect x={x - cellW / 2} y={y - cellH / 2} width={cellW} height={cellH} fill="transparent" />
          </g>
        );
      })}
      {/* bottom "decoded" status line */}
      <text x={left} y={height - 6} fontSize="6.5" fill="var(--w-accent)" fillOpacity="0.45" style={{ fontFamily: "var(--w-font-mono)" }}>
        {`> ${model.year} SIGNAL DECODED // ${model.activeDays} ACTIVE DAYS // ${model.longestStreak} DAY STREAK`}
      </text>
    </svg>
  );
}

function CityWorld({ model, visibleDays, onHover, containerRef }: { model: WorldModel; visibleDays: Set<number>; onHover: (v: { day: WorldDay; x: number; y: number } | null) => void; containerRef: RefObject<HTMLDivElement | null> }) {
  const days = model.days;
  const cols = Math.ceil(days.length / 7);
  const cellW = 18;
  const groundY = 170;
  const left = 18;
  const width = left + cols * cellW + 10;
  const height = 200;
  const labels = monthLabels(days);
  const maxH = 120;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block" onMouseLeave={() => onHover(null)}>
      <defs>
        <linearGradient id="city-glow" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--w-accent2)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--w-accent2)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width={width} height={height} fill="url(#city-glow)" rx="12" />
      {labels.map((l) => (
        <text key={l.label + l.index} x={left + l.index * cellW} y={14} fontSize="7" fill="currentColor" className="text-w-muted" style={{ fontFamily: "var(--w-font-mono)" }}>{l.label}</text>
      ))}
      {/* ground line */}
      <line x1={left - 6} y1={groundY} x2={width - 4} y2={groundY} stroke="var(--w-line)" strokeWidth="1" />
      <line x1={left - 6} y1={groundY + 1} x2={width - 4} y2={groundY + 1} stroke="var(--w-accent)" strokeOpacity="0.25" strokeWidth="1" />
      {days.map((day, i) => {
        const col = Math.floor(i / 7);
        const row = i % 7;
        const x = left + col * cellW + 2;
        const bw = cellW - 4;
        const visible = visibleDays.has(i);
        const h = day.count === 0 ? 3 : 8 + (day.count / Math.max(1, model.maxCount)) * maxH;
        const y = groundY - h;
        const isStreak = day.inStreak;
        const baseColor = day.isBusiest ? "var(--w-accent2)" : isStreak ? "var(--w-accent2)" : "var(--w-accent)";
        const fillOpacity = !visible ? 0.04 : day.count === 0 ? 0.08 : 0.18 + day.intensity * 0.16;
        const strokeOpacity = !visible ? 0.05 : day.count === 0 ? 0.12 : 0.35 + day.intensity * 0.15;
        // window grid
        const windowRows = Math.max(1, Math.floor(h / 10));
        const windowColsCount = 2;
        return (
          <g key={day.date}
            onMouseEnter={(e) => { const svg = e.currentTarget.ownerSVGElement as SVGSVGElement; const rect = svg.getBoundingClientRect(); const crect = containerRef.current?.getBoundingClientRect(); const ox = crect ? rect.left - crect.left : 0; const oy = crect ? rect.top - crect.top : 0; onHover({ day, x: ox + ((x + bw / 2) / width) * rect.width, y: oy + (y / height) * rect.height }); }}
            onMouseMove={(e) => { const svg = e.currentTarget.ownerSVGElement as SVGSVGElement; const rect = svg.getBoundingClientRect(); const crect = containerRef.current?.getBoundingClientRect(); const ox = crect ? rect.left - crect.left : 0; const oy = crect ? rect.top - crect.top : 0; onHover({ day, x: ox + ((x + bw / 2) / width) * rect.width, y: oy + (y / height) * rect.height }); }}
          >
            <rect x={x} y={y} width={bw} height={h} rx="1.5" fill={baseColor} fillOpacity={fillOpacity} stroke={baseColor} strokeOpacity={strokeOpacity} strokeWidth="0.8" />
            {visible && day.count > 0 && Array.from({ length: windowRows }).map((_, wr) =>
              Array.from({ length: windowColsCount }).map((__, wc) => {
                const lit = ((wr * 7 + wc * 13 + row + col) % 5) < Math.min(4, day.intensity + 1);
                if (!lit) return null;
                const wx = x + 2 + wc * 5;
                const wy = y + 3 + wr * 9;
                if (wy > groundY - 4) return null;
                return <rect key={`${wr}-${wc}`} x={wx} y={wy} width="2.5" height="3.5" rx="0.4" fill={day.isBusiest ? "var(--w-accent2)" : "var(--w-accent)"} fillOpacity={0.55 + day.intensity * 0.1} />;
              })
            )}
            {day.isBusiest && visible && (
              <g>
                <line x1={x + bw / 2} y1={y} x2={x + bw / 2} y2={y - 8} stroke="var(--w-accent2)" strokeWidth="1" />
                <circle cx={x + bw / 2} cy={y - 9} r="1.8" fill="var(--w-accent2)">
                  <animate attributeName="opacity" values="1;0.2;1" dur="1.6s" repeatCount="indefinite" />
                </circle>
              </g>
            )}
            <rect x={x - 1} y={y - 10} width={bw + 2} height={h + 12} fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}

function GalaxyWorld({ model, visibleDays, onHover, containerRef }: { model: WorldModel; visibleDays: Set<number>; onHover: (v: { day: WorldDay; x: number; y: number } | null) => void; containerRef: RefObject<HTMLDivElement | null> }) {
  const days = model.days;
  const cols = Math.ceil(days.length / 7);
  const cellW = 18;
  const cellH = 20;
  const top = 28;
  const left = 18;
  const width = left + cols * cellW + 10;
  const height = top + 7 * cellH + 20;
  const labels = monthLabels(days);

  // deterministic pseudo-random offset for organic placement
  const jitter = (i: number, axis: number) => {
    const s = Math.sin(i * 127.1 + axis * 311.7) * 43758.5453;
    return (s - Math.floor(s) - 0.5);
  };

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block" onMouseLeave={() => onHover(null)}>
      <defs>
        <radialGradient id="galaxy-bg" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="var(--w-accent2)" stopOpacity="0.10" />
          <stop offset="100%" stopColor="var(--w-accent2)" stopOpacity="0" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect x="0" y="0" width={width} height={height} fill="url(#galaxy-bg)" rx="12" />
      {labels.map((l) => (
        <text key={l.label + l.index} x={left + l.index * cellW} y={14} fontSize="7" fill="currentColor" className="text-w-muted" style={{ fontFamily: "var(--w-font-mono)" }}>{l.label}</text>
      ))}
      {/* streak constellation lines */}
      {days.map((day, i) => {
        if (!day.inStreak) return null;
        const next = days[i + 1];
        if (!next || !next.inStreak) return null;
        const col = Math.floor(i / 7); const row = i % 7;
        const col2 = Math.floor((i + 1) / 7); const row2 = (i + 1) % 7;
        const x1 = left + col * cellW + cellW / 2 + jitter(i, 0) * 4;
        const y1 = top + row * cellH + cellH / 2 + jitter(i, 1) * 4;
        const x2 = left + col2 * cellW + cellW / 2 + jitter(i + 1, 0) * 4;
        const y2 = top + row2 * cellH + cellH / 2 + jitter(i + 1, 1) * 4;
        const visible = visibleDays.has(i) && visibleDays.has(i + 1);
        return <line key={`line-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--w-accent2)" strokeOpacity={visible ? 0.25 : 0.04} strokeWidth="0.8" />;
      })}
      {days.map((day, i) => {
        const col = Math.floor(i / 7);
        const row = i % 7;
        const x = left + col * cellW + cellW / 2 + jitter(i, 0) * (day.count > 0 ? 3 : 5);
        const y = top + row * cellH + cellH / 2 + jitter(i, 1) * (day.count > 0 ? 3 : 5);
        const visible = visibleDays.has(i);
        const r = day.count === 0 ? 0.8 : 1.2 + day.intensity * 1.1;
        const color = day.isBusiest ? "var(--w-accent2)" : day.inStreak ? "var(--w-accent2)" : "var(--w-accent)";
        const opacity = !visible ? 0.07 : day.count === 0 ? 0.18 : 0.35 + day.intensity * 0.16;
        return (
          <g key={day.date}
            onMouseEnter={(e) => { const svg = e.currentTarget.ownerSVGElement as SVGSVGElement; const rect = svg.getBoundingClientRect(); const crect = containerRef.current?.getBoundingClientRect(); const ox = crect ? rect.left - crect.left : 0; const oy = crect ? rect.top - crect.top : 0; onHover({ day, x: ox + (x / width) * rect.width, y: oy + ((y - r) / height) * rect.height }); }}
            onMouseMove={(e) => { const svg = e.currentTarget.ownerSVGElement as SVGSVGElement; const rect = svg.getBoundingClientRect(); const crect = containerRef.current?.getBoundingClientRect(); const ox = crect ? rect.left - crect.left : 0; const oy = crect ? rect.top - crect.top : 0; onHover({ day, x: ox + (x / width) * rect.width, y: oy + ((y - r) / height) * rect.height }); }}
          >
            {visible && day.intensity >= 3 && <circle cx={x} cy={y} r={r * 2.2} fill={color} fillOpacity={0.08} filter="url(#glow)" />}
            <circle cx={x} cy={y} r={r} fill={color} fillOpacity={opacity} />
            {day.isBusiest && visible && (
              <circle cx={x} cy={y} r={r + 3} fill="none" stroke="var(--w-accent2)" strokeOpacity="0.7" strokeWidth="0.8">
                <animate attributeName="r" values={`${r + 2};${r + 5};${r + 2}`} dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="stroke-opacity" values="0.7;0.1;0.7" dur="2.2s" repeatCount="indefinite" />
              </circle>
            )}
            <rect x={x - cellW / 2} y={y - cellH / 2} width={cellW} height={cellH} fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}
