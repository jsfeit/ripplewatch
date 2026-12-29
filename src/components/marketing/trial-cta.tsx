import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CONNECT_TRIAL_CREDIT_USD } from "@/lib/connect-pricing";

// The free-trial button for pages people land on from search, so they don't have to go by way of pricing.
export function TrialCta() {
  return (
    <div className="flex flex-col items-center gap-2">
      <Link href="/onboarding?path=connect" className={buttonVariants({ size: "lg" })}>
        Start free with ${CONNECT_TRIAL_CREDIT_USD}
        <ArrowRight className="size-4" />
      </Link>
      <p className="text-xs text-muted-foreground">No card. Ask about your competitors in Claude or ChatGPT.</p>
    </div>
  );
}
