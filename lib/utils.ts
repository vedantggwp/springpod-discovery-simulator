import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Accept only HTTP(S) image URLs. This blocks executable and embedded-data URLs.
 */
export function safeImageUrl(url: string | null | undefined): string | null {
  if (url == null || typeof url !== "string" || url.trim() === "") return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return url.trim();
  } catch {
    // Invalid URLs are rejected below.
  }
  return null;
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
