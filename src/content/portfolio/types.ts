import { portfolioImageSizes } from "@/content/portfolio-images.generated";

export interface PortfolioImage {
  key: keyof typeof portfolioImageSizes;
  alt: string;
}

export interface Point {
  title: string;
  body: string;
}

export interface Decision extends Point {
  image?: PortfolioImage;
  /** Two or three phone screens instead of one wide picture. */
  screens?: readonly PortfolioImage[];
}

export type PortfolioBlock =
  | { kind: "text"; paragraphs: readonly string[] }
  | { kind: "points"; items: readonly Point[] }
  | { kind: "quotes"; items: readonly string[] }
  | { kind: "questions"; items: readonly string[] }
  /** Different routes through the product, compared step by step. */
  | { kind: "paths"; items: readonly { title: string; steps: readonly string[] }[] }
  | { kind: "image"; image: PortfolioImage; caption?: string }
  | { kind: "screens"; images: readonly PortfolioImage[]; caption?: string }
  | { kind: "decisions"; items: readonly Decision[] };

export interface PortfolioSection {
  id: string;
  title: string;
  blocks: readonly PortfolioBlock[];
}

export interface PortfolioCase {
  slug: string;
  title: string;
  /** The project in one line, under the title. */
  summary: string;
  /** Page description for search engines (140–160 characters). */
  description: string;
  hero: PortfolioImage;
  heroTall: PortfolioImage;
  facts: readonly { label: string; value: string; href?: string }[];
  sections: readonly PortfolioSection[];
  /** Said once at the end when screens hold made-up data. */
  note?: string;
}

export interface UiProject {
  title: string;
  body: string;
  link: { label: string; href: string };
  images: readonly [PortfolioImage, PortfolioImage];
}
