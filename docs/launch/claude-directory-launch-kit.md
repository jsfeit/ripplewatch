# Claude directory launch kit (drafts)

Ripplewatch was published in Claude's connector directory on 2026-12-28. Listing: https://claude.ai/directory/ripplewatch
(it returned "connector doesn't exist" for at least the first 10 minutes; confirm it opens before using any of this).
Rules to keep: don't say "featured", "recommended" or "endorsed by Anthropic". Approval isn't endorsement. Don't claim a user
count we don't have. Everything below is a draft until Jeremy sends it.

## 1. Listing edits (submit in claude.ai/directory/manage/ripplewatch/edit; live edits go to review, the live listing stays up)

Empty today and worth filling:

- **Claude Code copy text:**
  `claude mcp add --transport http ripplewatch https://www.ripplewatch.ai/api/mcp`
  then "Run /mcp in Claude Code and choose Ripplewatch to sign in."
- **Claude Code external link:** https://www.ripplewatch.ai/connect/claude-and-chatgpt
- **Claude API copy text:** leave blank until checked against the Claude API docs (the connector needs an OAuth token or an
  rw_ API key from Settings; don't publish a snippet we haven't run).
- **Permissions summary** (plain English, mirrors the consent screen): "Reads your competitors, Momentum scores, signals and
  trends. Answers questions against your positioning and win/loss history. Can add competitors and log won and lost deals and
  customer feedback when you ask. Can't change billing or team settings."
- **Documentation link:** change https://www.ripplewatch.ai/docs/api to https://www.ripplewatch.ai/connect/claude-and-chatgpt
  (the setup page is what a new user needs; the API docs are for developers).
- **Carousel images (needs Jeremy):** three screenshots from Claude, each paired with the prompt that produced it:
  1. "What changed with my competitors this week?" (briefing answer)
  2. "Which competitor is heating up fastest?" (Momentum answer)
  3. "Why are we losing deals?" (win/loss answer)
  Images must be https on ripplewatch.ai, so drop them in public/ and I'll serve them.
- **Hero video (needs Jeremy):** the existing demo (YouTube fMO0-pta3js) is ChatGPT-only. A 60 second Claude version would
  convert better than reusing it.

## 2. Product Hunt

Kit is in chatgpt-launch-collateral.md section 5. Update before launching:

- **Tagline (60 max):** Competitor intel inside Claude and ChatGPT (46)
- **Timing:** Tuesday to Thursday, 12:01 AM Pacific. Proposed: Wed 2027-01-13, after the Claude listing has had two weeks to
  settle and the Claude screenshots exist.
- **Needs Jeremy:** a Product Hunt maker account, the date, whether to self-hunt, and the gallery (demo video plus the three
  Claude screenshots above).
- **Maker comment:** keep the existing one, change "in ChatGPT's plugin directory" to "in the Claude and ChatGPT directories".

## 3. Community posts (Jeremy posts; disclose that he's the founder)

Check each community's self-promotion rules first. r/ClaudeAI limits promotion to certain threads; r/SaaS allows it with disclosure.

**r/ClaudeAI or r/SaaS**

> I built a competitive analyst that lives inside Claude. It's now in the connector directory.
>
> I got tired of competitor trackers nobody opened, so Ripplewatch skips the dashboard. You add it to Claude, sign in, and ask
> things like "which competitor is heating up?" or "what changed this week?" It watches pricing pages and job boards daily,
> press and reviews weekly, and scores each competitor against your own won and lost deals.
>
> It's $29 a month plus usage you prepay for (on our own accounts, watching three competitors has run roughly 35 to 55 cents a day; re-check before posting), and there's a
> free trial credit with no card. Getting it into the directory took one rejection: our tool descriptions told the model what to
> call first, and the reviewers flagged that. If you're building a connector, I wrote up what we changed.
>
> I'm the founder, happy to answer anything and I'd like to hear where the first answer falls short.

**Show HN** (HN prefers something you can try without paying, so lead with the free read)

> Show HN: Ripplewatch, a competitive analyst you talk to inside Claude or ChatGPT
>
> It remembers your won and lost deals, watches competitors' pricing, hiring and news, and gives each one a Momentum score
> (Heating up, Steady, Cooling, Gone quiet) judged against your own history. There's a free read on the site that runs it on
> your company (just an email, no account), and a trial credit if you connect it. It's an MCP server (OAuth, dynamic client
> registration). The part I'd most like feedback on is how it behaves with a brand new account that has no history yet.

## 4. Email to Anthropic (send to directory@anthropic.com)

> Subject: Ripplewatch is live in the directory, a couple of questions
>
> Hi,
>
> Thanks for the review. Ripplewatch is live in the Claude directory as of Dec 28. Two questions when you have a moment:
>
> 1. Is there a path to a Verified review for the listing, and what does it need from us?
> 2. Are there any collections, categories or launch moments where a newly published sales and marketing connector can be
>    considered? I'm not asking for anything beyond what the process allows.
>
> Happy to share anything that helps. We rewrote all 25 tool descriptions after the earlier note, and I can send a summary of the
> change if it's useful to others building connectors.
>
> Jeremy Feit, Ripplewatch (jeremy@ripplewatch.ai)
