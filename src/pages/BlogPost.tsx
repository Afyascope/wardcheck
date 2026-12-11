import { useEffect } from "react";
import { useParams, Link } from "wouter";
import { format } from "date-fns";
import { ArrowUpRight } from "lucide-react";
import { useCmsArticleBySlug, useCmsArticles } from "@/hooks/useCms";
import { useSeo, ORGANIZATION_SCHEMA, createBreadcrumbSchema, SITE_URL, withBrandTitle } from "@/hooks/use-seo";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { RichBlocks } from "@/components/editorial/RichBlocks";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { AuthorProfile } from "@/components/editorial/AuthorProfile";
import { NewsletterSection } from "@/components/editorial/NewsletterSection";
import { SocialShare } from "@/components/editorial/SocialShare";
import { FullPageLoader } from "@/components/ui/loaders";
import { getCmsImageUrl } from "@/lib/cms";
import { trackEvent } from "@/lib/analytics";
import {
  estimateReadingTime,
  extractHeadings,
  getRelatedEditorial,
  type EditorialHeading,
} from "@/lib/editorial";

function TableOfContents({ headings }: { headings: EditorialHeading[] }) {
  if (headings.length < 3) return null;

  const list = (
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
  );

  return (
    <nav aria-label="In this article" className="border-t border-ink pt-3">
      <p className="text-xs font-semibold text-slate-soft">In this article</p>
      <div className="hidden lg:block">{list}</div>
      <details className="mt-2 lg:hidden">
        <summary className="cursor-pointer text-sm font-semibold text-forest">
          Show contents
        </summary>
        {list}
      </details>
    </nav>
  );
}

export default function BlogPost() {
  const params = useParams();
  const slug = params.slug ?? "";

  const { data: article, isLoading, error } = useCmsArticleBySlug(slug);
  const { data: allArticles } = useCmsArticles(24);

  useEffect(() => {
    if (!article) return;
    trackEvent("article_viewed", {
      article_id: article.documentId ?? article.id,
      article_title: article.title,
      category: article.category?.name ?? null,
    });
  }, [article]);

  const readingTime = article ? estimateReadingTime(article.content) : 1;
  const headings = article
    ? extractHeadings(article.content).filter(
        (heading) => heading.text.trim().toLowerCase() !== article.title.trim().toLowerCase(),
      )
    : [];
  const relatedArticles = article ? getRelatedEditorial(article, allArticles ?? []) : [];

  const storyIndex = article && allArticles
    ? allArticles.findIndex((item) => item.slug === article.slug)
    : -1;
  const newerStory = storyIndex > 0 ? allArticles?.[storyIndex - 1] : undefined;
  const olderStory =
    storyIndex >= 0 && allArticles && storyIndex < allArticles.length - 1
      ? allArticles[storyIndex + 1]
      : undefined;

  const canonical = article?.seo?.canonicalUrl || `${SITE_URL}/blog/${slug}`;
  const ogImage = article
    ? getCmsImageUrl(article.seo?.ogImage ?? article.featuredImage, "large")
    : undefined;

  const articleJsonLd = article
    ? {
        "@type": "Article",
        headline: article.title,
        ...(article.excerpt ? { description: article.excerpt } : {}),
        ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
        ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
        ...(article.author?.name
          ? { author: { "@type": "Person", name: article.author.name } }
          : {}),
        ...(article.category?.name ? { articleSection: article.category.name } : {}),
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

  const breadcrumbItems = article
    ? [
        { name: "Home", path: "/" },
        { name: "News", path: "/news" },
        ...(article.category
          ? [
              {
                name: article.category.name,
                path: `/category/${article.category.slug}`,
              },
            ]
          : []),
        { name: article.title, path: `/blog/${slug}` },
      ]
    : [];

  const breadcrumbJsonLd = article ? createBreadcrumbSchema(breadcrumbItems) : null;

  const jsonLd = [ORGANIZATION_SCHEMA, breadcrumbJsonLd, articleJsonLd].filter(
    Boolean,
  ) as Record<string, unknown>[];

  useSeo({
    title: article
      ? withBrandTitle(article.seo?.ogTitle ?? article.seo?.seoTitle ?? article.title)
      : "Article | WardCheck",
    description: article
      ? (article.seo?.ogDescription ??
        article.seo?.seoDescription ??
        article.excerpt ??
        "Healthcare workforce reporting from WardCheck.")
      : "Healthcare workforce reporting from WardCheck.",
    path: `/blog/${slug}`,
    canonicalUrl: canonical,
    type: "article",
    robots: "index,follow",
    ogImage: ogImage ?? undefined,
    ogTitle: article?.seo?.ogTitle ?? undefined,
    ogDescription: article?.seo?.ogDescription ?? undefined,
    keywords: article?.seo?.seoKeywords ?? undefined,
    jsonLd,
  });

  if (isLoading) {
    return (
      <AppLayout>
        <FullPageLoader />
      </AppLayout>
    );
  }

  if (error || !article) {
    return (
      <AppLayout>
        <div className="editorial-container flex min-h-[50vh] items-center py-16">
          <div className="max-w-xl border-t-2 border-forest pt-5">
            <p className="text-xs font-semibold text-slate-soft">WardCheck</p>
            <h1 className="mt-2 font-serif text-4xl font-medium text-ink">
              This story is unavailable
            </h1>
            <p className="mt-3 text-base leading-7 text-slate-soft">
              We could not load this article right now. The news desk and facility
              records are still available.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/news" className="btn-forest">
                Go to news
              </Link>
              <Link href="/facilities" className="btn-outline-ink">
                Browse facilities
              </Link>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  const imageUrl = getCmsImageUrl(article.featuredImage, "large");

  return (
    <AppLayout>
      <div className="flex-1">
        <div className="editorial-container py-7 lg:py-10">
          <Breadcrumbs
            items={breadcrumbItems.map((item) => ({
              name: item.name,
              href: item.name === article.title ? undefined : item.path,
            }))}
          />

          <article>
            <header className="max-w-4xl">
              <div className="meta flex flex-wrap items-center gap-x-3 gap-y-1">
                {article.category && (
                  <Link
                    href={`/category/${article.category.slug}`}
                    className="font-semibold text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest"
                  >
                    {article.category.name}
                  </Link>
                )}
                {article.publishedAt && (
                  <time dateTime={article.publishedAt}>
                    {format(new Date(article.publishedAt), "MMMM d, yyyy")}
                  </time>
                )}
                {article.updatedAt &&
                  article.publishedAt &&
                  new Date(article.updatedAt).getTime() -
                    new Date(article.publishedAt).getTime() >
                    60 * 60 * 1000 && (
                    <span>Updated {format(new Date(article.updatedAt), "MMMM d, yyyy")}</span>
                  )}
                <span>{readingTime} min read</span>
              </div>

              <h1 className="display-lg mt-3 text-ink">{article.title}</h1>

              {article.excerpt && (
                <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-soft sm:text-xl">
                  {article.excerpt}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-4 border-y border-rule py-4 sm:flex-row sm:items-center sm:justify-between">
                {article.author && (
                  <div className="flex items-center gap-3">
                    {article.author.photo ? (
                      <img
                        src={getCmsImageUrl(article.author.photo, "thumbnail") ?? undefined}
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
                        {article.author.name.slice(0, 1)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-ink">{article.author.name}</p>
                      {article.author.role && (
                        <p className="text-xs text-slate-soft">{article.author.role}</p>
                      )}
                    </div>
                  </div>
                )}
                <SocialShare title={article.title} path={`/blog/${article.slug}`} />
              </div>
            </header>

            {imageUrl && (
              <figure className="mt-8 max-w-5xl">
                <img
                  src={imageUrl}
                  alt={article.featuredImage?.alternativeText ?? ""}
                  loading="eager"
                  decoding="async"
                  className="aspect-[16/9] w-full object-cover"
                />
                {article.featuredImage?.caption && (
                  <figcaption className="border-b border-rule py-2 text-xs leading-5 text-slate-soft">
                    {article.featuredImage.caption}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="min-w-0 lg:col-span-8">
                <RichBlocks blocks={article.content} />

                {article.tags && article.tags.length > 0 && (
                  <div className="mt-10 border-t border-rule pt-4">
                    <p className="text-xs font-semibold text-slate-soft">Topics</p>
                    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                      {article.tags.map((tag) => (
                        <li key={tag.slug} className="text-sm text-slate-soft">
                          {tag.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {article.author && <AuthorProfile author={article.author} />}

                <div className="border-t border-rule pt-4">
                  <SocialShare title={article.title} path={`/blog/${article.slug}`} />
                </div>
              </div>

              <aside className="lg:col-span-4">
                <div className="space-y-8 lg:sticky lg:top-20">
                  <TableOfContents headings={headings} />

                  <div className="border-t border-forest pt-4">
                    <p className="text-xs font-semibold text-slate-soft">The WardCheck newsletter</p>
                    <p className="mt-2 font-serif text-xl leading-snug text-ink">
                      Workforce evidence and policy context, by email.
                    </p>
                    <Link href="/#newsletter" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline">
                      Subscribe
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  </div>

                  <div className="border-t border-rule pt-4">
                    <p className="text-xs font-semibold text-slate-soft">Before your next move</p>
                    <p className="mt-2 font-serif text-xl leading-snug text-ink">
                      Check the facility record.
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-soft">
                      Search the register and review aggregated workplace reports.
                    </p>
                    <Link href="/search" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ward-blue hover:underline">
                      Search facilities
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </aside>
            </div>

            {(newerStory || olderStory) && (
              <nav aria-label="More stories" className="mt-12 grid gap-6 border-y border-rule py-6 sm:grid-cols-2">
                {newerStory ? (
                  <div>
                    <p className="text-xs font-semibold text-slate-soft">Newer story</p>
                    <Link
                      href={`/blog/${newerStory.slug}`}
                      className="mt-1 block font-serif text-2xl leading-tight text-ink hover:text-forest hover:underline"
                    >
                      {newerStory.title}
                    </Link>
                  </div>
                ) : (
                  <div />
                )}
                {olderStory ? (
                  <div className="sm:text-right">
                    <p className="text-xs font-semibold text-slate-soft">Older story</p>
                    <Link
                      href={`/blog/${olderStory.slug}`}
                      className="mt-1 block font-serif text-2xl leading-tight text-ink hover:text-forest hover:underline"
                    >
                      {olderStory.title}
                    </Link>
                  </div>
                ) : (
                  <div />
                )}
              </nav>
            )}
          </article>

          {relatedArticles.length > 0 && (
            <section aria-labelledby="related-heading" className="mt-12">
              <div className="mb-5 flex items-end justify-between border-b border-ink pb-2">
                <h2 id="related-heading" className="font-serif text-2xl font-medium text-ink">
                  Related reporting
                </h2>
                <Link href="/news" className="text-sm font-semibold text-forest hover:underline">
                  All news
                </Link>
              </div>
              <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {relatedArticles.map((related) => (
                  <ArticleCard
                    key={related.slug}
                    title={related.title}
                    slug={related.slug}
                    excerpt={related.excerpt}
                    category={related.category?.name ?? null}
                    categoryHref={related.category ? `/category/${related.category.slug}` : "/news"}
                    publishedAt={related.publishedAt}
                    author={related.author?.name ?? null}
                    readingTime={estimateReadingTime(related.content)}
                    imageUrl={getCmsImageUrl(related.featuredImage, "medium")}
                    href={`/blog/${related.slug}`}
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
