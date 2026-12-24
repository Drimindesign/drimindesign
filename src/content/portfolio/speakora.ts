import type { PortfolioCase } from "./types";

export const speakora: PortfolioCase = {
  slug: "speakora",
  title: "Speakora",
  summary: "An English-speaking app where young professionals can practise real conversations without the fear of being mocked.",
  description:
    "Speakora, a UX case study by Dhruval Patel: research, user flows and app design for an English-speaking app that takes the fear out of real conversations.",
  hero: { key: "speakora/hero", alt: "Three Speakora screens: finding a speaking partner, the home screen and the speaking room" },
  heroTall: { key: "speakora/hero-tall", alt: "The Speakora home screen with a button to start a practice session" },
  facts: [
    { label: "Role", value: "UX research and UI design, solo" },
    { label: "Time", value: "55 days" },
    { label: "Platform", value: "Mobile app" },
    { label: "Status", value: "Being built, not launched yet" },
  ],
  sections: [
    {
      id: "about",
      title: "About the project",
      blocks: [
        {
          kind: "text",
          paragraphs: [
            "Speakora is a startup idea from one of our clients. Its users are young Indian professionals who already know basic English and need somewhere to actually speak it.",
            "The client wanted the app built on research, but there was no budget to recruit participants. I did the research and the design myself.",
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
            "Most English apps teach vocabulary, because it is the easiest part to turn into a game. Language-exchange apps leave the teaching to other users.",
            "Neither gives people a safe place to speak, make mistakes and carry on.",
          ],
        },
      ],
    },
    {
      id: "research",
      title: "Research",
      blocks: [
        {
          kind: "text",
          paragraphs: ["I read app reviews, Reddit and Quora threads, articles and research papers on why learners don't speak. Four reasons kept coming up."],
        },
        {
          kind: "points",
          items: [
            { title: "Fear", body: "People worry about grammar and pronunciation, and about being mocked for getting them wrong." },
            { title: "Broken sessions", body: "Free practice time runs out quickly and ads interrupt what is left." },
            { title: "Safety", body: "On exchange apps some men treat practice as dating, and many women leave." },
            { title: "No real conversation", body: "Exercises never feel like talking to a person, which is the part learners want." },
          ],
        },
        { kind: "text", paragraphs: ["I then took the work to people who would use Speakora. This is how they put it."] },
        {
          kind: "quotes",
          items: [
            "I know basic vocabulary and grammar and can speak a little, but I fear people will mock me while speaking.",
            "I've tried many applications, but didn't find one that helped me build the confidence to speak in real-world conversations.",
          ],
        },
        {
          kind: "questions",
          items: [
            "How might we help people speak without fear of mistakes?",
            "How might we let them finish a session without being cut off?",
            "How might we keep the app safe, so people stay for the learning?",
            "How might we make practice feel like a real conversation?",
          ],
        },
      ],
    },
    {
      id: "structure",
      title: "From sketches to structure",
      blocks: [
        { kind: "text", paragraphs: ["I sketched the screens by hand first. Then I grouped everything into five places: Home, Analytics, Quick Live, Syllabus and Profile."] },
        { kind: "image", image: { key: "speakora/sketches", alt: "Hand-drawn wireframes of the Speakora home, session and lesson screens" }, caption: "First sketches of the home and session screens." },
        { kind: "image", image: { key: "speakora/architecture", alt: "Information architecture: Home, Analytics, Quick Live, Syllabus and Profile with the screens under each" }, caption: "What sits where in the app." },
        { kind: "image", image: { key: "speakora/session-flow", alt: "User flow of a live session, from Home through partner matching to the conversation and reporting a user" }, caption: "A live session from start to end, including what happens when no partner is found or someone needs reporting." },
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
              title: "When you're stuck, try another sentence",
              body: "Silence is where confidence breaks. In the speaking room you can switch between three or four sentences, and the last one is always the simplest. The first version hid this button far from the sentence, so I moved it right below.",
              screens: [
                { key: "speakora/before-2", alt: "Earlier speaking room in grey, with the Try Another Dialogue button under the sentence" },
                { key: "speakora/before-3", alt: "Final speaking room with a suggested reply and the Try another Sentence button" },
              ],
            },
            {
              title: "Practice first, then go live",
              body: "Practice gives you a real partner and a script. Live has no script. You move over when you feel ready, and you earn confidence points instead of XP.",
              screens: [
                { key: "speakora/practice-1", alt: "Speakora home screen with a switch between Practice and Live Session" },
                { key: "speakora/practice-3", alt: "Practice session with a question to answer and a microphone" },
              ],
            },
            {
              title: "Partners who feel safe",
              body: "You are matched with people of the same gender and the same level. A report option sits inside the conversation, where it is needed.",
              screens: [
                { key: "speakora/practice-2", alt: "Finding a speaking partner, with Accept and Skip buttons" },
                { key: "speakora/report-2", alt: "Report screen asking for the reason" },
              ],
            },
            {
              title: "A level test that doesn't judge",
              body: "A short speaking and reading test gives you a badge that says where you are and where you are heading. It never says low or poor. Streaks forgive too: you get three reminders before one resets.",
              screens: [
                { key: "speakora/analytics-1", alt: "Analytics screen with lessons completed and time spent each day" },
                { key: "speakora/syllabus-1", alt: "Syllabus screen with short daily lessons" },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "result",
      title: "Where it stands",
      blocks: [
        {
          kind: "text",
          paragraphs: [
            "I showed the design to future users, fixed what didn't work and showed it again. The speaking room changed the most.",
            "They also made me see that scripts only help for a while. So I added a weekend test with a real conversation, where the app suggests simpler sentences wherever you got stuck.",
            "Speakora is being built now. It has no launch numbers yet.",
          ],
        },
      ],
    },
  ],
};
