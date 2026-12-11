import { Link } from "wouter";
import { format } from "date-fns";

interface FeaturedStoryProps {
  title: string;
  href: string;
  excerpt?: string | null;
  category?: string | null;
  categoryHref?: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  author?: string | null;
  readingTime?: number | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
}

export function FeaturedStory({
  title,
  href,
  excerpt,
  category,
  categoryHref,
  publishedAt,
  author,
  readingTime,
  imageUrl,
  imageAlt,
}: FeaturedStoryProps) {
  const published = publishedAt ? new Date(publishedAt) : null;

  return (
    <article className="reveal-lead">
      {imageUrl && (
        <Link href={href} tabIndex={-1} aria-hidden="true" className="mb-6 block overflow-hidden bg-sage">
          <img
            src={imageUrl}
            alt=""
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="aspect-[16/9] w-full object-cover"
          />
          {imageAlt && <span className="sr-only">{imageAlt}</span>}
        </Link>
      )}

      <div className="meta flex flex-wrap items-center gap-x-3 gap-y-1">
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
        {published && <time dateTime={published.toISOString()}>{format(published, "MMMM d, yyyy")}</time>}
        {readingTime && <span>{readingTime} min read</span>}
      </div>

      <h1 className="display-xl mt-3 text-ink">
        <Link href={href} className="decoration-forest/40 underline-offset-[6px] hover:underline">
          {title}
        </Link>
      </h1>

      {excerpt && (
        <p className="mt-5 max-w-2xl text-lg leading-7 text-slate-soft sm:text-xl sm:leading-8">
          {excerpt}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
        <p className="text-sm text-slate-soft">
          {author ? (
            <>
              By <span className="font-semibold text-ink">{author}</span>
            </>
          ) : (
            "WardCheck editorial desk"
          )}
        </p>
        <Link
          href={href}
          className="text-sm font-semibold text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest"
        >
          Read the story
        </Link>
      </div>
    </article>
  );
}
