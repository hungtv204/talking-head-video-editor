import { continueRender, delayRender, staticFile } from "remotion";
import fontEntries from "./fontEntries.json";

let loadedPromise: Promise<void> | null = null;

/**
 * Loads all downloaded local Vietnamese luxury fonts (Playfair Display,
 * Cormorant Garamond, Be Vietnam Pro, Oswald, Anton) deterministically
 * before Remotion captures frames.
 */
export function ensureLuxuryFontsLoaded(): void {
  if (typeof window === "undefined" || typeof FontFace === "undefined") {
    return;
  }
  if (loadedPromise) {
    return;
  }

  const handle = delayRender("Loading luxury Vietnamese fonts");
  loadedPromise = (async () => {
    try {
      const promises = fontEntries.map(async (entry) => {
        const face = new FontFace(
          entry.family,
          `url("${staticFile(entry.file)}") format("woff2")`,
          {
            style: entry.style.trim(),
            weight: entry.weight.trim(),
            unicodeRange: entry.unicodeRange.trim(),
          },
        );
        const loaded = await face.load();
        document.fonts.add(loaded);
      });
      await Promise.all(promises);
      await document.fonts.ready;
    } finally {
      continueRender(handle);
    }
  })();
}

export const FONT_SANS_PRO = '"Be Vietnam Pro", "Segoe UI", sans-serif';
export const FONT_SERIF_PLAYFAIR = '"Playfair Display", "Times New Roman", serif';
export const FONT_SERIF_CORMORANT = '"Cormorant Garamond", "Times New Roman", serif';
export const FONT_DISPLAY_ANTON = '"Anton", "Oswald", sans-serif';
export const FONT_CONDENSED_OSWALD = '"Oswald", "Be Vietnam Pro", sans-serif';
