import { getCmsImageUrl } from "@/lib/cms";
import type { CmsAuthor } from "@/types/cms";

export function AuthorProfile({ author }: { author: CmsAuthor }) {
  const photo = getCmsImageUrl(author.photo, "thumbnail");

  return (
    <section
      aria-label={`About ${author.name}`}
      className="my-10 border-y border-rule py-6"
    >
      <div className="flex items-start gap-4">
        {photo ? (
          <img
            src={photo}
            alt={author.name}
            width={56}
            height={56}
            loading="lazy"
            className="h-14 w-14 shrink-0 object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center bg-sage font-serif text-xl text-forest"
          >
            {author.name.slice(0, 1)}
          </div>
        )}
        <div>
          <p className="text-xs font-semibold text-slate-soft">Written by</p>
          <p className="mt-0.5 font-serif text-xl font-medium text-ink">{author.name}</p>
          {author.role && <p className="text-sm text-slate-soft">{author.role}</p>}
          {author.bio && (
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-soft">{author.bio}</p>
          )}
        </div>
      </div>
    </section>
  );
}
