import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { useCmsGuides } from "@/hooks/useCms";
import { useSeo, ORGANIZATION_SCHEMA, createBreadcrumbSchema } from "@/hooks/use-seo";
import { getCmsImageUrl } from "@/lib/cms";
import { estimateReadingTime } from "@/lib/editorial";
import { GUIDE_KINDS } from "@/lib/guides";

export default function GuidesOverview() {
  const salary = useCmsGuides("salary", 3);
  const career = useCmsGuides("career", 3);
  const workplace = useCmsGuides("workplace", 3);

  const kindQueries = { salary, career, workplace };
  const anyLoading = GUIDE_KINDS.some((guide) => kindQueries[guide.kind].isLoading);
  const anyError = GUIDE_KINDS.some((guide) => kindQueries[guide.kind].isError);

  useSeo({
    title: "Guides | WardCheck",
    description:
      "Salary guides, career guides and workplace guides for healthcare professionals in Kenya.",
    path: "/guides",
    keywords: "healthcare career guides, salary guides Kenya, workplace guides",
    jsonLd: [
      ORGANIZATION_SCHEMA,
      createBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides" },
      ]),
    ],
  });

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-sage/40">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Guides" }]} />
            <p className="text-sm font-semibold text-forest">Practical guidance</p>
            <h1 className="display-lg mt-3 max-w-3xl text-ink">
              Guides for a clearer career in healthcare.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-soft">
              Salary expectations, contract checks and workplace questions for healthcare
              professionals in Kenya.
            </p>
          </div>
        </section>

        <section className="editorial-container py-10 lg:py-14">
          {anyLoading ? (
            <div className="border-y border-rule py-16 text-center">
              <p className="font-serif text-2xl text-ink">Loading guides</p>
            </div>
          ) : anyError ? (
            <div className="border-y border-rule py-12">
              <h2 className="font-serif text-3xl text-ink">Guides are temporarily unavailable</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-soft">
                The WardCheck content desk could not be reached. Facility data and reporting
                remain available.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/facilities" className="btn-ward">
                  Browse facilities
                </Link>
                <Link href="/news" className="btn-outline-ink">
                  Read news
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {GUIDE_KINDS.map((guide) => {
                const data = kindQueries[guide.kind].data ?? [];
                return (
                  <section key={guide.kind} aria-labelledby={`guide-${guide.kind}`}>
                    <div className="mb-5 flex flex-col gap-2 border-b border-ink pb-3 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h2 id={`guide-${guide.kind}`} className="font-serif text-3xl font-medium tracking-[-0.025em] text-ink">
                          {guide.title}
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-slate-soft">{guide.description}</p>
                      </div>
                      <Link
                        href={`/guides/${guide.kind}`}
                        className="shrink-0 text-sm font-semibold text-forest hover:underline"
                      >
                        View all
                      </Link>
                    </div>

                    {data.length > 0 ? (
                      <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                        {data.map((item) => (
                          <ArticleCard
                            key={item.slug}
                            title={item.title}
                            slug={item.slug}
                            excerpt={item.excerpt}
                            category={guide.label}
                            categoryHref={`/guides/${guide.kind}`}
                            publishedAt={item.publishedAt}
                            author={item.author?.name ?? null}
                            readingTime={estimateReadingTime(item.content)}
                            imageUrl={getCmsImageUrl(item.featuredImage, "medium")}
                            href={`/guides/${guide.kind}/${item.slug}`}
                            ctaLabel={guide.ctaLabel}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="border-t border-rule py-6 text-sm text-slate-soft">
                        No {guide.label.toLowerCase()} published yet. Check back soon.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
