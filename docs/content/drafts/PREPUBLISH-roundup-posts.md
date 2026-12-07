# Before publishing the two buying guides

Drafts: `best-competitive-intelligence-tools-for-startups.md` and `klue-alternatives-for-small-teams.md`. Neither is live. Publishing is a production write and public content, so it waits for a go-ahead.

## Re-verify these facts first (they were taken from our own earlier notes, not re-read from each site today)

- **Outmano Starter price.** The comparison data says $49 a month for 5 competitors as of October 2026. An older post (Aug 2026) said roughly $29 to $119 across tiers. Check outmano.com and use today's number.
- **Parano.ai prices.** 89 euros Starter and 299 euros Pro come from the August 2026 hands-on post. Check parano.ai.
- **RivalSense and Seeto.** "80-plus sources per competitor, free trial with no card" (RivalSense) and "full analysis in about five minutes for up to 15 competitors" (Seeto) are from the August post. Check both.
- **Klue and Crayon "publish no price".** Read from their sites on 2026-10-14. Check klue.com and crayon.co.
- **Kompyte** (Semrush) battlecard and CRM-tie claims come from the comparison data; check kompyte.com.
- If any number changed, edit the draft before applying. Every price in the body says "as of" or "when we last checked".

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
