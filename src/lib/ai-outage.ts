// Days on which Ripplewatch's own AI provider rejected calls (the prepaid Anthropic balance ran out).
//
// A Connect customer pays a flat monitoring fee per competitor per day on top of usage. On a day the AI side is down,
// competitors are still crawled and stored, but nothing gets scored, summarized or extracted, so the customer is getting a
// weaker product. That is our outage, not theirs, so the flat fee is waived for the day. The marker is a row in
// system_alerts keyed by day, written the first time a call is rejected for credit on that UTC day.
import { CONNECT_MONITORING_FEE_PER_COMPETITOR_DAY_USD, usdToMicros } from "@/lib/connect-pricing";

export const AI_UNAVAILABLE_PREFIX = "ai_unavailable:";

export const aiUnavailableKey = (dayKey: string): string => `${AI_UNAVAILABLE_PREFIX}${dayKey}`;
export const utcDayKey = (d: Date = new Date()): string => d.toISOString().slice(0, 10);
export const isCreditExhaustion = (message: string): boolean => /credit balance is too low/i.test(message);

// The flat part of a day's charge. Zero on a day the AI was unavailable.
export function monitoringFeeMicros(competitors: number, aiUnavailable: boolean): number {
  if (aiUnavailable || competitors <= 0) return 0;
  return usdToMicros(competitors * CONNECT_MONITORING_FEE_PER_COMPETITOR_DAY_USD);
}
