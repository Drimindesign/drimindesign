import type { CSSProperties } from "react";
import { team, teamBook as copy } from "@/content/team";
import { teamBook as tune } from "@/lib/motion/tokens";
import { ChapterPage, ContentsPage, CoverPage, OpenerPage, PlatePage } from "./book-pages";
import { BookStage } from "./book-stage";
import { LEAF_COUNT, restPoints } from "./book-timeline";
import styles from "./team-book.module.css";

/* Leaves turn right to left: [front = right-hand page, back = left-hand page once turned]. */
const LEAVES: readonly [React.ReactElement, React.ReactElement][] = [
  [<CoverPage key="f" />, <ContentsPage key="b" />],
  [<OpenerPage key="f" />, <PlatePage key="b" member={team[0]} index={0} />],
  [<ChapterPage key="f" member={team[0]} index={0} />, <PlatePage key="b" member={team[1]} index={1} />],
  [<ChapterPage key="f" member={team[1]} index={1} />, <PlatePage key="b" member={team[2]} index={2} />],
  [<ChapterPage key="f" member={team[2]} index={2} />, <PlatePage key="b" member={team[3]} index={3} />],
];
const last = team.length - 1;

/*
 * Section 4: Dhruval and his freelance colleagues as a landscape hardcover. Scrolling squares the book up, opens the cover
 * and turns one page at a time; each spread is one person. The pages are real, server-rendered
 * text and images: without JavaScript or with reduced motion they read as a flat run of pages.
 */
export function TeamBook(): React.ReactElement {
  return (
    <section
      id="about"
      data-surface="light"
      aria-labelledby="team-title"
      className={styles.section}
      style={{ "--travel": tune.travelVh } as CSSProperties}
    >
      {/* Resting points for the soft scroll snap: closed, then each spread. */}
      {restPoints().map((q) => (
        <span key={q} data-snap aria-hidden="true" className={styles.snap} style={{ top: `${(q * tune.travelVh * 100).toFixed(2)}svh` }} />
      ))}
      <div className={styles.stage} data-book-stage>
        <div className={styles.head}>
          <p className="text-label font-semibold tracking-[0.12em] text-brand-700 uppercase">{copy.eyebrow}</p>
          <h2 id="team-title" className={`${styles.title} mt-2 font-display uppercase text-fg-display`}>
            {copy.title}
          </h2>
        </div>
        <div className={styles.floor} data-floor aria-hidden="true" />
        <div className={styles.book} data-book>
          <div className={styles.board} aria-hidden="true" />
          <div className={`${styles.block} ${styles.blockSide}`} aria-hidden="true" />
          <div className={`${styles.block} ${styles.blockFoot}`} aria-hidden="true" />
          <div className={styles.base} data-base>
            <ChapterPage member={team[last]} index={last} />
            <div className={`${styles.gut} ${styles.gutA}`} />
            <div className={styles.cast} data-cast />
          </div>
          {LEAVES.map(([front, back], i) => (
            <div
              key={i}
              className={i === 0 ? `${styles.leaf} ${styles.coverLeaf}` : styles.leaf}
              data-leaf={i}
              style={{ "--z": `${((LEAF_COUNT - i) * 0.6 + (i === 0 ? 0.8 : 0)).toFixed(1)}px` } as CSSProperties}
            >
              {i === 0 && <div className={styles.coverBoard} aria-hidden="true" />}
              <div className={`${styles.face} ${styles.faceA}`} data-face="a">
                {front}
                {i > 0 && <div className={`${styles.gut} ${styles.gutA}`} />}
                <div className={styles.dim} />
              </div>
              <div className={`${styles.face} ${styles.faceB}`} data-face="b">
                {back}
                <div className={`${styles.gut} ${styles.gutB}`} />
                {i === 0 && <div className={styles.cast} data-cast />}
              </div>
            </div>
          ))}
        </div>
        <BookStage hint={copy.hint} />
      </div>
    </section>
  );
}
