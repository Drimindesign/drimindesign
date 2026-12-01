"use client";

import { useEffect, useRef } from "react";
import { retryImport } from "@/lib/utils/retry-import";
import styles from "./team-book.module.css";

const loadController = (): Promise<typeof import("./book-controller")> => retryImport(() => import("./book-controller"));

/*
 * Attaches the book's controller to the server-rendered book once the section is within a
 * screen of the viewport. Reduced motion keeps the flat run of pages: nothing is loaded.
 */
export function BookStage({ hint }: { hint: string }): React.ReactElement {
  const hintRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = hintRef.current?.closest<HTMLElement>("[data-book-stage]");
    const section = stage?.closest("section");
    if (!stage || !section || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      loadController()
        .then(({ attachBook }) => { if (!cancelled) dispose = attachBook(stage, section, hintRef.current); })
        .catch(() => undefined);
    }, { rootMargin: "100% 0px" });
    nearby.observe(section);
    return () => { cancelled = true; nearby.disconnect(); dispose?.(); };
  }, []);

  return (
    <span ref={hintRef} className={`${styles.hint} text-label font-semibold tracking-[0.08em] text-fg/60 uppercase`} aria-hidden="true">
      {hint} →
    </span>
  );
}
