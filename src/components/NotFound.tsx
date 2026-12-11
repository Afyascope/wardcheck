import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useSeo } from "@/hooks/use-seo";

export function NotFoundPage() {
  useSeo({
    title: "Page not found | WardCheck",
    description: "The page you are looking for does not exist or has been moved.",
    path: "/404",
    robots: "noindex,follow",
  });

  return (
    <AppLayout>
      <div className="editorial-container flex min-h-[55vh] items-center py-16">
        <div className="max-w-xl border-t-2 border-forest pt-5">
          <p className="text-sm font-semibold text-forest">404</p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-ink sm:text-5xl">
            This page is not on the record.
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-soft">
            The address may have changed or the page may have been removed. The news desk
            and facility register are still open.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/" className="btn-forest">
              Return home
            </Link>
            <Link href="/search" className="btn-outline-ink">
              Search facilities
            </Link>
          </div>
          <p className="mt-6 text-sm text-slate-soft">
            Need help?{" "}
            <a href="mailto:support@wardcheck.co.ke" className="font-semibold text-forest hover:underline">
              support@wardcheck.co.ke
            </a>
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
