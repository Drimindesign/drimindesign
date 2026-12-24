import type { NavItem } from "@/content/site";
import { shreeramMilks } from "./shreeram-milks";
import { speakora } from "./speakora";
import { tulsiGrocery } from "./tulsi-grocery";
import type { PortfolioCase, UiProject } from "./types";

/*
 * Dhruval's personal portfolio (/dhruval-portfolio): the pages Dhruval sends to people who hire
 * designers. Real projects and first-hand facts only. Pictures: scripts/prepare-portfolio-images.py.
 */
export const portfolio = {
  path: "/dhruval-portfolio",
  name: "Dhruval Patel",
  role: "UI/UX designer in Pune",
  intro: "I design apps, websites and the dashboards behind them. Here is my work, and the thinking that got it there.",
  title: "Dhruval Patel: UI/UX Designer Portfolio",
  description:
    "Portfolio of Dhruval Patel, a UI/UX designer in Pune. Case studies on Speakora, ShreeRam Milks and Tulsi Grocery, plus website design for Breeze and Grains.",
  casesTitle: "Case studies",
  uiTitle: "UI design",
  contactTitle: "Hiring a designer? Let's talk.",
} as const;

export const portfolioLinks: readonly NavItem[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/dhruval-patel-7b483528a" },
  { label: "Email me", href: "mailto:drimindesign@gmail.com" },
];

export const portfolioCases: readonly PortfolioCase[] = [speakora, shreeramMilks, tulsiGrocery];

export const uiProjects: readonly UiProject[] = [
  {
    title: "Breeze and Grains",
    body: "A website for a homestay in Kerala. Dark green, gold and large photos of the house at dusk do the selling; the room page keeps price, availability and booking together.",
    link: { label: "breezeandgrains.com", href: "https://www.breezeandgrains.com" },
    images: [
      { key: "breeze-and-grains/home", alt: "Breeze and Grains home page with the homestay at dusk and cards for rooms, services and food" },
      { key: "breeze-and-grains/room", alt: "Breeze and Grains room page with price, booking buttons, photos and amenities" },
    ],
  },
  {
    title: "Tulsi Grocery",
    body: "The store and its dashboard share one green. Shoppers type a letter and see products with prices straight away; the owner gets wide spacing and few colours.",
    link: { label: "tulsigrocery.be", href: "https://www.tulsigrocery.be" },
    images: [
      { key: "tulsi-grocery/search", alt: "Tulsi store with product suggestions under the search bar" },
      { key: "tulsi-grocery/dashboard", alt: "Tulsi dashboard with orders, revenue and stock" },
    ],
  },
];

export function portfolioCaseBySlug(slug: string): PortfolioCase | undefined {
  return portfolioCases.find((item) => item.slug === slug);
}

export function nextPortfolioCase(slug: string): PortfolioCase {
  const index = portfolioCases.findIndex((item) => item.slug === slug);
  return portfolioCases[(index + 1) % portfolioCases.length];
}
