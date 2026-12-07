# Before publishing the two buying guides

Drafts: `best-competitive-intelligence-tools-for-startups.md` and `klue-alternatives-for-small-teams.md`. Neither is live. Publishing is a production write and public content, so it waits for a go-ahead.

## Verified on 2026-12-06 (read from each company's own site, and the drafts were updated to match)

- **Outmano:** $79 a month for 5 competitors, $199 for 10, $399 for 25; MCP server and command-line tool on every plan; 14-day trial. (Our old notes said $49.)
- **Parano.ai:** 79 euros a month for 3 companies, 269 for 10 (15 euros each extra), custom Enterprise; 14-day trial, no card; connects to Claude, ChatGPT and Codex with your own login. (Old notes said 89 and 299.)
- **RivalSense:** Basic $44.99 a month plus $10.99 per extra company, Pro $104.99 plus $8.99, Business $222.99 plus $5.99. 80-plus sources, weekly email or Slack. No assistant connection described.
- **Seeto:** Free (1 analysis a month), Standard $29 a month (a $2.99 first-month promo), Pro $79. No assistant connection described.
- **Klue, Crayon:** no price published on their sites; Klue works from Claude, Crayon lists ChatGPT, Glean and Copilot integrations.
- **Kompyte:** the old pricing page is gone (404) and the homepage shows no price. No assistant connection described.
- **Clozd:** no price published; describes AI-assisted and AI-led interviews and a Clozd MCP.
- **Also read for the State of CI page:** AlphaSense (SuperAnalyst MCP), Contify, Similarweb, Owler, Compttr, Competely ($39 to $99 a month, Claude and GPT plugin), Caelian (MCP server, price not shown), Analook ($5 a report, $19 a month Pro, MCP server), Steve (price not shown, MCP page), LinkedIn Sales Navigator (Core US$119.99 a month, Advanced US$159.99).

## Still NOT re-verified

- **RivalWatch ($29 a month, 5 competitors)** in the comparison data. It is not in either guide, but it is on a compare page.
- **Playwise HQ "~$3,000+/yr"** and the other long-tail notes on the State of CI page.
- **The State of CI coverage grid** (which tool tracks hiring, reviews, SEO and so on) and the written tool summaries are still from July 2026. The page says so.
- **The existing blog post "Outmano vs. Ripplewatch"** lives in the database and may still quote an older Outmano price. Check it; editing it is a production write.
- Prices move. Re-read before publishing if more than a week or two has passed.

## To publish (one at a time)

```bash
npx tsx --conditions react-server scripts/publish-draft.ts docs/content/drafts/<file>.md           # dry run
npx tsx --conditions react-server scripts/publish-draft.ts docs/content/drafts/<file>.md --apply   # writes to production
```

Set `publish_date` in the front matter to the go-live date first. Suggested: the startups guide first, the Klue post two days later.

## After each goes live

- Request indexing in Search Console for the new URL.
- The "Comparing tools? Start here" block on every compare page, every alternatives page and the State of Competitive Intelligence page turns on by itself within an hour (those pages refresh hourly).
- Add the post to the outreach emails and any directory profile where it fits.
- Come back in 3 to 4 weeks and read the Performance report for the new URLs.

## Known weakness

The State of Competitive Intelligence page says "compiled July 2026". The two guides use October 2026 details, so that page's data is older than the posts that now link to it. Refreshing it (re-reading each tool's pricing page) is the next piece of work if you want that page to rank.
