import { Link } from "wouter";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  description?: string;
  href?: string;
  action?: string;
  id?: string;
  className?: string;
}

export function SectionHeading({
  title,
  description,
  href,
  action = "View all",
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-col gap-3 border-b border-ink pb-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="mt-1.5 block h-7 w-1 shrink-0 bg-forest" />
        <div>
          <h2 id={id} className="section-title">
            {title}
          </h2>
          {description && (
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-soft">{description}</p>
          )}
        </div>
      </div>
      {href && (
        <Link
          href={href}
          className="shrink-0 self-start text-sm font-semibold text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest sm:self-auto"
        >
          {action}
        </Link>
      )}
    </div>
  );
}
