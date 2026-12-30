import type { Metadata } from "next";
import { walkthrough } from "@/content/walkthrough";
import { WalkthroughPage } from "@/features/walkthrough";

const image = { url: `${walkthrough.media}/share.jpg`, width: 1200, height: 675, alt: walkthrough.alt };

export const metadata: Metadata = {
  title: walkthrough.metaTitle,
  description: walkthrough.description,
  alternates: { canonical: walkthrough.path },
  openGraph: { type: "website", url: walkthrough.path, title: walkthrough.metaTitle, description: walkthrough.description, images: [image] },
  twitter: { card: "summary_large_image", title: walkthrough.metaTitle, description: walkthrough.description, images: [image.url] },
};

export default function Walkthrough(): React.ReactElement {
  return <WalkthroughPage />;
}
