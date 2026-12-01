import { processCopy, processSteps } from "@/content/process";
import { team } from "@/content/team";
import styles from "./how-we-work.module.css";
import { ProcessPlayer } from "./process-player";

/*
 * Section 5: how a project moves through the team. A shared design file where four cursors, one per
 * role, do their part in turn (user flow and wireframe, visual design, build, test), with a step
 * rail that names each role and an optional ElevenLabs voiceover the board follows while it plays.
 */
export function HowWeWork(): React.ReactElement {
  const steps = processSteps.map((step) => ({ ...step, photo: team[step.member].photo }));
  return (
    <section id="process" data-surface="light" aria-labelledby="process-title" className={styles.section}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <p className="text-label font-semibold tracking-[0.12em] text-brand-700 uppercase">{processCopy.eyebrow}</p>
            <h2 id="process-title" className={`${styles.title} mt-2 font-display uppercase text-fg-display`}>
              {processCopy.title}
            </h2>
            <p className="mt-3 max-w-[46ch] text-body text-fg/70">{processCopy.body}</p>
          </div>
        </header>
        <ProcessPlayer
          steps={steps}
          copy={{ play: processCopy.play, pause: processCopy.pause, launched: processCopy.launched, flowTitle: processCopy.flowTitle, flow: processCopy.flow, persona: processCopy.persona }}
        />
      </div>
    </section>
  );
}
