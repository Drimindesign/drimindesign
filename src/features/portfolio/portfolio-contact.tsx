import { Button } from "@/components/ui/button";
import { portfolio, portfolioLinks } from "@/content/portfolio";
import styles from "./portfolio.module.css";

export function PortfolioLinks(): React.ReactElement {
  return (
    <div className={styles.links}>
      {portfolioLinks.map((link, index) => (
        <Button key={link.href} href={link.href} variant={index === 0 ? "primary" : "ghost"} size="lg">
          {link.label}
        </Button>
      ))}
    </div>
  );
}

export function PortfolioContact(): React.ReactElement {
  return (
    <section aria-labelledby="portfolio-contact" className={styles.contact}>
      <h2 id="portfolio-contact" className="text-heading-xl font-semibold tracking-tight text-balance">
        {portfolio.contactTitle}
      </h2>
      <PortfolioLinks />
    </section>
  );
}
