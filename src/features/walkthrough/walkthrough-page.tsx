import { Button } from "@/components/ui/button";
import { walkthrough as copy } from "@/content/walkthrough";
import { FeatureVideo } from "@/features/weekly-feature";
import styles from "./walkthrough-page.module.css";

/* Where client emails land: the film, a way into the live room, and how to ask for one. */
export function WalkthroughPage(): React.ReactElement {
  return (
    <main data-surface="light" className={styles.page}>
      <div className={styles.inner}>
        <header className={styles.intro}>
          <div>
            <p className="text-label font-semibold tracking-[0.12em] text-brand-700 uppercase">{copy.eyebrow}</p>
            <h1 className={`${styles.title} mt-3 font-display text-balance uppercase text-fg-display`}>{copy.title}</h1>
          </div>
          <div>
            <p className="text-body-lg text-pretty text-fg">{copy.body}</p>
            <div className={styles.actions}>
              {/* Another website, so a plain link rather than <Button>. */}
              <a href={copy.room.href} target="_blank" rel="noopener" className={styles.room}>
                {copy.room.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <Button href={copy.ask.href} variant="ghost" size="lg">
                {copy.ask.label}
              </Button>
            </div>
          </div>
        </header>

        <FeatureVideo media={copy.media} alt={copy.alt} />

        <dl className={styles.facts}>
          {copy.facts.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-label text-fg-muted">{label}</dt>
              <dd className="text-body font-semibold text-fg">{value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="walkthrough-steps">
          <h2 id="walkthrough-steps" className="text-heading-lg font-semibold text-fg-display">
            {copy.stepsTitle}
          </h2>
          <ol className={styles.steps}>
            {copy.steps.map(({ title, body }) => (
              <li key={title}>
                <h3 className="text-heading-md font-semibold text-fg-display">{title}</h3>
                <p className="mt-2 text-body text-pretty text-fg">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <p className={`${styles.note} text-body-sm text-pretty text-fg-muted`}>{copy.note}</p>
      </div>
    </main>
  );
}
