"use client";

import {useState, useEffect, useCallback, useRef} from "react";
import {useRouter} from "next/navigation";
import {AnimatePresence, motion, useReducedMotion} from "motion/react";
import SlideRenderer from "@/components/SlideRenderer";
import {X, Pause, RotateCcw, Home, Share2, Twitter, Link, Check, Volume2, VolumeX} from "lucide-react";
import type { WrappedConfig } from "@/types/wrapped";
import type { GitHubStats } from "@/types/github";
import { getWrappedYear, STATS_VERSION } from "@/wrapped.config";
import { getTheme, resolveCopy } from "@/lib/themes";
import ThemeProvider from "@/components/ThemeProvider";
import ThemeBackdrop from "@/components/ThemeBackdrop";
import WrappedIcon from "@/components/WrappedIcon";
import MusicVisualizer from "@/components/MusicVisualizer";
import ThemeCornerAccents from "@/components/ThemeCornerAccents";

const SLIDE_DURATION = 5000;
const WORLD_SLIDE_DURATION = 18000;

// --- Slideshow viewport ---

// Available content height after accounting for top progress bar and bottom music visualizer.
// We use 100dvh with a 4rem buffer for the progress bar and bottom control area.
const PROGRESS_BAR_HEIGHT = 4; // rem - accounts for .progress-bar and .bottom-controls
const SWIPE_THRESHOLD = 50;
type AudioTrack = {
    id: string;
    label: string;
    artist: string;
    src: string;
    /** Start point in seconds (skip intro/silence). */
    start: number;
    /** End point in seconds (loop back to start). */
    end: number;
    /** Fade-in seconds. */
    fadeIn?: number;
    /** Fade-out seconds. */
    fadeOut?: number;
};

/**
 * Curated catalog in required order. Only tracks whose assets exist/pass validation
 * are exposed in the player (no placeholder/missing tracks shown).
 */
const AUDIO_CATALOG: AudioTrack[] = [
    { id: "off", label: "Off", artist: "", src: "", start: 0, end: 0 },
    { id: "thriller", label: "Thriller", artist: "Michael Jackson", src: "https://hipstrumentals.com/wp-content/uploads/2024/04/Michael-Jackson-Thriller-Instrumental-Prod.-By-Quincy-Jones.mp3", start: 0, end: 15, fadeIn: 0.2, fadeOut: 0.7 },
    { id: "human-nature", label: "Human Nature", artist: "Michael Jackson", src: "/audio/human-nature.mp3", start: 0, end: 15, fadeIn: 0.3, fadeOut: 0.7 },
    { id: "sign-of-the-times", label: "Sign of the Times", artist: "Harry Styles", src: "https://instrumentalfx.co/wp-content/upload/10/Harry-Styles-Sign-Of-The-Times-instrumentalfx.mp3", start: 0, end: 15, fadeIn: 0.3, fadeOut: 0.7 },
    // Local licensed/cleared instrumental clips (place in public/audio/).
    { id: "derezzed", label: "Derezzed", artist: "Daft Punk", src: "/audio/derezzed.mp3", start: 0, end: 15, fadeIn: 0.2, fadeOut: 0.7 },
    { id: "seven-nation-army", label: "Seven Nation Army", artist: "The White Stripes", src: "/audio/seven-nation-army.mp3", start: 0, end: 15, fadeIn: 0.2, fadeOut: 0.7 },
    { id: "mission-impossible", label: "Mission: Impossible Theme", artist: "Lalo Schifrin", src: "/audio/mission-impossible.mp3", start: 0, end: 15, fadeIn: 0.2, fadeOut: 0.7 },
    { id: "also-sprach-zarathustra", label: "Also Sprach Zarathustra", artist: "Richard Strauss", src: "/audio/also-sprach-zarathustra.mp3", start: 0, end: 15, fadeIn: 0.3, fadeOut: 0.8 },
    { id: "axel-f", label: "Axel F", artist: "Harold Faltermeyer", src: "/audio/axel-f.mp3", start: 0, end: 15, fadeIn: 0.2, fadeOut: 0.7 },
    { id: "pink-panther", label: "The Pink Panther Theme", artist: "Henry Mancini", src: "/audio/pink-panther.mp3", start: 0, end: 15, fadeIn: 0.2, fadeOut: 0.7 },
];

export default function WrappedPage() {
    const router = useRouter();
    const [data, setData] = useState<{ stats: GitHubStats; config: WrappedConfig } | null>(null);
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [copied, setCopied] = useState(false);
    const [tracks, setTracks] = useState<AudioTrack[]>(AUDIO_CATALOG.filter((t) => t.id === "off"));
    const [trackIndex, setTrackIndex] = useState(0); // 0 = Off until validated tracks load
    const [audioError, setAudioError] = useState<string | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    const track = tracks[trackIndex] ?? tracks[0] ?? AUDIO_CATALOG[0];

    // Validate catalog assets and expose only available tracks (no missing placeholders).
    useEffect(() => {
        let cancelled = false;
        const canLoad = (src: string) => new Promise<boolean>((resolve) => {
            const a = new Audio();
            a.preload = "metadata";
            const done = (ok: boolean) => {
                a.onloadedmetadata = null;
                a.onerror = null;
                resolve(ok);
            };
            a.onloadedmetadata = () => done(true);
            a.onerror = () => done(false);
            a.src = src;
        });

        const validate = async () => {
            const available: AudioTrack[] = [AUDIO_CATALOG[0]];
            for (const t of AUDIO_CATALOG.slice(1)) {
                try {
                    if (t.src.startsWith("/")) {
                        const res = await fetch(t.src, { method: "HEAD" });
                        if (res.ok) available.push(t);
                    } else {
                        // Cross-origin: HEAD may be CORS-blocked; probe via audio metadata.
                        const ok = await canLoad(t.src);
                        if (ok) available.push(t);
                    }
                } catch {
                    // unavailable: do not expose
                }
            }
            if (cancelled) return;
            setTracks(available);
            setTrackIndex(0); // no autoplay
        };
        void validate();
        return () => { cancelled = true; };
    }, []);

    const handleAudioError = () => {
        const a = audioRef.current;
        if (a) a.pause();
        setIsPlaying(false);
        setAudioError(`Could not play "${track.label}".`);
        setTrackIndex(0); // recover to Off; do not silently skip
    };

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
            if (parsed.stats?.statsVersion !== STATS_VERSION || !Array.isArray(parsed.stats?.monthlyContributions)) {
                sessionStorage.removeItem("wrappedStats");
                router.push("/");
                return;
            }
            // Back-compat: older configs have no world field.
            if (!parsed.config.world || parsed.config.world === "forest") parsed.config.world = "towers";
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

    // Audio: play a curated hook window (start/end) with fades; loops the window.
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const targetVolume = 0.35;
        const fadeIn = track.fadeIn ?? 0.3;
        const fadeOut = track.fadeOut ?? 0.7;

        const applyWindow = () => {
            const t = audio.currentTime;
            const start = track.start ?? 0;
            const end = track.end ?? 0;
            if (end > start && t >= end) {
                audio.currentTime = start;
            }
            const pos = audio.currentTime;
            let vol = targetVolume;
            if (end > start) {
                if (pos < start + fadeIn) vol = targetVolume * Math.max(0, (pos - start) / Math.max(fadeIn, 0.01));
                else if (pos > end - fadeOut) vol = targetVolume * Math.max(0, (end - pos) / Math.max(fadeOut, 0.01));
            }
            audio.volume = Math.min(1, Math.max(0, vol));
        };

        const onTime = () => applyWindow();
        const onLoaded = () => {
            try { audio.currentTime = track.start ?? 0; } catch { /* ignore */ }
            applyWindow();
        };
        const onPlay = () => setIsPlaying(true);
        const onPause = () => setIsPlaying(false);

        audio.addEventListener("timeupdate", onTime);
        audio.addEventListener("loadedmetadata", onLoaded);
        audio.addEventListener("play", onPlay);
        audio.addEventListener("pause", onPause);

        if (data && track.src) {
            setAudioError(null);
            if (audio.getAttribute("data-track") !== track.id) {
                audio.pause();
                audio.src = track.src;
                audio.setAttribute("data-track", track.id);
                if (audio.readyState >= 1) onLoaded();
            }
            void audio.play().catch(() => {
                // autoplay blocked; user can toggle
                setIsPlaying(false);
            });
        } else {
            audio.pause();
            audio.removeAttribute("src");
            audio.load();
            audio.removeAttribute("data-track");
            setIsPlaying(false);
        }

        return () => {
            audio.removeEventListener("timeupdate", onTime);
            audio.removeEventListener("loadedmetadata", onLoaded);
            audio.removeEventListener("play", onPlay);
            audio.removeEventListener("pause", onPause);
        };
    }, [data, track]);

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
        const currentSlide = data.config.slides[currentSlideIndex];
        const duration = currentSlide === "world" ? WORLD_SLIDE_DURATION : SLIDE_DURATION;

        const loop = () => {
            const now = Date.now();
            const elapsed = now - startTimeRef.current - pausedTimeRef.current;
            const progress = Math.min((elapsed / duration) * 100, 100);

            if (progressRef.current) {
                progressRef.current.style.width = `${progress}%`;
            }

            if (elapsed >= duration) {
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
                                    className="flex items-center gap-2 px-4 py-2.5 bg-transparent text-w-fg text-sm font-medium rounded-[var(--w-radius)] hover:bg-w-fg/10 transition-colors"
                                >
                                    <Share2 className="w-4 h-4" />
                                    Share
                                </button>
                            )}
                            <button
                                onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, "_blank")}
                                onPointerDown={(e) => e.stopPropagation()}
                                className="flex items-center gap-2 px-4 py-2.5 bg-transparent text-w-fg text-sm font-medium rounded-[var(--w-radius)] hover:bg-w-fg/10 transition-colors"
                            >
                                <Twitter className="w-4 h-4" />
                                Twitter
                            </button>
                            <button
                                onClick={handleCopyLink}
                                onPointerDown={(e) => e.stopPropagation()}
                                className="flex items-center gap-2 px-4 py-2.5 bg-transparent text-w-fg text-sm font-medium rounded-[var(--w-radius)] hover:bg-w-fg/10 transition-colors"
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
                <audio ref={audioRef} preload="auto" onError={handleAudioError} />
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
            <ThemeCornerAccents themeId={data.config.theme} />
            <main className="relative z-10 w-full min-h-screen">

                {/* Upper-left ambient identity */}
                <div className="absolute top-14 left-6 z-10 pointer-events-none hidden sm:block">
                    <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-w-muted/50">Git Wrapped</p>
                    <p className="font-display text-sm text-w-fg/15 mt-1 tracking-wide">2026</p>
                </div>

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

                    <div className="flex items-center gap-2 pointer-events-auto">
                        {track.src && track.src.startsWith("http") && (
                            <span className="hidden md:inline font-mono text-[9px] text-w-muted/70 max-w-[220px] leading-tight text-right">
                                Music for fun only, non-commercial. Rights holders: contact developer to remove.
                            </span>
                        )}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setAudioError(null);
                                setTrackIndex((i) => (i + 1) % Math.max(tracks.length, 1));
                            }}
                            className="flex items-center gap-1.5 px-2.5 py-2 text-w-muted hover:text-w-fg hover:bg-w-fg/10 rounded-full transition-colors cursor-pointer"
                            aria-label={`Music: ${track.label}. ${isPlaying ? "Playing" : "Stopped"}. Click to change.`}
                            title={track.src ? `${track.label}${track.artist ? ` — ${track.artist}` : ""} (Instrumental)` : "Music off"}
                        >
                            {track.src ? <Volume2 className="w-4 h-4"/> : <VolumeX className="w-4 h-4"/>}
                            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-wider">
                                {track.src ? `${track.label}${isPlaying ? "" : " (paused)"}` : "Off"}
                            </span>
                            {track.src && <span className="hidden lg:inline font-mono text-[9px] text-w-muted/70 tracking-wider">&middot; Instrumental</span>}
                        </button>
                        {audioError && <span className="hidden md:inline font-mono text-[9px] text-red-400/80">{audioError}</span>}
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
                            className="w-full min-h-screen overflow-y-auto"
                            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.15 }}
                            transition={{ duration: reduceMotion ? 0.2 : 0.7, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <SlideRenderer
                                slide={data.config.slides[currentSlideIndex]}
                                stats={data.stats}
                                config={data.config}
                                onNext={goToNext}
                            />
                        </motion.div>
                    </AnimatePresence>
                    {!reduceMotion && <TransitionFlash key={`flash-${currentSlideIndex}`} themeId={data.config.theme} />}
                </div>

                {/* Bottom-left: audio-reactive visualizer */}
                <div className="absolute bottom-6 left-6 z-40 pointer-events-none hidden sm:block">
                    <MusicVisualizer audioRef={audioRef} active={isPlaying && !!track.src} />
                </div>
            </main>
            <audio ref={audioRef} preload="auto" onError={handleAudioError} />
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
