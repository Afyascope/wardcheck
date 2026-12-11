import { useState, useRef, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSearchHospitals } from "@/hooks/api-client";
import { useDebounce } from "@/hooks/use-debounce";
import { getReportBadgeClasses } from "@/lib/utils";

type SearchBoxProps = {
  variant?: "search" | "filter";
  value?: string;
  onFilter?: (value: string) => void;
};

export function SearchBox({ variant = "search", value, onFilter }: SearchBoxProps) {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const isFilter = variant === "filter";
  const [internalQuery, setInternalQuery] = useState("");
  const query = isFilter ? (value ?? "") : internalQuery;
  const debouncedQuery = useDebounce(query, 300);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { data: hospitals } = useSearchHospitals(
    { q: debouncedQuery, limit: 5 },
    {
      query: {
        enabled: !isFilter && debouncedQuery.length > 1,
        queryKey: ["search-hospitals-nav", debouncedQuery],
      },
    }
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateQuery = (next: string) => {
    if (isFilter) {
      onFilter?.(next);
    } else {
      setInternalQuery(next);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFilter) return;
    if (query.trim()) {
      const params = new URLSearchParams(searchString);
      params.set("q", query.trim());
      setLocation(`/search?${params.toString()}`);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-2xl" ref={wrapperRef}>
      <form onSubmit={handleSubmit} role="search" className="relative">
        <div className="relative flex items-center">
          <Search
            aria-hidden="true"
            className="absolute left-3.5 h-5 w-5 text-slate-soft"
          />
          <label htmlFor={isFilter ? "directory-filter" : "facility-search"} className="sr-only">
            {isFilter ? "Filter facilities" : "Search healthcare facilities"}
          </label>
          <Input
            id={isFilter ? "directory-filter" : "facility-search"}
            type="search"
            value={query}
            onChange={(e) => {
              updateQuery(e.target.value);
              if (!isFilter) setIsOpen(true);
            }}
            onFocus={() => !isFilter && setIsOpen(true)}
            placeholder={
              isFilter
                ? "Search facility name or county"
                : "Search by facility name, county, or registration"
            }
            className={`h-12 w-full border border-ink/25 bg-paper pl-11 text-base text-ink shadow-none placeholder:text-slate-soft/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15 ${
              isFilter ? "pr-12" : "pr-28"
            }`}
          />
          {isFilter ? (
            <button
              type="button"
              aria-label="Clear filter"
              onClick={() => updateQuery("")}
              disabled={!query}
              className="absolute right-2 flex h-9 w-9 items-center justify-center text-slate-soft transition-colors hover:text-ink disabled:pointer-events-none disabled:opacity-0"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              className="absolute right-1.5 inline-flex h-9 items-center justify-center border border-ward-blue bg-ward-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-[#163f62]"
            >
              Search
            </button>
          )}
        </div>
      </form>

      {!isFilter && isOpen && debouncedQuery.length > 1 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden border border-rule bg-paper shadow-md">
          {hospitals && hospitals.length > 0 ? (
            <ul className="py-1">
              {hospitals.map((h) => (
                <li key={h.id}>
                  <button
                    type="button"
                    className="flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-sage/70"
                    onClick={() => {
                      setLocation(`/facility/${h.slug}`);
                      setIsOpen(false);
                      setInternalQuery("");
                    }}
                  >
                    <div className="font-serif text-lg font-medium text-ink">{h.facilityName}</div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-soft">
                      <span>
                        {h.county} County, {h.level}
                      </span>
                      <span className={getReportBadgeClasses(h.reportsReceived)}>
                        {h.reportsReceived} report{h.reportsReceived !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
              <li className="border-t border-rule">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full px-4 py-2.5 text-left text-sm font-semibold text-forest hover:bg-sage/70"
                >
                  See all results for "{query}"
                </button>
              </li>
            </ul>
          ) : (
            <div className="p-4 text-center text-sm text-slate-soft">
              No facilities found matching "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
