/*
 * The page linked from client emails and the Instagram story: one film, the live 3D room, and how
 * it is made. Films follow the weekly feature's naming (public/features/<name>/).
 */
export const walkthrough = {
  path: "/walkthrough",
  metaTitle: "Walk Through a Home Before It Is Built",
  description:
    "A 3D living room you can walk around in your web browser, made by Dhruval Patel, a UI/UX designer in Pune. For builders, interior designers and property sellers.",
  eyebrow: "3D walkthrough",
  title: "Walk in before it's built",
  body: "A floor plan asks people to imagine a room. This one they can walk around, in a normal web browser, on a phone or a computer. No app and no headset.",
  alt: "A warmly lit living room in the evening, with a sofa, a round table and tall windows onto a garden",
  media: "/features/ninth-alder",
  room: { label: "Step inside the room", href: "https://ninth-alder-demo.dhruvalpatel273.workers.dev/walkthrough#room" },
  ask: { label: "Send a floor plan", href: "/contact" },
  facts: [
    { label: "Project", value: "Ninth & Alder, a concept home studio" },
    { label: "Made with", value: "Blender and three.js" },
    { label: "Works on", value: "Phones and computers" },
  ],
  stepsTitle: "How it works for your home",
  steps: [
    { title: "You send one floor plan", body: "Add a few pictures of the look you want: floors, walls and furniture." },
    { title: "I make one room first", body: "You walk through it yourself and tell me what to change, before we do more." },
    { title: "It goes on your website", body: "You get a link to share, and the room can open inside a page of your own site." },
  ],
  note: "This is a concept, not a client project. I designed, built and lit the room in 3D. Its plants and surface textures come from Poly Haven, a free library.",
} as const;
