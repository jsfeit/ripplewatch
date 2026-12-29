import { LegalDoc } from "@/components/marketing/legal-doc";
import { SubprocessorTable, CORE_SUBPROCESSORS, OPTIONAL_SUBPROCESSORS } from "@/components/marketing/subprocessor-table";

const description = "The terms that govern your use of ripplewatch.ai and the Ripplewatch application.";

export const metadata = {
  title: "Terms of Service",
  description,
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms of Service | Ripplewatch", description, images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title: "Terms of Service | Ripplewatch", description, images: ["/opengraph-image"] },
};

export default function TermsPage() {
  return (
    <LegalDoc title="Terms of Service" updated="December 29, 2026">
      <p className="text-muted-foreground">
        These terms govern your use of ripplewatch.ai and the Ripplewatch application (&ldquo;Ripplewatch,&rdquo; &ldquo;we,&rdquo;
        &ldquo;us&rdquo;). By creating an account or using the service, you agree to them. If you are agreeing on
        behalf of a company, you are confirming you have the authority to do so.
      </p>

      <section>
        <h2>1. The service</h2>
        <p>
          Ripplewatch monitors competitors you choose to track and uses AI to score how relevant each
          signal is to your business, based on context you provide (your positioning, ICP, and reasons
          deals were lost or customers churned). Some signals may also draw on data from integrations you
          connect yourself, such as Slack, HubSpot, Gong, or Zoom.
        </p>
      </section>

      <section>
        <h2>2. Accounts</h2>
        <p>
          You&apos;re responsible for keeping your account credentials secure and for all activity under your
          account. You agree to provide accurate information when you sign up and to keep it up to date.
        </p>
      </section>

      <section>
        <h2>3. Subscriptions, billing, and cancellation</h2>
        <p>
          Paid plans are billed through Stripe according to the plan and billing period you select at
          checkout. Subscriptions renew automatically each billing period unless canceled.
        </p>
        <ul>
          <li>
              Within 30 days of a charge you can ask us to refund the platform fee and any unused balance; just email
              us. Balance already used is not refundable.
            </li>
          <li>
            After that 30-day window, you can cancel at any time. Cancellation stops future billing, but
            takes effect at the end of your current billing period; we do not issue partial refunds for
            time remaining in a period you have already paid for.
          </li>
        </ul>
        <p>
          <strong>Billing.</strong> Ripplewatch is billed as a monthly platform fee plus usage drawn from a prepaid
          balance that you fund. The platform fee is refundable on request within 30 days of the charge. Usage that has
          already been drawn from your balance is not refundable; unused balance is refundable on request within 30 days of
          the payment that funded it. Usage stops when your balance reaches zero, and you are never billed for usage on
          credit.
        </p>
        <p>We may change our pricing going forward; we will give you notice before any change affects your active subscription.</p>
      </section>

      <section>
        <h2 id="referral-program">4. Referral program</h2>
        <p>
          Customers on a paid plan can generate a referral link from Settings. If someone signs up through
          your link, they get 2 months free applied automatically at checkout. You get 2 months free of
          your own once the account you referred has been an active, paying customer for 60 consecutive
          days, not immediately at signup. Multiple successful referrals stack. Referral credit is applied
          as a discount on your own subscription; it has no cash value, can&apos;t be redeemed or transferred,
          and expires if your subscription ends before it&apos;s used.
        </p>
        <p>
          We may decline or reverse a referral reward if we reasonably believe it resulted from
          self-referral, a fake or duplicate account, or any other attempt to abuse the program, and we may
          modify, pause, or end the referral program at any time; doing so won&apos;t affect referral credit
          already applied to your account.
        </p>
      </section>

      <section>
        <h2>5. Acceptable use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Use Ripplewatch for any unlawful purpose, or in a way that violates a third party&apos;s rights.</li>
          <li>Attempt to reverse-engineer, resell, or provide unauthorized third-party access to the service.</li>
          <li>Send abnormally high automated traffic to our public or authenticated endpoints in a way that degrades the service for others.</li>
          <li>Use the service to collect or process data on competitors in a manner that violates applicable law.</li>
        </ul>
      </section>

      <section>
        <h2>6. AI-generated content</h2>
        <p>
          Relevance scores, reasoning, summaries, competitor suggestions, and answers from the Ask feature
          are generated automatically by AI models. They&apos;re intended to help you prioritize your attention,
          not as a substitute for your own judgment. This output can be incomplete, outdated, or simply
          wrong, and it is not legal, financial, or professional advice. You&apos;re responsible for
          independently verifying anything material before acting on it.
        </p>
      </section>

      <section>
        <h2>7. Third-party integrations</h2>
        <p>
          If you connect Slack, HubSpot, Gong, Zoom, or any other third-party service, your use of that
          service remains subject to its own terms. We are not responsible for the availability, accuracy,
          or conduct of third-party services.
        </p>
      </section>

      <section>
        <h2 id="subprocessors">8. Subprocessors</h2>
        <p>
          We use a small number of third-party service providers (&ldquo;subprocessors&rdquo;) to run
          Ripplewatch. Each one only processes the data described below, only for the purpose listed: see
          our <a href="/privacy">Privacy Policy</a> for the full picture of what we collect and why.
        </p>
        <p className="mt-4"><strong>Core infrastructure</strong>: used to run Ripplewatch for every customer.</p>
        <SubprocessorTable rows={CORE_SUBPROCESSORS} />
        <p className="mt-4"><strong>Optional integrations</strong>: only process your data if you choose to connect them in Settings.</p>
        <SubprocessorTable rows={OPTIONAL_SUBPROCESSORS} />
        <p className="mt-4">
          If we add or remove a subprocessor, we&apos;ll update this section and notify customers on paid
          plans by email in advance where practical. If your company requires a signed Data Processing
          Addendum (DPA) as part of your procurement or security review, email{" "}
          <a href="mailto:hello@ripplewatch.ai">hello@ripplewatch.ai</a> and we&apos;ll get one to you.
        </p>
      </section>

      <section>
        <h2>9. Intellectual property</h2>
        <p>
          We own Ripplewatch&apos;s software, design, and branding. You own the business information you input
          into the product (your positioning, ICP, notes, and uploaded documents), and you grant us a
          license to use it solely to provide and improve the service for you.
        </p>
      </section>

      <section>
        <h2>10. Termination</h2>
        <p>
          You can cancel your account at any time. We may suspend or terminate your access if you violate
          these terms, and we will make a reasonable effort to notify you first except where immediate
          suspension is warranted (for example, to protect the security of the service).
        </p>
      </section>

      <section>
        <h2>11. Disclaimer of warranties</h2>
        <p>
          Ripplewatch is provided &ldquo;as is&rdquo; without warranties of any kind, express or implied, including
          any warranty of merchantability, fitness for a particular purpose, or uninterrupted or
          error-free operation.
        </p>
      </section>

      <section>
        <h2>12. Limitation of liability</h2>
        <p>
          To the fullest extent permitted by law, Ripplewatch will not be liable for any indirect, incidental,
          or consequential damages, and our total liability for any claim relating to the service is
          limited to the amount you paid us in the 12 months before the claim arose.
        </p>
      </section>

      <section>
        <h2>13. Governing law</h2>
        <p>
          These terms are governed by the laws of the State of Delaware, USA, without regard to conflict-of-law
          principles. Any disputes will be resolved in the state or federal courts located in Delaware.
        </p>
      </section>

      <section>
        <h2>14. Changes to these terms</h2>
        <p>
          We may update these terms from time to time. If we make material changes, we will update the date
          above and notify you by email or an in-app notice. Continued use of Ripplewatch after a change
          takes effect means you accept the updated terms.
        </p>
      </section>

      <section>
        <h2>15. Contact us</h2>
        <p>
          Questions about these terms? Reach us at{" "}
          <a href="mailto:hello@ripplewatch.ai">hello@ripplewatch.ai</a>.
        </p>
      </section>
    </LegalDoc>
  );
}
