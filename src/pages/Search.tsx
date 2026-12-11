import { useEffect, useMemo } from "react";
import { trackEvent } from "@/lib/analytics";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { SearchBox } from "@/components/SearchBox";
import { useSearchHospitals } from "@/hooks/api-client";
import { useSearch, Link, Redirect } from "wouter";
import { FullPageLoader } from "@/components/ui/loaders";
import { Building2, Search as SearchIcon } from "lucide-react";
import { useSeo } from "@/hooks/use-seo";
import { formatReportCount, getReportBadgeClasses } from "@/lib/utils";

function SearchContent({ q }: { q: string }) {
  const { data: hospitals, isLoading } = useSearchHospitals(
    { q, limit: 50 },
    {
      query: {
        enabled: !!q,
        queryKey: ["search-hospitals-page", q],
      },
    },
  );

  const results = useMemo(() => hospitals ?? [], [hospitals]);

  useSeo({
    title: q ? `"${q}" — Search healthcare facilities | WardCheck` : "Search healthcare facilities | WardCheck",
    description:
      "Search Kenya's registered healthcare facilities by name, county or level. Find workplace transparency data before choosing your next employer.",
    path: "/search",
    robots: "noindex,follow",
  });

  useEffect(() => {
    if (!q || isLoading || !hospitals) return;
    trackEvent("facility_searched", {
      search_term: q,
      results_count: hospitals.length,
      has_results: hospitals.length > 0,
    });
  }, [q, hospitals, isLoading]);

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-ward-blue-soft">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Facilities", href: "/facilities" }, { name: "Search" }]} />
            <p className="text-sm font-semibold text-ward-blue">Facility register</p>
            <h1 className="display-lg mt-3 max-w-3xl text-ink">Search healthcare facilities.</h1>
            <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-soft">
              Find a registered facility, then review its aggregated workplace record before
              your next career decision.
            </p>
            <div className="mt-6 max-w-3xl">
              <SearchBox />
            </div>
          </div>
        </section>

        <div className="editorial-container py-8 lg:py-10">
          {!q ? (
            <div className="border-y border-rule py-12">
              <p className="font-serif text-2xl text-ink">Start with a facility name or county.</p>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-soft">
                You can also browse the full register, or review facilities that already have
                published workplace reports.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/facilities" className="btn-ward">
                  All facilities
                </Link>
                <Link href="/reported-facilities" className="btn-outline-ink">
                  Facilities with reports
                </Link>
              </div>
            </div>
          ) : isLoading ? (
            <FullPageLoader />
          ) : results.length > 0 ? (
            <div>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-2">
                <h2 className="font-serif text-2xl font-medium text-ink">
                  {results.length} result{results.length === 1 ? "" : "s"} for "{q}"
                </h2>
                <p className="text-xs text-slate-soft">Moderated workplace reports only</p>
              </div>
              <ul className="divide-y divide-rule border-b border-rule">
                {results.map((facility) => (
                  <li key={facility.id}>
                    <Link
                      href={`/facility/${facility.slug}`}
                      className="group flex flex-col gap-3 py-4 transition-colors hover:bg-sage/40 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Building2 aria-hidden="true" className="h-4 w-4 shrink-0 text-ward-blue" />
                          <h3 className="font-serif text-xl font-medium text-ink group-hover:text-forest">
                            {facility.facilityName}
                          </h3>
                        </div>
                        <p className="mt-1 text-xs text-slate-soft">
                          {facility.county} County, {facility.ownership}, {facility.level}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={getReportBadgeClasses(facility.reportsReceived)}>
                          {formatReportCount(facility.reportsReceived)}
                        </span>
                        <span className="text-sm font-semibold text-forest group-hover:underline">
                          View record
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="border-y border-rule py-12">
              <SearchIcon aria-hidden="true" className="mb-3 h-8 w-8 text-slate-soft" />
              <h2 className="font-serif text-2xl text-ink">No facilities found for "{q}"</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-soft">
                Check the spelling, try a county name, or browse the full register.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/facilities" className="btn-ward">
                  Browse all facilities
                </Link>
                <Link href="/contact" className="btn-outline-ink">
                  Request a correction
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export default function Search() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const q = searchParams.get("q") || "";
  const filter = searchParams.get("filter") || "";
  const sort = searchParams.get("sort") || "";

  if (filter === "reported") {
    return <Redirect to="/reported-facilities" />;
  }
  if (filter === "no-reports") {
    return <Redirect to="/no-reports" />;
  }
  if (sort === "recent-reports") {
    return <Redirect to="/reports" />;
  }

  return <SearchContent q={q} />;
}
