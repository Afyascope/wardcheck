import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface MobileNavigationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const primaryLinks = [
  { label: "Home", href: "/" },
  { label: "News", href: "/news" },
  { label: "Workforce", href: "/workforce" },
  { label: "Facilities", href: "/facilities" },
  { label: "Salary & Compensation", href: "/salary" },
  { label: "Healthcare Policy", href: "/policy" },
  { label: "Research", href: "/research" },
  { label: "Opinion", href: "/opinion" },
  { label: "Careers", href: "/careers" },
];

const facilityLinks = [
  { label: "Search facilities", href: "/search" },
  { label: "Facilities with reports", href: "/reported-facilities" },
  { label: "Facilities with zero reports", href: "/no-reports" },
  { label: "Reports directory", href: "/reports" },
];

export function MobileNavigation({ open, onOpenChange }: MobileNavigationProps) {
  const [query, setQuery] = useState("");
  const [, navigate] = useLocation();

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    onOpenChange(false);
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[92vw] max-w-[400px] border-r border-rule bg-paper p-0 shadow-none"
      >
        <SheetHeader className="border-b border-rule px-5 py-5 text-left">
          <SheetTitle className="font-serif text-2xl font-medium tracking-[-0.03em] text-ink">
            WardCheck
          </SheetTitle>
          <SheetDescription className="text-xs text-slate-soft">
            Healthcare workforce intelligence for Kenya and Africa.
          </SheetDescription>
        </SheetHeader>

        <div className="flex h-[calc(100dvh-7.25rem)] flex-col overflow-y-auto px-5 pb-10 pt-5">
          <form onSubmit={handleSearch} role="search" className="mb-6 flex">
            <label htmlFor="mobile-facility-search" className="sr-only">
              Search healthcare facilities
            </label>
            <input
              id="mobile-facility-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search facilities"
              className="min-h-11 min-w-0 flex-1 border border-ink/25 bg-paper px-3 text-sm text-ink placeholder:text-slate-soft/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
            />
            <button
              type="submit"
              aria-label="Search facilities"
              className="inline-flex min-h-11 w-11 items-center justify-center border border-l-0 border-ink/25 text-ink transition-colors hover:bg-sage"
            >
              <Search aria-hidden="true" className="h-4 w-4" />
            </button>
          </form>

          <nav aria-label="Mobile primary navigation">
            <ul className="divide-y divide-rule">
              {primaryLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className="flex min-h-11 items-center py-2.5 font-serif text-xl text-ink underline-offset-4 hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-7">
            <p className="text-xs font-semibold text-slate-soft">Facility data</p>
            <ul className="mt-2 space-y-2">
              {facilityLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className="text-sm text-slate-soft hover:text-forest hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 border-t border-rule pt-5">
            <Link
              href="/report"
              onClick={() => onOpenChange(false)}
              className="btn-signal w-full"
            >
              Report a facility
            </Link>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-soft">
              <Link href="/about" onClick={() => onOpenChange(false)} className="hover:text-forest">
                About
              </Link>
              <Link href="/contact" onClick={() => onOpenChange(false)} className="hover:text-forest">
                Contact
              </Link>
              <Link href="/admin/login" onClick={() => onOpenChange(false)} className="hover:text-forest">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
