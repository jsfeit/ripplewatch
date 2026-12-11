# Blog drafts

The blog has no draft state: a row in `blog_posts` is live the moment it exists. Drafts live here as
markdown with front matter, and `scripts/publish-draft.ts` puts them live.

```bash
npx tsx --conditions react-server scripts/publish-draft.ts docs/content/drafts/<file>.md           # dry run
npx tsx --conditions react-server scripts/publish-draft.ts docs/content/drafts/<file>.md --apply   # writes to production
```

| Draft | What it does | Status |
|---|---|---|
| `why-not-just-ask-claude.md` | New post. Dated 2026-10-16 (backdated at Jeremy's request) | published 2026-10-22 |
| `best-mcp-servers-sales-marketing.md` | New post. Set `publish_date` before applying | scheduled Mon 2026-10-26 |
| `pricing-study-key-findings.md` | Adds a Key findings list after the first paragraph of the pricing study | scheduled Wed 2026-10-28, with PR #162 |
| `ripplewatch-now-in-chatgpt.md` | New post. Announces the ChatGPT plugin listing. Do not apply until the plugin is published and PR #210 is merged; set `publish_date` to the go-live date | published 2026-11-10 |
| `is-ripplewatch-just-a-wrapper.md` | New post. Answers the 'just another wrapper' argument: concedes what's true, the turn-the-model-off test, what a chat can't do, a labelled made-up example, and when not to use Ripplewatch. Set `publish_date` to the go-live date before applying | published 2026-11-17 |
| `expand-competitor-analysis-101.md` | Replaces the body (289 words to about 740) | scheduled Tue 2026-10-27 |
| `expand-weekly-ci-review.md` | Replaces the body (298 words to about 700) | scheduled Thu 2026-10-29 |
| `expand-what-ci-software-automates.md` | Replaces the body (327 words to about 700) | scheduled Fri 2026-10-30 |
| `best-competitive-intelligence-tools-for-startups.md` | New post. Roundup of tools grouped by job (watching, assistant-native, battlecards, win/loss, research) with a pick-by-stage section. About 1,170 words. Re-verify prices first, see `PREPUBLISH-roundup-posts.md` | published 2026-12-06 |
| `klue-alternatives-for-small-teams.md` | New post. Klue alternatives by what you actually need, including what you give up. About 980 words. Re-verify prices first | published 2026-12-06 |
| `update-outmano-vs-ripplewatch.md` | Replaces the body of the live Outmano vs. Ripplewatch post (action `replace-body`): December 2026 prices, ChatGPT now connects to Outmano, our free read and $10 trial, no founder discount, claims we could not re-confirm removed. Not applied yet | drafted 2026-12-06 |
| `industrylens-alternatives-and-pricing.md` | New post. IndustryLens plans and prices from its own pages (Dec 10, 2026), alternatives, how to choose. About 850 words. Drafted 2026-12-10, not published | draft |
| `win-loss-analysis-without-software.md` | New post. Win/loss with a spreadsheet and one hour a month, and when a tool starts to pay. About 700 words. Not published | draft |
| `track-competitors-in-claude-or-chatgpt.md` | New post. Three ways to track competitors from an assistant and five questions before connecting a tool. About 730 words. Not published | draft |

After a post goes live: request indexing in Search Console for its URL. The sitemap and llms.txt update on their own.
