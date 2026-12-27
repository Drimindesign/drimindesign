import { Suspense } from "react";
import type { Metadata } from "next";
import { TeamBook } from "@/features/team-book";
import { Hero } from "@/features/hero";
import { HowWeWork } from "@/features/how-we-work";
import { Inquiry } from "@/features/inquiry";
import { ProjectRibbon } from "@/features/project-ribbon";
import { StoryTree } from "@/features/story-tree";
import { WeeklyFeature } from "@/features/weekly-feature";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage(): React.ReactElement {
  return (
    <main>
      <Suspense fallback={null}><Hero /></Suspense>
      <Suspense fallback={null}><ProjectRibbon /></Suspense>
      <WeeklyFeature />
      <Suspense fallback={null}><StoryTree /></Suspense>
      <Suspense fallback={null}><TeamBook /></Suspense>
      <Suspense fallback={null}><HowWeWork /></Suspense>
      <Suspense fallback={null}><Inquiry /></Suspense>
    </main>
  );
}
