import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { useSeo } from "@/hooks/use-seo";

export default function Contact() {
  useSeo({
    title: "Contact WardCheck | Support and corrections",
    description:
      "Contact WardCheck for support, editorial tips, or facility correction requests. Email support@wardcheck.co.ke.",
    path: "/contact",
  });

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-sage/40">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Contact" }]} />
            <p className="text-sm font-semibold text-forest">Contact</p>
            <h1 className="display-lg mt-3 max-w-3xl text-ink">
              Reach the WardCheck desk.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-soft">
              Questions, feedback, correction requests and editorial tips all reach the
              same support inbox.
            </p>
          </div>
        </section>

        <div className="editorial-container py-10 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="border-y border-ink py-6">
                <p className="text-xs font-semibold text-slate-soft">Email support</p>
                <a
                  href="mailto:support@wardcheck.co.ke"
                  className="mt-2 block font-serif text-3xl font-medium text-ink hover:text-forest hover:underline sm:text-4xl"
                >
                  support@wardcheck.co.ke
                </a>
                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-soft">
                  For facility correction requests, include the facility name, county and
                  the information you believe should be reviewed.
                </p>
              </div>

              <div className="prose-wardcheck mt-8">
                <h2>Correction requests</h2>
                <p>
                  Registered health facilities may ask us to review registration details
                  or displayed information. Verified corrections are reflected where
                  appropriate. WardCheck does not remove aggregated report counts solely
                  because a facility disagrees with them.
                </p>

                <h2>Editorial tips</h2>
                <p>
                  If you have a story about healthcare work, pay, staffing or policy, send
                  a short summary and any public sources. Opinion pitches should include a
                  one-paragraph outline and your professional background.
                </p>
              </div>
            </div>

            <aside className="lg:col-span-5 lg:border-l lg:border-rule lg:pl-8">
              <div className="border-t border-forest pt-4">
                <h2 className="font-serif text-2xl text-ink">Before you write</h2>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-soft">
                  <li>Check the facility record and reports directory first.</li>
                  <li>Include links to public sources for factual corrections.</li>
                  <li>Do not send confidential patient information.</li>
                </ul>
              </div>

              <div className="mt-8 flex flex-col gap-2 border-t border-rule pt-4">
                <Link href="/search" className="text-sm font-semibold text-forest hover:underline">
                  Search facilities
                </Link>
                <Link href="/report" className="text-sm font-semibold text-signal hover:underline">
                  Report a facility
                </Link>
                <Link href="/about" className="text-sm font-semibold text-forest hover:underline">
                  How WardCheck works
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
