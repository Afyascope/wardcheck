import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { useSeo } from "@/hooks/use-seo";

export default function Privacy() {
  useSeo({
    title: "Privacy policy | WardCheck",
    description:
      "How WardCheck collects, uses and protects information submitted through its healthcare workplace transparency platform.",
    path: "/privacy",
  });

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-sage/40">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Privacy policy" }]} />
            <p className="text-sm font-semibold text-forest">Privacy</p>
            <h1 className="display-lg mt-3 text-ink">Privacy policy.</h1>
            <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-soft">
              Your privacy is central to how WardCheck works. This policy explains what we
              collect and what we publish.
            </p>
          </div>
        </section>

        <div className="editorial-container py-10 lg:py-14">
          <div className="prose-wardcheck">
            <h2>Information we collect</h2>
            <p>
              When you submit a workplace report, we collect structured data about the
              issue: job category, employment year, reason and facility. An email address
              is optional and is used only for internal verification and duplicate
              prevention.
            </p>

            <h2>What is published</h2>
            <p>
              We publish aggregated report counts and common workplace concern categories
              where reporting thresholds are met. Your name, email address, free-text
              evidence and reporter identity are never published.
            </p>

            <h2>Data protection</h2>
            <p>
              Access to personal or identifying information is restricted to the
              moderation team and is never shared with the facilities being reported.
            </p>

            <h2>Newsletter</h2>
            <p>
              Newsletter subscriptions are currently handled by email. We use the address
              you send only to manage that request. You can ask us to remove it at any
              time by writing to{" "}
              <a href="mailto:support@wardcheck.co.ke">support@wardcheck.co.ke</a>.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about this policy can be sent to{" "}
              <a href="mailto:support@wardcheck.co.ke">support@wardcheck.co.ke</a>.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
