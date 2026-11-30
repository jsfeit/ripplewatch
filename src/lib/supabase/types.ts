// Hand-written to match supabase/migrations/0001_init.sql. If the schema
// changes, update this alongside the migration — there's no live project to
// generate it from yet (`supabase gen types typescript` once one exists).

export type Tier = "plus" | "connect";
export type AccountStatus = "active" | "hold" | "cancelled";
export type SignalType = "pricing" | "job_posting" | "review" | "news" | "funding" | "seo" | "product_change";
export type SeoTrafficTrend = "up" | "down" | "flat" | "unknown";
export type RelevanceLevel = "High" | "Medium" | "Low";
export type SignalSentimentValue = "positive" | "negative" | "neutral";
export type SignalSource = "manual" | "pipeline" | "backfill";
export type IntegrationProvider = "slack" | "email" | "hubspot" | "salesforce" | "intercom" | "gong" | "zoom";
export type ProfileRole = "member" | "admin";
export type BillingModel = "subscription" | "per_seat" | "usage_based" | "custom" | "unknown";
export type SuggestedCompetitorStatus = "pending" | "dismissed" | "added";
export type WinLossOutcome = "won" | "lost" | "churned";
export type FeedbackOrigin = "manual" | "csv_import";
export type CustomerFeedbackStatus = "new" | "considering" | "planned" | "shipped" | "declined";

export type PricingTier = {
  name: string;
  price: number | null;
  price_period: string | null; // e.g. "mo", "seat/mo", "yr"
  features: string[];
};

export type WinLossTrendRelatedSignal = {
  signalId: string;
  relationNote: string;
};

export type IndustryTrendCategory = "Buyer behavior" | "Competitive landscape" | "Technology" | "Market conditions";

export type IndustryTrendItem = {
  category: IndustryTrendCategory;
  title: string;
  description: string;
  relatedCompetitors: string[];
  source: { name: string; url: string } | null;
};

export type MarketMaturity = "emerging" | "growing" | "mature" | "consolidating";
export type MarketGrowthDirection = "heating_up" | "steady" | "cooling";

export type MarketDynamic = {
  text: string;
  source: { name: string; url: string } | null;
};

export interface Database {
  public: {
    Tables: {
      leads: {
        Row: {
          id: string;
          email: string;
          company_name: string | null;
          utm_source: string | null;
          utm_medium: string | null;
          utm_campaign: string | null;
          capture_point: string | null;
          metadata: Record<string, unknown> | null;
          drip_email_1_sent_at: string | null;
          drip_email_2_sent_at: string | null;
          drip_email_3_sent_at: string | null;
          drip_email_4_sent_at: string | null;
          drip_email_5_sent_at: string | null;
          drip_email_6_sent_at: string | null;
          drip_paused_at: string | null;
          unsubscribed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          company_name?: string | null;
          utm_source?: string | null;
          utm_medium?: string | null;
          utm_campaign?: string | null;
          capture_point?: string | null;
          metadata?: Record<string, unknown> | null;
          drip_email_1_sent_at?: string | null;
          drip_email_2_sent_at?: string | null;
          drip_email_3_sent_at?: string | null;
          drip_email_4_sent_at?: string | null;
          drip_email_5_sent_at?: string | null;
          drip_email_6_sent_at?: string | null;
          drip_paused_at?: string | null;
          unsubscribed_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["leads"]["Insert"]>;
        Relationships: [];
      };
      accounts: {
        Row: {
          id: string;
          name: string;
          positioning: string | null;
          icp: string | null;
          has_sales_crm: boolean;
          has_plg: boolean;
          lost_deal_notes: string | null;
          won_deal_notes: string | null;
          churn_notes: string | null;
          tier: Tier;
          status: AccountStatus;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          subscription_status: string | null;
          canceled_at: string | null;
          retention_notice_sent_at: string | null;
          contact_email: string | null;
          created_by: string | null;
          payment_reminder_1_sent_at: string | null;
          payment_reminder_2_sent_at: string | null;
          cost_alert_sent_month: string | null;
          company_research: string | null;
          company_research_updated_at: string | null;
          weekly_verdict: string | null;
          weekly_verdict_generated_at: string | null;
          trends_digest: string | null;
          trends_digest_generated_at: string | null;
          timezone: string;
          slack_digest_day: number;
          slack_digest_hour: number;
          slack_digest_sent_at: string | null;
          referral_code: string | null;
          referred_by_account_id: string | null;
          referral_reward_coupon_id: string | null;
          demo_mode: boolean;
          mcp_last_connected_at: string | null;
          connect_get_started_dismissed_at: string | null;
          website: string | null;
          sells_to: "business" | "consumer" | "both" | null;
          company_overview: string | null;
          industry_benchmark: Record<string, unknown> | null;
          industry_benchmark_updated_at: string | null;
          onboarding_email_day2_sent_at: string | null;
          onboarding_email_day7_sent_at: string | null;
          onboarding_emails_unsubscribed_at: string | null;
          connect_daily_alert_enabled: boolean;
          connect_monthly_recap_enabled: boolean;
          connect_monthly_recap_sent_at: string | null;
          connect_email_with_slack: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          positioning?: string | null;
          icp?: string | null;
          has_sales_crm?: boolean;
          has_plg?: boolean;
          lost_deal_notes?: string | null;
          won_deal_notes?: string | null;
          churn_notes?: string | null;
          tier?: Tier;
          status?: AccountStatus;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          subscription_status?: string | null;
          canceled_at?: string | null;
          retention_notice_sent_at?: string | null;
          contact_email?: string | null;
          created_by?: string | null;
          payment_reminder_1_sent_at?: string | null;
          payment_reminder_2_sent_at?: string | null;
          cost_alert_sent_month?: string | null;
          company_research?: string | null;
          company_research_updated_at?: string | null;
          weekly_verdict?: string | null;
          weekly_verdict_generated_at?: string | null;
          trends_digest?: string | null;
          trends_digest_generated_at?: string | null;
          timezone?: string;
          slack_digest_day?: number;
          slack_digest_hour?: number;
          slack_digest_sent_at?: string | null;
          referral_code?: string | null;
          referred_by_account_id?: string | null;
          referral_reward_coupon_id?: string | null;
          demo_mode?: boolean;
          mcp_last_connected_at?: string | null;
          connect_get_started_dismissed_at?: string | null;
          website?: string | null;
          sells_to?: "business" | "consumer" | "both" | null;
          company_overview?: string | null;
          industry_benchmark?: Record<string, unknown> | null;
          industry_benchmark_updated_at?: string | null;
          onboarding_email_day2_sent_at?: string | null;
          onboarding_email_day7_sent_at?: string | null;
          onboarding_emails_unsubscribed_at?: string | null;
          connect_daily_alert_enabled?: boolean;
          connect_monthly_recap_enabled?: boolean;
          connect_monthly_recap_sent_at?: string | null;
          connect_email_with_slack?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["accounts"]["Insert"]>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          account_id: string | null;
          role: ProfileRole;
          has_seen_product_tour: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          account_id?: string | null;
          role?: ProfileRole;
          has_seen_product_tour?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      competitors: {
        Row: {
          id: string;
          account_id: string;
          name: string;
          domain: string | null;
          category: string | null;
          pricing_url: string | null;
          careers_url: string | null;
          pricing_fetch_failures: number;
          pricing_last_failed_at: string | null;
          careers_fetch_failures: number;
          careers_last_failed_at: string | null;
          github_repo: string | null;
          g2_url: string | null;
          capterra_url: string | null;
          sells_to: "business" | "consumer" | "both" | null;
          appstore_id: string | null;
          trustpilot_url: string | null;
          fact_sheet_why_we_win: string | null;
          fact_sheet_why_we_lose: string | null;
          fact_sheet_generated_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          name: string;
          domain?: string | null;
          category?: string | null;
          pricing_url?: string | null;
          careers_url?: string | null;
          pricing_fetch_failures?: number;
          pricing_last_failed_at?: string | null;
          careers_fetch_failures?: number;
          careers_last_failed_at?: string | null;
          github_repo?: string | null;
          g2_url?: string | null;
          capterra_url?: string | null;
          sells_to?: "business" | "consumer" | "both" | null;
          appstore_id?: string | null;
          trustpilot_url?: string | null;
          fact_sheet_why_we_win?: string | null;
          fact_sheet_why_we_lose?: string | null;
          fact_sheet_generated_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["competitors"]["Insert"]>;
        Relationships: [];
      };
      competitor_win_loss: {
        Row: {
          id: string;
          account_id: string;
          // Nullable: most losses and nearly all B2C churn never name who
          // the customer picked instead — see 0061_win_loss_unattributed_and_churn.
          competitor_id: string | null;
          outcome: WinLossOutcome;
          reason: string | null;
          created_by: string | null;
          created_at: string;
          // The deal's own close date (created_at is only when it was logged). Read
          // coalesce(closed_on, created_at) via dealDate() in deal-ingest.
          closed_on: string | null;
          amount: number | null;
          deal_ref: string | null;
          deal_name: string | null;
          owner: string | null;
          segment: string | null;
          source: string;
          import_id: string | null;
          raw: Record<string, unknown> | null;
          reason_themes: string[];
          reason_detail: string | null;
          competitor_raw: string | null;
        };
        Insert: {
          id?: string;
          account_id: string;
          competitor_id?: string | null;
          outcome: WinLossOutcome;
          reason?: string | null;
          created_by?: string | null;
          created_at?: string;
          closed_on?: string | null;
          amount?: number | null;
          deal_ref?: string | null;
          deal_name?: string | null;
          owner?: string | null;
          segment?: string | null;
          source?: string;
          import_id?: string | null;
          raw?: Record<string, unknown> | null;
          reason_themes?: string[];
          reason_detail?: string | null;
          competitor_raw?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["competitor_win_loss"]["Insert"]>;
        Relationships: [];
      };
      customer_metrics: {
        Row: {
          id: string;
          account_id: string;
          segment: "business" | "consumer";
          period_start: string;
          customers_start: number | null;
          new_customers: number | null;
          cancelled_customers: number | null;
          customers_end: number | null;
          revenue: number | null;
          churn_pct: number | null;
          source: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          segment?: "business" | "consumer";
          period_start: string;
          customers_start?: number | null;
          new_customers?: number | null;
          cancelled_customers?: number | null;
          customers_end?: number | null;
          revenue?: number | null;
          churn_pct?: number | null;
          source?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["customer_metrics"]["Insert"]>;
        Relationships: [];
      };
      account_data_points: {
        Row: {
          id: string;
          account_id: string;
          metric: string;
          label: string | null;
          unit: string | null;
          value: number;
          period_start: string;
          period_days: number;
          segment: string;
          competitor_id: string | null;
          higher_is: "better" | "worse" | "neutral";
          source: string;
          note: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          metric: string;
          label?: string | null;
          unit?: string | null;
          value: number;
          period_start: string;
          period_days?: number;
          segment?: string;
          competitor_id?: string | null;
          higher_is?: "better" | "worse" | "neutral";
          source?: string;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["account_data_points"]["Insert"]>;
        Relationships: [];
      };
      win_loss_imports: {
        Row: {
          id: string;
          account_id: string;
          source: string;
          filename: string | null;
          row_count: number;
          imported_count: number;
          mapping: Record<string, unknown> | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          source: string;
          filename?: string | null;
          row_count?: number;
          imported_count?: number;
          mapping?: Record<string, unknown> | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["win_loss_imports"]["Insert"]>;
        Relationships: [];
      };
      context_notes: {
        Row: {
          id: string;
          account_id: string;
          body: string;
          kind: "roadmap" | "pricing" | "customer" | "sales" | "market" | "other";
          status: "idea" | "planned" | "in_progress" | "shipped" | null;
          product_areas: string[];
          themes: string[];
          effective_on: string;
          expected_on: string | null;
          source: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          body: string;
          kind?: "roadmap" | "pricing" | "customer" | "sales" | "market" | "other";
          status?: "idea" | "planned" | "in_progress" | "shipped" | null;
          product_areas?: string[];
          themes?: string[];
          effective_on?: string;
          expected_on?: string | null;
          source?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["context_notes"]["Insert"]>;
        Relationships: [];
      };
      deal_impact_briefs: {
        Row: {
          id: string;
          account_id: string;
          findings: unknown;
          coverage: unknown;
          input_hash: string;
          generated_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          findings?: unknown;
          coverage?: unknown;
          input_hash: string;
          generated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["deal_impact_briefs"]["Insert"]>;
        Relationships: [];
      };
      live_reads: {
        Row: {
          id: string;
          created_at: string;
          company_name: string | null;
          positioning: string | null;
          icp: string | null;
          competitor_domain: string;
          competitor_name: string | null;
          confidence: "evidence" | "thin" | null;
          evidence: string[];
          read: Record<string, unknown> | null;
          account_id: string | null;
          utm_source: string | null;
          utm_medium: string | null;
          utm_campaign: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          company_name?: string | null;
          positioning?: string | null;
          icp?: string | null;
          competitor_domain: string;
          competitor_name?: string | null;
          confidence?: "evidence" | "thin" | null;
          evidence?: string[];
          read?: Record<string, unknown> | null;
          account_id?: string | null;
          utm_source?: string | null;
          utm_medium?: string | null;
          utm_campaign?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["live_reads"]["Insert"]>;
        Relationships: [];
      };
      mcp_connections: {
        Row: {
          id: string;
          account_id: string;
          client_id: string;
          client_name: string | null;
          redirect_host: string | null;
          assistant: string;
          first_connected_at: string;
          last_seen_at: string | null;
          request_count: number;
        };
        Insert: {
          id?: string;
          account_id: string;
          client_id: string;
          client_name?: string | null;
          redirect_host?: string | null;
          assistant?: string;
          first_connected_at?: string;
          last_seen_at?: string | null;
          request_count?: number;
        };
        Update: Partial<Database["public"]["Tables"]["mcp_connections"]["Insert"]>;
        Relationships: [];
      };
      audit_log: {
        Row: {
          id: string;
          account_id: string;
          created_at: string;
          actor_type: "user" | "assistant" | "system";
          actor_id: string | null;
          actor_label: string | null;
          action: string;
          target: string | null;
          detail: Record<string, unknown> | null;
          ip: string | null;
        };
        Insert: {
          id?: string;
          account_id: string;
          created_at?: string;
          actor_type: "user" | "assistant" | "system";
          actor_id?: string | null;
          actor_label?: string | null;
          action: string;
          target?: string | null;
          detail?: Record<string, unknown> | null;
          ip?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["audit_log"]["Insert"]>;
        Relationships: [];
      };
      snapshot_cache: {
        Row: {
          domain: string;
          result: Record<string, unknown>;
          fetched_at: string;
        };
        Insert: {
          domain: string;
          result: Record<string, unknown>;
          fetched_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["snapshot_cache"]["Insert"]>;
        Relationships: [];
      };
      contact_messages: {
        Row: {
          id: string;
          created_at: string;
          topic: string;
          name: string;
          email: string;
          company: string | null;
          message: string | null;
          emailed: boolean;
        };
        Insert: {
          id?: string;
          created_at?: string;
          topic: string;
          name: string;
          email: string;
          company?: string | null;
          message?: string | null;
          emailed?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["contact_messages"]["Insert"]>;
        Relationships: [];
      };
      call_mentions: {
        Row: {
          id: string;
          account_id: string;
          competitor_id: string;
          quote: string;
          occurred_on: string;
          source: string;
          dedupe_key: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          competitor_id: string;
          quote: string;
          occurred_on?: string;
          source?: string;
          dedupe_key: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["call_mentions"]["Insert"]>;
        Relationships: [];
      };
      account_customer_feedback: {
        Row: {
          id: string;
          account_id: string;
          summary: string;
          // Optional — present for a scored NPS-style response, null for a
          // plain ask/feature-request. Nothing else about the row's shape
          // depends on whether this is set.
          score: number | null;
          source: string | null;
          respondent: string | null;
          status: CustomerFeedbackStatus;
          feedback_date: string;
          origin: FeedbackOrigin;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          summary: string;
          score?: number | null;
          source?: string | null;
          respondent?: string | null;
          status?: CustomerFeedbackStatus;
          feedback_date?: string;
          origin?: FeedbackOrigin;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["account_customer_feedback"]["Insert"]>;
        Relationships: [];
      };
      win_loss_trends: {
        Row: {
          id: string;
          account_id: string;
          theme: string;
          summary: string;
          won_count: number;
          lost_count: number;
          example_reasons: string[];
          related_signals: WinLossTrendRelatedSignal[];
          generated_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          theme: string;
          summary: string;
          won_count?: number;
          lost_count?: number;
          example_reasons?: string[];
          related_signals?: WinLossTrendRelatedSignal[];
          generated_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["win_loss_trends"]["Insert"]>;
        Relationships: [];
      };
      industry_trends: {
        Row: {
          id: string;
          account_id: string;
          trends: IndustryTrendItem[];
          generated_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          trends?: IndustryTrendItem[];
          generated_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["industry_trends"]["Insert"]>;
        Relationships: [];
      };
      market_profile: {
        Row: {
          id: string;
          account_id: string;
          market_name: string;
          market_description: string;
          maturity: MarketMaturity;
          growth_direction: MarketGrowthDirection;
          growth_reason: string;
          dynamics: MarketDynamic[];
          product_summary: string;
          generated_at: string;
          user_edited_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          market_name: string;
          market_description: string;
          maturity: MarketMaturity;
          growth_direction: MarketGrowthDirection;
          growth_reason: string;
          dynamics?: MarketDynamic[];
          product_summary: string;
          generated_at?: string;
          user_edited_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["market_profile"]["Insert"]>;
        Relationships: [];
      };
      crawl_runs: {
        Row: {
          id: string;
          account_id: string;
          total_jobs: number;
          created_at: string;
          scored_at: string | null;
        };
        Insert: {
          id?: string;
          account_id: string;
          total_jobs: number;
          created_at?: string;
          scored_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["crawl_runs"]["Insert"]>;
        Relationships: [];
      };
      crawl_jobs: {
        Row: {
          id: string;
          run_id: string;
          account_id: string;
          competitor_id: string;
          status: "pending" | "running" | "done" | "error";
          error: string | null;
          created_at: string;
          started_at: string | null;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          run_id: string;
          account_id: string;
          competitor_id: string;
          status?: "pending" | "running" | "done" | "error";
          error?: string | null;
          created_at?: string;
          started_at?: string | null;
          completed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["crawl_jobs"]["Insert"]>;
        Relationships: [];
      };
      api_keys: {
        Row: {
          id: string;
          account_id: string;
          name: string;
          key_hash: string;
          key_prefix: string;
          created_by: string | null;
          last_used_at: string | null;
          revoked_at: string | null;
          rate_limit_window_started_at: string | null;
          rate_limit_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          name?: string;
          key_hash: string;
          key_prefix: string;
          created_by?: string | null;
          last_used_at?: string | null;
          revoked_at?: string | null;
          rate_limit_window_started_at?: string | null;
          rate_limit_count?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["api_keys"]["Insert"]>;
        Relationships: [];
      };
      suggested_competitors: {
        Row: {
          id: string;
          account_id: string;
          name: string;
          domain: string | null;
          category: string | null;
          reasoning: string | null;
          status: SuggestedCompetitorStatus;
          discovered_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          name: string;
          domain?: string | null;
          category?: string | null;
          reasoning?: string | null;
          status?: SuggestedCompetitorStatus;
          discovered_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["suggested_competitors"]["Insert"]>;
        Relationships: [];
      };
      signals: {
        Row: {
          id: string;
          competitor_id: string;
          type: SignalType;
          sentiment: SignalSentimentValue | null;
          title: string;
          summary: string | null;
          url: string | null;
          occurred_on: string;
          scored: boolean;
          relevance_level: RelevanceLevel | null;
          relevance_score: number | null;
          relevance_reasoning: string | null;
          scoring_version: string | null;
          source: SignalSource;
          slack_sent_at: string | null;
          email_digest_sent_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          type: SignalType;
          sentiment?: SignalSentimentValue | null;
          title: string;
          summary?: string | null;
          url?: string | null;
          occurred_on?: string;
          scored?: boolean;
          relevance_level?: RelevanceLevel | null;
          relevance_score?: number | null;
          relevance_reasoning?: string | null;
          scoring_version?: string | null;
          source?: SignalSource;
          slack_sent_at?: string | null;
          email_digest_sent_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["signals"]["Insert"]>;
        Relationships: [];
      };
      integrations: {
        Row: {
          id: string;
          account_id: string;
          provider: IntegrationProvider;
          connected: boolean;
          connected_at: string | null;
          credentials: Record<string, unknown> | null;
          external_account_id: string | null;
        };
        Insert: {
          id?: string;
          account_id: string;
          provider: IntegrationProvider;
          connected?: boolean;
          connected_at?: string | null;
          credentials?: Record<string, unknown> | null;
          external_account_id?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["integrations"]["Insert"]>;
        Relationships: [];
      };
      page_snapshots: {
        Row: {
          id: string;
          competitor_id: string;
          kind: "pricing" | "jobs" | "producthunt" | "websearch" | "homepage" | "changelog" | "blog";
          content_hash: string;
          raw_text: string | null;
          // Only set for changelog/blog kinds — the homepage link they were
          // discovered at, cached so most weeks skip re-scanning the
          // homepage. Null for pricing/jobs/homepage (URL is derived from
          // the competitor's own pricing_url/careers_url/domain instead).
          source_url: string | null;
          captured_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          kind: "pricing" | "jobs" | "producthunt" | "websearch" | "homepage" | "changelog" | "blog";
          content_hash: string;
          raw_text?: string | null;
          source_url?: string | null;
          captured_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["page_snapshots"]["Insert"]>;
        Relationships: [];
      };
      competitor_screenshots: {
        Row: {
          id: string;
          competitor_id: string;
          storage_path: string;
          captured_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          storage_path: string;
          captured_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["competitor_screenshots"]["Insert"]>;
        Relationships: [];
      };
      competitor_seo: {
        Row: {
          id: string;
          competitor_id: string;
          organic_traffic_estimate: number | null;
          traffic_trend: SeoTrafficTrend | null;
          top_keywords: string[];
          note: string | null;
          last_checked_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          organic_traffic_estimate?: number | null;
          traffic_trend?: SeoTrafficTrend | null;
          top_keywords?: string[];
          note?: string | null;
          last_checked_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["competitor_seo"]["Insert"]>;
        Relationships: [];
      };
      competitor_hiring: {
        Row: {
          id: string;
          competitor_id: string;
          open_role_count: number;
          department_breakdown: Record<string, number>;
          source: string | null;
          last_checked_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          open_role_count: number;
          department_breakdown?: Record<string, number>;
          source?: string | null;
          last_checked_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["competitor_hiring"]["Insert"]>;
        Relationships: [];
      };
      competitor_reviews: {
        Row: {
          id: string;
          competitor_id: string;
          g2_rating: number | null;
          g2_review_count: number | null;
          capterra_rating: number | null;
          capterra_review_count: number | null;
          appstore_rating: number | null;
          appstore_review_count: number | null;
          trustpilot_rating: number | null;
          trustpilot_review_count: number | null;
          last_checked_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          g2_rating?: number | null;
          g2_review_count?: number | null;
          capterra_rating?: number | null;
          capterra_review_count?: number | null;
          appstore_rating?: number | null;
          appstore_review_count?: number | null;
          trustpilot_rating?: number | null;
          trustpilot_review_count?: number | null;
          last_checked_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["competitor_reviews"]["Insert"]>;
        Relationships: [];
      };
      competitor_ads: {
        Row: {
          id: string;
          competitor_id: string;
          active_ad_count: number;
          last_checked_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          active_ad_count: number;
          last_checked_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["competitor_ads"]["Insert"]>;
        Relationships: [];
      };
      competitor_buzz: {
        Row: {
          id: string;
          competitor_id: string;
          mention_count_30d: number;
          sentiment_summary: string | null;
          last_checked_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          mention_count_30d: number;
          sentiment_summary?: string | null;
          last_checked_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["competitor_buzz"]["Insert"]>;
        Relationships: [];
      };
      user_activity: {
        Row: {
          id: number;
          user_id: string;
          account_id: string | null;
          kind: "login" | "view";
          path: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          account_id?: string | null;
          kind: "login" | "view";
          path?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["user_activity"]["Insert"]>;
        Relationships: [];
      };
      manual_followups: {
        Row: {
          id: string;
          kind: "snapshot" | "competitor";
          status: "pending" | "resolved" | "dismissed";
          domain: string;
          reason: string | null;
          requester_email: string | null;
          lead_id: string | null;
          account_id: string | null;
          competitor_id: string | null;
          competitor_name: string | null;
          draft: Record<string, unknown> | null;
          resolution: Record<string, unknown> | null;
          created_at: string;
          resolved_at: string | null;
        };
        Insert: {
          id?: string;
          kind: "snapshot" | "competitor";
          status?: "pending" | "resolved" | "dismissed";
          domain: string;
          reason?: string | null;
          requester_email?: string | null;
          lead_id?: string | null;
          account_id?: string | null;
          competitor_id?: string | null;
          competitor_name?: string | null;
          draft?: Record<string, unknown> | null;
          resolution?: Record<string, unknown> | null;
          created_at?: string;
          resolved_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["manual_followups"]["Insert"]>;
        Relationships: [];
      };
      competitor_state_history: {
        Row: {
          id: string;
          competitor_id: string;
          metric:
            | "open_role_count"
            | "lowest_price"
            | "github_commit_velocity"
            | "review_rating"
            | "ad_count"
            | "buzz_mentions"
            | "call_mention_count";
          value: number;
          recorded_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          metric:
            | "open_role_count"
            | "lowest_price"
            | "github_commit_velocity"
            | "review_rating"
            | "ad_count"
            | "buzz_mentions"
            | "call_mention_count";
          value: number;
          recorded_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["competitor_state_history"]["Insert"]>;
        Relationships: [];
      };
      competitor_pricing: {
        Row: {
          id: string;
          competitor_id: string;
          billing_model: BillingModel;
          publicly_priced: boolean;
          note: string | null;
          tiers: PricingTier[];
          last_checked_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          billing_model?: BillingModel;
          publicly_priced?: boolean;
          note?: string | null;
          tiers?: PricingTier[];
          last_checked_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["competitor_pricing"]["Insert"]>;
        Relationships: [];
      };
      account_documents: {
        Row: {
          id: string;
          account_id: string | null;
          uploaded_by: string;
          file_name: string;
          storage_path: string;
          size_bytes: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id?: string | null;
          uploaded_by: string;
          file_name: string;
          storage_path: string;
          size_bytes?: number | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["account_documents"]["Insert"]>;
        Relationships: [];
      };
      invites: {
        Row: {
          id: string;
          account_id: string;
          email: string;
          role: ProfileRole;
          token: string;
          invited_by: string | null;
          accepted_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          email: string;
          role?: ProfileRole;
          token?: string;
          invited_by?: string | null;
          accepted_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["invites"]["Insert"]>;
        Relationships: [];
      };
      career_applications: {
        Row: {
          id: string;
          name: string;
          email: string;
          job_title: string;
          resume_file_name: string;
          resume_storage_path: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          job_title: string;
          resume_file_name: string;
          resume_storage_path: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["career_applications"]["Insert"]>;
        Relationships: [];
      };
      referrals: {
        Row: {
          id: string;
          referrer_account_id: string;
          referred_account_id: string;
          referred_at: string;
          qualified_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          referrer_account_id: string;
          referred_account_id: string;
          referred_at?: string;
          qualified_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["referrals"]["Insert"]>;
        Relationships: [];
      };
      affiliate_applications: {
        Row: {
          id: string;
          name: string;
          email: string;
          why_good_fit: string;
          channels: string;
          status: "pending" | "contacted" | "approved" | "rejected";
          // Which landing page the application came from — /affiliates
          // (general) or /creators (newsletter/YouTube/X creator pitch).
          // Same table, same downstream process either way.
          program: "affiliate" | "creator";
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          why_good_fit: string;
          channels: string;
          status?: "pending" | "contacted" | "approved" | "rejected";
          program?: "affiliate" | "creator";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["affiliate_applications"]["Insert"]>;
        Relationships: [];
      };
      feedback_submissions: {
        Row: {
          id: string;
          account_id: string | null;
          submitted_by: string | null;
          submitted_by_email: string | null;
          category: "bug" | "idea" | "general";
          message: string;
          page_path: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id?: string | null;
          submitted_by?: string | null;
          submitted_by_email?: string | null;
          category?: "bug" | "idea" | "general";
          message: string;
          page_path?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["feedback_submissions"]["Insert"]>;
        Relationships: [];
      };
      email_campaigns: {
        Row: {
          id: string;
          name: string;
          segment: string;
          subject: string;
          body: string;
          sent_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          segment: string;
          subject: string;
          body: string;
          sent_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["email_campaigns"]["Insert"]>;
        Relationships: [];
      };
      email_campaign_recipients: {
        Row: {
          id: string;
          campaign_id: string;
          email: string;
          resend_message_id: string | null;
          sent_at: string;
        };
        Insert: {
          id?: string;
          campaign_id: string;
          email: string;
          resend_message_id?: string | null;
          sent_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["email_campaign_recipients"]["Insert"]>;
        Relationships: [];
      };
      system_health: {
        Row: {
          id: string;
          last_status: "up" | "down";
          updated_at: string;
        };
        Insert: {
          id: string;
          last_status: "up" | "down";
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["system_health"]["Insert"]>;
        Relationships: [];
      };
      connect_wallets: {
        Row: {
          account_id: string;
          balance_micros: number;
          auto_reload_enabled: boolean;
          reload_amount_cents: number;
          reload_threshold_cents: number;
          reload_failed_at: string | null;
          reload_started_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          account_id: string;
          balance_micros?: number;
          auto_reload_enabled?: boolean;
          reload_amount_cents?: number;
          reload_threshold_cents?: number;
          reload_failed_at?: string | null;
          reload_started_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["connect_wallets"]["Insert"]>;
        Relationships: [];
      };
      connect_trials: {
        Row: {
          email_key: string;
          account_id: string;
          credit_micros: number;
          granted_at: string;
        };
        Insert: {
          email_key: string;
          account_id: string;
          credit_micros: number;
          granted_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["connect_trials"]["Insert"]>;
        Relationships: [];
      };
      connect_wallet_ledger: {
        Row: {
          id: string;
          account_id: string;
          kind: "funding" | "usage" | "refund" | "adjustment";
          amount_micros: number;
          balance_after_micros: number;
          ref: string;
          description: string | null;
          meta: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          kind: "funding" | "usage" | "refund" | "adjustment";
          amount_micros: number;
          balance_after_micros: number;
          ref: string;
          description?: string | null;
          meta?: Record<string, unknown> | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["connect_wallet_ledger"]["Insert"]>;
        Relationships: [];
      };
      llm_usage: {
        Row: {
          id: string;
          account_id: string | null;
          function_name: string;
          model: string;
          input_tokens: number;
          output_tokens: number;
          cache_creation_tokens: number;
          cache_read_tokens: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id?: string | null;
          function_name: string;
          model: string;
          input_tokens?: number;
          output_tokens?: number;
          cache_creation_tokens?: number;
          cache_read_tokens?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["llm_usage"]["Insert"]>;
        Relationships: [];
      };
      system_alerts: {
        Row: {
          key: string;
          last_sent_at: string;
        };
        Insert: {
          key: string;
          last_sent_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["system_alerts"]["Insert"]>;
        Relationships: [];
      };
      admin_impersonation_log: {
        Row: {
          id: string;
          admin_id: string;
          admin_email: string;
          target_account_id: string;
          target_account_name: string | null;
          started_at: string;
          ended_at: string | null;
        };
        Insert: {
          id?: string;
          admin_id: string;
          admin_email: string;
          target_account_id: string;
          target_account_name?: string | null;
          started_at?: string;
          ended_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["admin_impersonation_log"]["Insert"]>;
        Relationships: [];
      };
      blog_posts: {
        Row: {
          id: string;
          slug: string;
          title: string;
          description: string;
          published_at: string;
          body: unknown;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          description: string;
          published_at?: string;
          body: unknown;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["blog_posts"]["Insert"]>;
        Relationships: [];
      };
      promo_campaigns: {
        Row: {
          id: string;
          active: boolean;
          percent_off: number;
          duration_months: number;
          code: string;
          banner_text: string;
          link_url: string;
          stripe_coupon_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          active?: boolean;
          percent_off: number;
          duration_months: number;
          code: string;
          banner_text: string;
          link_url?: string;
          stripe_coupon_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["promo_campaigns"]["Insert"]>;
        Relationships: [];
      };
      signal_eval_labels: {
        Row: {
          signal_id: string;
          label: "correct" | "incorrect";
          note: string | null;
          labeled_by: string | null;
          created_at: string;
        };
        Insert: {
          signal_id: string;
          label: "correct" | "incorrect";
          note?: string | null;
          labeled_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["signal_eval_labels"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      mcp_connection_touch: {
        Args: { p_account_id: string; p_client_id: string };
        Returns: undefined;
      };
      claim_crawl_jobs: {
        Args: { batch_size: number };
        Returns: Database["public"]["Tables"]["crawl_jobs"]["Row"][];
      };
      connect_wallet_claim_reload: {
        Args: { p_account_id: string };
        Returns: boolean;
      };
      connect_wallet_apply: {
        Args: {
          p_account_id: string;
          p_amount_micros: number;
          p_kind: string;
          p_ref: string;
          p_description?: string | null;
          p_meta?: Record<string, unknown> | null;
          p_allow_negative?: boolean;
        };
        Returns: { applied: boolean; balance_micros: number }[];
      };
    };
  };
}
