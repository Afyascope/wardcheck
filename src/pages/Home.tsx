import { Link } from "wouter";
import { Flag, Search } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { SectionHeading } from "@/components/editorial/SectionHeading";
import { FeaturedStory } from "@/components/editorial/FeaturedStory";
import { SecondaryStory } from "@/components/editorial/SecondaryStory";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { NewsletterSection } from "@/components/editorial/NewsletterSection";
import { SearchBox } from "@/components/SearchBox";
import { useGetNationalStats } from "@/hooks/api-client";
import { useCmsArticles, useCmsGuides } from "@/hooks/useCms";
import { useSeo, ORGANIZATION_SCHEMA, WEBSITE_SCHEMA } from "@/hooks/use-seo";
import { getCmsImageUrl } from "@/lib/cms";
import { estimateReadingTime } from "@/lib/editorial";
import { formatReportCount, getReportBadgeClasses } from "@/lib/utils";
import type { CmsArticle, CmsContentBase, CmsGuideKind } from "@/types/cms";

const categoryHref = (slug?: string | null) => (slug ? `/category/${slug}` : "/news");

function articleImage(article: CmsContentBase, size: "medium" | "large" = "medium") {
  return getCmsImageUrl(article.featuredImage, size);
}

const guideMeta: Record<CmsGuideKind, { label: string; href: string }> = {
  salary: { label: "Salary guides", href: "/guides/salary" },
  career: { label: "Career guides", href: "/guides/career" },
  workplace: { label: "Workplace guides", href: "/guides/workplace" },
};

export default function Home() {
  const { data: stats } = useGetNationalStats();
  const { data: articles } = useCmsArticles(16);
  const salaryGuides = useCmsGuides("salary", 2);
  const careerGuides = useCmsGuides("career", 2);
  const workplaceGuides = useCmsGuides("workplace", 2);

  const storyList = articles ?? [];
  const leadStory = storyList[0];
  const briefStories = storyList.slice(1, 4);
  const latestStories = storyList.slice(1, 7);
  const withoutLead = storyList.filter((article) => article.slug !== leadStory?.slug);

  const workforceStories = withoutLead.filter((article) =>
    ["workplace", "clinical-officers", "healthcare-careers"].includes(
      article.category?.slug ?? "",
    ),
  );
  const policyStories = withoutLead.filter((article) => {
    const category = article.category?.slug ?? "";
    if (["health-financing-policy", "clinical-practice", "research", "policy"].includes(category)) {
      return true;
    }
    const haystack = `${article.title} ${article.excerpt ?? ""} ${(article.tags ?? [])
      .map((tag) => tag.name)
      .join(" ")}`;
    return /\b(shif|policy|financing|insurance|regulation|ministry)\b/i.test(haystack);
  });

  const workplaceGuide = workplaceGuides.data?.[0];
  const workforceLead: CmsContentBase | undefined = workforceStories[0] ?? workplaceGuide;
  const workforceLeadIsGuide = !workforceStories[0] && Boolean(workplaceGuide);
  const workforceList = [
    ...workforceStories.slice(1).map((item) => ({ item, guide: false as const })),
    ...(workplaceGuides.data ?? []).slice(1).map((item) => ({ item, guide: true as const })),
  ].slice(0, 4);

  const researchLead = policyStories[0];
  const researchSecond = policyStories[1];

  const coverage =
    stats && stats.registeredFacilities > 0
      ? ((stats.facilitiesWithReports / stats.registeredFacilities) * 100).toFixed(1)
      : null;

  const latestGuides = [
    ...(salaryGuides.data ?? []).slice(0, 1).map((guide) => ({ guide, kind: "salary" as const })),
    ...(careerGuides.data ?? []).slice(0, 1).map((guide) => ({ guide, kind: "career" as const })),
    ...(workplaceGuides.data ?? []).slice(0, 1).map((guide) => ({
      guide,
      kind: "workplace" as const,
    })),
  ];

  useSeo({
    title: "WardCheck | Healthcare workforce intelligence for Kenya and Africa",
    description:
      "Facility records, workplace reports, salary evidence and healthcare policy analysis for professionals in Kenya and Africa. Know your next employer.",
    path: "/",
    keywords:
      "Kenya healthcare jobs, hospital workplace reports, healthcare workforce Kenya, salary benchmarks Kenya, health policy Kenya",
    jsonLd: [ORGANIZATION_SCHEMA, WEBSITE_SCHEMA],
  });

  return (
    <AppLayout>
      <div className="flex-1">
        <section aria-labelledby="lead-heading" className="border-b border-rule">
          <div className="editorial-container py-7 lg:py-10">
            <div className="mb-4 flex items-center justify-between border-b border-rule pb-2">
              <h2 id="lead-heading" className="text-xs font-semibold text-slate-soft">
                Top story
              </h2>
              <p className="text-xs text-slate-soft">Kenya and Africa</p>
            </div>

            <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-8">
                {leadStory ? (
                  <FeaturedStory
                    title={leadStory.title}
                    href={`/blog/${leadStory.slug}`}
                    excerpt={leadStory.excerpt}
                    category={leadStory.category?.name ?? null}
                    categoryHref={categoryHref(leadStory.category?.slug)}
                    publishedAt={leadStory.publishedAt}
                    author={leadStory.author?.name ?? null}
                    readingTime={estimateReadingTime(leadStory.content)}
                    imageUrl={articleImage(leadStory, "large")}
                    imageAlt={leadStory.featuredImage?.alternativeText ?? null}
                  />
                ) : (
                  <div className="border-t border-forest pt-6">
                    <p className="meta font-semibold text-forest">The WardCheck desk</p>
                    <h1 className="display-xl mt-3 text-ink">
                      Workplace intelligence for healthcare professionals in Kenya.
                    </h1>
                    <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-soft">
                      Search registered facilities, examine aggregated workplace reports,
                      and follow the salary, policy and clinical stories shaping the health
                      workforce.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link href="/search" className="btn-ward">
                        <Search aria-hidden="true" className="h-4 w-4" />
                        Search facilities
                      </Link>
                      <Link href="/report" className="btn-signal">
                        <Flag aria-hidden="true" className="h-4 w-4" />
                        Report a facility
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
                <div className="mb-3 flex items-end justify-between border-b border-ink pb-2">
                  <h2 className="font-serif text-2xl font-medium tracking-[-0.02em] text-ink">
                    The brief
                  </h2>
                  <Link href="/news" className="text-xs font-semibold text-forest hover:underline">
                    All news
                  </Link>
                </div>

                {briefStories.length > 0 ? (
                  <div>
                    {briefStories.map((article) => (
                      <SecondaryStory
                        key={article.slug}
                        title={article.title}
                        href={`/blog/${article.slug}`}
                        category={article.category?.name ?? null}
                        categoryHref={categoryHref(article.category?.slug)}
                        publishedAt={article.publishedAt}
                        readingTime={estimateReadingTime(article.content)}
                        imageUrl={articleImage(article)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="border-b border-rule py-5">
                    <p className="text-sm leading-6 text-slate-soft">
                      New editorial reporting is being prepared. In the meantime, the
                      facility register and workplace data are live.
                    </p>
                    <Link href="/facilities" className="mt-3 inline-block text-sm font-semibold text-forest hover:underline">
                      Browse registered facilities
                    </Link>
                  </div>
                )}

                {stats?.newestFacilitiesReported?.[0] && (
                  <div className="mt-5 border-t-2 border-ward-blue pt-3">
                    <p className="text-xs font-semibold text-slate-soft">Recent workplace signal</p>
                    <Link
                      href={`/facility/${stats.newestFacilitiesReported[0].slug}`}
                      className="mt-1 block font-serif text-lg leading-tight text-ink hover:text-forest hover:underline"
                    >
                      {stats.newestFacilitiesReported[0].facilityName}
                    </Link>
                    <p className="mt-1 text-xs text-slate-soft">
                      {stats.newestFacilitiesReported[0].county} County,{" "}
                      {stats.newestFacilitiesReported[0].level}
                    </p>
                    <span className={`mt-2 ${getReportBadgeClasses(stats.newestFacilitiesReported[0].reportsReceived)}`}>
                      {formatReportCount(stats.newestFacilitiesReported[0].reportsReceived)}
                    </span>
                  </div>
                )}
              </aside>
            </div>
          </div>
        </section>

        <section aria-labelledby="latest-heading" className="editorial-container py-10 lg:py-14">
          <SectionHeading
            id="latest-heading"
            title="Latest news"
            description="Reporting and analysis for the people who keep Kenya's health system running."
            href="/news"
            action="All news"
          />

          {latestStories.length > 0 ? (
            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {latestStories.map((article) => (
                <ArticleCard
                  key={article.slug}
                  title={article.title}
                  slug={article.slug}
                  excerpt={article.excerpt}
                  category={article.category?.name ?? null}
                  categoryHref={categoryHref(article.category?.slug)}
                  publishedAt={article.publishedAt}
                  author={article.author?.name ?? null}
                  readingTime={estimateReadingTime(article.content)}
                  imageUrl={articleImage(article)}
                  href={`/blog/${article.slug}`}
                  ctaLabel="Read article"
                />
              ))}
            </div>
          ) : (
            <div className="border-y border-rule py-10 text-center">
              <p className="font-serif text-2xl text-ink">The news desk is loading.</p>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-soft">
                Editorial content is served by the WardCheck content desk. Facility data
                remains available below.
              </p>
            </div>
          )}
        </section>

        <section aria-labelledby="workforce-heading" className="border-y border-rule bg-sage/50">
          <div className="editorial-container py-10 lg:py-14">
            <SectionHeading
              id="workforce-heading"
              title="The workforce desk"
              description="Pay, contracts, staffing, retention and the working life of clinical teams."
              href="/workforce"
              action="Workforce"
            />

            {workforceLead ? (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <ArticleCard
                    title={workforceLead.title}
                    slug={workforceLead.slug}
                    excerpt={workforceLead.excerpt}
                    category={
                      workforceLeadIsGuide
                        ? "Workplace guides"
                        : (workforceLead.category?.name ?? "Workforce")
                    }
                    categoryHref={
                      workforceLeadIsGuide
                        ? "/guides/workplace"
                        : categoryHref(workforceLead.category?.slug)
                    }
                    publishedAt={workforceLead.publishedAt}
                    author={workforceLead.author?.name ?? null}
                    readingTime={estimateReadingTime(workforceLead.content)}
                    imageUrl={articleImage(workforceLead, "large")}
                    href={
                      workforceLeadIsGuide
                        ? `/guides/workplace/${workforceLead.slug}`
                        : `/blog/${workforceLead.slug}`
                    }
                    ctaLabel="Read the story"
                    featured
                    tone="plain"
                  />
                </div>

                <div className="lg:col-span-5">
                  <div className="border-t border-ink pt-3">
                    {workforceList.length > 0 ? (
                      workforceList.map(({ item, guide }) => (
                        <article key={item.slug} className="border-b border-rule py-4 last:border-b-0">
                          <div className="meta">
                            {guide
                              ? "Workplace guide"
                              : ((item as CmsArticle).category?.name ?? "Workforce")}
                          </div>
                          <h3 className="mt-1 font-serif text-xl leading-[1.16] text-ink">
                            <Link
                              href={guide ? `/guides/workplace/${item.slug}` : `/blog/${item.slug}`}
                              className="underline-offset-4 hover:underline"
                            >
                              {item.title}
                            </Link>
                          </h3>
                        </article>
                      ))
                    ) : (
                      <div className="py-4">
                        <p className="text-sm leading-6 text-slate-soft">
                          The workforce desk is collecting first-hand accounts from clinical
                          teams. Your report helps build the public record.
                        </p>
                        <Link href="/report" className="mt-3 inline-block text-sm font-semibold text-signal hover:underline">
                          Add a workplace report
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="border-t border-ink pt-5">
                <p className="max-w-2xl text-base leading-7 text-slate-soft">
                  Workforce reporting is being prepared. The facility register and national
                  workplace statistics remain live.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/facilities" className="btn-ward">
                    Browse facilities
                  </Link>
                  <Link href="/report" className="btn-outline-ink">
                    Report a facility
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="intelligence-heading" className="bg-ward-blue-soft">
          <div className="editorial-container py-10 lg:py-14">
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-ward-blue">Hospital intelligence</p>
                <h2
                  id="intelligence-heading"
                  className="mt-2 font-serif text-3xl font-medium leading-[1.06] tracking-[-0.025em] text-ink sm:text-4xl"
                >
                  Look inside a facility before you accept the job.
                </h2>
                <p className="mt-4 max-w-lg text-base leading-7 text-slate-soft">
                  Search the register, then read the aggregated workplace record. Report
                  counts are moderated; individual reports and reporter identities are not
                  published.
                </p>
                <div className="mt-6">
                  <SearchBox />
                </div>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <Link href="/reported-facilities" className="font-semibold text-ward-blue hover:underline">
                    Facilities with reports
                  </Link>
                  <Link href="/reports" className="font-semibold text-ward-blue hover:underline">
                    Reports directory
                  </Link>
                  <Link href="/facilities" className="font-semibold text-ward-blue hover:underline">
                    All facilities
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="border-t border-ward-blue/30">
                  <h3 className="py-3 text-xs font-semibold text-slate-soft">
                    Recently reported facilities
                  </h3>
                  {stats?.newestFacilitiesReported && stats.newestFacilitiesReported.length > 0 ? (
                    <ul className="divide-y divide-ward-blue/15">
                      {stats.newestFacilitiesReported.slice(0, 5).map((facility) => (
                        <li key={facility.id}>
                          <Link
                            href={`/facility/${facility.slug}`}
                            className="group flex items-center justify-between gap-4 py-3.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-serif text-lg font-medium text-ink group-hover:text-ward-blue">
                                {facility.facilityName}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-soft">
                                {facility.county} County, {facility.level}
                              </p>
                            </div>
                            <span className={getReportBadgeClasses(facility.reportsReceived)}>
                              {formatReportCount(facility.reportsReceived)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="border-t border-rule py-6 text-sm text-slate-soft">
                      No recently reported facilities are available right now.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="national-statistics"
          aria-labelledby="national-heading"
          className="border-b border-rule"
        >
          <div className="editorial-container py-10 lg:py-14">
            <SectionHeading
              id="national-heading"
              title="The national picture"
              description="A census-style view of the registered healthcare estate and the workplace reports attached to it."
              href="/reports"
              action="Reports directory"
            />

            <dl className="grid grid-cols-2 border-y border-ink lg:grid-cols-4">
              {[
                {
                  label: "Registered facilities",
                  value: stats?.registeredFacilities,
                  href: "/facilities",
                  note: "KMPDC public register",
                },
                {
                  label: "Facilities with reports",
                  value: stats?.facilitiesWithReports,
                  href: "/reported-facilities",
                  note: "At least one approved report",
                },
                {
                  label: "Facilities with zero reports",
                  value: stats?.facilitiesWithZeroReports,
                  href: "/no-reports",
                  note: "Registered, no published report",
                },
                {
                  label: "Total reports received",
                  value: stats?.totalReports,
                  href: "/reports",
                  note: "Approved public reports",
                },
              ].map((item, index) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={[
                    "group flex flex-col justify-between px-4 py-5 transition-colors hover:bg-sage/60 sm:px-6 lg:px-7",
                    index % 2 === 1 ? "border-l border-rule" : "",
                    index > 1 ? "border-t border-rule lg:border-t-0" : "",
                    index > 0 ? "lg:border-l lg:border-rule" : "",
                  ].join(" ")}
                >
                  <dt className="min-h-10 text-sm leading-5 text-slate-soft">{item.label}</dt>
                  <dd className="mt-4 font-serif text-4xl font-medium leading-none tracking-[-0.04em] text-ink tabular-nums sm:text-5xl">
                    {item.value?.toLocaleString() ?? "—"}
                  </dd>
                  <dd className="mt-2 text-xs text-slate-soft">{item.note}</dd>
                </Link>
              ))}
            </dl>

            {stats && coverage && (
              <div className="mt-6 grid gap-4 border border-rule bg-sage/40 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-6">
                <div>
                  <p className="text-sm leading-6 text-slate-soft">
                    <span className="font-semibold text-ink">
                      {stats.facilitiesWithReports.toLocaleString()}
                    </span>{" "}
                    of {stats.registeredFacilities.toLocaleString()} registered facilities
                    have a published workplace report. Coverage is {coverage}% of the
                    register.
                  </p>
                  <div className="mt-3 h-2 w-full bg-paper" aria-hidden="true">
                    <div
                      className="h-2 bg-ward-blue"
                      style={{ width: `${Math.max(Number(coverage), 0.4)}%` }}
                    />
                  </div>
                </div>
                <Link href="/about" className="text-sm font-semibold text-forest hover:underline">
                  How the numbers work
                </Link>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="research-heading" className="editorial-container py-10 lg:py-14">
          <SectionHeading
            id="research-heading"
            title="Research and policy"
            description="Evidence, regulation and the financing decisions that shape healthcare work."
            href="/research"
            action="Research"
          />

          {researchLead ? (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ArticleCard
                  title={researchLead.title}
                  slug={researchLead.slug}
                  excerpt={researchLead.excerpt}
                  category={researchLead.category?.name ?? "Research"}
                  categoryHref={categoryHref(researchLead.category?.slug)}
                  publishedAt={researchLead.publishedAt}
                  author={researchLead.author?.name ?? null}
                  readingTime={estimateReadingTime(researchLead.content)}
                  imageUrl={articleImage(researchLead, "large")}
                  href={`/blog/${researchLead.slug}`}
                  ctaLabel="Read the analysis"
                  featured
                  tone="plain"
                />
              </div>
              <div className="lg:col-span-5">
                <div className="border-t border-forest pt-4">
                  {researchSecond ? (
                    <article className="border-b border-rule pb-5">
                      <p className="meta font-semibold text-forest">
                        {researchSecond.category?.name ?? "Research"}
                      </p>
                      <h3 className="mt-1.5 font-serif text-2xl leading-[1.12] text-ink">
                        <Link href={`/blog/${researchSecond.slug}`} className="underline-offset-4 hover:underline">
                          {researchSecond.title}
                        </Link>
                      </h3>
                      {researchSecond.excerpt && (
                        <p className="mt-2 text-sm leading-6 text-slate-soft line-clamp-3">
                          {researchSecond.excerpt}
                        </p>
                      )}
                    </article>
                  ) : null}

                  <div className="pt-5">
                    <p className="text-xs font-semibold text-slate-soft">Also in this desk</p>
                    <ul className="mt-2 space-y-2">
                      <li>
                        <Link href="/policy" className="text-sm font-semibold text-forest hover:underline">
                          Healthcare policy
                        </Link>
                      </li>
                      <li>
                        <Link href="/research" className="text-sm font-semibold text-forest hover:underline">
                          Clinical practice and evidence
                        </Link>
                      </li>
                      <li>
                        <Link href="/guides" className="text-sm font-semibold text-forest hover:underline">
                          Practical guides for healthcare workers
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 border-t border-forest pt-6 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold text-slate-soft">Policy</p>
                <p className="mt-2 font-serif text-xl leading-snug text-ink">
                  Track the financing and regulation decisions that affect clinical work.
                </p>
                <Link href="/policy" className="mt-3 inline-block text-sm font-semibold text-forest hover:underline">
                  Policy desk
                </Link>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-soft">Research</p>
                <p className="mt-2 font-serif text-xl leading-snug text-ink">
                  Evidence-led reporting on patient care, staffing and clinical practice.
                </p>
                <Link href="/research" className="mt-3 inline-block text-sm font-semibold text-forest hover:underline">
                  Research desk
                </Link>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-soft">Guides</p>
                <p className="mt-2 font-serif text-xl leading-snug text-ink">
                  Salary, contracts and workplace checks before your next career move.
                </p>
                <Link href="/guides" className="mt-3 inline-block text-sm font-semibold text-forest hover:underline">
                  Browse guides
                </Link>
              </div>
            </div>
          )}

          {latestGuides.length > 0 && (
            <div className="mt-10 border-t border-rule pt-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h3 className="font-serif text-xl text-ink">Practical guides</h3>
                <Link href="/guides" className="text-sm font-semibold text-forest hover:underline">
                  All guides
                </Link>
              </div>
              <div className="mt-4 grid gap-6 sm:grid-cols-3">
                {latestGuides.map(({ guide, kind }) => (
                  <ArticleCard
                    key={`${kind}-${guide.slug}`}
                    title={guide.title}
                    slug={guide.slug}
                    excerpt={guide.excerpt}
                    category={guideMeta[kind].label}
                    categoryHref={guideMeta[kind].href}
                    publishedAt={guide.publishedAt}
                    author={guide.author?.name ?? null}
                    readingTime={estimateReadingTime(guide.content)}
                    imageUrl={articleImage(guide)}
                    href={`/guides/${kind}/${guide.slug}`}
                    ctaLabel="Read guide"
                    tone="compact"
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        <NewsletterSection />

        <section aria-labelledby="method-heading" className="border-t border-rule bg-sage/60">
          <div className="editorial-container py-10">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 id="method-heading" className="font-serif text-2xl font-medium text-ink">
                  What the numbers mean
                </h2>
                <Link href="/about" className="mt-3 inline-block text-sm font-semibold text-forest hover:underline">
                  Read the editorial and reporting policy
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-3 lg:col-span-8">
                <div className="border-t border-forest pt-3">
                  <p className="text-sm font-semibold text-ink">Official facility records</p>
                  <p className="mt-1.5 text-sm leading-6 text-slate-soft">
                    Facility names, ownership, levels, counties and registration details
                    come from the KMPDC public register.
                  </p>
                </div>
                <div className="border-t border-forest pt-3">
                  <p className="text-sm font-semibold text-ink">Moderated reports</p>
                  <p className="mt-1.5 text-sm leading-6 text-slate-soft">
                    Workplace reports are submitted by healthcare workers and reviewed
                    before they contribute to public statistics.
                  </p>
                </div>
                <div className="border-t border-forest pt-3">
                  <p className="text-sm font-semibold text-ink">Aggregates only</p>
                  <p className="mt-1.5 text-sm leading-6 text-slate-soft">
                    We publish counts and common concern categories. We do not publish
                    comments, identities or individual allegations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
