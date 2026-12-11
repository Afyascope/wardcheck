import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { useSeo } from "@/hooks/use-seo";

export default function About() {
  useSeo({
    title: "About WardCheck | Healthcare workforce intelligence in Kenya",
    description:
      "WardCheck is an independent healthcare workforce intelligence platform for Kenya. Read how facility records, moderated reports and editorial coverage work.",
    path: "/about",
  });

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-sage/40">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "About" }]} />
            <p className="text-sm font-semibold text-forest">About WardCheck</p>
            <h1 className="display-lg mt-3 max-w-3xl text-ink">
              Independent healthcare workforce intelligence.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-soft">
              WardCheck helps healthcare professionals in Kenya understand a facility
              before they accept a role, and follows the workforce, pay and policy
              questions that shape clinical work.
            </p>
          </div>
        </section>

        <div className="editorial-container py-10 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="prose-wardcheck lg:col-span-8">
              <h2>What WardCheck is</h2>
              <p>
                WardCheck is a public workplace-transparency search tool designed for
                healthcare workers in Kenya. Our mission is to provide an objective,
                searchable registry that helps job seekers understand the workplace
                environment of registered health facilities.
              </p>
              <p>
                Unlike traditional review platforms, WardCheck never displays comments,
                ratings, names or subjective opinions. We record and aggregate workplace
                reports submitted by healthcare workers, and we publish common concern
                categories only where reporting thresholds are met.
              </p>

              <h2>How the facility record is built</h2>
              <p>
                Facility names, ownership, levels, counties and registration details are
                sourced from the official Kenya Medical Practitioners and Dentists Council
                (KMPDC) public register. WardCheck does not invent facility data.
              </p>

              <h2>How workplace reports work</h2>
              <p>
                Workplace reports are submitted by healthcare workers and other
                individuals. Every report is moderated before it contributes to publicly
                displayed statistics. Reporter identities, email addresses and free-text
                evidence are never published.
              </p>
              <p>
                We publish aggregated report counts and common workplace concern
                summaries. We do not publish individual allegations. A report count is
                context, not a finding of wrongdoing, regulatory action or legal
                liability.
              </p>

              <h2>Editorial standards</h2>
              <p>
                Our editorial desk covers healthcare work, pay, policy and clinical
                practice. Reporting is attributed where an author or source is available,
                dated, and linked to primary material where possible. We correct factual
                errors when they are identified.
              </p>

              <h2>Corrections and facility rights</h2>
              <p>
                Registered health facilities that believe information on the platform is
                inaccurate or outdated may request a review or correction. Verified
                corrections will be reflected on the platform where appropriate. Write to{" "}
                <a href="mailto:support@wardcheck.co.ke">support@wardcheck.co.ke</a>.
              </p>
            </div>

            <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
              <div className="border-t border-ink pt-4">
                <h2 className="font-serif text-2xl text-ink">Use the register</h2>
                <div className="mt-3 flex flex-col gap-2">
                  <Link href="/search" className="text-sm font-semibold text-forest hover:underline">
                    Search facilities
                  </Link>
                  <Link href="/reported-facilities" className="text-sm font-semibold text-forest hover:underline">
                    Facilities with reports
                  </Link>
                  <Link href="/reports" className="text-sm font-semibold text-forest hover:underline">
                    Reports directory
                  </Link>
                  <Link href="/report" className="text-sm font-semibold text-signal hover:underline">
                    Report a facility
                  </Link>
                </div>
              </div>

              <div className="mt-8 border-t border-rule pt-4">
                <h2 className="font-serif text-xl text-ink">Editorial desk</h2>
                <p className="mt-2 text-sm leading-6 text-slate-soft">
                  Tips, corrections and perspective pitches can be sent to the editorial
                  desk.
                </p>
                <a
                  href="mailto:support@wardcheck.co.ke"
                  className="mt-3 inline-block text-sm font-semibold text-forest hover:underline"
                >
                  support@wardcheck.co.ke
                </a>
              </div>

              <div className="mt-8 border-t border-rule pt-4">
                <h2 className="font-serif text-xl text-ink">Privacy and terms</h2>
                <div className="mt-3 flex flex-col gap-2">
                  <Link href="/privacy" className="text-sm font-semibold text-forest hover:underline">
                    Privacy policy
                  </Link>
                  <Link href="/terms" className="text-sm font-semibold text-forest hover:underline">
                    Terms of use
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
