"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./HomeBrandFilm.module.css";

const filmUrl = "https://media.lilaiireland.com/videos/lilai-brand-film-v1.mp4";
const posterUrl = "/assets/videos/lilai-brand-film-poster.webp";

function loadFilm(video: HTMLVideoElement) {
  if (video.hasAttribute("src")) return;
  video.preload = "metadata";
  video.src = filmUrl;
}

export function HomeBrandFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const manuallyPaused = useRef(false);
  const manuallyStarted = useRef(false);
  const autoplayBlocked = useRef(false);
  const [showPoster, setShowPoster] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);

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
          manuallyPaused.current || autoplayBlocked.current) return;

      manuallyStarted.current = false;
      void video.play().catch((error: unknown) => {
        if (!disposed && !(error instanceof DOMException && error.name === "AbortError")) {
          autoplayBlocked.current = true;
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
    }).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        autoplayBlocked.current = true;
      }
    });
  }

  return (
    <section className={`ds-section ${styles.section}`} aria-label="哩來品牌形象影片">
      <div className={`ds-container ds-container--narrow ${styles.player}`}>
        <div className={styles.frame}>
          <video
            ref={videoRef}
            id="home-brand-film"
            aria-label="哩來品牌形象影片"
            width={960}
            height={720}
            preload="none"
            playsInline
            muted
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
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
        </div>
        <div className={styles.controls}>
          <button type="button" className="ds-button ds-button--primary ds-button--small" aria-controls="home-brand-film" onClick={togglePlayback} disabled={failed}>
            {playing ? "暫停影片" : "播放影片"}
          </button>
          <button
            type="button"
            className="ds-button ds-button--secondary ds-button--small"
            aria-controls="home-brand-film"
            onClick={() => {
              const video = videoRef.current;
              if (video) video.muted = !video.muted;
            }}
            disabled={failed}
          >
            {muted ? "開啟聲音" : "靜音"}
          </button>
        </div>
        {failed && <p role="status">影片暫時無法播放。</p>}
      </div>
    </section>
  );
}
