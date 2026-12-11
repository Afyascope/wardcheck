import { useLocation } from "wouter";
import { ChevronLeft, ChevronRight, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatReportCount, getReportBadgeClasses } from "@/lib/utils";
import type { FacilityDirectoryItem } from "@/types/api";

type DirectoryVariant = "directory" | "reported";

type DirectoryTableProps = {
  items: FacilityDirectoryItem[];
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  variant?: DirectoryVariant;
  emptyTitle?: string;
  emptyMessage?: string;
};

function ConcernBadge({ concern }: { concern?: string | null }) {
  if (!concern) {
    return <span className="text-xs text-slate-soft">No common concern yet</span>;
  }
  return (
    <span className="inline-flex items-center border border-signal/25 bg-signal/5 px-2 py-0.5 text-[0.7rem] font-semibold text-signal">
      {concern}
    </span>
  );
}

function StatusBadge({ count }: { count: number }) {
  return count > 0 ? (
    <span className="inline-flex items-center border border-signal/25 bg-signal/5 px-2 py-0.5 text-[0.7rem] font-semibold text-signal">
      Has reports
    </span>
  ) : (
    <span className="inline-flex items-center border border-sage-deep bg-sage px-2 py-0.5 text-[0.7rem] font-semibold text-forest">
      No reports
    </span>
  );
}

function formatUpdatedAt(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function SkeletonRows({ rows }: { rows: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i}>
          {Array.from({ length: 7 }).map((__, j) => (
            <TableCell key={j}>
              <div className="h-4 animate-pulse bg-sage" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="border-y border-rule py-14 text-center">
      <Building2 aria-hidden="true" className="mx-auto mb-4 h-10 w-10 text-slate-soft" />
      <h3 className="font-serif text-2xl text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-soft">{message}</p>
    </div>
  );
}

export function DirectoryTable({
  items,
  total,
  page,
  pageSize,
  onPageChange,
  isLoading = false,
  variant = "directory",
  emptyTitle = "No facilities found",
  emptyMessage = "No facilities match your search.",
}: DirectoryTableProps) {
  const [, navigate] = useLocation();

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, total);
  const isReported = variant === "reported";

  return (
    <div>
      <div className="hidden overflow-hidden border-y border-rule md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-sage/60 hover:bg-sage/60">
              <TableHead className="text-xs font-semibold text-slate-soft">Facility</TableHead>
              <TableHead className="text-xs font-semibold text-slate-soft">County</TableHead>
              <TableHead className="text-xs font-semibold text-slate-soft">Level</TableHead>
              {variant === "directory" && (
                <TableHead className="text-xs font-semibold text-slate-soft">Ownership</TableHead>
              )}
              <TableHead className="text-xs font-semibold text-slate-soft">Reports</TableHead>
              {isReported ? (
                <>
                  <TableHead className="text-xs font-semibold text-slate-soft">Common concern</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-soft">Last updated</TableHead>
                </>
              ) : (
                <TableHead className="text-xs font-semibold text-slate-soft">Status</TableHead>
              )}
              <TableHead className="text-right text-xs font-semibold text-slate-soft">View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && items.length === 0 ? (
              <SkeletonRows rows={pageSize} />
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="p-0">
                  <EmptyState title={emptyTitle} message={emptyMessage} />
                </TableCell>
              </TableRow>
            ) : (
              items.map((f) => (
                <TableRow
                  key={f.id}
                  onClick={() => navigate(`/facility/${f.slug}`)}
                  className="cursor-pointer border-rule transition-colors hover:bg-sage/40"
                >
                  <TableCell className="py-3">
                    <span
                      role="link"
                      tabIndex={0}
                      className="cursor-pointer font-serif text-[1.05rem] font-medium text-ink hover:text-forest focus:outline-none focus:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/facility/${f.slug}`);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          e.stopPropagation();
                          navigate(`/facility/${f.slug}`);
                        }
                      }}
                    >
                      {f.facilityName}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-slate-soft">{f.county}</TableCell>
                  <TableCell className="text-sm text-slate-soft">{f.level}</TableCell>
                  {variant === "directory" && (
                    <TableCell className="text-sm text-slate-soft">{f.ownership}</TableCell>
                  )}
                  <TableCell>
                    <span className={getReportBadgeClasses(f.reportsReceived)}>
                      {formatReportCount(f.reportsReceived)}
                    </span>
                  </TableCell>
                  {isReported ? (
                    <>
                      <TableCell>
                        <ConcernBadge concern={f.mostCommonConcern ?? null} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-slate-soft">
                        {formatUpdatedAt(f.lastUpdated)}
                      </TableCell>
                    </>
                  ) : (
                    <TableCell>
                      <StatusBadge count={f.reportsReceived} />
                    </TableCell>
                  )}
                  <TableCell className="text-right">
                    <span
                      role="link"
                      tabIndex={0}
                      aria-label={`View ${f.facilityName}`}
                      className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-forest hover:underline focus:outline-none focus:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/facility/${f.slug}`);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          e.stopPropagation();
                          navigate(`/facility/${f.slug}`);
                        }
                      }}
                    >
                      View
                      <ChevronRight aria-hidden="true" className="h-4 w-4" />
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ul className="divide-y divide-rule border-y border-rule md:hidden">
        {isLoading && items.length === 0
          ? Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className="py-4">
                <div className="mb-3 h-4 w-1/2 animate-pulse bg-sage" />
                <div className="h-3 w-2/3 animate-pulse bg-sage" />
              </li>
            ))
          : items.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => navigate(`/facility/${f.slug}`)}
                  className="block w-full cursor-pointer py-4 text-left transition-colors hover:bg-sage/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-serif text-lg font-medium text-ink">{f.facilityName}</div>
                      <div className="mt-0.5 text-xs text-slate-soft">
                        {f.county}, {f.level}
                        {variant === "directory" && `, ${f.ownership}`}
                      </div>
                    </div>
                    <ChevronRight aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-slate-soft" />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className={getReportBadgeClasses(f.reportsReceived)}>
                      {formatReportCount(f.reportsReceived)}
                    </span>
                    {isReported ? (
                      <ConcernBadge concern={f.mostCommonConcern ?? null} />
                    ) : (
                      <StatusBadge count={f.reportsReceived} />
                    )}
                  </div>
                </button>
              </li>
            ))}
      </ul>

      {total === 0 && items.length === 0 && !isLoading && (
        <div className="md:hidden">
          <EmptyState title={emptyTitle} message={emptyMessage} />
        </div>
      )}

      {total > 0 && (
        <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-slate-soft">
            Showing {start}–{end} of {total.toLocaleString()} facilities
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-none border-ink/25"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            >
              <ChevronLeft aria-hidden="true" className="h-4 w-4" />
              Previous
            </Button>
            <span className="text-sm text-slate-soft">
              Page {currentPage} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="rounded-none border-ink/25"
              disabled={currentPage >= pageCount}
              onClick={() => onPageChange(Math.min(pageCount, currentPage + 1))}
            >
              Next
              <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
