import { describe, expect, it } from "vitest";
import { generatePixelAvatar } from "@/lib/avatars";

describe("generatePixelAvatar", () => {
  it("generates deterministic SVG string", () => {
    const svg1 = generatePixelAvatar("Lin", "blue");
    const svg2 = generatePixelAvatar("Lin", "blue");
    const svg3 = generatePixelAvatar("Mara", "red");
    
    expect(svg1).toEqual(svg2);
    expect(svg1).not.toEqual(svg3);
    expect(svg1).toContain("<svg");
    expect(svg1).toContain("</svg>");
    expect(svg1).toContain("shape-rendering=\"crispEdges\"");
    expect(svg1).toContain('viewBox="0 0 16 16"');
  });
});
