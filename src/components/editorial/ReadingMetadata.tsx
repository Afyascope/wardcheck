import { Link } from "wouter";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ReadingMetadataProps {
  category?: string | null;
  categoryHref?: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  author?: string | null;
  readingTime?: number | null;
  className?: string;
  showAuthor?: boolean;
}

export function ReadingMetadata({
  category,
  categoryHref,
  publishedAt,
  updatedAt,
  author,
  readingTime,
  className,
  showAuthor = true,
}: ReadingMetadataProps) {
  const published = publishedAt ? new Date(publishedAt) : null;
  const updated = updatedAt ? new Date(updatedAt) : null;
  const isUpdated = Boolean(
    published && updated && updated.getTime() - published.getTime() > 60 * 60 * 1000,
  );

  return (
    <div className={cn("meta flex flex-wrap items-center gap-x-3 gap-y-1", className)}>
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
      {published && (
        <time dateTime={published.toISOString()}>
          {format(published, "MMMM d, yyyy")}
        </time>
      )}
      {isUpdated && updated && (
        <span>Updated {format(updated, "MMMM d, yyyy")}</span>
      )}
      {readingTime && <span>{readingTime} min read</span>}
      {showAuthor && author && <span>By {author}</span>}
    </div>
  );
}
