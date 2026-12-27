/*
 * The piece shown in the home page's "Weekly feature" section. To change it, put new files in
 * public/features/<name>/ (wide 16:9 and tall 4:5, each an .mp4 and its first picture as .webp)
 * and edit this object. Files are cached for a week, so a new piece needs a new folder name.
 */
export const weeklyFeature = {
  eyebrow: "Weekly feature",
  title: "A day on the backwaters",
  body: "A houseboat glides through the canals of Alappuzha, from first light until its lamps are lit. Scroll moves the day along, and the browser draws it all live in 3D.",
  facts: [
    { label: "Animation by", value: "Drimin Design" },
    { label: "Made for", value: "Breeze and Grains, a homestay in Alappuzha" },
    { label: "Made with", value: "Blender and three.js" },
  ],
  link: { label: "See it live", host: "breezeandgrains.com", href: "https://www.breezeandgrains.com" },
  alt: "A Kerala houseboat with lit lamps on a misty canal between coconut palms at sunrise",
  media: "/features/breeze-and-grains",
} as const;
