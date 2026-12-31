/*
 * The piece shown in the home page's "Weekly feature" section. To change it, put new files in
 * public/features/<name>/ (wide 16:9 and tall 4:5, each an .mp4 and its first picture as .webp)
 * and edit this object. Files are cached for a week, so a new piece needs a new folder name.
 */
export const weeklyFeature = {
  eyebrow: "Weekly feature",
  title: "Walk in before it's built",
  body: "A living room at dusk, with a glass wall onto the garden and a car in the porch. It's all built in 3D, and you can walk around it yourself in a normal web browser.",
  facts: [
    { label: "3D and animation by", value: "Drimin Design" },
    { label: "Made for", value: "Ninth & Alder, a concept home studio" },
    { label: "Made with", value: "Blender and three.js" },
  ],
  link: {
    label: "Step inside",
    host: "the Ninth & Alder website",
    href: "https://ninth-alder-demo.dhruvalpatel273.workers.dev/walkthrough#room",
  },
  alt: "A warmly lit living room in the evening, with a sofa, a round table and tall windows onto a garden",
  media: "/features/ninth-alder",
} as const;
