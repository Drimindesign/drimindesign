import type { PortfolioCase } from "./types";

export const shreeramMilks: PortfolioCase = {
  slug: "shreeram-milks",
  title: "ShreeRam Milks",
  summary: "A milk delivery app, and the dashboard that lets one person run the whole business.",
  description:
    "ShreeRam Milks, a UX case study by Dhruval Patel: a milk delivery app and an admin dashboard that lets one owner run slots, PIN codes and riders alone.",
  hero: { key: "shreeram-milks/hero", alt: "Three ShreeRam Milks app screens: delivery plans, home and order tracking" },
  heroTall: { key: "shreeram-milks/hero-tall", alt: "The ShreeRam Milks home screen with the next delivery and milk bottles in arched frames" },
  facts: [
    { label: "Role", value: "UX thinking and development with AI tools" },
    { label: "Time", value: "About a month and a half" },
    { label: "Platform", value: "Android app and web dashboard" },
    { label: "Status", value: "Live on the Play Store" },
  ],
  sections: [
    {
      id: "about",
      title: "About the project",
      blocks: [
        {
          kind: "text",
          paragraphs: [
            "ShreeRam Milks is a dairy in Gandhinagar, Gujarat. It delivers milk and ghee to homes nearby.",
            "One person runs the business. So the app had to be easy for customers, and the dashboard had to be easy for him.",
            "I worked through the UX and built it with the help of AI tools. We ran several rounds of testing before launch, and I kept fixing what real use showed us afterwards.",
          ],
        },
        {
          kind: "screens",
          images: [
            { key: "shreeram-milks/app-home", alt: "App home with the next delivery, categories and everyday products" },
            { key: "shreeram-milks/app-shop", alt: "Shop screen with cow and buffalo milk" },
            { key: "shreeram-milks/app-plans", alt: "Plans screen with delivery days, Skip tomorrow and Pause" },
            { key: "shreeram-milks/app-orders", alt: "Orders screen showing tomorrow's delivery as packed" },
          ],
          caption: "The customer app. The arch comes from Rajasthani windows, because that is where the owner's family is from.",
        },
      ],
    },
    {
      id: "problem",
      title: "The problem",
      blocks: [
        {
          kind: "text",
          paragraphs: ["Anyone can download the app, but the milk can't go everywhere. What a customer can order depends on where they live and what time it is."],
        },
        {
          kind: "points",
          items: [
            { title: "Only some PIN codes", body: "The dairy delivers to certain PIN codes of the city, not all of it." },
            { title: "Only some hours", body: "Deliveries go out in fixed slots, such as morning and night." },
            { title: "Not every slot in every area", body: "One PIN code may get both slots while the next gets only the morning." },
            { title: "One person behind it all", body: "The owner sets this up, plans the milk and sends out the rider himself." },
          ],
        },
      ],
    },
    {
      id: "research",
      title: "What I learned",
      blocks: [
        {
          kind: "text",
          paragraphs: ["Much of the learning came from working beside the owner, and from testing the app with 14 people before launch."],
        },
        {
          kind: "points",
          items: [
            { title: "An address is not a route", body: "The owner asked for a rider sheet that shows where the deliveries are. Plain typed addresses could not be grouped." },
            { title: "One demo is not enough", body: "I walked the owner through the dashboard several times, one to one. It was still hard to remember afterwards." },
            { title: "Language comes first", body: "Testers met English screens before they could find the language setting, so the choice moved to the very start." },
          ],
        },
      ],
    },
    {
      id: "solution",
      title: "How I solved it",
      blocks: [
        {
          kind: "decisions",
          items: [
            {
              title: "Set it up once, use it everywhere",
              body: "Categories, slots, delivery areas and order-by times each live in one master list. The owner creates a slot once and then picks it wherever it is needed. Here every PIN code simply shows the slots it gets.",
              image: { key: "shreeram-milks/pin-slots", alt: "PIN code list where four areas have morning and night delivery and two have only morning" },
            },
            {
              title: "Ask for the home, not just the address",
              body: "Customers now enter a PIN code and choose a society or an independent house. If there is no house number, they describe a landmark. After that they only see the slots their area gets.",
              screens: [
                { key: "shreeram-milks/address-1", alt: "Step one: PIN code, then society or independent house" },
                { key: "shreeram-milks/address-2", alt: "Step two: house details with a landmark" },
                { key: "shreeram-milks/address-3", alt: "Step three: the delivery slots available in that area" },
              ],
            },
            {
              title: "A rider sheet grouped by place",
              body: "Because addresses are structured, the sheet can put nearby homes together: PIN code, then society, then building and floor. It opens with the total load, and the rider ticks off each door.",
              image: { key: "shreeram-milks/rider-pdf", alt: "Sample rider sheet in English and Gujarati with total load and deliveries grouped by society" },
            },
            {
              title: "Tell him when the numbers are final",
              body: "Orders keep changing until the order-by time. The plan marks each slot as open or final, so the owner knows when it is safe to start.",
              image: { key: "shreeram-milks/production-plan", alt: "Production plan with the morning slot marked final and the night slot still open" },
            },
            {
              title: "A demo inside every page",
              body: "I built spoken guides into the dashboard with code and ElevenLabs. Press play and a Gujarati voice explains the page while the screen highlights each part. He can replay it any time without calling me.",
              image: { key: "shreeram-milks/voice-guide", alt: "Dashboard dimmed except for one highlighted area, with Gujarati captions for the voice guide below" },
            },
          ],
        },
      ],
    },
    {
      id: "dashboard",
      title: "The dashboard",
      blocks: [
        {
          kind: "text",
          paragraphs: ["The menu follows the owner's day. What he uses daily stays on top, and what he sets up once is folded away. Names are plain too: Cut-off Rules became Order-by Times."],
        },
        { kind: "image", image: { key: "shreeram-milks/dashboard", alt: "ShreeRam Milks dashboard with today's sales, orders, deliveries and things that need attention" }, caption: "The day at a glance, with anything that needs attention at the top." },
      ],
    },
    {
      id: "result",
      title: "The result",
      blocks: [
        {
          kind: "text",
          paragraphs: [
            "The app is live with 20 real customers and three to four orders a day.",
            "After using the guides, the owner told us he understood about 90% of the dashboard. The rest was in pages he hadn't looked at closely, and it cleared up once he did.",
          ],
        },
      ],
    },
  ],
  note: "Dashboard screens and the rider sheet show sample data, not real customers.",
};
