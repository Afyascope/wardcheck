import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { useGetHospitalBySlug, getGetHospitalBySlugQueryKey } from "@/hooks/api-client";
import { useParams, Link } from "wouter";
import { FullPageLoader } from "@/components/ui/loaders";
import { Building2, Flag, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import {
  useSeo,
  ORGANIZATION_SCHEMA,
  createBreadcrumbSchema,
  SITE_URL,
} from "@/hooks/use-seo";

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-rule py-2.5 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="text-xs text-slate-soft">{label}</dt>
      <dd className="text-sm font-medium text-ink sm:text-right">{value || "Not listed"}</dd>
    </div>
  );
}

export default function Facility() {
  const params = useParams();
  const slug = params.slug ?? "";
  const { data: facility, isLoading, error } = useGetHospitalBySlug(slug, {
    query: { enabled: !!slug, queryKey: getGetHospitalBySlugQueryKey(slug) },
  });

  useEffect(() => {
    if (!facility) return;
    trackEvent("facility_viewed", {
      facility_id: facility.id,
      facility_name: facility.facilityName,
      county: facility.county,
      ownership: facility.ownership,
      level: facility.level,
      reports_received: facility.reportsReceived,
    });
  }, [facility]);

  const facilityJsonLd = facility
    ? {
        "@type": "MedicalOrganization",
        name: facility.facilityName,
        address: {
          "@type": "PostalAddress",
          addressRegion: facility.county,
          addressCountry: "KE",
        },
        url: `${SITE_URL}/facility/${slug}`,
        ...(facility.reportsReceived > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingCount: facility.reportsReceived,
                bestRating: 1,
                worstRating: 1,
                ratingValue: 1,
                description: "Workplace reports received",
              },
            }
          : {}),
      }
    : null;

  const breadcrumbJsonLd = facility
    ? createBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Facilities", path: "/facilities" },
        { name: facility.facilityName, path: `/facility/${slug}` },
      ])
    : null;

  const jsonLd = [ORGANIZATION_SCHEMA, breadcrumbJsonLd, facilityJsonLd].filter(
    Boolean,
  ) as Record<string, unknown>[];

  useSeo({
    title: facility
      ? `${facility.facilityName} workplace reports | WardCheck`
      : "Facility record | WardCheck",
    description: facility
      ? `Workplace report count, common concerns, location, ownership and registration details for ${facility.facilityName} in ${facility.county} County, Kenya.`
      : "Facility workplace transparency data on WardCheck.",
    path: `/facility/${slug}`,
    canonicalUrl: `${SITE_URL}/facility/${slug}`,
    type: "article",
    jsonLd,
  });

  const lastUpdated = facility?.lastUpdated ?? facility?.createdAt;

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-sage/40">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Facilities", href: "/facilities" },
                { name: facility?.facilityName ?? "Facility" },
              ]}
            />

            {isLoading ? (
              <FullPageLoader />
            ) : error || !facility ? (
              <div className="border-t-2 border-forest pt-5">
                <p className="text-sm font-semibold text-forest">Facility register</p>
                <h1 className="mt-2 font-serif text-4xl font-medium text-ink">
                  Facility not found
                </h1>
                <p className="mt-3 max-w-xl text-base leading-7 text-slate-soft">
                  We could not load this facility record. Search the register for the
                  facility name or browse all registered facilities.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/search" className="btn-ward">
                    Search facilities
                  </Link>
                  <Link href="/facilities" className="btn-outline-ink">
                    All facilities
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-8">
                  <div className="flex items-center gap-2 text-sm font-semibold text-forest">
                    <Building2 aria-hidden="true" className="h-4 w-4" />
                    Facility record
                  </div>
                  <h1 className="display-lg mt-3 text-ink">{facility.facilityName}</h1>
                  <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-soft">
                    <span className="font-semibold text-ink">{facility.county} County</span>
                    <span>{facility.ownership}</span>
                    <span>{facility.level}</span>
                  </p>
                </div>
                <div className="lg:col-span-4 lg:text-right">
                  <Link
                    href={`/report?hospitalId=${facility.id}`}
                    className="btn-signal inline-flex"
                  >
                    <Flag aria-hidden="true" className="h-4 w-4" />
                    Report this facility
                  </Link>
                  <p className="mt-2 text-xs text-slate-soft">
                    Anonymous and moderated. Takes less than two minutes.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {facility && !isLoading && !error && (
          <div className="editorial-container py-8 lg:py-12">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-8">
                <section aria-labelledby="reports-heading" className="border-y border-ink py-6">
                  <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
                    <div>
                      <p
                        id="reports-heading"
                        className="font-serif text-6xl font-medium leading-none tracking-[-0.04em] text-ink tabular-nums sm:text-7xl"
                      >
                        {facility.reportsReceived.toLocaleString()}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-slate-soft">
                        Approved workplace report{facility.reportsReceived === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div className="border-t border-rule pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                      <p className="text-xs font-semibold text-slate-soft">Most common concern</p>
                      {facility.mostCommonConcern ? (
                        <p className="mt-1 font-serif text-2xl leading-snug text-signal">
                          {facility.mostCommonConcern}
                        </p>
                      ) : facility.reportsReceived > 0 ? (
                        <p className="mt-1 text-sm leading-6 text-slate-soft">
                          No common workplace concern has reached the reporting threshold
                          needed to surface a pattern.
                        </p>
                      ) : (
                        <p className="mt-1 text-sm leading-6 text-forest">
                          No workplace reports have been submitted for this facility.
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                <section aria-labelledby="meaning-heading" className="mt-8">
                  <h2 id="meaning-heading" className="font-serif text-2xl font-medium text-ink">
                    What this record means
                  </h2>
                  <div className="mt-4 grid gap-5 sm:grid-cols-3">
                    <div className="border-t border-forest pt-3">
                      <p className="text-sm font-semibold text-ink">Facility identity</p>
                      <p className="mt-1.5 text-sm leading-6 text-slate-soft">
                        Name, ownership, level, county and registration details come from
                        the KMPDC public register.
                      </p>
                    </div>
                    <div className="border-t border-forest pt-3">
                      <p className="text-sm font-semibold text-ink">Moderated reports</p>
                      <p className="mt-1.5 text-sm leading-6 text-slate-soft">
                        Reports are submitted by healthcare workers and reviewed before
                        they contribute to the public count.
                      </p>
                    </div>
                    <div className="border-t border-forest pt-3">
                      <p className="text-sm font-semibold text-ink">Aggregates only</p>
                      <p className="mt-1.5 text-sm leading-6 text-slate-soft">
                        WardCheck does not publish comments, reporter identities or
                        individual allegations.
                      </p>
                    </div>
                  </div>
                </section>

                <section aria-labelledby="concern-note" className="mt-8 border border-rule bg-sage/40 px-5 py-5">
                  <div className="flex items-start gap-3">
                    <ShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                    <div>
                      <h2 id="concern-note" className="text-sm font-semibold text-ink">
                        A report count is context, not a finding.
                      </h2>
                      <p className="mt-1.5 text-sm leading-6 text-slate-soft">
                        Report counts and concern summaries do not constitute proof of
                        misconduct, regulatory action or legal liability. They are intended
                        to support your own checks before accepting a role.
                      </p>
                      <Link href="/about" className="mt-3 inline-block text-sm font-semibold text-forest hover:underline">
                        Read the reporting policy
                      </Link>
                    </div>
                  </div>
                </section>
              </div>

              <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
                <section aria-labelledby="registration-heading">
                  <h2 id="registration-heading" className="font-serif text-2xl font-medium text-ink">
                    Registration
                  </h2>
                  <dl className="mt-3 border-t border-rule">
                    <DetailRow label="County" value={facility.county} />
                    <DetailRow label="Sub-county" value={facility.subCounty} />
                    <DetailRow label="Ward" value={facility.ward} />
                    <DetailRow label="Ownership" value={facility.ownership} />
                    <DetailRow label="Level" value={facility.level} />
                    <DetailRow
                      label="KMPDC registration"
                      value={facility.kmpdcRegistrationNumber ?? facility.registrationNumber}
                    />
                    <DetailRow
                      label="Record updated"
                      value={lastUpdated ? format(new Date(lastUpdated), "MMMM d, yyyy") : null}
                    />
                  </dl>
                </section>

                <section className="mt-8 border-t border-signal/30 pt-4">
                  <h2 className="font-serif text-xl text-ink">Worked at this facility?</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-soft">
                    Add a moderated workplace report. Your name and email are not published.
                  </p>
                  <Link
                    href={`/report?hospitalId=${facility.id}`}
                    className="btn-signal mt-4 w-full"
                  >
                    <Flag aria-hidden="true" className="h-4 w-4" />
                    Report this facility
                  </Link>
                </section>

                <section className="mt-8 border-t border-rule pt-4">
                  <h2 className="font-serif text-xl text-ink">More facility data</h2>
                  <div className="mt-3 flex flex-col gap-2">
                    <Link href="/reported-facilities" className="text-sm font-semibold text-forest hover:underline">
                      Facilities with reports
                    </Link>
                    <Link href="/reports" className="text-sm font-semibold text-forest hover:underline">
                      Reports directory
                    </Link>
                    <Link href="/facilities" className="text-sm font-semibold text-forest hover:underline">
                      All registered facilities
                    </Link>
                    <Link href="/contact" className="text-sm font-semibold text-forest hover:underline">
                      Request a correction
                    </Link>
                  </div>
                </section>
              </aside>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
