import { Link, useParams } from "wouter";
import { ArrowUpRight } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ArticleCard } from "@/components/editorial/ArticleCard";
import { SectionHeading } from "@/components/editorial/SectionHeading";
import { useCmsArticles, useCmsCategoryBySlug, useCmsGuides } from "@/hooks/useCms";
import { useSeo, ORGANIZATION_SCHEMA, createBreadcrumbSchema } from "@/hooks/use-seo";
import { getCmsImageUrl } from "@/lib/cms";
import { estimateReadingTime } from "@/lib/editorial";
import type { CmsArticle, CmsContentBase, CmsGuideKind } from "@/types/cms";

interface SectionConfig {
  key: string;
  path: string;
  title: string;
  label: string;
  description: string;
  categorySlug?: string;
  guideKind?: CmsGuideKind;
  fallbackKeywords?: string[];
  emptyTitle: string;
  emptyBody: string;
  emptyLinks?: { label: string; href: string }[];
}

const sectionConfigs: Record<string, SectionConfig> = {
  news: {
    key: "news",
    path: "/news",
    title: "News",
    label: "The news desk",
    description:
      "Reporting on the people, places and decisions shaping healthcare work in Kenya and across Africa.",
    emptyTitle: "The news desk is being prepared",
    emptyBody:
      "Editorial reporting will appear here as it is published. Facility records and national workplace data remain available.",
    emptyLinks: [
      { label: "Browse facilities", href: "/facilities" },
      { label: "Read the national picture", href: "/#national-statistics" },
    ],
  },
  workforce: {
    key: "workforce",
    path: "/workforce",
    title: "Workforce",
    label: "The workforce desk",
    description:
      "Contracts, pay, staffing, retention, welfare and the working life of clinical teams.",
    categorySlug: "workplace",
    guideKind: "workplace",
    emptyTitle: "Workforce reporting is being prepared",
    emptyBody:
      "This desk is collecting practical reporting on healthcare work. Workplace reports remain open.",
    emptyLinks: [
      { label: "Report a facility", href: "/report" },
      { label: "Facilities with reports", href: "/reported-facilities" },
    ],
  },
  salary: {
    key: "salary",
    path: "/salary",
    title: "Salary & Compensation",
    label: "Pay and conditions",
    description:
      "Salary benchmarks, contract terms and the financial realities of clinical work in Kenya.",
    categorySlug: "salary",
    guideKind: "salary",
    emptyTitle: "Salary evidence is being compiled",
    emptyBody:
      "Salary guides and reporting will appear here as they are published. You can still review facility workplace records.",
    emptyLinks: [
      { label: "Facilities with reports", href: "/reported-facilities" },
      { label: "Workforce reporting", href: "/workforce" },
    ],
  },
  policy: {
    key: "policy",
    path: "/policy",
    title: "Healthcare Policy",
    label: "Policy desk",
    description:
      "Health financing, regulation and the public decisions that reach the ward.",
    categorySlug: "health-financing-policy",
    fallbackKeywords: ["shif", "policy", "financing", "insurance", "regulation", "ministry"],
    emptyTitle: "Policy analysis is being prepared",
    emptyBody:
      "This desk follows financing and regulation in Kenyan healthcare. Browse the research desk in the meantime.",
    emptyLinks: [
      { label: "Research and evidence", href: "/research" },
      { label: "News", href: "/news" },
    ],
  },
  research: {
    key: "research",
    path: "/research",
    title: "Research",
    label: "Evidence desk",
    description:
      "Clinical practice, workforce evidence and analysis grounded in the realities of care delivery.",
    categorySlug: "clinical-practice",
    emptyTitle: "Evidence-led reporting is being prepared",
    emptyBody:
      "This desk brings together clinical practice and workforce analysis. Browse policy coverage in the meantime.",
    emptyLinks: [
      { label: "Healthcare policy", href: "/policy" },
      { label: "Practical guides", href: "/guides" },
    ],
  },
  opinion: {
    key: "opinion",
    path: "/opinion",
    title: "Opinion",
    label: "Perspective",
    description:
      "Arguments and field notes from people working inside Kenya's health system.",
    categorySlug: "opinion",
    emptyTitle: "Perspective is open for contributions",
    emptyBody:
      "We publish considered perspectives from healthcare workers, researchers and policy practitioners. Send a short pitch to the editorial desk.",
    emptyLinks: [
      { label: "Email the editorial desk", href: "mailto:support@wardcheck.co.ke?subject=Opinion%20pitch" },
      { label: "Read the news desk", href: "/news" },
    ],
  },
  careers: {
    key: "careers",
    path: "/careers",
    title: "Careers",
    label: "Careers desk",
    description:
      "Career moves, professional pathways and the questions to ask before accepting a role.",
    categorySlug: "healthcare-careers",
    guideKind: "career",
    emptyTitle: "Career reporting is being prepared",
    emptyBody:
      "Career guides and reporting will appear here as they are published. Facility data remains available.",
    emptyLinks: [
      { label: "Browse guides", href: "/guides" },
      { label: "Search facilities", href: "/search" },
    ],
  },
};

interface Entry {
  title: string;
  slug: string;
  href: string;
  excerpt?: string | null;
  category: string;
  categoryHref?: string;
  publishedAt?: string | null;
  author?: string | null;
  imageUrl?: string | null;
  readingTime: number;
}

function articleEntry(article: CmsArticle): Entry {
  return {
    title: article.title,
    slug: article.slug,
    href: `/blog/${article.slug}`,
    excerpt: article.excerpt,
    category: article.category?.name ?? "News",
    categoryHref: article.category?.slug ? `/category/${article.category.slug}` : "/news",
    publishedAt: article.publishedAt,
    author: article.author?.name ?? null,
    imageUrl: getCmsImageUrl(article.featuredImage, "medium"),
    readingTime: estimateReadingTime(article.content),
  };
}

function guideEntry(guide: CmsContentBase, kind: CmsGuideKind): Entry {
  const labels: Record<CmsGuideKind, string> = {
    salary: "Salary guide",
    career: "Career guide",
    workplace: "Workplace guide",
  };
  return {
    title: guide.title,
    slug: guide.slug,
    href: `/guides/${kind}/${guide.slug}`,
    excerpt: guide.excerpt,
    category: labels[kind],
    categoryHref: `/guides/${kind}`,
    publishedAt: guide.publishedAt,
    author: guide.author?.name ?? null,
    imageUrl: getCmsImageUrl(guide.featuredImage, "medium"),
    readingTime: estimateReadingTime(guide.content),
  };
}

function SectionBody({
  config,
  categoryName,
  categoryDescription,
}: {
  config: SectionConfig;
  categoryName?: string | null;
  categoryDescription?: string | null;
}) {
  const articles = useCmsArticles(24, config.categorySlug);
  const allArticles = useCmsArticles(24);
  const guides = useCmsGuides(config.guideKind ?? "workplace", 24);
  const category = useCmsCategoryBySlug(config.categorySlug ?? "");

  const isLoading = articles.isLoading || (config.guideKind ? guides.isLoading : false);
  const error = articles.isError;

  const categoryArticles = articles.data ?? [];
  const fallbackArticles = config.fallbackKeywords?.length
    ? (allArticles.data ?? []).filter((article) => {
        const haystack = `${article.title} ${article.excerpt ?? ""} ${(article.tags ?? [])
          .map((tag) => tag.name)
          .join(" ")}`.toLowerCase();
        return config.fallbackKeywords?.some((keyword) =>
          new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(
            haystack,
          ),
        );
      })
    : [];
  const sourceArticles = categoryArticles.length > 0 ? categoryArticles : fallbackArticles;

  const entries: Entry[] = [
    ...sourceArticles.map(articleEntry),
    ...(config.guideKind
      ? (guides.data ?? []).map((guide) => guideEntry(guide, config.guideKind as CmsGuideKind))
      : []),
  ].sort((a, b) => {
    const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return bTime - aTime;
  });

  const title = categoryName ?? config.title;
  const description = categoryDescription ?? config.description;
  const lead = entries[0];
  const rest = entries.slice(1);

  return (
    <div className="flex-1">
      <section className="border-b border-rule bg-sage/40">
        <div className="editorial-container py-8 lg:py-12">
          <Breadcrumbs
            items={
              config.path.startsWith("/category/")
                ? [
                    { name: "Home", href: "/" },
                    { name: "News", href: "/news" },
                    { name: title },
                  ]
                : [
                    { name: "Home", href: "/" },
                    { name: catalogLabel(config.path), href: config.path },
                  ]
            }
          />
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-sm font-semibold text-forest">{config.label}</p>
              <h1 className="display-lg mt-3 max-w-3xl text-ink">{title}</h1>
              <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-soft">{description}</p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <p className="text-sm text-slate-soft">
                {isLoading ? "Loading stories" : `${entries.length} ${entries.length === 1 ? "story" : "stories"}`}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="editorial-container py-10 lg:py-14">
        {isLoading ? (
          <div className="border-y border-rule py-16 text-center">
            <p className="font-serif text-2xl text-ink">Loading the desk</p>
          </div>
        ) : error ? (
          <div className="border-y border-rule py-12">
            <h2 className="font-serif text-3xl text-ink">Stories are temporarily unavailable</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-soft">
              The WardCheck content desk could not be reached. Facility data and reporting
              remain available.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/facilities" className="btn-ward">
                Browse facilities
              </Link>
              <Link href="/report" className="btn-signal">
                Report a facility
              </Link>
            </div>
          </div>
        ) : !lead ? (
          <div className="border-y border-rule py-12">
            <h2 className="font-serif text-3xl text-ink">{config.emptyTitle}</h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-slate-soft">{config.emptyBody}</p>
            {config.emptyLinks && (
              <div className="mt-6 flex flex-wrap gap-3">
                {config.emptyLinks.map((link) =>
                  link.href.startsWith("mailto:") ? (
                    <a key={link.href} href={link.href} className="btn-forest">
                      {link.label}
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link key={link.href} href={link.href} className="btn-outline-ink">
                      {link.label}
                    </Link>
                  ),
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <ArticleCard
                title={lead.title}
                slug={lead.slug}
                excerpt={lead.excerpt}
                category={lead.category}
                categoryHref={lead.categoryHref}
                publishedAt={lead.publishedAt}
                author={lead.author}
                readingTime={lead.readingTime}
                imageUrl={lead.imageUrl}
                href={lead.href}
                ctaLabel="Read the story"
                featured
                tone="plain"
              />

              {rest.length > 0 && (
                <div className="mt-10">
                  <SectionHeading title="More from this desk" />
                  <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
                    {rest.map((entry) => (
                      <ArticleCard
                        key={entry.href}
                        title={entry.title}
                        slug={entry.slug}
                        excerpt={entry.excerpt}
                        category={entry.category}
                        categoryHref={entry.categoryHref}
                        publishedAt={entry.publishedAt}
                        author={entry.author}
                        readingTime={entry.readingTime}
                        imageUrl={entry.imageUrl}
                        href={entry.href}
                        ctaLabel="Read story"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
              <div className="border-t border-ink pt-4">
                <h2 className="font-serif text-2xl text-ink">Sections</h2>
                <ul className="mt-3 space-y-2">
                  {Object.values(sectionConfigs).map((item) => (
                    <li key={item.path}>
                      <Link
                        href={item.path}
                        className={
                          item.key === config.key
                            ? "text-sm font-semibold text-forest underline underline-offset-4"
                            : "text-sm text-slate-soft hover:text-forest hover:underline"
                        }
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-forest pt-4">
                <h2 className="font-serif text-xl text-ink">Workplace data</h2>
                <p className="mt-2 text-sm leading-6 text-slate-soft">
                  Pair the reporting with a facility record before your next move.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link href="/search" className="text-sm font-semibold text-forest hover:underline">
                    Search facilities
                  </Link>
                  <Link href="/reported-facilities" className="text-sm font-semibold text-forest hover:underline">
                    Facilities with reports
                  </Link>
                  <Link href="/report" className="text-sm font-semibold text-signal hover:underline">
                    Report a facility
                  </Link>
                </div>
              </div>

              {category.data?.description && (
                <div className="mt-8 border-t border-rule pt-4">
                  <p className="text-xs font-semibold text-slate-soft">About this desk</p>
                  <p className="mt-2 text-sm leading-6 text-slate-soft">{category.data.description}</p>
                </div>
              )}
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}

function catalogLabel(path: string) {
  const item = Object.values(sectionConfigs).find((section) => section.path === path);
  return item?.title ?? "Section";
}

export function EditorialSectionPage({ sectionKey }: { sectionKey: string }) {
  const config = sectionConfigs[sectionKey] ?? sectionConfigs.news;

  useSeo({
    title: `${config.title} | WardCheck`,
    description: config.description,
    path: config.path,
    keywords: `healthcare ${config.title.toLowerCase()} Kenya, WardCheck`,
    jsonLd: [
      ORGANIZATION_SCHEMA,
      createBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: config.title, path: config.path },
      ]),
    ],
  });

  return (
    <AppLayout>
      <SectionBody config={config} />
    </AppLayout>
  );
}

export function CategoryPage() {
  const params = useParams();
  const slug = params.slug ?? "";
  const category = useCmsCategoryBySlug(slug);
  const config: SectionConfig = {
    ...sectionConfigs.news,
    key: `category-${slug}`,
    path: `/category/${slug}`,
    title: category.data?.name ?? "Category",
    label: "Category",
    description: category.data?.description ?? "Stories from the WardCheck editorial desk.",
    categorySlug: slug,
    emptyTitle: "No stories in this category yet",
    emptyBody:
      "This category will fill as reporting is published. Browse the news desk or the facility register in the meantime.",
    emptyLinks: [
      { label: "All news", href: "/news" },
      { label: "Browse facilities", href: "/facilities" },
    ],
  };

  useSeo({
    title: `${config.title} | WardCheck`,
    description: config.description,
    path: config.path,
    jsonLd: [
      ORGANIZATION_SCHEMA,
      createBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "News", path: "/news" },
        { name: config.title, path: config.path },
      ]),
    ],
  });

  return (
    <AppLayout>
      <SectionBody
        config={config}
        categoryName={config.title}
        categoryDescription={config.description}
      />
    </AppLayout>
  );
}

export const NewsPage = () => <EditorialSectionPage sectionKey="news" />;
export const WorkforcePage = () => <EditorialSectionPage sectionKey="workforce" />;
export const SalaryPage = () => <EditorialSectionPage sectionKey="salary" />;
export const PolicyPage = () => <EditorialSectionPage sectionKey="policy" />;
export const ResearchPage = () => <EditorialSectionPage sectionKey="research" />;
export const OpinionPage = () => <EditorialSectionPage sectionKey="opinion" />;
export const CareersPage = () => <EditorialSectionPage sectionKey="careers" />;
