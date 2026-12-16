// A competitor's own blog and research posts ("50 survey questions to improve CSAT - SurveyMonkey") come back from
// news search with the competitor itself as the source. Across every account's scored news, these were 9 of 228
// signals and all 9 scored Low, so scoring them only adds clutter and model calls. A first-party item that reads
// like an announcement, funding, pricing or a launch is kept: a company's own press release is real news.

const KEEP_PATTERN =
  /\b(announc\w*|launch\w*|introduc\w*|unveil\w*|releas\w*|rais(?:e|es|ed|ing)\s+\$|funding|series\s+[a-f]\b|acqui\w*|partner\w*|pric(?:e|es|ing)|layoff\w*|appoint\w*|names?\s+(?:new\s+)?(?:ceo|cto|cro|cmo|cfo)|results|earnings)\b/i;

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

// True when the headline's publisher is the competitor itself (matched on its name or the first label of its domain).
export function isOwnPublisher(source: string | null | undefined, competitorName: string, competitorDomain: string | null): boolean {
  const s = normalize(source ?? "");
  if (!s) return false;
  const name = normalize(competitorName);
  const label = normalize((competitorDomain ?? "").replace(/^www\./, "").split(".")[0]);
  return s === name || (label.length > 3 && s === label) || (name.length > 3 && s.startsWith(name) && s.length <= name.length + 8);
}

export function dropOwnContent<T extends { title: string; source?: string | null }>(
  headlines: T[],
  competitorName: string,
  competitorDomain: string | null
): T[] {
  return headlines.filter((h) => !isOwnPublisher(h.source, competitorName, competitorDomain) || KEEP_PATTERN.test(h.title));
}
