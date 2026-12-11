import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { format } from "date-fns";
import { ChevronDown, Flag, Menu, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { MobileNavigation } from "./MobileNavigation";

const navigation = [
  { label: "Home", href: "/" },
  { label: "News", href: "/news" },
  { label: "Workforce", href: "/workforce" },
  { label: "Facilities", href: "/facilities", facilities: true },
  { label: "Salary & Compensation", href: "/salary" },
  { label: "Healthcare Policy", href: "/policy" },
  { label: "Research", href: "/research" },
  { label: "Opinion", href: "/opinion" },
  { label: "Careers", href: "/careers" },
];

const facilityMenu = [
  {
    title: "Directory",
    links: [
      { label: "All registered facilities", href: "/facilities" },
      { label: "Facilities with reports", href: "/reported-facilities" },
      { label: "Facilities with zero reports", href: "/no-reports" },
    ],
  },
  {
    title: "Workplace data",
    links: [
      { label: "Reports directory", href: "/reports" },
      { label: "National statistics", href: "/#national-statistics" },
      { label: "Search facilities", href: "/search" },
    ],
  },
];

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-3 focus-visible:outline-none">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center bg-forest text-paper"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7V3Z" fill="currentColor" />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="block font-serif text-[2rem] font-medium leading-[0.85] tracking-[-0.045em] text-ink">
          WardCheck
        </span>
        <span className="mt-1 block text-[0.62rem] font-semibold leading-4 text-slate-soft">
          Healthcare workforce intelligence
        </span>
      </span>
    </Link>
  );
}

function HeaderSearch() {
  const [query, setQuery] = useState("");
  const [, navigate] = useLocation();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="hidden items-center xl:flex">
      <label htmlFor="header-facility-search" className="sr-only">
        Search healthcare facilities
      </label>
      <input
        id="header-facility-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search facilities"
        className="h-10 w-48 border border-ink/20 bg-paper px-3 text-sm text-ink placeholder:text-slate-soft/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15"
      />
      <button
        type="submit"
        aria-label="Search facilities"
        className="inline-flex h-10 w-10 items-center justify-center border border-l-0 border-ink/20 text-ink transition-colors hover:bg-sage"
      >
        <Search aria-hidden="true" className="h-4 w-4" />
      </button>
    </form>
  );
}

function FacilitiesDropdown({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const closeOnBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!containerRef.current?.contains(event.relatedTarget as Node | null)) {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={closeOnBlur}
    >
      <div className="flex items-center">
        <Link
          href="/facilities"
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex h-11 items-center border-b-2 px-0.5 text-[0.8rem] font-semibold transition-colors",
            active
              ? "border-forest text-forest"
              : "border-transparent text-ink hover:border-forest/40 hover:text-forest",
          )}
        >
          Facilities
        </Link>
        <button
          type="button"
          aria-label="Open facility data menu"
          aria-expanded={open}
          aria-controls="facilities-mega-menu"
          onClick={() => setOpen((value) => !value)}
          className="ml-1 flex h-11 w-6 items-center justify-center text-slate-soft hover:text-forest"
        >
          <ChevronDown
            aria-hidden="true"
            className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          />
        </button>
      </div>

      {open && (
        <div
          id="facilities-mega-menu"
          className="absolute left-0 top-full z-50 w-[520px] border border-rule bg-paper p-6 shadow-md"
        >
          <div className="grid grid-cols-2 gap-8">
            {facilityMenu.map((group) => (
              <div key={group.title}>
                <p className="text-xs font-semibold text-slate-soft">{group.title}</p>
                <ul className="mt-3 space-y-1">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className="block border-b border-transparent py-1.5 font-serif text-[1.05rem] text-ink hover:border-rule hover:text-forest"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t border-rule pt-4">
            <Link
              href="/report"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-signal hover:underline"
            >
              <Flag aria-hidden="true" className="h-4 w-4" />
              Report a facility
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function EditorialHeader() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const today = new Date();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="border-b border-rule bg-paper">
        <div className="editorial-container">
          <div className="flex items-center justify-between gap-4 border-b border-rule py-2 text-[0.72rem] text-slate-soft">
            <time dateTime={today.toISOString().slice(0, 10)}>
              {format(today, "EEEE, MMMM d, yyyy")}
            </time>
            <p className="hidden lg:block">Independent healthcare workforce intelligence</p>
            <div className="flex items-center gap-4">
              <Link href="/about" className="hover:text-forest hover:underline">
                About
              </Link>
              <Link href="/contact" className="hidden hover:text-forest hover:underline sm:inline">
                Contact
              </Link>
              <Link href="/admin/login" className="hover:text-forest hover:underline">
                Sign in
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 py-5">
            <Wordmark />

            <div className="flex items-center gap-2 sm:gap-3">
              <HeaderSearch />
              <Link
                href="/search"
                aria-label="Search facilities"
                className="hidden h-10 w-10 items-center justify-center border border-ink/20 text-ink hover:bg-sage min-[380px]:inline-flex xl:hidden"
              >
                <Search aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href="/report"
                aria-label="Report a facility"
                className="inline-flex h-10 w-10 items-center justify-center bg-signal text-white hover:bg-[#8f2a23] md:hidden"
              >
                <Flag aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href="/report"
                className="btn-signal hidden md:inline-flex"
              >
                <Flag aria-hidden="true" className="h-4 w-4" />
                Report a facility
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                aria-expanded={mobileOpen}
                className="inline-flex h-10 w-10 items-center justify-center border border-ink/20 text-ink hover:bg-sage lg:hidden"
              >
                <Menu aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="sticky top-0 z-40 hidden border-y border-rule bg-paper lg:block"
        >
          <div className="editorial-container">
            <ul className="flex items-stretch justify-between gap-2">
              {navigation.map((item) => {
                const active =
                  item.href === "/"
                    ? location === "/"
                    : location === item.href || location.startsWith(`${item.href}/`);

                if (item.facilities) {
                  return (
                    <li key={item.href} className="flex items-center">
                      <FacilitiesDropdown active={active} />
                    </li>
                  );
                }

                return (
                  <li key={item.href} className="flex items-center">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-11 items-center border-b-2 px-0.5 text-[0.8rem] font-semibold transition-colors",
                        active
                          ? "border-forest text-forest"
                          : "border-transparent text-ink hover:border-forest/40 hover:text-forest",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </header>

      <MobileNavigation open={mobileOpen} onOpenChange={setMobileOpen} />
    </>
  );
}
