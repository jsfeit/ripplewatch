---
action: new-post
slug: track-competitors-in-claude-or-chatgpt
title: "How to Track Competitors Inside Claude or ChatGPT"
description: "Three ways to watch competitors from your AI assistant, and five questions to ask before you connect a tool: memory, deals, cost per question and more."
publish_date: 2026-12-12
status: published
---

A growing list of competitive intelligence tools now say you can use them from Claude or ChatGPT. When we re-read the sites of 17 tools on December 6, 2026, 9 of them described an MCP server or an assistant connection. That's useful, but it makes the choice harder, because "works in Claude" tells you almost nothing about how well.

A note up front: we make Ripplewatch, one of those tools. This is a guide to choosing, and we've tried to keep it fair.

## Three ways to do it

**1. Just ask the assistant.** With web search on, you can ask it what a competitor changed recently. It's free, it takes a minute, and it's good for a one-off question. The catch is memory: each answer starts fresh, so it can't tell you what changed since last month because it didn't see last month. We cover this in [why not just ask Claude or ChatGPT](/blog/why-not-just-ask-claude-or-chatgpt-to-research-your-competitors).

**2. Build your own.** You write a script that checks pages on a schedule, stores what it finds and feeds it to the assistant. It works, and it's cheap if you enjoy it. It also becomes something you maintain, and pricing pages are harder to read reliably than they look. See [why some pricing pages can't be scraped](/blog/why-some-pricing-pages-cant-be-scraped).

**3. Connect a monitoring tool over MCP.** MCP, the Model Context Protocol, is the standard that lets an assistant call outside tools. A product that watches competitors keeps the history, and your assistant asks it questions. [Connecting competitive data to your AI assistant with MCP](/blog/connect-competitive-data-to-your-ai-assistant-with-mcp) walks through setup.

Most teams end up on the third, so the rest of this is about choosing.

## Five questions to ask before you connect one

**How far back does its history go?** A tool that checks daily and keeps what it saw can answer "what changed since October." One that only reads the live page can't. Ask any vendor directly, because few state it on the homepage.

**Is it read-only?** Some connectors can only look things up. Others can also record things, such as a deal you just lost. Read-only is safer, but a tool that can't learn from your deals gives everyone the same feed.

**Does it know anything about your deals?** The same pricing change can be urgent for one company and noise for another. A tool that knows which competitors you lose to can say which move matters. Check whether it takes deal data, and how: through a CRM, through a spreadsheet, or by telling your assistant.

**What does one question cost?** Flat monthly prices are easy to predict. Usage-based ones depend on how much you ask. Neither is better, but you should know which you're signing up for. Ours is $29 a month plus usage you prepay for, starting at $50, and in our own accounts watching one competitor has cost about $2 to $4 a month.

**Does it start the conversation?** Most connectors wait to be asked. A weekly digest or an alert still has a place for things you'd never think to ask about.

## Which tools describe a connection

As of December 6, 2026, these described an MCP server or an assistant connection on their own sites: Outmano, Parano.ai, Competely, Caelian, Analook, Steve, Crayon, Klue and AlphaSense. Ours is a remote connector for Claude, ChatGPT and Cursor. IndustryLens also lists an MCP server with about 40 tools, as of December 10. A listed connection says it exists, not how deep it goes, and we haven't tested all of them. [The best competitive intelligence tools for startups](/blog/best-competitive-intelligence-tools-for-startups) sorts them by job and price.

## Trying one

Run the same competitor through two options and compare the answers. If you want to see ours, add `https://www.ripplewatch.ai/api/mcp` as a custom connector in Claude or ChatGPT and sign in, or start with a [free competitor read](/free-read) that needs no card and no signup. There's also $10 of free credit with no card, one trial per person.

Whichever you choose, ask it something you already know the answer to first. If it gets that wrong, you've learned what you needed.
