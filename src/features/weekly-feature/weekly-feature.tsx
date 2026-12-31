import { weeklyFeatures } from "@/content/weekly-feature";
import { FeatureVideo } from "./feature-video";
import styles from "./weekly-feature.module.css";

/*
 * Between the ribbon and the story tree: recent pieces of work, one below the other, each
 * playing as a short silent loop. A whole card opens its website; the pause button sits above that link.
 */
export function WeeklyFeature(): React.ReactElement {
  return (
    <section id="weekly-feature" data-surface="light" aria-labelledby="weekly-feature-title" className={styles.section}>
      <div className={styles.inner}>
        <h2 id="weekly-feature-title" className="text-label font-semibold tracking-[0.12em] text-brand-700 uppercase">
          {weeklyFeatures.eyebrow}
        </h2>

        {weeklyFeatures.items.map((feature) => (
          <article key={feature.id} aria-labelledby={`feature-${feature.id}`} className={styles.piece}>
            <h3 id={`feature-${feature.id}`} className={`${styles.title} font-display uppercase text-fg-display`}>
              {feature.title}
            </h3>
            <div className={styles.card}>
              <FeatureVideo media={feature.media} alt={feature.alt} />
              <div className={styles.info}>
                <p className="text-body-lg text-pretty text-fg">{feature.body}</p>
                <dl className={styles.facts}>
                  {feature.facts.map(({ label, value }) => (
                    <div key={label}>
                      <dt className="text-label text-fg-muted">{label}</dt>
                      <dd className="text-body font-semibold text-fg">{value}</dd>
                    </div>
                  ))}
                </dl>
                <a href={feature.link.href} target="_blank" rel="noopener" className={styles.link}>
                  <span>
                    {feature.link.label}
                    <span className="sr-only"> on {feature.link.host} (opens in a new tab)</span>
                  </span>
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 17 17 7M8 7h9v9" />
                  </svg>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
