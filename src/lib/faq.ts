// Single source of truth for FAQ content — rendered on the page and used to
// build the FAQPage structured data, so the two can never drift apart.

// `id` is an optional anchor: /faq#<id> opens that question. Without one the slug of the question is used.
export type FaqItem = { id?: string; question: string; answer: string };

export const faqSlug = (item: FaqItem): string =>
  item.id ?? item.question.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export type FaqCategory = { title: string; items: FaqItem[] };

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    title: "Product",
    items: [
      {
        question: "Who is Ripplewatch for?",
        answer:
          "Teams that sell software to businesses, apps that sell to consumers, and companies that do both. If you want a straight answer when someone asks whether a competitor's move matters, and you track a handful of competitors, it fits. A B2B team connects its won and lost deals; a consumer app connects its churn and how people rate its competitors. If you already have a competitive intelligence program run by a dedicated team and want battlecards deployed into your CRM, a platform like Crayon or Klue may fit better; <a href=\"/blog/klue-vs-crayon-vs-ripplewatch-enterprise-grade-cost\">here is how they differ</a>.",
      },
      {
        question: "How does Ripplewatch compare to Crayon and Klue?",
        answer:
          "Crayon and Klue are platforms your team logs into and adopts, sold through a sales cycle with no published pricing. Ripplewatch runs inside Claude and other AI assistants over MCP, so you ask about your competitors where you already work, and its pricing is published: $29 a month plus usage you prepay for. It has no verified buyer-interview program like Klue's and no battlecard authoring like Crayon's. See <a href=\"/compare/crayon\">Ripplewatch vs. Crayon</a> and <a href=\"/compare/klue\">Ripplewatch vs. Klue</a>.",
      },
      {
        question: "How is this different from other competitive intelligence tools?",
        answer:
          "Most tools tell you what changed and stop there, leaving you to figure out whether it matters. Ripplewatch scores every signal against your specific business context using a fixed, ordered rubric: the same signal can be High relevance for one company and Low for another, because it's judged against what actually affects that business, not a generic severity scale.",
      },
      {
        question: "What data sources does it monitor?",
        answer:
          "Competitor pricing pages and job postings every day. News coverage, funding announcements, customer reviews and social buzz every week. If you tell your assistant about lost deals, churn, sales calls or customer feedback, it remembers them and uses them to judge which moves actually matter to you.",
      },
      {
        question: "Does it use my sales calls or deal data?",
        answer:
          "Only what you choose to tell it. You can log call mentions, win/loss outcomes and customer feedback by talking to your assistant, and they are used only to add context to scoring, for example recognizing that a competitor's price cut matches a reason you've actually lost a deal.",
      },
      {
        question: "Where do I ask questions?",
        answer:
          "Asking is how you use Ripplewatch, and it happens in your own assistant (Claude, ChatGPT, Cursor) or in Slack, not in a separate chat window. Ask something like \"what has this competitor changed recently that matters to us?\" and the answer is grounded in what Ripplewatch has watched and remembered about your business.",
      },
      {
        question: "What is Momentum?",
        answer:
          "A single directional score (Heating up, Steady, or Cooling) for each competitor, built from what we already track: hiring velocity, pricing activity, product and feature changes, press and funding coverage weighted by whether it's actually good or bad news for them, how our own relevance scoring is trending, and your win/loss record against them, plus GitHub commit activity if you're tracking an open-source competitor and add their repo. Each input carries more or less weight depending on how consistently we've actually had real data for that specific competitor, so one stale signal can't swing the score the way a well-populated one can. It's meant to answer \"is this competitor getting more or less dangerous\" at a glance, without you having to read six separate trend charts. Because it is a trend (the last 30 days against the 30 before), a competitor you just added shows \"Not enough history yet\" for about a month. Until then your assistant tells you what the first check found, such as how active they are and where they stand today.",
      },
      {
        question: "How do I get win/loss data into Ripplewatch?",
        answer:
          'Tell your assistant how a deal went ("we lost Acme to Northlane on price"), or hand it a CSV export of past deals and it will import them. Either way, each competitor\'s Momentum win-rate trend updates immediately.',
      },
      {
        question: "What is Ripplewatch?",
        answer:
          'Ripplewatch gives every competitor a Momentum score and checks each move against the deals you won and lost. It lives in Claude, ChatGPT or Cursor instead of a dashboard you have to remember to open. You add Ripplewatch as a connector, then ask what changed with your competitors, what it means for your deals, and tell it how deals went, all in the chat. It costs $29 a month plus usage you prepay for. <a href="/connect">See how it works</a>, or <a href="/connect/guide">how to get the most out of it</a>.',
      },
      {
        question: "Can I use Ripplewatch from Claude, ChatGPT, or another AI assistant?",
        answer:
          'Yes, with Ripplewatch, through our MCP server (see <a href="/docs/api">the docs</a>). It works with assistants that support remote MCP servers over HTTP, including Claude (web, desktop, and Claude Code) and developer tools like Cursor. ChatGPT can add custom MCP servers from its Plugins page, but it depends on your plan and workspace: OpenAI currently lists full support for Business, Enterprise and Edu, with more limited read access on some other plans, and an admin may need to enable it. Gemini supports MCP in Gemini CLI, but we haven\'t confirmed support in the Gemini app. You connect by signing in and approving, or with an API key for developer tools. <a href="/connect/claude-and-chatgpt">Step-by-step setup</a>.',
      },
      {
        question: "What can an AI assistant do with my Ripplewatch account?",
        answer:
          "It can read your competitors, momentum, signals and trends, ask questions answered against your positioning, and, only when you tell it to, add a competitor, log a won or lost deal, log customer feedback, or update your positioning and ICP. It can't change billing or team settings, and you approve every connection and can disconnect it in Settings → Developer.",
      },
    ],
  },
  {
    title: "Choosing a tool",
    items: [
      {
        question: "Which AI agent can monitor competitors and brief my team every morning?",
        answer:
          "Ripplewatch watches your competitors and reports through the assistant you already use. It checks pricing pages and job postings every day, and news, funding and reviews every week. Ask Claude, ChatGPT or Cursor \"what changed with our competitors?\" any time and the answer is scored against your own positioning and deals. It doesn't start a chat on its own. What does reach you unprompted: a Slack post when a High-relevance change lands (if you've connected Slack), a daily email on days when one did and nothing on quiet days, and a weekly verdict email. If you want a fixed morning briefing, ask for it in your assistant, or schedule that prompt in one that supports scheduled tasks. <a href=\"/connect/claude-and-chatgpt\">Setup guide</a>.",
      },
      {
        question: "What are the most affordable competitive intelligence tools for a startup under 50 people?",
        answer:
          "Prices below come from each vendor's own site as of December 2026, so confirm before you buy. IndustryLens has a free plan (limited to the markets it already covers), with paid plans from £149 a month. Analook has a free tier of 2 reports, then $19 a month. Competely lists $39 to $99 a month. Ripplewatch is $29 a month plus usage, usually $2 to $4 per competitor per month, so roughly $39 to $49 a month for five competitors. Outmano starts at $79 a month for 5 competitors. Klue and Crayon are quoted by sales and built for teams with a dedicated competitive function. The cheapest option isn't automatically the useful one: run the same two or three competitors through each free option and see which answer you'd actually forward to a colleague. The full comparison is in <a href=\"/blog/best-competitive-intelligence-tools-for-startups\">the best competitive intelligence tools for startups</a>.",
      },
      {
        question: "Which competitive intelligence tool fits a small team with no dedicated analyst?",
        answer:
          "It depends on what you want back. If you want battlecards pushed into your CRM and someone to run a program, Klue or Crayon is built for that, and so is IndustryLens if you live in HubSpot. If you want the widest automatic coverage at a flat price, Outmano covers more angles than we do, including SEO, ads and reviews. If you want to ask a question in chat and have the answer judged against deals you actually won and lost, that's what Ripplewatch does. Its gaps are real: no automatic CRM sync (you tell your assistant how a deal went, or import a spreadsheet) and narrower coverage than the flat-price trackers. <a href=\"/compare/industrylens\">Ripplewatch vs. IndustryLens</a> and <a href=\"/alternatives/outmano\">Outmano alternatives</a> go through the trade-offs.",
      },
      {
        question: "How do I track competitor pricing changes automatically?",
        answer:
          "Add the competitor and Ripplewatch checks its pricing page every day, flags what changed, and scores whether the change matters to your deals, for example a price cut that matches a reason you've lost before. You add competitors by telling your assistant, and you can try it on one competitor first with a <a href=\"/free-read\">free read</a>, no card.",
      },
    ],
  },
  {
    title: "Pricing & billing",
    items: [
      {
        question: "How much does Ripplewatch cost?",
        answer:
          "$29 a month for the platform, plus usage from a balance you prepay (from $50). Each answer and each competitor you watch draws from that balance at our actual AI cost plus a small margin: typically a few cents an answer and about $2 to $4 a month per competitor. Teammates are unlimited. Taxes are added at checkout.",
      },
      {
        question: "What happens when my Connect balance runs out?",
        answer:
          "Answers and competitor monitoring pause until you add funds, so you never owe for usage on credit. Each answer shows what it cost and what\'s left, and you can add funds any time from Settings.",
      },
      {
        question: "Can I get a refund on Ripplewatch?",
        answer:
          "Yes, within 30 days: the $29 platform fee is refundable, and so is any balance you haven\'t used. Balance already used on answers and monitoring isn\'t refundable. Email us and we\'ll take care of it.",
      },
      {
        question: "Is there a dashboard I have to log into?",
        answer:
          "No. Ripplewatch lives in Claude, ChatGPT or Cursor, so you ask about your competitors where you already work. The web app is just Settings: billing and balance, connecting your assistant and Slack, your competitors and your data.",
      },
      {
        question: "Can I cancel anytime?",
        answer:
          "Yes. Cancel whenever you want from Settings; it takes effect at the end of your current billing period, and there's no penalty or lock-in. And if you're within 30 days of any charge, email us and we'll give you a full refund, no questions asked.",
      },
      {
        question: "Do you offer a free trial?",
        answer:
          "Yes. Every person gets $10 of free credit once, with no card. It pays for competitor monitoring and answers, so you use the real product against your real competitors. When it runs out, subscribing is $29 a month plus a $50 usage balance, and that comes with a 30-day money-back guarantee.",
      },
      {
        question: "Why isn't there a permanent free tier?",
        answer:
          "Because the value you're getting isn't a static dashboard, it's a live AI model reading and scoring every signal against your specific business context. Every pricing change, job posting, and news mention we surface has actually been analyzed by Claude in real time, and that analysis has a real cost to us on every account. So the free part is a one-time $10 credit that covers a real trial, and after that the product pays for itself, with a 30-day money-back guarantee on the subscription.",
      },
      {
        question: "Do you have a referral program?",
        answer:
          'Yes. Any paying customer can generate a shareable link from <a href="/app/settings#referrals">Settings → Referrals</a>. The company you refer gets 2 months free the moment they sign up, and you get 2 months free of your own once they\'ve been an active, paying customer for 60 days (not immediately, this keeps the reward tied to a referral that actually sticks, not a signup that cancels right away). Multiple successful referrals stack. See our <a href="/terms#referral-program">Terms of Service</a> for the full details.',
      },
      {
        question: "How many competitors can I track?",
        answer:
          "As many as you like. Each competitor you watch draws a small amount from your prepaid balance each month, typically $2 to $4."
      },
      {
        question: "Is there a setup fee?",
        answer: "No. You pay the $29 platform fee plus whatever opening balance you choose to fund, from $50.",
      },
    ],
  },
  {
    title: "Data & security",
    items: [
      {
        question: "Do you sell my data?",
        answer: "No. We don't sell your personal or business information to anyone, for any reason.",
      },
      {
        question: "Is my data used to train AI models?",
        answer:
          "No. Relevant parts of your business context are sent to Anthropic's Claude models to generate your relevance scores and answers, but that data isn't used to train Anthropic's models or ours beyond producing your own results.",
      },
      {
        question: "How is my data kept separate from other customers?",
        answer:
          "Every account's data is isolated at the database level, so one customer's competitors, signals, and business context are never visible to another.",
      },
      {
        question: "What happens to my data if I cancel?",
        answer:
          "We keep it for 30 days in case you reactivate, email you a week before it is deleted, and delete it sooner if you ask us to.",
      },
      {
        question: "How is my data encrypted?",
        answer:
          "Everything is encrypted in transit over HTTPS/TLS, and encrypted at rest in our database using our provider's standard AES-256 encryption. We never store your payment card details ourselves; Stripe handles all card processing directly on their own PCI-compliant infrastructure.",
      },
    ],
  },
  {
    title: "Getting started",
    items: [
      {
        id: "slack-connect",
        question: "Slack won't connect. What should I try?",
        answer:
          "Nothing is lost while Slack is unconnected: alerts keep arriving by email and your assistant works as normal. The usual causes: (1) Your Slack workspace only lets admins add apps. Ask an admin to approve Ripplewatch; the app only posts to the one channel you choose and can't read messages. (2) Slack opened a different workspace than you meant. Use the workspace menu at the top right of Slack's page to switch, then continue. (3) You were signed out of Slack or closed the page partway. Start again from Settings. Still stuck? Email hello@ripplewatch.ai with the time you tried and we'll connect it with you.",
      },
      {
        question: "How do I get started?",
        answer:
          "Sign up, tell us your company and the competitors you want watched, and connect Ripplewatch to your assistant. That takes a few minutes, and your first read arrives as soon as the first check finishes. Adding your won and lost deals, or your churn if you sell to consumers, makes the answers sharper.",
      },
      {
        question: "What integrations do you support?",
        answer:
          "It works inside Claude, ChatGPT, Cursor and other AI assistants that support MCP, and it delivers alerts and a weekly recap to Slack and email. To bring in deals, churn or call notes, ask your assistant to read them from your CRM, billing tool or call recorder and send them to Ripplewatch; there is nothing separate to connect.",
      },
      {
        question: "How do I contact support, and how fast do you respond?",
        answer: "Email hello@ripplewatch.ai; we respond within 3 days.",
      },
      {
        question: "Where can I read more about the competitive intelligence market?",
        answer:
          'We put together a full survey of the CI landscape, how 14 different tools approach monitoring, what they cover, and where the gaps are, in our <a href="/state-of-competitive-intelligence">State of Competitive Intelligence</a> report.',
      },
    ],
  },
];
