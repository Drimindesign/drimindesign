import { getImageProps } from "next/image";
import { portfolioImageSizes } from "@/content/portfolio-images.generated";
import type { PortfolioCase } from "@/content/portfolio/types";
import { portfolioImageSrc } from "./portfolio-picture";
import styles from "./portfolio.module.css";

/* The banner that opens a case study: a wide composition, and a tall one for portrait screens. */
export function PortfolioHero({ item }: { item: PortfolioCase }): React.ReactElement {
  const common = { alt: item.hero.alt, sizes: "100vw" };
  const wide = getImageProps({ ...common, src: portfolioImageSrc(item.hero.key), ...size(item.hero.key) }).props;
  const tall = getImageProps({ ...common, src: portfolioImageSrc(item.heroTall.key), ...size(item.heroTall.key) }).props;
  return (
    <div data-surface="dark" className={styles.hero}>
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={tall.srcSet} sizes="100vw" />
        {/* getImageProps drives next/image's optimiser; art direction needs a plain <img> in <picture>. */}
        <img {...wide} alt={item.hero.alt} loading="eager" fetchPriority="high" />
      </picture>
    </div>
  );
}

function size(key: keyof typeof portfolioImageSizes): { width: number; height: number } {
  const { width, height } = portfolioImageSizes[key];
  return { width, height };
}
