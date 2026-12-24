import Link from "next/link";
import { portfolio, portfolioCases, uiProjects } from "@/content/portfolio";
import { cn } from "@/lib/utils/cn";
import { PortfolioContact, PortfolioLinks } from "./portfolio-contact";
import { PortfolioPicture } from "./portfolio-picture";
import styles from "./portfolio.module.css";

/* Dhruval's portfolio: who, then the case studies, then the interface work. */
export function PortfolioHome(): React.ReactElement {
  return (
    <main data-surface="light" className={cn(styles.body, styles.home)}>
      <header className={styles.homeHeader}>
        <h1 className={cn(styles.title, "font-semibold tracking-tight")}>
          {portfolio.name}
          <span className={cn(styles.role, "text-heading-xl font-medium text-ink-500")}>{portfolio.role}</span>
        </h1>
        <div>
          <p className="max-w-[40ch] text-heading-md font-medium text-pretty text-ink-600">{portfolio.intro}</p>
          <PortfolioLinks />
        </div>
      </header>

      <section aria-labelledby="case-studies">
        <h2 id="case-studies" className={cn(styles.groupTitle, "text-heading-xl font-semibold tracking-tight")}>
          {portfolio.casesTitle}
        </h2>
        <ul className={styles.cases}>
          {portfolioCases.map((item, i) => (
            <li key={item.slug}>
              <Link href={`${portfolio.path}/${item.slug}`} className={styles.card}>
                <PortfolioPicture image={{ ...item.hero, alt: "" }} sizes="(min-width: 1760px) 1640px, 92vw" first={i === 0} />
                <span className={styles.cardText}>
                  <span className="text-heading-xl font-semibold tracking-tight">
                    {item.title}{" "}
                    <span className={styles.arrow} aria-hidden="true">
                      →
                    </span>
                  </span>
                  <span className="text-body-lg text-pretty text-ink-600">{item.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ui-design">
        <h2 id="ui-design" className={cn(styles.groupTitle, "text-heading-xl font-semibold tracking-tight")}>
          {portfolio.uiTitle}
        </h2>
        <ul className={styles.uiProjects}>
          {uiProjects.map((project) => (
            <li key={project.title}>
              <div className={styles.cardText}>
                <h3 className="text-heading-lg font-semibold tracking-tight">{project.title}</h3>
                <p className="text-body-lg text-pretty text-ink-600">
                  {project.body}{" "}
                  <a href={project.link.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                    {project.link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              </div>
              <div className={styles.uiImages}>
                {project.images.map((image) => (
                  <PortfolioPicture key={image.key} image={image} sizes="(min-width: 768px) 46vw, 92vw" />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <PortfolioContact />
    </main>
  );
}
