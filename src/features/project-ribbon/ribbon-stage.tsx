"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { projectHref, projectImageUrl, type Project } from "@/content/projects";
import { work } from "@/content/site";
import { openProject, rectOutline } from "@/features/tissue-transition";
import { useDeviceTier } from "@/lib/device/use-device-tier";
import { useWebgl } from "@/lib/device/use-webgl";
import { ribbon as tune } from "@/lib/motion/tokens";
import { warmUp } from "@/lib/motion/warm-up";
import { retryImport } from "@/lib/utils/retry-import";
import type { CardOutline, RibbonRenderer } from "./ribbon-renderer";
import styles from "./project-ribbon.module.css";

const loadRenderer = (): Promise<typeof import("./ribbon-renderer")> => retryImport(() => import("./ribbon-renderer"));
const reducedMotion = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;
const plainClick = (event: React.MouseEvent): boolean =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

interface RibbonStageProps {
  projects: readonly Project[];
}

/*
 * The pinned screen of the work section. Scroll alone drives the ribbon (no autoplay): the
 * section's scroll progress slides it right to left and back. The server-rendered row of
 * cards is the first paint and the fallback; the WebGL paper takes over once its images are in.
 */
export function RibbonStage({ projects }: RibbonStageProps): React.ReactElement {
  const stageRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<RibbonRenderer | null>(null);
  const progressRef = useRef(0);
  const focusRef = useRef(0);
  const pressRef = useRef<{ x: number; y: number } | null>(null);
  const [focus, setFocus] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const webgl = useWebgl();
  const tier = useDeviceTier();
  const router = useRouter();
  const project = projects[focus];
  const useCanvas = webgl === "webgl" && !failed;

  const open = (index: number, outline: CardOutline | null): void => {
    const target = projects[index];
    if (target.playHref || !outline) {
      router.push(projectHref(target));
      return;
    }
    openProject({ slug: target.slug, image: projectImageUrl(target, 1400), from: "/", ...outline });
  };
  const outlineOf = (index: number): CardOutline | null => {
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    if (renderer && canvas && ready) return renderer.outline(index, canvas.getBoundingClientRect());
    const card = rowRef.current?.children[index];
    return card ? rectOutline(card.getBoundingClientRect()) : null;
  };

  // Scroll → progress → the paper (or the row before it). One layout read per frame.
  useEffect(() => {
    const stage = stageRef.current;
    const row = rowRef.current;
    const section = stage?.closest("section");
    if (!stage || !row || !section || reducedMotion()) return;
    let frame = 0;
    let height = 1, stageW = 1, rowW = 1, cell = 1;
    const measureAll = (): void => {
      height = section.offsetHeight;
      stageW = stage.clientWidth;
      rowW = row.scrollWidth;
      const first = row.firstElementChild as HTMLElement | null;
      cell = first ? first.offsetWidth + tune.gapPx : 1;
    };
    const update = (): void => {
      frame = 0;
      const top = section.getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, (window.innerHeight - top) / height));
      progressRef.current = progress;
      rendererRef.current?.setProgress(progress);
      const x = stageW - progress * (stageW * (1 - tune.tailShare) + rowW);
      row.style.transform = `translate3d(${x.toFixed(1)}px, -50%, 0)`;
      if (!rendererRef.current) {
        const index = Math.min(projects.length - 1, Math.max(0, Math.floor((stageW / 2 - x) / cell)));
        if (index !== focusRef.current) { focusRef.current = index; setFocus(index); }
      }
    };
    const schedule = (): void => { if (!frame) frame = requestAnimationFrame(update); };
    const onResize = (): void => { measureAll(); schedule(); };
    measureAll();
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
    };
  }, [projects.length]);

  // Fetch the renderer's small chunk early; create it once the section is within a screen.
  useEffect(() => {
    if (useCanvas) warmUp(loadRenderer);
  }, [useCanvas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = stageRef.current?.closest("section");
    if (!useCanvas || !canvas || !section || reducedMotion()) return;
    let renderer: RibbonRenderer | null = null;
    let cancelled = false;
    const sizes = new ResizeObserver(([entry]) => renderer?.resize(entry.contentRect.width, entry.contentRect.height));
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      loadRenderer().then(({ createRibbonRenderer }) => {
        if (cancelled) return;
        const width = tier === "low" ? 700 : 1000;
        renderer = createRibbonRenderer(canvas, {
          images: projects.map((p) => projectImageUrl(p, width)),
          layerWidth: width,
          dprCap: tier === "high" ? 1.75 : tier === "medium" ? 1.5 : 1.25,
          antialias: tier !== "low",
          onReady: () => setReady(true),
          onFocus: (index) => { if (index !== focusRef.current) { focusRef.current = index; setFocus(index); } },
          onLost: () => setFailed(true),
        });
        if (!renderer) { setFailed(true); return; }
        rendererRef.current = renderer;
        const rect = canvas.getBoundingClientRect();
        renderer.resize(rect.width, rect.height);
        renderer.setProgress(progressRef.current);
        sizes.observe(canvas);
      }).catch(() => { if (!cancelled) setFailed(true); });
    }, { rootMargin: "100% 0px" });
    nearby.observe(section);
    return () => {
      cancelled = true;
      nearby.disconnect();
      sizes.disconnect();
      renderer?.dispose();
      rendererRef.current = null;
      setReady(false);
    };
  }, [useCanvas, tier, projects]);

  // Prefetch the centred project and the next one, when the browser is idle.
  useEffect(() => {
    warmUp(async () => {
      router.prefetch(projectHref(projects[focus]));
      router.prefetch(projectHref(projects[(focus + 1) % projects.length]));
    });
  }, [focus, projects, router]);

  const local = (event: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const rect = event.currentTarget.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  };

  return (
    <div ref={stageRef} className={styles.stage} data-ready={ready && useCanvas ? "" : undefined}>
      {/* First paint and fallback; keyboard and screen readers use the section's real links. */}
      <div ref={rowRef} className={styles.row} aria-hidden="true">
        {projects.map((p, index) => (
          <Link
            key={p.slug}
            href={projectHref(p)}
            prefetch={false}
            tabIndex={-1}
            className={styles.card}
            onClick={(event) => {
              if (!plainClick(event)) return;
              event.preventDefault();
              open(index, rectOutline(event.currentTarget.getBoundingClientRect()));
            }}
          >
            <Image src={projectImageUrl(p, 700)} alt="" fill unoptimized sizes="(orientation: portrait) 60vw, 60svh" />
          </Link>
        ))}
      </div>

      {useCanvas && (
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          aria-hidden="true"
          onPointerMove={(event) => { if (event.pointerType === "mouse") rendererRef.current?.setPointer(...local(event)); }}
          onPointerLeave={(event) => { if (event.pointerType === "mouse") rendererRef.current?.setPointer(null); }}
          onPointerDown={(event) => { pressRef.current = { x: event.clientX, y: event.clientY }; }}
          onPointerUp={(event) => {
            const press = pressRef.current;
            pressRef.current = null;
            if (!press || event.button !== 0 || Math.hypot(event.clientX - press.x, event.clientY - press.y) > tune.tapSlopPx) return;
            const index = rendererRef.current?.hit(...local(event)) ?? -1;
            if (index >= 0) open(index, outlineOf(index));
          }}
        />
      )}

      <div className={styles.head} aria-hidden="true">
        <div>
          <p className="text-label font-semibold tracking-[0.12em] text-brand-700 uppercase">{work.eyebrow}</p>
          <p className={`${styles.title} mt-2 font-display uppercase text-fg-display`}>{work.title}</p>
        </div>
        <p className="text-body-sm text-fg tabular-nums">{String(projects.length).padStart(2, "0")} projects</p>
      </div>

      <div className={styles.foot} aria-hidden="true">
        <div key={project.slug} className={styles.caption}>
          <p className="text-body-lg font-semibold text-fg">{project.title}</p>
          <p className="text-body-sm text-fg/70">{project.category}</p>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-body-sm font-semibold text-fg/70 tabular-nums">
            {String(focus + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
          </span>
          {/* Pointer shortcut; keyboard and screen readers use the section's real links. */}
          <Link
            href={projectHref(project)}
            prefetch={false}
            tabIndex={-1}
            className={`${styles.view} text-body-sm font-semibold text-fg`}
            onClick={(event) => {
              if (!plainClick(event)) return;
              event.preventDefault();
              open(focus, outlineOf(focus));
            }}
          >
            {project.playHref ? work.play : work.view} <span aria-hidden="true">{project.playHref ? "▶" : "→"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
