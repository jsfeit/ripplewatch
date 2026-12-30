// The "how to get the most out of Ripplewatch" guide, written once. The
// assistant's get_product_help tool, the /connect/guide page and the setup checklist
// all read this, so what a customer hears in chat matches what's on the page.
// Facts here must match the product: the win/loss threshold is
// MIN_REASONS_FOR_TRENDS in next-best-action.ts, the notification list is
// CONNECT_NOTIFICATIONS in connect.ts, and the competitor check runs daily.
import { CONNECT_NOTIFICATIONS } from "@/lib/connect";
import { BEST_RESULTS } from "@/lib/best-results";

export type GuideTopicId = "overview" | "best_results" | "slack" | "win_loss" | "autopilot" | "momentum" | "recent_events" | "notifications" | "prompts" | "team";

export type GuideTopic = {
  id: GuideTopicId;
  title: string;
  // One line, used in the topic index.
  summary: string;
  paragraphs: string[];
  // Things to say to the assistant, shown as copyable examples.
  prompts?: string[];
};

export const GUIDE_TOPICS: GuideTopic[] = [
  {
    id: "overview",
    title: "How it works",
    summary: "What Ripplewatch does and how it gets sharper.",
    paragraphs: [
      "Ripplewatch checks your competitors once a day for pricing changes, hiring, press, funding and product moves. It scores every change against how you position yourself, who you sell to, and the deals you've won and lost, so the same pricing change can be urgent for one company and noise for another.",
      "You ask in your assistant, or you read the weekly email. There's nothing to log into. The more it knows about your deals, the more specific its answers get, so the single best thing you can do after adding competitors is tell it how a few deals went.",
    ],
    prompts: ["What can Ripplewatch do for me, and what should I do first?"],
  },
  {
    id: "best_results",
    title: "For the best results",
    summary: "The few habits that make the answers better.",
    paragraphs: BEST_RESULTS.map((r, i) => `${i + 1}. ${r.title}. ${r.body}`),
    prompts: ["What are the best habits to get the most out of Ripplewatch?"],
  },
  {
    id: "slack",
    title: "Slack and your assistant",
    summary: "What each is for, and how they work together.",
    paragraphs: [
      "They do different jobs. Slack is the feed: it posts what changed, to a channel your whole team sees, without anyone asking. Your assistant is the analyst: it's where you ask why a change matters and what to do about it.",
      "Use them together. Something shows up in Slack, you take it to your assistant. Every Slack message from Ripplewatch has an Ask Ripplewatch button and a suggested question for exactly that. Slack can't answer questions itself yet, so the question goes to your assistant.",
      "If you're the only one using Ripplewatch, you can skip Slack and just ask. If anyone else on your team needs to see what changed, connect Slack and pick a channel they're already in.",
    ],
    prompts: ["Slack just flagged a change at Notion. What does it mean for us, and what should we do?"],
  },
  {
    id: "win_loss",
    title: "Getting your win/loss data in",
    summary: "Five ways to add the deals you won and lost.",
    paragraphs: [
      "Win/loss is what turns competitor news into answers about your business. It lets Ripplewatch say which moves actually cost you deals, and it feeds each competitor's momentum. Even one deal helps. Patterns across your deals start to show once you've logged about five reasons, and a competitor's win/loss trend counts toward its momentum after about four.",
      "What to log: whether you won or lost, the date it closed, and the reason in the customer's own words. The competitor is optional, because most lost deals never learn who won, and the reason is still worth having. Don't tidy it up. Say it the way the customer said it.",
      "More is better, and older counts. Trends over time need enough deals and the dates they closed, so upload as far back as your CRM goes and keep the close date column. Any export layout works: Ripplewatch works out which column is which and asks nothing about format. Add what you're building too (say it in plain English: 'we're shipping reporting in December'), and ask 'what's costing us deals?' to see the reasons you lose lined up against competitor moves and your own plans.",
      "Six ways in, from easiest: (1) Tell your assistant in plain English. (2) Use the form under Settings, then Data. (3) Upload a CSV from your CRM under Settings, then Data. (4) Forward or paste a list of deals to the email address shown under Settings, then Data, and Ripplewatch pulls out the reasons. (5) If your assistant can also reach your CRM, call recorder or support inbox, ask it to read recent closed-lost deals or competitor mentions from there. It will tell you what it's about to read before it reads it. (6) Put it on autopilot: Claude and ChatGPT can both run a prompt on a schedule, so a recurring task keeps new deals arriving without you (see Put it on autopilot).",
      "HubSpot has an official connector for Claude and other assistants. Gong's connector is newer, read-only and returns call summaries instead of transcripts, so call mentions from Gong are logged as one-line summaries.",
    ],
    prompts: [
      "We lost a deal to Notion last week because they were cheaper for a team our size. Log it.",
      "Pull my closed-won and closed-lost deals from the last 90 days from my CRM, with the reason for each, and add them to Ripplewatch.",
      "In my call recorder, find calls from the last 30 days where Linear came up, and log those mentions in Ripplewatch.",
    ],
  },
  {
    id: "autopilot",
    title: "Put it on autopilot",
    summary: "Have your assistant pull new deals on a schedule.",
    paragraphs: [
      "Your assistant can read your CRM, call recorder or support tool on a schedule and hand the results to Ripplewatch, so you never have to remember to log a deal. Claude and ChatGPT can both run a prompt on a recurring schedule: paste one of the prompts below, say how often, and it runs on its own.",
      "Each prompt asks the assistant to tell you what it added, so nothing happens silently. The tool you're reading from has to be connected to your assistant first. On some ChatGPT plans a connection is read-only, which means it can read your CRM but can't save anything to Ripplewatch, so check that a test run actually records a deal.",
      "A good rhythm: lost deals weekly, call mentions monthly, and a glance at the monthly recap to see whether the picture is getting sharper. The assistant won't invent anything: it only logs what it actually reads.",
    ],
    prompts: [
      "Every Friday at 9am, pull the deals that closed lost this week from my CRM, with the reason for each, and add them to Ripplewatch. Tell me how many you added.",
      "On the first of every month, find calls from the past month in my call recorder where a competitor I track came up, and log those mentions in Ripplewatch. A one-line summary of each is fine. Tell me how many you logged.",
    ],
  },
  {
    id: "momentum",
    title: "What momentum means",
    summary: "The label on each competitor and what's behind it.",
    paragraphs: [
      "Momentum is Ripplewatch's read on whether a competitor is becoming more of a threat to you. Each competitor gets one of five labels: Heating up, Steady, Cooling, Gone quiet, or Not enough history yet.",
      "It's built from the last 30 days of hiring, pricing, press and product activity, how relevant those changes are to your business, the win/loss trend on deals against them, and competitor mentions you've logged from sales calls. A label with little data behind it is marked low confidence, so a thin read doesn't look as certain as a full one. Momentum is a trend that compares the last 30 days with the 30 before, so a competitor you just added shows Not enough history yet for about a month. Until then your assistant tells you what the first check found: how active they are and where they stand today.",
      "Heating up means more is happening and more of it matters to you. Cooling means less of both. Gone quiet means little visible activity, which isn't always good news: a competitor that goes dark is sometimes heads down on a launch, a repricing or a repositioning. You also get your own momentum, from your win-rate and customer-feedback trends.",
    ],
    prompts: ["Which competitor is heating up fastest, and why?", "Why is Asana cooling? What's driving that label?"],
  },
  {
    id: "recent_events",
    title: "Seeing what changed recently",
    summary: "There's no feed to open. Ask.",
    paragraphs: [
      "Ripplewatch has no dashboard or feed to check. Recent changes are one question away, in your assistant, and you can scope them any way you like: one competitor, one time window, only the ones that matter.",
      "Competitors are checked once a day, so a change usually shows up within a day of it happening. A briefing gives you the week's verdict and the highest-relevance recent changes. Asking about one competitor adds its momentum, the drivers behind it, and its recent signals.",
    ],
    prompts: [
      "What changed with my competitors this week, and what should I worry about?",
      "What has Notion changed in the last two weeks?",
      "Show me only the changes that were High relevance to us this month.",
    ],
  },
  {
    id: "notifications",
    title: "What you'll receive",
    summary: "Every email and Slack message, and how to turn each off.",
    paragraphs: [
      "You can always ask your assistant for the latest. These are the messages that come to you without asking.",
      ...CONNECT_NOTIFICATIONS.map((n) => `${n.name}: ${n.when} ${n.control}`),
      "Slack is where a team sees all of this, so connect it if more than one person uses Ripplewatch. Email goes only to the account owner: it's the fallback when Slack isn't connected, or an extra you can switch on.",
    ],
  },
  {
    id: "prompts",
    title: "What to ask, by job",
    summary: "Prompts for the five things people use it for.",
    paragraphs: [
      "Name the competitor and the situation. The more specific you are, the more specific the answer.",
      "Update on one competitor: ask for the read on a single company, with what changed and whether it matters to you.",
      "Prep for a call: ask what a prospect is likely to bring up about a competitor, and where you win and lose against them.",
      "Respond to a move: ask whether a specific change deserves a reaction, and what the options are.",
      "Exec or board update: ask for a short, shareable summary of the competitive picture.",
      "Lost-deal patterns: ask what's actually costing you deals. This one gets better the more deals you've logged.",
    ],
    prompts: [
      "Give me the read on Linear: what they've changed lately and whether it matters to us.",
      "I have a call with a prospect who's also looking at Notion. What are they likely to raise, and where do we win and lose?",
      "Asana just changed its pricing. Should we respond, and what are our options?",
      "Write me three sentences on the competitive picture this month for our board update.",
      "What's costing us deals right now? Use everything we've logged.",
    ],
  },
  {
    id: "team",
    title: "Using it alone or with a team",
    summary: "Solo setup, and what's different with teammates.",
    paragraphs: [
      "Solo: connect your assistant, add your competitors, tell it how a few deals went, and ask when you need it. The weekly email keeps you current in between.",
      "With a team: invite teammates under Settings. Everyone shares the same competitors and deal history, and each person connects their own assistant. Email goes only to the account owner, so connect Slack: alerts, the weekly digest and the monthly recap then post to a channel everyone can see. Anyone can log a deal, so agree on who does, and say reasons the way the customer said them.",
    ],
    prompts: ["Which of our competitors should the whole team be watching, and who owns each?"],
  },
];

export function getGuideTopic(id: string): GuideTopic | undefined {
  return GUIDE_TOPICS.find((t) => t.id === id);
}

// Plain-text rendering for the assistant, so it can read a topic back in its
// own words without markup getting in the way.
export function guideTopicText(topic: GuideTopic): string {
  const prompts = topic.prompts?.length ? `\n\nThings the user can say:\n${topic.prompts.map((p) => `- ${p}`).join("\n")}` : "";
  return `${topic.title}\n\n${topic.paragraphs.join("\n\n")}${prompts}`;
}
