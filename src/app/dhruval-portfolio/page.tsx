import type { Metadata } from "next";
import { portfolio, portfolioLinks } from "@/content/portfolio";
import { PortfolioHome } from "@/features/portfolio";
import { breadcrumbSchema, JsonLd, profilePageSchema } from "@/lib/seo/json-ld";

const ogImage = "/portfolio/shreeram-milks/hero-2400.webp";

export const metadata: Metadata = {
  title: { absolute: portfolio.title },
  description: portfolio.description,
  alternates: { canonical: portfolio.path },
  openGraph: { type: "profile", title: portfolio.title, description: portfolio.description, url: portfolio.path, images: [ogImage] },
  twitter: { card: "summary_large_image", title: portfolio.title, description: portfolio.description, images: [ogImage] },
};

export default function PortfolioPage(): React.ReactElement {
  return (
    <>
      <PortfolioHome />
      <JsonLd
        data={profilePageSchema({
          path: portfolio.path,
          name: portfolio.name,
          jobTitle: "UI/UX Designer",
          description: portfolio.description,
          profiles: portfolioLinks.filter((link) => link.href.startsWith("https")).map((link) => link.href),
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: portfolio.name, path: portfolio.path },
        ])}
      />
    </>
  );
}
