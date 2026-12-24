import type { PortfolioCase } from "./types";

export const tulsiGrocery: PortfolioCase = {
  slug: "tulsi-grocery",
  title: "Tulsi Grocery",
  summary: "An Indian grocery store in Belgium, and a way to know how many samosas to make before the weekend.",
  description:
    "Tulsi Grocery, a UX case study by Dhruval Patel: a grocery website and dashboard in Belgium, with weekly snack booking so the owner knows how much to make.",
  hero: { key: "tulsi-grocery/hero", alt: "The Tulsi dashboard beside a phone showing vada pav with a countdown to the order deadline" },
  heroTall: { key: "tulsi-grocery/hero-tall", alt: "A phone showing vada pav with an order countdown, in front of the Tulsi dashboard" },
  facts: [
    { label: "Role", value: "UX and UI design" },
    { label: "Market", value: "Belgium" },
    { label: "Platform", value: "Website and dashboard" },
    { label: "Website", value: "tulsigrocery.be", href: "https://www.tulsigrocery.be" },
  ],
  sections: [
    {
      id: "about",
      title: "About the project",
      blocks: [
        {
          kind: "text",
          paragraphs: [
            "Tulsi is an Indian grocery store in Belgium. Its website sells two very different things.",
            "Rice, flour and spices sit on a shelf and can be bought any day. Snacks like samosa and vada pav are made fresh, for the weekend.",
          ],
        },
      ],
    },
    {
      id: "problem",
      title: "The problem",
      blocks: [
        {
          kind: "text",
          paragraphs: [
            "A snack stall in India sells every day, so the owner soon knows how much to make. In Belgium people work through the week and come on Saturday or Sunday.",
            "The owner had no way to know how many would come. Make too little and people go home without. Make too much and it is wasted.",
          ],
        },
      ],
    },
    {
      id: "research",
      title: "What I looked at",
      blocks: [
        {
          kind: "text",
          paragraphs: ["The snack idea arrived after the store was built, and the whole system was made to take payment first. So I compared what each kind of customer needs."],
        },
        {
          kind: "points",
          items: [
            { title: "Grocery shoppers", body: "They know what they want, pay online and expect a delivery." },
            { title: "Snack customers", body: "They only need to say they are coming, and how many they want." },
            { title: "The owner", body: "A number before the weekend matters more to him than an early payment." },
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
              title: "Collect orders during the week",
              body: "People book their snacks while they are at work. By the weekend the owner has a count. He makes that much, plus a little extra for people who walk in.",
              image: { key: "tulsi-grocery/snack", alt: "Vada pav page showing that ordering is open, the time left and the pickup day" },
            },
            {
              title: "Show how long is left",
              body: "A countdown on the product shows when ordering closes this week, around Saturday evening. The pickup day sits next to it, so nobody has to ask.",
              screens: [{ key: "tulsi-grocery/snack-phone", alt: "Vada pav on a phone with the countdown under the photo" }],
            },
          ],
        },
        {
          kind: "text",
          paragraphs: ["Snacks also got their own checkout. A booking doesn't need an online payment, so that path ends in a confirmation: your order has been placed."],
        },
        {
          kind: "paths",
          items: [
            { title: "Groceries", steps: ["Add to cart", "Delivery address", "Pay online", "Delivered"] },
            { title: "Weekend snacks", steps: ["Choose snacks", "Your details", "Booking confirmed", "Pick up at the store"] },
          ],
        },
        {
          kind: "decisions",
          items: [
            {
              title: "Keep the two apart",
              body: "One is delivered and one is collected, so they can't share a cart. The store explains this in a sentence, and the snack path asks for no delivery address or fee.",
              image: { key: "tulsi-grocery/pickup", alt: "Pickup details step saying meals are pickup only with no delivery fee" },
            },
            {
              title: "Let the owner set the week",
              body: "In the dashboard he picks when ordering opens and closes, the pickup day and a limit for bulk orders. The countdown on the store follows these dates.",
              image: { key: "tulsi-grocery/order-window", alt: "Dashboard form with order start and end dates, pickup date and time, deadline and bulk limit" },
            },
          ],
        },
      ],
    },
    {
      id: "dashboard",
      title: "The dashboard",
      blocks: [
        { kind: "text", paragraphs: ["Groceries, snacks, orders and stock are run from one place. The home page answers the first questions of the day: how many orders, how much was sold and what is running low."] },
        { kind: "image", image: { key: "tulsi-grocery/dashboard", alt: "Tulsi dashboard with orders, revenue, low stock alerts and best-selling products" }, caption: "The dashboard home, for the week." },
        { kind: "image", image: { key: "tulsi-grocery/orders", alt: "Orders table with status, priority and payment for each order" }, caption: "Every order with its status and payment in one table." },
      ],
    },
    {
      id: "result",
      title: "The result",
      blocks: [
        {
          kind: "text",
          paragraphs: [
            "The owner no longer has to guess. The week's bookings tell him what to make.",
            "The bigger lesson for me was not to force a new idea into an old flow. A second, shorter path was simpler for everyone.",
          ],
        },
      ],
    },
  ],
  note: "Dashboard and store screens show sample orders and prices, not real customers.",
};
