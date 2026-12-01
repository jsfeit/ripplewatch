// Days on which Ripplewatch's own AI provider was unavailable (the prepaid Anthropic balance ran out).
//
// A Connect customer pays a flat monitoring fee per competitor per day on top of usage. On a day the AI side is down,
// competitors are still crawled and stored, but nothing gets scored, summarized or extracted, so the customer is getting a
// weaker product. That is our outage, not theirs, so the flat fee is waived for the day.
//
// The rule reads what actually happened that UTC day instead of a marker someone has to remember to write: the crawl ran
// (jobs completed) but the platform made no successful AI calls at all. It cannot be overwritten, it covers an outage that
// began on an earlier day with no failed call on this one, and a single rejected call on a day the AI otherwise worked
// (a test, a brief blip) does not waive the day.
import { CONNECT_MONITORING_FEE_PER_COMPETITOR_DAY_USD, usdToMicros } from "@/lib/connect-pricing";

// The email alert's own row, used only for its cooldown (see lib/anthropic.ts).
export const CREDIT_ALERT_KEY = "anthropic_credit_exhausted";

export const utcDayKey = (d: Date = new Date()): string => d.toISOString().slice(0, 10);
export const isCreditExhaustion = (message: string): boolean => /credit balance is too low/i.test(message);

export type DayActivity = {
  // Successful AI calls recorded anywhere on the platform that day (llm_usage rows).
  llmCalls: number;
  // Crawl jobs that finished that day, to tell "the AI was down" from "nothing ran at all".
  crawlJobsDone: number;
};

// Whether the AI provider was unavailable on a UTC day.
export function aiWasUnavailable(activity: DayActivity): boolean {
  return activity.crawlJobsDone > 0 && activity.llmCalls === 0;
}

// The flat part of a day's charge. Zero on a day the AI was unavailable.
export function monitoringFeeMicros(competitors: number, aiUnavailable: boolean): number {
  if (aiUnavailable || competitors <= 0) return 0;
  return usdToMicros(competitors * CONNECT_MONITORING_FEE_PER_COMPETITOR_DAY_USD);
}
