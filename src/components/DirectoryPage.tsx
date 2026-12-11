import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { SearchBox } from "@/components/SearchBox";
import { DirectoryTable } from "@/components/DirectoryTable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFacilitiesDirectory, useFacilityFilters } from "@/hooks/api-client";
import { useDebounce } from "@/hooks/use-debounce";
import { useSeo } from "@/hooks/use-seo";
import { SlidersHorizontal, X } from "lucide-react";
import { FACILITY_SORT_VALUES, type FacilitySortValue } from "@/types/api";

const PAGE_SIZE = 25;

const SORT_LABELS: Record<FacilitySortValue, string> = {
  alphabetical: "Alphabetical",
  "most-reports": "Most reports",
  newest: "Newest",
  "recently-updated": "Recently updated",
};

type DirectoryPageProps = {
  filter?: "reported" | "no-reports";
  title: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  seoPath: string;
  variant?: "directory" | "reported";
  showFacets?: boolean;
};

export function DirectoryPage({
  filter,
  title,
  description,
  seoTitle,
  seoDescription,
  seoPath,
  variant = "directory",
  showFacets = true,
}: DirectoryPageProps) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 400);
  const [page, setPage] = useState(1);
  const [county, setCounty] = useState("");
  const [ownership, setOwnership] = useState("");
  const [level, setLevel] = useState("");
  const [sort, setSort] = useState<FacilitySortValue>("alphabetical");

  const hasActiveFilters = Boolean(county || ownership || level || sort !== "alphabetical");

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, county, ownership, level, sort]);

  const { data, isLoading, isFetching } = useFacilitiesDirectory({
    filter,
    q: debouncedQuery.trim() || undefined,
    county: county || undefined,
    ownership: ownership || undefined,
    level: level || undefined,
    sort,
    page,
    pageSize: PAGE_SIZE,
  });

  const { data: filterOptions } = useFacilityFilters();

  useSeo({
    title: seoTitle,
    description: seoDescription,
    path: seoPath,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  const clearFilters = () => {
    setCounty("");
    setOwnership("");
    setLevel("");
    setSort("alphabetical");
  };

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-sage/40">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs
              items={[{ name: "Home", href: "/" }, { name: "Facilities", href: "/facilities" }, { name: title }]}
            />
            <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="text-sm font-semibold text-forest">Facility register</p>
                <h1 className="display-lg mt-3 text-ink">{title}</h1>
                <p className="mt-4 max-w-3xl text-lg leading-7 text-slate-soft">{description}</p>
              </div>
              <div className="lg:col-span-4 lg:text-right">
                <p className="text-sm text-slate-soft">
                  {isLoading && total === 0 ? (
                    "Loading facilities"
                  ) : (
                    <>
                      <span className="font-serif text-3xl font-medium text-ink tabular-nums">
                        {total.toLocaleString()}
                      </span>{" "}
                      {total === 1 ? "facility" : "facilities"}
                    </>
                  )}
                </p>
              </div>
            </div>
            <div className="mt-6 max-w-3xl">
              <SearchBox variant="filter" value={query} onFilter={setQuery} />
            </div>
          </div>
        </section>

        <div className="editorial-container py-8 lg:py-10">
          {showFacets && (
            <div className="mb-6 flex flex-wrap items-end gap-3 border-b border-rule pb-5">
              <SlidersHorizontal aria-hidden="true" className="mt-2.5 hidden h-4 w-4 text-slate-soft sm:block" />
              <Select value={county || undefined} onValueChange={setCounty}>
                <SelectTrigger className="h-10 w-44 rounded-none border-ink/25 bg-paper text-sm shadow-none">
                  <SelectValue placeholder="All counties" />
                </SelectTrigger>
                <SelectContent className="rounded-none border-rule">
                  {(filterOptions?.counties ?? []).map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={ownership || undefined} onValueChange={setOwnership}>
                <SelectTrigger className="h-10 w-52 rounded-none border-ink/25 bg-paper text-sm shadow-none">
                  <SelectValue placeholder="All ownership types" />
                </SelectTrigger>
                <SelectContent className="rounded-none border-rule">
                  {(filterOptions?.ownerships ?? []).map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={level || undefined} onValueChange={setLevel}>
                <SelectTrigger className="h-10 w-40 rounded-none border-ink/25 bg-paper text-sm shadow-none">
                  <SelectValue placeholder="All levels" />
                </SelectTrigger>
                <SelectContent className="rounded-none border-rule">
                  {(filterOptions?.levels ?? []).map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sort} onValueChange={(v) => setSort(v as FacilitySortValue)}>
                <SelectTrigger className="h-10 w-44 rounded-none border-ink/25 bg-paper text-sm shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-none border-rule">
                  {FACILITY_SORT_VALUES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {SORT_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                  Clear filters
                </button>
              )}
            </div>
          )}

          <DirectoryTable
            items={items}
            total={total}
            page={page}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
            isLoading={isLoading}
            variant={variant}
          />
          {isFetching && total > 0 && (
            <p className="mt-4 text-center text-xs text-slate-soft">Updating results</p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
