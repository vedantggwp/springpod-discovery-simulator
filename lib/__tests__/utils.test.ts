import { describe, it, expect } from "vitest";
import { safeMarkdownLink } from "../utils";

describe("safeMarkdownLink", () => {
  it("returns # for null", () => {
    expect(safeMarkdownLink(null)).toBe("#");
  });

  it("returns # for undefined", () => {
    expect(safeMarkdownLink(undefined)).toBe("#");
  });

  it("returns # for empty string", () => {
    expect(safeMarkdownLink("")).toBe("#");
    expect(safeMarkdownLink("   ")).toBe("#");
  });

  it("returns href for https", () => {
    expect(safeMarkdownLink("https://example.com")).toBe("https://example.com");
    expect(safeMarkdownLink("  https://example.com  ")).toBe("https://example.com");
  });

  it("returns href for http", () => {
    expect(safeMarkdownLink("http://example.com")).toBe("http://example.com");
  });

  it("returns # for javascript: URL", () => {
    expect(safeMarkdownLink("javascript:alert(1)")).toBe("#");
  });

  it("returns # for data: URL", () => {
    expect(safeMarkdownLink("data:text/html,<script>alert(1)</script>")).toBe("#");
  });

  it("returns # for invalid URL", () => {
    expect(safeMarkdownLink("not-a-url")).toBe("#");
  });
});
