# Glama recheck, run 2026-11-29 (scheduled for 2026-11-27)

Baseline: 2026-11-12, last 30 days. That was the day the description was rewritten.

## What could not be read

Claude in Chrome had no connected browsers during this run (tried three times), so I could not open the signed-in admin analytics page. None of these were checked this time: search impressions, search clicks and CTR, profile views, tool calls, tool call users, directory rank, error rate, or the 30-day uptime row. I did not try to sign in anywhere else.

I read the public listing page without signing in. It is public, so nothing private was involved.

## Public listing, read 2026-11-29

- Status: Healthy, ownership verified, works in Glama, last tested 2026-11-29 18:50.
- Uptime: 100.0% over the last 24 hours. The public page only shows the 24h figure, so 30-day uptime is unknown.
- Description: still the new one, starting "Competitive intelligence MCP server for Claude and ChatGPT."
- ChatGPT and Claude rows in Server Details: both still show a dash.
- TDQS: A, 3.9/5, scored 2026-11-19 across 25 tools. The baseline was A, 4.2/5, scored 2026-11-05 across 18 tools.
  - Disambiguation 3/5: get_deal_impact, get_trends and get_what_moves_together overlap, and so do get_data_plan and get_next_step.
  - Naming consistency 4/5.
  - Tool count 3/5: 25 tools is called "borderline overloaded."
  - Completeness 4/5: there's no way to remove a competitor or edit or delete a logged record.
- Tool changelog since the baseline: 7 tools added (draft_cancellation_survey, get_churn_and_growth, log_customer_metrics on Nov 17; get_battlecard, get_data_plan, get_what_moves_together, log_data_points on Nov 19). There were also schema changes to log_win_loss and how_to_use.

## Summary

The listing is healthy and the new description is live. Since the baseline, the server went from 18 tools to 25. Glama rescored it on Nov 19 and the score fell from 4.2 to 3.9. It's still an A, but the drop comes from tool overlap and tool count, not from description quality. The ChatGPT and Claude rows still show a dash.

I can't say whether search clicks moved off zero, whether rank is still Unranked, or whether 30-day uptime improved as the old timeout days rolled off. Those numbers are only on the admin page, and Chrome wasn't connected. The 24-hour uptime of 100% is consistent with the timeouts being over, but it doesn't prove the 30-day number recovered.

## Recommended next step

1. Read the admin analytics page by hand, or rerun this check with the work Chrome open and the Claude extension signed in. Compare against the baseline: 3,082 impressions, 0 clicks, 695 profile views, 0 tool calls, Unranked, 83.4% 30-day uptime.
2. If clicks are still zero, ranking is the likely cause, and tool quality is the bigger lever. The new TDQS notes give a concrete plan: merge or clearly separate the overlapping analysis tools (get_trends, get_deal_impact, get_what_moves_together) and the two next-action tools (get_data_plan, get_next_step), and add a remove-competitor tool. Wait until the Claude directory review is approved before changing the tool surface.
