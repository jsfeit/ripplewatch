-- One free trial per person, ever.
--
-- A trial gives a new Ripplewatch Connect account a small one-time wallet credit with no card. The wallet ledger is
-- already idempotent per account, but that only stops one account from being credited twice; it cannot stop the same
-- person opening a second account. This table is the once-only guard: one row per normalized email address (lowercase,
-- plus-tags removed, Gmail dots removed), claimed with a plain insert so two simultaneous requests cannot both win.
--
-- Rows are never deleted when an account is deleted, on purpose: deleting and re-signing up must not mint a new trial.
-- account_id is kept for reference only, so it carries no foreign key.
create table if not exists connect_trials (
  email_key text primary key,
  account_id uuid not null,
  credit_micros bigint not null check (credit_micros > 0),
  granted_at timestamptz not null default now()
);

create index if not exists connect_trials_account_idx on connect_trials (account_id);

-- Only the server (service role) reads or writes this table.
alter table connect_trials enable row level security;
