import { Link } from "wouter";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export interface ArticleCardData {
  title: string;
  slug: string;
  excerpt?: string | null;
  category?: string | null;
  categoryHref?: string;
  publishedAt?: string | null;
  author?: string | null;
  imageUrl?: string | null;
  readingTime?: number | null;
}

interface ArticleCardProps extends ArticleCardData {
  href: string;
  ctaLabel?: string;
  featured?: boolean;
  tone?: "default" | "compact" | "plain";
}

export function ArticleCard({
  title,
  excerpt,
  category,
  categoryHref,
  publishedAt,
  author,
  imageUrl,
  readingTime,
  href,
  ctaLabel = "Read article",
  featured = false,
  tone = "default",
}: ArticleCardProps) {
  const published = publishedAt ? new Date(publishedAt) : null;
  const compact = tone === "compact";
  const plain = tone === "plain";

  return (
    <article
      className={cn(
        "group flex h-full flex-col",
        !plain && "border-t border-rule pt-4",
        featured && "border-t-0 pt-0",
      )}
    >
      {imageUrl && (
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className={cn(
            "mb-4 block overflow-hidden bg-sage",
            featured ? "aspect-[16/9]" : compact ? "aspect-[4/3]" : "aspect-[3/2]",
          )}
        >
          <img
            src={imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
          />
        </Link>
      )}

      <div className="flex flex-1 flex-col">
        <div className="meta flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {category &&
            (categoryHref ? (
              <Link
                href={categoryHref}
                className="font-semibold text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest"
              >
                {category}
              </Link>
            ) : (
              <span className="font-semibold text-forest">{category}</span>
            ))}
          {published && <time dateTime={published.toISOString()}>{format(published, "MMM d, yyyy")}</time>}
          {readingTime && <span>{readingTime} min read</span>}
        </div>

        <h3
          className={cn(
            "mt-2 font-serif font-medium tracking-[-0.02em] text-ink",
            featured
              ? "text-3xl leading-[1.08] sm:text-4xl"
              : compact
                ? "text-lg leading-[1.18]"
                : "text-[1.35rem] leading-[1.15]",
          )}
        >
          <Link
            href={href}
            className="decoration-forest/40 underline-offset-4 hover:underline"
          >
            {title}
          </Link>
        </h3>

        {excerpt && (
          <p
            className={cn(
              "mt-2 text-sm leading-6 text-slate-soft",
              compact ? "line-clamp-2" : "line-clamp-3",
            )}
          >
            {excerpt}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-slate-soft">
          {author ? <span>By {author}</span> : <span aria-hidden="true" />}
          <Link
            href={href}
            className="font-semibold text-ink underline decoration-rule underline-offset-4 hover:text-forest hover:decoration-forest/40"
          >
            {ctaLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}
