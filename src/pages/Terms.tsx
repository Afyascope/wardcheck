import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { useSeo } from "@/hooks/use-seo";

export default function Terms() {
  useSeo({
    title: "Terms of use | WardCheck",
    description:
      "The terms governing use of WardCheck's healthcare workplace transparency platform and public facility register.",
    path: "/terms",
  });

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-sage/40">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Terms of use" }]} />
            <p className="text-sm font-semibold text-forest">Terms</p>
            <h1 className="display-lg mt-3 text-ink">Terms of use.</h1>
            <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-soft">
              These terms apply when you access the WardCheck platform, facility register
              or reporting tools.
            </p>
          </div>
        </section>

        <div className="editorial-container py-10 lg:py-14">
          <div className="prose-wardcheck">
            <h2>Use of the platform</h2>
            <p>
              WardCheck is a transparency tool for healthcare workers. You agree to use the
              platform professionally and to submit reports only from genuine, first-hand
              experience.
            </p>

            <h2>Report counts</h2>
            <p>
              Report counts represent aggregated, moderated submissions. They are not
              findings of misconduct, regulatory action or legal liability. WardCheck does
              not determine employment compliance.
            </p>

            <h2>Facility rights</h2>
            <p>
              Registered health facilities may request a review or correction of
              information they believe to be inaccurate. WardCheck reserves the right to
              moderate, approve or reject reports in line with its verification standards.
            </p>

            <h2>Editorial content</h2>
            <p>
              Editorial content is provided for information and professional context. It
              does not replace legal, financial or clinical advice. Sources are linked
              where available.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about these terms can be sent to{" "}
              <a href="mailto:support@wardcheck.co.ke">support@wardcheck.co.ke</a>.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
