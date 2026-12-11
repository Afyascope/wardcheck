import { Link } from "wouter";
import { Mail } from "lucide-react";

const sections = [
  { label: "News", href: "/news" },
  { label: "Workforce", href: "/workforce" },
  { label: "Salary & Compensation", href: "/salary" },
  { label: "Healthcare Policy", href: "/policy" },
  { label: "Research", href: "/research" },
  { label: "Opinion", href: "/opinion" },
  { label: "Careers", href: "/careers" },
];

const facilityLinks = [
  { label: "Search facilities", href: "/search" },
  { label: "All registered facilities", href: "/facilities" },
  { label: "Facilities with reports", href: "/reported-facilities" },
  { label: "Facilities with zero reports", href: "/no-reports" },
  { label: "Reports directory", href: "/reports" },
];

const organisationLinks = [
  { label: "About WardCheck", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of use", href: "/terms" },
];

export function EditorialFooter() {
  return (
    <footer className="mt-auto border-t border-rule bg-paper">
      <div className="editorial-container">
        <div className="grid gap-10 py-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center bg-forest text-paper">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
                  <path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7V3Z" fill="currentColor" />
                </svg>
              </span>
              <span className="font-serif text-2xl font-medium tracking-[-0.04em] text-ink">
                WardCheck
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-soft">
              Independent healthcare workforce intelligence for Kenya and Africa.
              Facility records, workplace reports and editorial context for better
              career decisions.
            </p>
            <a
              href="mailto:support@wardcheck.co.ke"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline"
            >
              <Mail aria-hidden="true" className="h-4 w-4" />
              support@wardcheck.co.ke
            </a>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-xs font-semibold text-slate-soft">Sections</h2>
            <ul className="mt-3 space-y-2">
              {sections.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-ink hover:text-forest hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold text-slate-soft">Facility data</h2>
            <ul className="mt-3 space-y-2">
              {facilityLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-ink hover:text-forest hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold text-slate-soft">WardCheck</h2>
            <ul className="mt-3 space-y-2">
              {organisationLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-ink hover:text-forest hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/report" className="text-sm font-semibold text-signal hover:underline">
                  Report a facility
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-rule py-5 text-xs text-slate-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} WardCheck. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>Independent</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-rule sm:block" />
            <span>Evidence-led</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-rule sm:block" />
            <span>Privacy-first reporting</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
