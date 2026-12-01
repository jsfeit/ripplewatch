-- Removes the Meta Ad Library check.
--
-- It ran from October to November 7 2026, produced 24 readings, and every one was exactly 100: the cap on what the
-- API returns per search, so every competitor read as "100+ active ads" and the period-over-period change that feeds
-- Momentum was always zero. The access token has since expired and nothing else used the data.
--
-- The ad_count value is left allowed by the competitor_state_history check constraint on purpose (nothing writes it
-- any more); only the rows and the competitor_ads table go.
delete from competitor_state_history where metric = 'ad_count';
drop table if exists competitor_ads;
