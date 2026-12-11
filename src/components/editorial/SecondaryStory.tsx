import { Link } from "wouter";
import { format } from "date-fns";

interface SecondaryStoryProps {
  title: string;
  href: string;
  category?: string | null;
  categoryHref?: string;
  publishedAt?: string | null;
  readingTime?: number | null;
  imageUrl?: string | null;
}

export function SecondaryStory({
  title,
  href,
  category,
  categoryHref,
  publishedAt,
  readingTime,
  imageUrl,
}: SecondaryStoryProps) {
  const published = publishedAt ? new Date(publishedAt) : null;

  return (
    <article className="group border-b border-rule py-4 first:pt-0 last:border-b-0 last:pb-0">
      <div className="flex gap-4">
        {imageUrl && (
          <Link href={href} tabIndex={-1} aria-hidden="true" className="block w-24 shrink-0 overflow-hidden bg-sage">
            <img
              src={imageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </Link>
        )}
        <div className="min-w-0">
          <div className="meta flex flex-wrap items-center gap-x-2 gap-y-1">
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
            {readingTime && <span>{readingTime} min</span>}
          </div>
          <h3 className="mt-1.5 font-serif text-xl font-medium leading-[1.16] tracking-[-0.015em] text-ink">
            <Link href={href} className="decoration-forest/40 underline-offset-4 hover:underline">
              {title}
            </Link>
          </h3>
          {published && (
            <time
              dateTime={published.toISOString()}
              className="mt-2 block text-xs text-slate-soft"
            >
              {format(published, "MMMM d, yyyy")}
            </time>
          )}
        </div>
      </div>
    </article>
  );
}
