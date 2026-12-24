import Link from "next/link";
import { nextPortfolioCase, portfolio } from "@/content/portfolio";
import type { PortfolioCase } from "@/content/portfolio/types";
import { cn } from "@/lib/utils/cn";
import { PortfolioBlockView } from "./portfolio-blocks";
import { PortfolioContact } from "./portfolio-contact";
import { PortfolioHero } from "./portfolio-hero";
import styles from "./portfolio.module.css";

/* Holds the banner's place while a case study streams in. */
export function PortfolioCaseFallback(): React.ReactElement {
  return (
    <main>
      <div data-surface="dark" className={styles.hero} />
    </main>
  );
}

/*
 * One case study: banner, title, facts, then the story from problem to result. Section titles
 * stay beside their text on wide screens so a hiring manager can skim. Server rendered; motion is CSS only.
 */
export function PortfolioCasePage({ item }: { item: PortfolioCase }): React.ReactElement {
  const next = nextPortfolioCase(item.slug);
  return (
    <main>
      <PortfolioHero item={item} />
      <article data-surface="light" className={styles.body}>
        <header className={styles.caseHeader}>
          <Link href={portfolio.path} className={styles.back}>
            <span aria-hidden="true">←</span> {portfolio.name}
          </Link>
          <h1 className={cn(styles.title, "font-semibold tracking-tight")}>{item.title}</h1>
          <p className={cn(styles.summary, "text-heading-lg font-medium text-pretty text-ink-600")}>{item.summary}</p>
          <dl className={styles.facts}>
            {item.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>
                  {fact.href ? (
                    <a href={fact.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                      {fact.value}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        {item.sections.map((section) => (
          <section key={section.id} aria-labelledby={section.id} className={styles.section}>
            <h2 id={section.id} className="text-heading-lg font-semibold tracking-tight">
              {section.title}
            </h2>
            <div className={styles.content}>
              {section.blocks.map((block, index) => (
                <PortfolioBlockView key={index} block={block} />
              ))}
            </div>
          </section>
        ))}
        {item.note && <p className={cn(styles.note, "text-body-sm text-ink-500")}>{item.note}</p>}

        <Link href={`${portfolio.path}/${next.slug}`} className={styles.next}>
          <span className="text-body font-medium text-ink-500">Next case study</span>
          <span className={cn(styles.title, "font-semibold tracking-tight")}>
            {next.title} <span aria-hidden="true">→</span>
          </span>
        </Link>
        <PortfolioContact />
      </article>
    </main>
  );
}
