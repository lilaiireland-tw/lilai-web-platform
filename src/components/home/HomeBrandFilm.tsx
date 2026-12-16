"use client";

import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./HomeBrandFilm.module.css";

const filmUrl = "https://media.lilaiireland.com/videos/lilai-brand-film-v1.mp4";
const posterUrl = "/assets/videos/lilai-brand-film-poster.webp";

type FullscreenVideo = HTMLVideoElement & {
  webkitSupportsFullscreen?: boolean;
  webkitEnterFullscreen?: () => void;
};

function formatTime(seconds: number) {
  const wholeSeconds = Math.floor(seconds);
  return Math.floor(wholeSeconds / 60) + ":" + String(wholeSeconds % 60).padStart(2, "0");
}

function loadFilm(video: HTMLVideoElement) {
  if (video.hasAttribute("src")) return;
  video.preload = "metadata";
  video.src = filmUrl;
}

export function HomeBrandFilm() {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<FullscreenVideo>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const scrubbing = useRef(false);
  const manuallyPaused = useRef(false);
  const manuallyStarted = useRef(false);
  const autoplayBlocked = useRef(false);
  const [showPoster, setShowPoster] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [playBlocked, setPlayBlocked] = useState(false);
  const [ended, setEnded] = useState(false);
  const [pointerOver, setPointerOver] = useState(false);
  const [touchControls, setTouchControls] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [timeline, setTimeline] = useState({ time: 0, duration: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenAvailable, setFullscreenAvailable] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === frame);
    setFullscreenAvailable(Boolean(document.fullscreenEnabled && frame?.requestFullscreen));
    document.addEventListener("fullscreenchange", syncFullscreen);

    const stopScrubbing = () => {
      if (!scrubbing.current) return;
      scrubbing.current = false;
      setDragging(false);
    };
    window.addEventListener("pointerup", stopScrubbing);
    window.addEventListener("pointercancel", stopScrubbing);

    return () => {
      window.clearTimeout(hideTimer.current);
      document.removeEventListener("fullscreenchange", syncFullscreen);
      window.removeEventListener("pointerup", stopScrubbing);
      window.removeEventListener("pointercancel", stopScrubbing);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & {
      connection?: EventTarget & { saveData?: boolean };
    }).connection;
    let nearby = false;
    let inView = false;
    let visibleEnoughToStart = false;
    let disposed = false;

    const updatePlayback = () => {
      if (document.hidden || !inView) video.pause();
      if (document.hidden) return;
      if (motion.matches || connection?.saveData) {
        if (!manuallyStarted.current) video.pause();
        return;
      }
      if (nearby || visibleEnoughToStart) loadFilm(video);
      if (!visibleEnoughToStart || !video.paused || video.ended || video.error ||
          manuallyPaused.current || autoplayBlocked.current || scrubbing.current || video.seeking) return;

      manuallyStarted.current = false;
      void video.play().catch((error: unknown) => {
        if (!disposed && !(error instanceof DOMException && error.name === "AbortError")) {
          autoplayBlocked.current = true;
          setPlayBlocked(true);
        }
      });
    };

    let proximityObserver: IntersectionObserver | undefined;
    let playbackObserver: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      proximityObserver = new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting;
        updatePlayback();
      }, { rootMargin: "300px" });
      playbackObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio > 0;
        visibleEnoughToStart = entry.intersectionRatio >= 0.5;
        updatePlayback();
      }, { threshold: [0, 0.5] });
      proximityObserver.observe(video);
      playbackObserver.observe(video);
    }

    const onVisibilityChange = () => {
      if (document.hidden) video.pause();
      else if (playbackObserver) {
        // Refresh the intersection after returning to a tab that may have moved.
        inView = false;
        visibleEnoughToStart = false;
        playbackObserver.unobserve(video);
        playbackObserver.observe(video);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    motion.addEventListener("change", updatePlayback);
    connection?.addEventListener("change", updatePlayback);

    return () => {
      disposed = true;
      proximityObserver?.disconnect();
      playbackObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motion.removeEventListener("change", updatePlayback);
      connection?.removeEventListener("change", updatePlayback);
      video.pause();
    };
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;

    if (!video.paused) {
      manuallyPaused.current = true;
      video.pause();
      return;
    }

    manuallyPaused.current = false;
    manuallyStarted.current = true;
    loadFilm(video);
    void video.play().then(() => {
      autoplayBlocked.current = false;
      setPlayBlocked(false);
    }).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        autoplayBlocked.current = true;
        setPlayBlocked(true);
      }
    });
  }

  function syncTimeline(video: FullscreenVideo) {
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    setTimeline({ time: Math.min(video.currentTime, duration), duration });
  }

  function showTouchControls() {
    setTouchControls(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setTouchControls(false), 3000);
  }

  async function toggleFullscreen() {
    const frame = frameRef.current;
    const video = videoRef.current;
    if (!frame) return;

    try {
      if (document.fullscreenElement === frame) await document.exitFullscreen();
      else if (document.fullscreenEnabled && frame.requestFullscreen) await frame.requestFullscreen();
      else if (video?.webkitSupportsFullscreen) video.webkitEnterFullscreen?.();
    } catch {
      setFullscreenAvailable(false);
    }
  }

  const controlsVisible = showPoster || manuallyPaused.current || ended || playBlocked || failed ||
    pointerOver || touchControls || dragging;
  const playedPercent = timeline.duration ? (timeline.time / timeline.duration) * 100 : 0;

  return (
    <section className={`ds-section ${styles.section}`} aria-label="哩來品牌形象影片">
      <div className={`ds-container ds-container--narrow ${styles.player}`}>
        <div
          ref={frameRef}
          className={styles.frame}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setPointerOver(true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") setPointerOver(false);
          }}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse") showTouchControls();
          }}
          onPointerUp={(event) => {
            if (event.pointerType !== "mouse") showTouchControls();
          }}
        >
          <video
            ref={videoRef}
            id="home-brand-film"
            aria-label="哩來品牌形象影片"
            width={960}
            height={720}
            preload="none"
            playsInline
            muted
            onPlay={() => {
              setPlaying(true);
              setEnded(false);
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false);
              setEnded(true);
            }}
            onLoadedMetadata={(event) => {
              const video = event.currentTarget as FullscreenVideo;
              syncTimeline(video);
              if (video.webkitSupportsFullscreen && video.webkitEnterFullscreen) setFullscreenAvailable(true);
            }}
            onDurationChange={(event) => syncTimeline(event.currentTarget)}
            onTimeUpdate={(event) => syncTimeline(event.currentTarget)}
            onSeeking={(event) => syncTimeline(event.currentTarget)}
            onSeeked={(event) => syncTimeline(event.currentTarget)}
            onPlaying={() => setShowPoster(false)}
            onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
            onError={() => {
              setFailed(true);
              setPlaying(false);
            }}
          />
          {showPoster && (
            // The local WebP is already sized for this 4:3 media frame.
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.poster} src={posterUrl} alt="" width={1280} height={960} loading="lazy" decoding="async" />
          )}
          <div className={styles.controls} data-visible={controlsVisible} role="group" aria-label="影片控制">
            <input
              className={styles.progress}
              type="range"
              min={0}
              max={timeline.duration || 1}
              step="any"
              value={timeline.time}
              style={{ "--played": playedPercent + "%" } as CSSProperties}
              disabled={!timeline.duration || failed}
              aria-label="播放進度"
              aria-valuetext={formatTime(timeline.time) + " / " + formatTime(timeline.duration)}
              aria-controls="home-brand-film"
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                scrubbing.current = true;
                setDragging(true);
              }}
              onChange={(event) => {
                const video = videoRef.current;
                if (!video || !timeline.duration) return;
                if (video.ended) {
                  manuallyPaused.current = true;
                  setEnded(false);
                }
                video.currentTime = event.currentTarget.valueAsNumber;
                syncTimeline(video);
              }}
            />
            <div className={styles.controlRow}>
              <button type="button" aria-label={playing ? "暫停影片" : "播放影片"} aria-controls="home-brand-film" onClick={togglePlayback} disabled={failed}>
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              </button>
              <button
                type="button"
                aria-label={muted ? "開啟聲音" : "靜音"}
                aria-controls="home-brand-film"
                onClick={() => {
                  const video = videoRef.current;
                  if (video) video.muted = !video.muted;
                }}
                disabled={failed}
              >
                {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              </button>
              <span className={styles.time}>
                {formatTime(timeline.time)} / {timeline.duration ? formatTime(timeline.duration) : "--:--"}
              </span>
              {fullscreenAvailable && (
                <button type="button" aria-label={fullscreen ? "離開全螢幕" : "全螢幕"} aria-controls="home-brand-film" onClick={toggleFullscreen}>
                  {fullscreen ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
                </button>
              )}
            </div>
            {failed && <p className={styles.status} role="status">影片暫時無法播放。</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
