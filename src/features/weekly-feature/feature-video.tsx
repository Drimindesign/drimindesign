"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./weekly-feature.module.css";

interface FeatureVideoProps {
  media: string;
  alt: string;
}

/** Matches the breakpoint in weekly-feature.module.css where the frame turns from 4:5 to 16:9. */
const WIDE = "(min-width: 48rem)";

/*
 * The still picture is in the server HTML and is also the loop's first frame. The film loads
 * only when the frame is on screen, and pauses when it leaves. With reduced motion or data
 * saving nothing loads until the visitor presses play.
 */
export function FeatureVideo({ media, alt }: FeatureVideoProps): React.ReactElement {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  /** What the visitor chose; null until they press the button. */
  const choice = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);

  /** Whether the film should be running now: it can leave the screen while it is still loading. */
  const wanted = useRef(false);
  const loading = useRef(false);

  const play = useCallback(async (): Promise<void> => {
    const video = videoRef.current;
    if (!video) return;
    wanted.current = true;
    if (!video.src) {
      if (loading.current) return;
      loading.current = true;
      try {
        // iPhones only play a film they can ask for in parts, which Cloudflare's static files don't
        // offer. A film held in memory can be read in parts, so it is fetched whole first.
        const response = await fetch(`${media}/${matchMedia(WIDE).matches ? "wide" : "tall"}.mp4`);
        if (!response.ok) return;
        video.src = URL.createObjectURL(await response.blob());
      } catch {
        return; // The picture stays; the button tries again.
      } finally {
        loading.current = false;
      }
    }
    // Some phones refuse to start a film in power-saving mode: the picture and the button stay.
    if (wanted.current) video.play().catch(() => undefined);
  }, [media]);

  const pause = useCallback((): void => {
    wanted.current = false;
    videoRef.current?.pause();
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || connection?.saveData === true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && (choice.current ?? !calm)) void play();
        else pause();
      },
      { threshold: 0.2 },
    );
    observer.observe(frame);
    // Also runs when the route is hidden by <Activity>.
    return () => {
      observer.disconnect();
      pause();
    };
  }, [play, pause]);

  function toggle(): void {
    choice.current = !playing;
    if (playing) pause();
    else void play();
  }

  return (
    <div ref={frameRef} className={styles.frame}>
      <picture>
        <source media={WIDE} srcSet={`${media}/wide.webp`} width={1600} height={900} />
        {/* Already the right size for each screen, so it skips the image optimiser. */}
        <img src={`${media}/tall.webp`} alt={alt} width={720} height={900} loading="lazy" decoding="async" />
      </picture>
      <video
        ref={videoRef}
        className={styles.film}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={(event) => {
          event.currentTarget.dataset.shown = "";
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
      />
      <button type="button" className={styles.toggle} onClick={toggle} aria-label={playing ? "Pause the animation" : "Play the animation"}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
        </svg>
      </button>
    </div>
  );
}
