"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProcessStep } from "@/content/process";
import { retryImport } from "@/lib/utils/retry-import";
import type { Board } from "./board-controller";
import styles from "./how-we-work.module.css";
import { voice } from "./voice.generated";

const loadBoard = (): Promise<typeof import("./board-controller")> => retryImport(() => import("./board-controller"));

export interface PlayerStep extends ProcessStep {
  photo: string;
}

interface ProcessPlayerProps {
  steps: readonly PlayerStep[];
  copy: { play: string; pause: string; launched: string; flowTitle: string; flow: readonly string[]; persona: string };
}

/*
 * The step rail, the board and the voiceover toggle. The board's controller loads when the
 * section is within a screen; the audio file loads only when someone presses play.
 */
export function ProcessPlayer({ steps, copy }: ProcessPlayerProps): React.ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const board = useRef<Board | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const mount = boardRef.current;
    if (!root || !mount) return;
    let cancelled = false;
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      loadBoard()
        .then(({ createBoard }) => {
          if (cancelled) return;
          board.current = createBoard(mount, root, {
            steps: steps.map((s) => ({ action: s.action, who: s.who })),
            marks: voice.marks,
            duration: voice.duration,
            launched: copy.launched,
            flow: { title: copy.flowTitle, nodes: copy.flow, persona: copy.persona },
            audio: () => audioRef.current,
          });
        })
        .catch(() => undefined);
    }, { rootMargin: "100% 0px" });
    nearby.observe(root);
    /* Leaving the section pauses the voice: it never talks over another part of the page. */
    const away = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) audioRef.current?.pause(); });
    away.observe(root);
    return () => { cancelled = true; nearby.disconnect(); away.disconnect(); board.current?.dispose(); board.current = null; audioRef.current?.pause(); };
  }, [steps, copy]);

  const audio = (): HTMLAudioElement => {
    if (!audioRef.current) {
      const a = new Audio(voice.src);
      a.preload = "auto";
      a.addEventListener("play", () => setPlaying(true));
      a.addEventListener("pause", () => setPlaying(false));
      a.addEventListener("ended", () => setPlaying(false));
      audioRef.current = a;
    }
    return audioRef.current;
  };

  const toggle = (): void => {
    const a = audio();
    if (!a.paused) { a.pause(); return; }
    if (a.ended || a.currentTime >= voice.duration - 0.2) a.currentTime = 0;
    /* Starting the voice restarts the story, so the words and the board line up. */
    if (a.currentTime < 0.05) board.current?.seek(0);
    void a.play().catch(() => setPlaying(false));
  };

  const jump = (i: number): void => {
    const t = voice.marks[i + 1];
    const a = audioRef.current;
    if (a && !a.paused) a.currentTime = t;
    board.current?.seek(t);
  };

  return (
    <div ref={rootRef} className={styles.player}>
      <button type="button" className={styles.listen} onClick={toggle} aria-pressed={playing} aria-label={playing ? "Pause the voiceover" : "Play the voiceover"}>
        <span className={styles.listenIcon} aria-hidden="true">
          {playing ? (
            <svg viewBox="0 0 16 16"><rect x="3.5" y="2.5" width="3" height="11" rx="1" /><rect x="9.5" y="2.5" width="3" height="11" rx="1" /></svg>
          ) : (
            <svg viewBox="0 0 16 16"><path d="M4.5 2.8v10.4a.6.6 0 0 0 .9.5l8.3-5.2a.6.6 0 0 0 0-1L5.4 2.3a.6.6 0 0 0-.9.5Z" /></svg>
          )}
        </span>
        <span>{playing ? copy.pause : copy.play}</span>
        <span className={styles.bars} data-on={playing ? "" : undefined} aria-hidden="true"><i /><i /><i /><i /></span>
      </button>

      <ol className={styles.rail}>
        {steps.map((step, i) => (
          <li key={step.key}>
            <button type="button" className={styles.step} data-step={i} onClick={() => jump(i)}>
              <span className={styles.stepPhoto}>
                <Image src={step.photo} alt="" fill sizes="44px" />
              </span>
              <span className={styles.stepText}>
                <span className={styles.stepHead}>
                  <i>0{i + 1}</i> {step.title} <em>· {step.who}</em>
                </span>
                <span className={styles.stepLine}>{step.line}</span>
              </span>
              <span className={styles.stepBar} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>

      <div ref={boardRef} className={styles.board} aria-hidden="true" />
    </div>
  );
}
