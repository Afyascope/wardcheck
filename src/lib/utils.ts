import { twMerge } from 'tailwind-merge';

import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getReportBadgeClasses(count: number): string {
  const base =
    "inline-flex items-center border px-2 py-0.5 text-[0.7rem] font-semibold leading-5";
  if (count <= 0) {
    return `${base} border-sage-deep bg-sage text-forest`;
  }
  if (count <= 2) {
    return `${base} border-signal/20 bg-signal/5 text-signal`;
  }
  if (count <= 5) {
    return `${base} border-signal/30 bg-signal/10 text-signal`;
  }
  if (count <= 9) {
    return `${base} border-signal/40 bg-signal/15 text-[#7e241f]`;
  }
  return `${base} border-signal/50 bg-signal/20 text-[#6b1d19]`;
}

export function formatReportCount(count: number): string {
  return `${count.toLocaleString()} report${count === 1 ? "" : "s"}`;
}
