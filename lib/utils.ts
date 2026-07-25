import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * For use with ReactMarkdown: only allow http(s) links; block javascript:, data:, etc.
 */
export function safeMarkdownLink(href: string | null | undefined): string {
  if (href == null || typeof href !== "string" || href.trim() === "") return "#";
  try {
    const u = new URL(href.trim());
    if (u.protocol === "https:" || u.protocol === "http:") return href.trim();
  } catch {
    // invalid URL
  }
  return "#";
}
