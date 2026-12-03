export const DEFAULT_FONT_FAMILY = "Inter Variable";

/**
 * Fonts shown while the system list is loading (and as a fallback if the
 * enumeration command is not available, e.g. in a browser dev build).
 */
export const FALLBACK_FONT_FAMILIES = [
    DEFAULT_FONT_FAMILY,
    "Segoe UI",
    "Arial",
    "Verdana",
    "Tahoma",
    "Trebuchet MS",
    "Georgia",
    "Times New Roman",
    "Consolas",
    "Courier New",
    "Impact",
    "Comic Sans MS",
    "Bahnschrift",
    "Cascadia Mono",
];

/**
 * Builds a CSS font stack from a single family name. Quoting the family keeps
 * names with spaces (and most punctuation) valid, and the generic fallback
 * avoids a broken render if the font disappears.
 */
export function fontStack(fontFamily?: string): string {
    const family = fontFamily?.trim() || DEFAULT_FONT_FAMILY;
    const escaped = family.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    return `"${escaped}", "${DEFAULT_FONT_FAMILY}", sans-serif`;
}
