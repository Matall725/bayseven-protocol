/**
 * Generates a 16x16 deterministic pixel avatar as an SVG string.
 */
export function generatePixelAvatar(seedString: string, themeColor: string = "blue"): string {
  // Simple deterministic hash
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = Math.imul(hash, 31) + seedString.charCodeAt(i) | 0;
  }

  // Palettes (Main, Dark, Skin, Hair)
  const palettes: Record<string, string[]> = {
    blue: ["#3b82f6", "#1e3a8a", "#fcd34d", "#1f2937"],
    red: ["#ef4444", "#7f1d1d", "#fcd34d", "#b45309"],
    green: ["#10b981", "#064e3b", "#fcd34d", "#0f766e"],
    purple: ["#a855f7", "#581c87", "#fcd34d", "#4c1d95"],
    orange: ["#f97316", "#7c2d12", "#fcd34d", "#713f12"],
    gray: ["#6b7280", "#374151", "#fcd34d", "#d1d5db"]
  };

  const palette = (typeof palettes[themeColor] !== 'undefined' && Object.hasOwn(palettes, themeColor)) ? palettes[themeColor] : palettes["blue"];
  const [cMain, cDark, cSkin, cHair] = palette;
  const cEye = "#000000";

  // Generate 8x16 left side, then mirror
  const pixels: string[][] = Array(16).fill(null).map(() => Array(16).fill(""));

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 8; x++) {
      // Deterministic pseudo-random number based on coords and hash
      const prng = (Math.imul(hash ^ (y * 16 + x), 0x9e3779b1)) >>> 0;
      const v = prng % 100;

      let color = "";

      // Basic structured generation (Hair top, Face middle, Body bottom)
      if (y >= 1 && y <= 4 && x >= 2 && x <= 7) {
        if (v > 20) color = cHair;
      } else if (y >= 5 && y <= 9 && x >= 3 && x <= 7) {
        if (y === 6 && x === 5) color = cEye; // Eye position
        else if (v > 10) color = cSkin;
      } else if (y >= 10 && y <= 15 && x >= 2 && x <= 7) {
        if (v > 60) color = cDark;
        else if (v > 20) color = cMain;
      }

      pixels[y][x] = color;
      pixels[y][15 - x] = color; // Mirror
    }
  }

  // Build SVG rects
  let rects = "";
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (pixels[y][x]) {
        rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pixels[y][x]}" />`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`;
}
