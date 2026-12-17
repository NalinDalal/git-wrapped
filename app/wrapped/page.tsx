"use client";

import {useState, useEffect, useCallback, useRef} from "react";
import {useRouter} from "next/navigation";
import {AnimatePresence, motion, useReducedMotion} from "motion/react";
import SlideRenderer from "@/components/SlideRenderer";
import {X, Pause, RotateCcw, Home, Share2, Twitter, Link, Check, Volume2, VolumeX} from "lucide-react";
import type { WrappedConfig } from "@/types/wrapped";
import type { GitHubStats } from "@/types/github";
import { getWrappedYear } from "@/wrapped.config";
import { getTheme, resolveCopy } from "@/lib/themes";
import ThemeProvider from "@/components/ThemeProvider";
import ThemeBackdrop from "@/components/ThemeBackdrop";
import WrappedIcon from "@/components/WrappedIcon";

const SLIDE_DURATION = 5000;
const SWIPE_THRESHOLD = 50;
const AUDIO_TRACKS = [
    { id: "off", label: "Off", src: "" },
    { id: "ambient", label: "Ambient", src: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_8cb749d484.mp3?filename=ambient-piano-amp-strings-10711.mp3" },
    { id: "lofi", label: "Lo-fi", src: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3" },
    { id: "cinematic", label: "Cinematic", src: "https://cdn.pixabay.com/download/audio/2022/10/25/audio_946bc0eb28.mp3?filename=cinematic-atmosphere-score-2-22136.mp3" },
] as const;

export default function WrappedPage() {
    const router = useRouter();
    const [data, setData] = useState<{ stats: GitHubStats; config: WrappedConfig } | null>(null);
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [copied, setCopied] = useState(false);
    const [trackIndex, setTrackIndex] = useState(1); // default: Ambient
    const audioRef = useRef<HTMLAudioElement>(null);
    const track = AUDIO_TRACKS[trackIndex];

    const progressRef = useRef<HTMLDivElement>(null);
    const startTimeRef = useRef<number>(0);
    const pausedTimeRef = useRef<number>(0);
    const pauseStartRef = useRef<number>(0);
    const animationFrameRef = useRef<number>(0);

    const pointerStartRef = useRef({x: 0, y: 0});
    const touchStartRef = useRef({x: 0, y: 0, time: 0});
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        const stats = sessionStorage.getItem("wrappedStats");
        const config = sessionStorage.getItem("wrappedConfig");

        if (!stats || !config) {
            router.push("/");
            return;
        }
        try {
            const parsed = {
                stats: JSON.parse(stats),
                config: JSON.parse(config),
            };
            // Invalidate stale payloads from older builds (missing real monthly contributions / old sampled data).
            if (parsed.stats?.statsVersion !== 3 || !Array.isArray(parsed.stats?.monthlyContributions)) {
                sessionStorage.removeItem("wrappedStats");
                router.push("/");
                return;
            }
            queueMicrotask(() => setData(parsed));
        } catch (e) {
            console.error(e);
            router.push("/");
        }
    }, [router]);

    // Start the slide clock as soon as the session data is ready.
    useEffect(() => {
        if (data) startTimeRef.current = Date.now();
    }, [data]);

    // Ambient audio (starts after the Play gesture; user can switch/mute).
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.volume = 0.35;
        if (data && track.src) {
            if (audio.src !== track.src) audio.src = track.src;
            void audio.play().catch(() => { /* autoplay blocked; user can toggle */ });
        } else {
            audio.pause();
        }
    }, [data, track.src]);

    // --- Navigation Logic ---

    const resetTimer = () => {
        startTimeRef.current = Date.now();
        pausedTimeRef.current = 0;
        pauseStartRef.current = 0;
        if (progressRef.current) {
            progressRef.current.style.width = "0%";
        }
    };

    const goToNext = useCallback(() => {
        if (!data) return;
        if (currentSlideIndex < data.config.slides.length - 1) {
            setCurrentSlideIndex((prev) => prev + 1);
            resetTimer();
        } else {
            setIsFinished(true);
        }
    }, [currentSlideIndex, data]);

    const goToPrev = useCallback(() => {
        if (currentSlideIndex > 0) {
            setCurrentSlideIndex((prev) => prev - 1);
            resetTimer();
        }
    }, [currentSlideIndex]);

    const handleReplay = useCallback(() => {
        setIsFinished(false);
        setCurrentSlideIndex(0);
        resetTimer();
    }, []);

    // Auto-advance timer
    useEffect(() => {
        if (!data || isPaused || isFinished) return;

        const loop = () => {
            const now = Date.now();
            const elapsed = now - startTimeRef.current - pausedTimeRef.current;
            const progress = Math.min((elapsed / SLIDE_DURATION) * 100, 100);

            if (progressRef.current) {
                progressRef.current.style.width = `${progress}%`;
            }

            if (elapsed >= SLIDE_DURATION) {
                goToNext();
            } else {
                animationFrameRef.current = requestAnimationFrame(loop);
            }
        };

        animationFrameRef.current = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(animationFrameRef.current);
    }, [isPaused, currentSlideIndex, data, goToNext, isFinished]);

    // Tap navigation (desktop)
    const handlePointerDown = (e: React.PointerEvent) => {
        setIsPaused(true);
        pauseStartRef.current = Date.now();
        pointerStartRef.current = {x: e.clientX, y: e.clientY};
        cancelAnimationFrame(animationFrameRef.current);
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        setIsPaused(false);
        const pauseDuration = Date.now() - pauseStartRef.current;
        pausedTimeRef.current += pauseDuration;

        const diffX = Math.abs(e.clientX - pointerStartRef.current.x);
        const diffY = Math.abs(e.clientY - pointerStartRef.current.y);
        const isTap = diffX < 10 && diffY < 10;

        if (pauseDuration < 200 && isTap) {
            const screenWidth = window.innerWidth;
            if (e.clientX < screenWidth * 0.3) {
                goToPrev();
            } else {
                goToNext();
            }
        }
    };

    // Swipe navigation (mobile)
    const handleTouchStart = (e: React.TouchEvent) => {
        const touch = e.touches[0];
        touchStartRef.current = {x: touch.clientX, y: touch.clientY, time: Date.now()};
        setIsPaused(true);
        pauseStartRef.current = Date.now();
        cancelAnimationFrame(animationFrameRef.current);
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        setIsPaused(false);
        const pauseDuration = Date.now() - pauseStartRef.current;
        pausedTimeRef.current += pauseDuration;

        const touch = e.changedTouches[0];
        const deltaX = touch.clientX - touchStartRef.current.x;
        const deltaY = touch.clientY - touchStartRef.current.y;
        const deltaTime = Date.now() - touchStartRef.current.time;

        // Only register as swipe if horizontal movement > threshold,
        // horizontal > vertical, and it was quick
        const isHorizontalSwipe =
            Math.abs(deltaX) > SWIPE_THRESHOLD &&
            Math.abs(deltaX) > Math.abs(deltaY) * 1.5 &&
            deltaTime < 500;

        if (isHorizontalSwipe) {
            if (deltaX < 0) {
                goToNext();
            } else {
                goToPrev();
            }
        }
    };

    // Keyboard support
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight") goToNext();
            if (e.key === "ArrowLeft") goToPrev();
            if (e.key === " ") {
                e.preventDefault();
                setIsPaused(true);
                pauseStartRef.current = Date.now();
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.key === " ") {
                setIsPaused(false);
                const pauseDuration = Date.now() - pauseStartRef.current;
                pausedTimeRef.current += pauseDuration;
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, [goToNext, goToPrev]);

    if (!data) return null;

    // --- Finished Screen ---
    if (isFinished) {
        const wrappedYear = getWrappedYear(data.stats);
        const shareText = `I made ${data.stats.totalCommits.toLocaleString()} contributions in ${wrappedYear} on GitHub! My rank: ${data.stats.rankTitle}\n\nCheck out Git Wrapped:`;
        const shareUrl = typeof window !== "undefined" ? window.location.origin : "";

        const handleNativeShare = async () => {
            if (navigator.share) {
                try {
                    await navigator.share({ title: "Git Wrapped", text: shareText, url: shareUrl });
                } catch {}
            }
        };

        const handleCopyLink = async () => {
            try {
                await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch {}
        };

        const hasNativeShare = typeof navigator !== "undefined" && !!navigator.share;
        const copy = resolveCopy(getTheme(data.config.theme));

        return (
            <ThemeProvider themeId={data.config.theme} className="fixed inset-0 overflow-hidden flex items-center justify-center">
                <ThemeBackdrop seed={data.stats.username || "git-wrapped"} />
                <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center space-y-8 px-6 max-w-lg relative z-10"
                >
                    <div className="space-y-2">
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="font-mono text-xs font-bold text-w-muted uppercase tracking-[0.25em]"
                        >
                            {copy.finishedEyebrow}
                        </motion.p>
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="font-display text-5xl md:text-6xl text-w-fg tracking-tight leading-tight"
                        >
                            @{data.stats.username || "developer"}
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="text-lg text-w-muted"
                        >
                            {data.stats.totalCommits.toLocaleString()} contributions in {wrappedYear}
                        </motion.p>
                    </div>

                    {/* Stat highlights */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="flex justify-center gap-6 text-center"
                    >
                        <div>
                            <p className="font-stat stat-fluid tabular-nums text-3xl text-w-fg leading-none">{data.stats.longestStreak}</p>
                            <p className="font-mono text-[11px] text-w-muted uppercase tracking-wider mt-2">Day Streak</p>
                        </div>
                        <div className="w-px bg-w-line" />
                        <div>
                            <p className="flex justify-center text-w-accent">
                                <WrappedIcon name={data.stats.rankIcon} className="w-7 h-7" />
                            </p>
                            <p className="font-mono text-[11px] text-w-muted uppercase tracking-wider mt-2">{data.stats.rankTitle}</p>
                        </div>
                        <div className="w-px bg-w-line" />
                        <div>
                            <p className="font-display text-3xl text-w-fg leading-none">{data.stats.topLanguages?.[0] || "N/A"}</p>
                            <p className="font-mono text-[11px] text-w-muted uppercase tracking-wider mt-2">Top Lang</p>
                        </div>
                    </motion.div>

                    {/* Share buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                        className="space-y-3"
                    >
                        <p className="font-mono text-[11px] text-w-muted uppercase tracking-[0.25em]">Share your wrapped</p>
                        <div className="flex justify-center gap-2">
                            {hasNativeShare && (
                                <button
                                    onClick={handleNativeShare}
                                    onPointerDown={(e) => e.stopPropagation()}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-w-fg/10 text-w-fg text-sm font-medium rounded-[var(--w-radius)] hover:bg-w-fg/20 transition-colors border border-w-line"
                                >
                                    <Share2 className="w-4 h-4" />
                                    Share
                                </button>
                            )}
                            <button
                                onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, "_blank")}
                                onPointerDown={(e) => e.stopPropagation()}
                                className="flex items-center gap-2 px-4 py-2.5 bg-w-fg/10 text-w-fg text-sm font-medium rounded-[var(--w-radius)] hover:bg-w-fg/20 transition-colors border border-w-line"
                            >
                                <Twitter className="w-4 h-4" />
                                Twitter
                            </button>
                            <button
                                onClick={handleCopyLink}
                                onPointerDown={(e) => e.stopPropagation()}
                                className="flex items-center gap-2 px-4 py-2.5 bg-w-fg/10 text-w-fg text-sm font-medium rounded-[var(--w-radius)] hover:bg-w-fg/20 transition-colors border border-w-line"
                            >
                                {copied ? <Check className="w-4 h-4 text-w-accent" /> : <Link className="w-4 h-4" />}
                                {copied ? "Copied" : "Copy"}
                            </button>
                        </div>
                    </motion.div>

                    {/* Action buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1 }}
                        className="flex flex-col sm:flex-row gap-3 justify-center"
                    >
                        <button
                            onClick={handleReplay}
                            onPointerDown={(e) => e.stopPropagation()}
                            className="flex items-center gap-2 px-6 py-3 bg-w-accent text-w-on-accent font-bold rounded-[var(--w-radius)] hover:opacity-90 transition-opacity"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Play Again
                        </button>
                        <button
                            onClick={() => router.push("/")}
                            onPointerDown={(e) => e.stopPropagation()}
                            className="flex items-center gap-2 px-6 py-3 bg-w-fg/10 text-w-fg font-bold rounded-[var(--w-radius)] hover:bg-w-fg/20 transition-colors border border-w-line"
                        >
                            <Home className="w-4 h-4" />
                            Home
                        </button>
                    </motion.div>
                </motion.div>
                <audio ref={audioRef} loop preload="auto" />
            </ThemeProvider>
        );
    }

    // --- Slideshow ---
    return (
        <ThemeProvider themeId={data.config.theme} className="fixed inset-0 overflow-hidden select-none touch-none" data-paused={isPaused ? "true" : "false"}>
            <motion.div
                key={`bg-${currentSlideIndex}`}
                className="absolute inset-0"
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0.85, scale: 1 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1.12 }}
                transition={{ duration: reduceMotion ? 0.2 : 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
                <ThemeBackdrop seed={data.stats.username || "git-wrapped"} />
            </motion.div>
            <main className="relative z-10 w-full h-full overflow-hidden">

                {/* Progress bars */}
                <div className="absolute top-0 left-0 right-0 z-50 p-4 pt-6 flex gap-2 pointer-events-none">
                    {data.config.slides.map((_, index) => (
                        <div key={index} className="h-1 flex-1 bg-w-fg/15 rounded-full overflow-hidden">
                            <div
                                ref={index === currentSlideIndex ? progressRef : null}
                                className="h-full bg-w-accent"
                                style={{
                                    width: index < currentSlideIndex ? "100%" : "0%",
                                    transition: index !== currentSlideIndex ? "width 0.3s ease" : "none"
                                }}
                            />
                        </div>
                    ))}
                </div>

                {/* Paused indicator + Close button */}
                <div className="absolute top-8 left-4 right-4 z-50 flex justify-between items-center pointer-events-none">
                    <div
                        className={`flex items-center gap-2 px-3 py-1 rounded-full bg-w-bg/60 backdrop-blur-md border border-w-line transition-all duration-300 ${isPaused ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}>
                        <Pause className="w-3 h-3 fill-w-fg text-w-fg"/>
                        <span className="font-mono text-xs font-bold text-w-fg uppercase tracking-wider">Paused</span>
                    </div>

                    <div className="flex items-center gap-1 pointer-events-auto">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setTrackIndex((i) => (i + 1) % AUDIO_TRACKS.length);
                            }}
                            className="flex items-center gap-1.5 px-2.5 py-2 text-w-muted hover:text-w-fg hover:bg-w-fg/10 rounded-full transition-colors cursor-pointer"
                            aria-label={`Music: ${track.label}. Click to change.`}
                            title={`Music: ${track.label}`}
                        >
                            {track.src ? <Volume2 className="w-4 h-4"/> : <VolumeX className="w-4 h-4"/>}
                            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-wider">{track.label}</span>
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                router.push("/");
                            }}
                            className="p-2 text-w-muted hover:text-w-fg hover:bg-w-fg/10 rounded-full transition-colors cursor-pointer"
                            aria-label="Close wrapped view"
                        >
                            <X className="w-6 h-6"/>
                        </button>
                    </div>
                </div>

                {/* Slide area */}
                <div
                    className="relative z-0 w-full h-full flex items-center justify-center cursor-pointer"
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    onPointerLeave={() => {
                        setIsPaused(false);
                        const pauseDuration = Date.now() - pauseStartRef.current;
                        pausedTimeRef.current += pauseDuration;
                    }}
                >
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlideIndex}
                            className="w-full h-full"
                            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.15 }}
                            transition={{ duration: reduceMotion ? 0.2 : 0.7, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <SlideRenderer
                                slide={data.config.slides[currentSlideIndex]}
                                stats={data.stats}
                                onNext={goToNext}
                            />
                        </motion.div>
                    </AnimatePresence>
                    {!reduceMotion && <TransitionFlash key={`flash-${currentSlideIndex}`} themeId={data.config.theme} />}
                </div>
            </main>
            <audio ref={audioRef} loop preload="auto" />
        </ThemeProvider>
    );
}


/** Per-theme transition flash overlay (plays on mount). */
function TransitionFlash({ themeId }: { themeId: string }) {
    const common = "pointer-events-none absolute inset-0 z-20";
    if (themeId === "michael") {
        return <motion.div aria-hidden="true" className={common} initial={{ opacity: 0, x: "-30%" }} animate={{ opacity: [0, 0.35, 0], x: ["-30%", "130%"] }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} style={{ background: "linear-gradient(100deg, transparent 20%, color-mix(in oklab, var(--w-accent2) 45%, transparent) 50%, transparent 80%)" }} />;
    }
    if (themeId === "odyssey") {
        return <motion.div aria-hidden="true" className={common} initial={{ opacity: 0.35 }} animate={{ opacity: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} style={{ background: "radial-gradient(ellipse at 50% 85%, color-mix(in oklab, var(--w-accent) 35%, transparent), transparent 65%)" }} />;
    }
    if (themeId === "doomsday") {
        return <motion.div aria-hidden="true" className={common} initial={{ opacity: 0.18, x: 0 }} animate={{ opacity: 0, x: [0, -6, 6, 0] }} transition={{ duration: 0.18 }} style={{ background: "repeating-linear-gradient(0deg, transparent 0 2px, color-mix(in oklab, var(--w-fg) 8%, transparent) 2px 4px)" }} />;
    }
    if (themeId === "dune") {
        return <motion.div aria-hidden="true" className={common} initial={{ opacity: 0.25 }} animate={{ opacity: 0 }} transition={{ duration: 0.9, ease: "easeOut" }} style={{ background: "color-mix(in oklab, var(--w-accent) 12%, var(--w-bg))" }} />;
    }
    if (themeId === "hailmary") {
        return <motion.div aria-hidden="true" className={common} initial={{ opacity: 0.25, scaleY: 0.2 }} animate={{ opacity: 0, scaleY: 1 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} style={{ background: "linear-gradient(90deg, transparent, color-mix(in oklab, var(--w-accent2) 18%, transparent) 50%, transparent)", transformOrigin: "center" }} />;
    }
    // default zoom: no extra flash (the scale transition carries it)
    return null;
}
