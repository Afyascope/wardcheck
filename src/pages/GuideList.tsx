import { useParams, Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { useCmsGuides } from "@/hooks/useCms";
import { useSeo, ORGANIZATION_SCHEMA, createBreadcrumbSchema } from "@/hooks/use-seo";
import { getCmsImageUrl } from "@/lib/cms";
import { estimateReadingTime } from "@/lib/editorial";
import { getGuideKindMeta } from "@/lib/guides";
import { NotFoundPage } from "@/components/NotFound";

export default function GuideList() {
  const params = useParams();
  const type = params.type ?? "";
  const meta = getGuideKindMeta(type);

  const { data: guides, isLoading, error } = useCmsGuides(meta?.kind ?? "salary", 24);

  useSeo({
    title: meta ? `${meta.title} | WardCheck` : "Guides | WardCheck",
    description: meta ? meta.description : "Guides for healthcare professionals from WardCheck.",
    path: `/guides/${type}`,
    keywords: "healthcare guides, career guides Kenya",
    jsonLd: [
      ORGANIZATION_SCHEMA,
      createBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides" },
        { name: meta?.title ?? "Guides", path: `/guides/${type}` },
      ]),
    ],
  });

  if (!meta) {
    return <NotFoundPage />;
  }

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-sage/40">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Guides", href: "/guides" },
                { name: meta.title },
              ]}
            />
            <p className="text-sm font-semibold text-forest">Guides</p>
            <h1 className="display-lg mt-3 max-w-3xl text-ink">{meta.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-soft">{meta.description}</p>
          </div>
        </section>

        <section className="editorial-container py-10 lg:py-14">
          {isLoading ? (
            <div className="border-y border-rule py-16 text-center">
              <p className="font-serif text-2xl text-ink">Loading guides</p>
            </div>
          ) : error ? (
            <div className="border-y border-rule py-12">
              <h2 className="font-serif text-3xl text-ink">
                {meta.title} are temporarily unavailable
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-soft">
                The WardCheck content desk could not be reached. Facility data remains
                available.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/guides" className="btn-forest">
                  All guides
                </Link>
                <Link href="/facilities" className="btn-ward">
                  Browse facilities
                </Link>
              </div>
            </div>
          ) : !guides || guides.length === 0 ? (
            <div className="border-y border-rule py-12">
              <h2 className="font-serif text-3xl text-ink">
                No {meta.title.toLowerCase()} published yet
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-soft">
                Check back soon. In the meantime, browse the news desk or the facility
                register.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/news" className="btn-outline-ink">
                  Read news
                </Link>
                <Link href="/search" className="btn-ward">
                  Search facilities
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <ArticleCard
                  key={guide.slug}
                  title={guide.title}
                  slug={guide.slug}
                  excerpt={guide.excerpt}
                  category={meta.label}
                  categoryHref={`/guides/${type}`}
                  publishedAt={guide.publishedAt}
                  author={guide.author?.name ?? null}
                  readingTime={estimateReadingTime(guide.content)}
                  imageUrl={getCmsImageUrl(guide.featuredImage, "medium")}
                  href={`/guides/${type}/${guide.slug}`}
                  ctaLabel={meta.ctaLabel}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
