import Image, { getImageProps } from "next/image";
import { portfolioImageSizes } from "@/content/portfolio-images.generated";
import type { PortfolioImage } from "@/content/portfolio/types";
import { cn } from "@/lib/utils/cn";
import styles from "./portfolio.module.css";

interface PortfolioPictureProps {
  image: PortfolioImage;
  /** How wide the picture is drawn at each breakpoint. */
  sizes: string;
  className?: string;
  /** The page's largest first-screen picture: load it at once instead of lazily. */
  first?: boolean;
}

export function portfolioImageSrc(key: PortfolioImage["key"], size: "small" | "full" = "full"): string {
  const { width, small } = portfolioImageSizes[key];
  return `/portfolio/${key}-${size === "small" ? small : width}.webp`;
}

/* A screen at its own proportions (never cropped); phones load the 800 px file. */
export function PortfolioPicture({ image, sizes, className, first = false }: PortfolioPictureProps): React.ReactElement {
  const { width, height } = portfolioImageSizes[image.key];
  const { props: mobile } = getImageProps({ src: portfolioImageSrc(image.key, "small"), alt: image.alt, width, height, sizes });
  return (
    <picture className={cn(styles.frame, className)}>
      <source media="(max-width: 47.99rem)" srcSet={mobile.srcSet} sizes={sizes} />
      <Image src={portfolioImageSrc(image.key)} alt={image.alt} width={width} height={height} sizes={sizes} {...(first && { loading: "eager", fetchPriority: "high" })} />
    </picture>
  );
}
