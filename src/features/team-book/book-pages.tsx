import Image from "next/image";
import { team, teamBook, type Colleague } from "@/content/team";
import styles from "./team-book.module.css";

/*
 * The book's printed pages. Server-rendered real text: without JavaScript (or with reduced
 * motion) they read top to bottom as a flat run of pages; the controller only moves them.
 */

function RunningHead(): React.ReactElement {
  return (
    <div className={styles.run}>
      <span>{teamBook.runningHead}</span>
      <span>{teamBook.volume}</span>
    </div>
  );
}

export function CoverPage(): React.ReactElement {
  return (
    <div className={`${styles.pg} ${styles.coverPg}`}>
      <div className={styles.band} />
      <span className={`${styles.lab} ${styles.vol}`}>{teamBook.volume} · 2026</span>
      <div className={`${styles.disp} ${styles.coverTitle}`}>
        {teamBook.coverTitle[0]}
        <span>{teamBook.coverTitle[1]}</span>
      </div>
      <p className={styles.coverSub}>{teamBook.coverSub}</p>
      <span className={`${styles.disp} ${styles.mark}`}>Drimin</span>
      <span className={styles.tag}>{teamBook.title}</span>
    </div>
  );
}

export function ContentsPage(): React.ReactElement {
  return (
    <div className={`${styles.pg} ${styles.contentsPg}`}>
      <RunningHead />
      <div className={`${styles.disp} ${styles.contentsTitle}`}>Contents</div>
      <ol className={styles.toc}>
        {team.map((member, i) => (
          <li key={member.name}>
            <i className={styles.lab}>0{i + 1}</i>
            <b>The {member.angle}</b>
            <span />
            <em>
              {member.first} · {5 + i * 2}
            </em>
          </li>
        ))}
      </ol>
      <span className={`${styles.folio} ${styles.folioL}`}>2</span>
    </div>
  );
}

export function OpenerPage(): React.ReactElement {
  return (
    <div className={`${styles.pg} ${styles.openerPg}`}>
      <RunningHead />
      <div className={`${styles.disp} ${styles.openerTitle}`}>
        {teamBook.openerTitle[0]}
        <span>{teamBook.openerTitle[1]}</span>
      </div>
      <p className={styles.openerText}>{teamBook.opener}</p>
      <span className={`${styles.lab} ${styles.next}`}>Turn the page →</span>
      <span className={`${styles.folio} ${styles.folioR}`}>3</span>
    </div>
  );
}

export function PlatePage({ member, index }: { member: Colleague; index: number }): React.ReactElement {
  return (
    <div className={`${styles.pg} ${styles.platePg}`}>
      <RunningHead />
      <span className={`${styles.disp} ${styles.big}`}>0{index + 1}</span>
      <div className={styles.frame}>
        <Image src={member.photo} alt={`${member.name}, ${member.role}`} fill sizes="(orientation: portrait) 50vw, 26vw" />
      </div>
      <div className={styles.cap}>
        <span className={styles.lab}>Plate 0{index + 1}</span>
        <b>{member.name}</b>
        <span>{member.role}</span>
      </div>
      <span className={`${styles.folio} ${styles.folioL}`}>{4 + index * 2}</span>
    </div>
  );
}

export function ChapterPage({ member, index }: { member: Colleague; index: number }): React.ReactElement {
  return (
    <div className={`${styles.pg} ${styles.chapterPg}`}>
      <RunningHead />
      <span className={`${styles.lab} ${styles.num}`}>
        Chapter 0{index + 1} / 0{team.length}
      </span>
      <h3 className={`${styles.disp} ${styles.chapterTitle}`}>
        The <span>{member.angle}</span>
      </h3>
      <p className={member.chapter ? styles.who : `${styles.who} ${styles.colleague}`}>
        <b>{member.name}</b>
        <span className={styles.dot}> · </span>
        {member.role}
      </p>
      {member.chapter ? (
        <>
          <p className={styles.story}>{member.chapter.story}</p>
          <div className={styles.does}>
            <span className={styles.lab}>What I do</span>
            {member.chapter.does.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
          <span className={`${styles.lab} ${styles.sign}`}>— {member.first}</span>
        </>
      ) : (
        <span className={`${styles.lab} ${styles.sign}`}>{teamBook.colleagueLabel}</span>
      )}
      <span className={`${styles.folio} ${styles.folioR}`}>{5 + index * 2}</span>
    </div>
  );
}
