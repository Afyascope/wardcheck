import { useParams, Link } from "wouter";
import { format } from "date-fns";
import { ArrowUpRight } from "lucide-react";
import { useCmsArticles, useCmsGuideBySlug, useCmsGuides } from "@/hooks/useCms";
import { useSeo, ORGANIZATION_SCHEMA, createBreadcrumbSchema, SITE_URL, withBrandTitle } from "@/hooks/use-seo";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { RichBlocks } from "@/components/editorial/RichBlocks";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { AuthorProfile } from "@/components/editorial/AuthorProfile";
import { NewsletterSection } from "@/components/editorial/NewsletterSection";
import { SocialShare } from "@/components/editorial/SocialShare";
import { FullPageLoader } from "@/components/ui/loaders";
import { NotFoundPage } from "@/components/NotFound";
import { getCmsImageUrl } from "@/lib/cms";
import { getGuideKindMeta } from "@/lib/guides";
import type { CmsSalaryGuide } from "@/types/cms";
import {
  estimateReadingTime,
  extractHeadings,
  getRelatedEditorial,
  type EditorialHeading,
} from "@/lib/editorial";

function GuideContents({ headings }: { headings: EditorialHeading[] }) {
  if (headings.length < 3) return null;
  return (
    <nav aria-label="In this guide" className="border-t border-ink pt-3">
      <p className="text-xs font-semibold text-slate-soft">In this guide</p>
      <ol className="mt-3 space-y-2">
        {headings.map((heading) => (
          <li key={heading.id} className={heading.level >= 3 ? "pl-3" : ""}>
            <a
              href={`#${heading.id}`}
              className="text-sm leading-6 text-slate-soft underline decoration-transparent underline-offset-4 hover:text-forest hover:decoration-forest/40"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function GuidePost() {
  const params = useParams();
  const type = params.type ?? "";
  const slug = params.slug ?? "";
  const meta = getGuideKindMeta(type);

  const { data: guide, isLoading, error } = useCmsGuideBySlug(meta?.kind ?? "salary", slug);
  const { data: allGuides } = useCmsGuides(meta?.kind ?? "salary", 24);
  const { data: articles } = useCmsArticles(12);

  const relatedGuides = guide ? getRelatedEditorial(guide, allGuides ?? []) : [];
  const relatedArticles = guide ? getRelatedEditorial(guide, articles ?? []) : [];

  const canonical = guide?.seo?.canonicalUrl || `${SITE_URL}/guides/${type}/${slug}`;
  const ogImage = guide
    ? getCmsImageUrl(guide.seo?.ogImage ?? guide.featuredImage, "large")
    : undefined;
  const readingTime = guide ? estimateReadingTime(guide.content) : 1;
  const headings = guide ? extractHeadings(guide.content) : [];

  const guideJsonLd = guide
    ? {
        "@type": "Article",
        headline: guide.title,
        ...(guide.excerpt ? { description: guide.excerpt } : {}),
        ...(guide.publishedAt ? { datePublished: guide.publishedAt } : {}),
        ...(guide.updatedAt ? { dateModified: guide.updatedAt } : {}),
        ...(guide.author?.name
          ? { author: { "@type": "Person", name: guide.author.name } }
          : {}),
        ...(ogImage ? { image: [ogImage] } : {}),
        timeRequired: `PT${readingTime}M`,
        mainEntityOfPage: canonical,
        publisher: {
          "@type": "Organization",
          name: "WardCheck",
          url: SITE_URL,
          logo: { "@type": "ImageObject", url: `${SITE_URL}/wardcheck-logo.png` },
        },
      }
    : null;

  const breadcrumbJsonLd = guide
    ? createBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides" },
        { name: meta?.title ?? "Guides", path: `/guides/${type}` },
        { name: guide.title, path: `/guides/${type}/${slug}` },
      ])
    : null;

  const jsonLd = [ORGANIZATION_SCHEMA, breadcrumbJsonLd, guideJsonLd].filter(
    Boolean,
  ) as Record<string, unknown>[];

  useSeo({
    title: guide
      ? withBrandTitle(guide.seo?.ogTitle ?? guide.seo?.seoTitle ?? guide.title)
      : "Guide | WardCheck",
    description: guide
      ? (guide.seo?.ogDescription ??
        guide.seo?.seoDescription ??
        guide.excerpt ??
        "Healthcare guide from WardCheck.")
      : "Healthcare guide from WardCheck.",
    path: `/guides/${type}/${slug}`,
    canonicalUrl: canonical,
    type: "article",
    robots: "index,follow",
    ogImage: ogImage ?? undefined,
    ogTitle: guide?.seo?.ogTitle ?? undefined,
    ogDescription: guide?.seo?.ogDescription ?? undefined,
    keywords: guide?.seo?.seoKeywords ?? undefined,
    jsonLd,
  });

  if (!meta) {
    return <NotFoundPage />;
  }

  if (isLoading) {
    return (
      <AppLayout>
        <FullPageLoader />
      </AppLayout>
    );
  }

  if (error || !guide) {
    return <NotFoundPage />;
  }

  const salaryCandidate =
    type === "salary" && "salaryRange" in guide ? (guide as CmsSalaryGuide) : null;
  const salaryGuide =
    salaryCandidate &&
    [salaryCandidate.profession, salaryCandidate.location, salaryCandidate.salaryRange, salaryCandidate.salaryNotes].some(Boolean)
      ? salaryCandidate
      : null;
  const imageUrl = getCmsImageUrl(guide.featuredImage, "large");

  return (
    <AppLayout>
      <div className="flex-1">
        <div className="editorial-container py-7 lg:py-10">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Guides", href: "/guides" },
              { name: meta.title, href: `/guides/${type}` },
              { name: guide.title },
            ]}
          />

          <article>
            <header className="max-w-4xl">
              <div className="meta flex flex-wrap items-center gap-x-3 gap-y-1">
                <Link
                  href={`/guides/${type}`}
                  className="font-semibold text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest"
                >
                  {meta.label}
                </Link>
                {guide.publishedAt && (
                  <time dateTime={guide.publishedAt}>
                    {format(new Date(guide.publishedAt), "MMMM d, yyyy")}
                  </time>
                )}
                <span>{readingTime} min read</span>
              </div>

              <h1 className="display-lg mt-3 text-ink">{guide.title}</h1>

              {guide.excerpt && (
                <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-soft sm:text-xl">
                  {guide.excerpt}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-4 border-y border-rule py-4 sm:flex-row sm:items-center sm:justify-between">
                {guide.author ? (
                  <div className="flex items-center gap-3">
                    {guide.author.photo ? (
                      <img
                        src={getCmsImageUrl(guide.author.photo, "thumbnail") ?? undefined}
                        alt=""
                        width={40}
                        height={40}
                        className="h-10 w-10 object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-10 w-10 items-center justify-center bg-sage font-serif text-base text-forest"
                      >
                        {guide.author.name.slice(0, 1)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-ink">{guide.author.name}</p>
                      {guide.author.role && (
                        <p className="text-xs text-slate-soft">{guide.author.role}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-soft">WardCheck guides desk</p>
                )}
                <SocialShare title={guide.title} path={`/guides/${type}/${guide.slug}`} />
              </div>
            </header>

            {imageUrl && (
              <figure className="mt-8 max-w-5xl">
                <img
                  src={imageUrl}
                  alt={guide.featuredImage?.alternativeText ?? ""}
                  loading="eager"
                  decoding="async"
                  className="aspect-[16/9] w-full object-cover"
                />
                {guide.featuredImage?.caption && (
                  <figcaption className="border-b border-rule py-2 text-xs leading-5 text-slate-soft">
                    {guide.featuredImage.caption}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="min-w-0 lg:col-span-8">
                {salaryGuide && (
                  <section
                    aria-label="Salary snapshot"
                    className="mb-8 border border-rule bg-sage/50 px-5 py-5 sm:px-6"
                  >
                    <p className="text-xs font-semibold text-forest">Salary snapshot</p>
                    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                      {salaryGuide.profession && (
                        <div>
                          <dt className="text-xs text-slate-soft">Profession</dt>
                          <dd className="mt-1 font-semibold text-ink">{salaryGuide.profession}</dd>
                        </div>
                      )}
                      {salaryGuide.location && (
                        <div>
                          <dt className="text-xs text-slate-soft">Location</dt>
                          <dd className="mt-1 font-semibold text-ink">{salaryGuide.location}</dd>
                        </div>
                      )}
                      {salaryGuide.salaryRange && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-slate-soft">Expected salary range</dt>
                          <dd className="mt-1 font-serif text-2xl font-medium text-ink">
                            {salaryGuide.salaryRange}
                          </dd>
                        </div>
                      )}
                      {salaryGuide.salaryNotes && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-slate-soft">Notes</dt>
                          <dd className="mt-1 text-sm leading-6 text-slate-soft">
                            {salaryGuide.salaryNotes}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </section>
                )}

                <RichBlocks blocks={guide.content} />

                {guide.tags && guide.tags.length > 0 && (
                  <div className="mt-10 border-t border-rule pt-4">
                    <p className="text-xs font-semibold text-slate-soft">Topics</p>
                    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                      {guide.tags.map((tag) => (
                        <li key={tag.slug} className="text-sm text-slate-soft">
                          {tag.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {guide.author && <AuthorProfile author={guide.author} />}

                <div className="border-t border-rule pt-4">
                  <SocialShare title={guide.title} path={`/guides/${type}/${guide.slug}`} />
                </div>
              </div>

              <aside className="lg:col-span-4">
                <div className="space-y-8 lg:sticky lg:top-20">
                  <GuideContents headings={headings} />
                  <div className="border-t border-forest pt-4">
                    <p className="text-xs font-semibold text-slate-soft">Before your next move</p>
                    <p className="mt-2 font-serif text-xl leading-snug text-ink">
                      Check the facility record.
                    </p>
                    <Link
                      href="/search"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ward-blue hover:underline"
                    >
                      Search facilities
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          </article>

          {relatedGuides.length > 0 && (
            <section aria-labelledby="related-guides" className="mt-12">
              <div className="mb-5 border-b border-ink pb-2">
                <h2 id="related-guides" className="font-serif text-2xl font-medium text-ink">
                  Related {meta.label.toLowerCase()}
                </h2>
              </div>
              <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {relatedGuides.map((related) => (
                  <ArticleCard
                    key={related.slug}
                    title={related.title}
                    slug={related.slug}
                    excerpt={related.excerpt}
                    category={meta.label}
                    categoryHref={`/guides/${type}`}
                    publishedAt={related.publishedAt}
                    author={related.author?.name ?? null}
                    readingTime={estimateReadingTime(related.content)}
                    imageUrl={getCmsImageUrl(related.featuredImage, "medium")}
                    href={`/guides/${type}/${related.slug}`}
                    ctaLabel={meta.ctaLabel}
                  />
                ))}
              </div>
            </section>
          )}

          {relatedArticles.length > 0 && (
            <section aria-labelledby="related-articles" className="mt-12">
              <div className="mb-5 border-b border-ink pb-2">
                <h2 id="related-articles" className="font-serif text-2xl font-medium text-ink">
                  Related reporting
                </h2>
              </div>
              <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {relatedArticles.map((article) => (
                  <ArticleCard
                    key={article.slug}
                    title={article.title}
                    slug={article.slug}
                    excerpt={article.excerpt}
                    category={article.category?.name ?? null}
                    categoryHref={article.category ? `/category/${article.category.slug}` : "/news"}
                    publishedAt={article.publishedAt}
                    author={article.author?.name ?? null}
                    readingTime={estimateReadingTime(article.content)}
                    imageUrl={getCmsImageUrl(article.featuredImage, "medium")}
                    href={`/blog/${article.slug}`}
                    ctaLabel="Read story"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <NewsletterSection />
      </div>
    </AppLayout>
  );
}
