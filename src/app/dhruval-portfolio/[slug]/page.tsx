import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { portfolio, portfolioCaseBySlug, portfolioCases } from "@/content/portfolio";
import { PortfolioCaseFallback, PortfolioCasePage } from "@/features/portfolio";
import { breadcrumbSchema, JsonLd } from "@/lib/seo/json-ld";

export function generateStaticParams(): { slug: string }[] {
  return portfolioCases.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps<"/dhruval-portfolio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = portfolioCaseBySlug(slug);
  if (!item) return {};
  const title = `${item.title}: UX case study by ${portfolio.name}`;
  const url = `${portfolio.path}/${slug}`;
  const image = `/portfolio/${slug}/hero-2400.webp`;
  return {
    title: { absolute: title },
    description: item.description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description: item.description, url, images: [{ url: image, alt: item.hero.alt }] },
    twitter: { card: "summary_large_image", title, description: item.description, images: [image] },
  };
}

/* `params` is read under <Suspense>; every case study is still prerendered from generateStaticParams. */
export default function PortfolioCaseRoute({ params }: PageProps<"/dhruval-portfolio/[slug]">): React.ReactElement {
  return (
    <Suspense fallback={<PortfolioCaseFallback />}>
      <Case params={params} />
    </Suspense>
  );
}

async function Case({ params }: { params: PageProps<"/dhruval-portfolio/[slug]">["params"] }): Promise<React.ReactElement> {
  const { slug } = await params;
  const item = portfolioCaseBySlug(slug);
  if (!item) notFound();
  return (
    <>
      <PortfolioCasePage item={item} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: portfolio.name, path: portfolio.path },
          { name: item.title, path: `${portfolio.path}/${slug}` },
        ])}
      />
    </>
  );
}
