import type { MetadataRoute } from "next";
import { portfolio, portfolioCases } from "@/content/portfolio";
import { projects } from "@/content/projects";
import { footer, navItems, site } from "@/content/site";
import { walkthrough } from "@/content/walkthrough";

/* Static routes, every project page, Dhruval's portfolio, the 3D walkthrough, the game, and the legal pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = navItems.map((item) => ({
    url: new URL(item.href, site.url).toString(),
    changeFrequency: "monthly",
    priority: item.href === "/" ? 1 : 0.7,
  }));
  const work: MetadataRoute.Sitemap = projects.map((project) => ({
    url: new URL(`/projects/${project.slug}`, site.url).toString(),
    changeFrequency: "yearly",
    priority: 0.6,
  }));
  const personal: MetadataRoute.Sitemap = [portfolio.path, ...portfolioCases.map((item) => `${portfolio.path}/${item.slug}`)].map((path) => ({
    url: new URL(path, site.url).toString(),
    changeFrequency: "monthly",
    priority: 0.5,
  }));
  const legal: MetadataRoute.Sitemap = footer.legal.map((item) => ({
    url: new URL(item.href, site.url).toString(),
    changeFrequency: "yearly",
    priority: 0.2,
  }));
  const game: MetadataRoute.Sitemap = [{ url: new URL("/play", site.url).toString(), changeFrequency: "monthly", priority: 0.5 }];
  const room: MetadataRoute.Sitemap = [{ url: new URL(walkthrough.path, site.url).toString(), changeFrequency: "monthly", priority: 0.6 }];
  return [...pages, ...work, ...room, ...personal, ...game, ...legal];
}
