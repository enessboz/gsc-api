import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("tr-TR").format(n);
}

export function formatPercent(n: number, decimals = 1): string {
  return `%${n.toFixed(decimals)}`;
}

export function formatPosition(n: number): string {
  return n.toFixed(1);
}

export function truncateUrl(url: string, maxLength = 60): string {
  try {
    const u = new URL(url);
    const path = u.pathname + u.search;
    if (path.length <= maxLength) return path;
    return path.slice(0, maxLength - 3) + "...";
  } catch {
    if (url.length <= maxLength) return url;
    return url.slice(0, maxLength - 3) + "...";
  }
}

export function safeDiv(a: number, b: number): number {
  return b === 0 ? 0 : a / b;
}

export function percentChange(oldVal: number, newVal: number): number {
  if (oldVal === 0) return newVal > 0 ? 100 : 0;
  return ((newVal - oldVal) / oldVal) * 100;
}
