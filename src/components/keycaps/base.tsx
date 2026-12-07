import { fontStack } from "@/lib/fonts";
import { getKeyDisplay } from "@/lib/keymaps";
import { useKeyStyle } from "@/stores/key_style";
import { KeyEvent } from "@/types/event";
import { alignmentForRow } from "@/types/style";

// Letter spacing only applies to multi-character labels (words like "esc" or
// "page down"). Single characters and icons are left untouched, and labels never
// wrap: the keycap grows horizontally instead.
export const labelStyle = (label: string, spacing: number): React.CSSProperties => {
  if (label.length <= 1 || spacing <= 0) return { whiteSpace: "nowrap" };
  return {
    whiteSpace: "nowrap",
    letterSpacing: `${spacing}em`,
    // CSS adds letter-spacing after the last character as well; cancel it so
    // the label stays optically centered inside the keycap.
    marginRight: `-${spacing}em`,
  };
};

// Labels that only use plain Latin can be trimmed safely. Accented letters are
// included because their diacritic lives in the upper padding; raised glyphs
// such as ² ³ ¹ º ª and standalone symbols keep the full line box.
const trimmable = /^[\x20-\x7E\u00C0-\u024F]+$/;
// Only words and digits are trimmed. Standalone punctuation keeps the full
// line box because its ink does not match a cap or x-height edge.
const wordLike = /[\p{L}\p{N}]/u;
// Glyphs that go below the baseline need the descent space. Uppercase Q and J
// are trimmed: their tails are short enough to sit in the keycap padding, and
// keeping them untrimmed made their keycaps taller than the letters next to
// them. The cedilla is long, so Ç still keeps the descent space.
const descenders = /[gjpqy,;()[\]{}@$çÇ]/;
// Glyphs that reach above the x-height, so the cap edge is the better fit.
// Accented letters count: their diacritic reaches the cap edge or above it.
const ascenders = /[A-Z0-9bdfhklt\u00C0-\u024F]/;

type TrimEdge = "trim-both" | "trim-start" | "trim-end";

const displayCase = (
  value: string,
  caps: "uppercase" | "capitalize" | "lowercase",
): string => {
  if (caps === "uppercase") return value.toUpperCase();
  if (caps === "lowercase") return value.toLowerCase();
  return value.replace(
    /(^|\s)(\p{L})/gu,
    (_match: string, space: string, char: string) => space + char.toUpperCase(),
  );
};

// In auto-size mode the line box is trimmed to the real glyph height, which
// removes the descent space that makes short labels look too high. Browsers
// without `text-box-trim` ignore these properties and keep the current render.
const trimStyle = (
  label: string,
  enabled: boolean,
  trim: TrimEdge = "trim-both",
): React.CSSProperties => {
  if (!enabled) return {};

  if (trim === "trim-start") {
    // Symbols sit on the baseline and reach near the cap height, so trimming
    // the start edge removes the leading above them without touching their ink.
    return { textBoxTrim: "trim-start", textBoxEdge: "cap alphabetic" };
  }

  if (trim === "trim-end") {
    // Keep the descent space when the label has a glyph below the baseline.
    if (descenders.test(label)) return {};
    return { textBoxTrim: "trim-end", textBoxEdge: "cap alphabetic" };
  }

  if (!trimmable.test(label) || !wordLike.test(label) || descenders.test(label)) {
    return {};
  }
  return {
    textBoxTrim: "trim-both",
    textBoxEdge: ascenders.test(label) ? "cap alphabetic" : "ex alphabetic",
  };
};

export const KeycapBase = ({ event }: { event: KeyEvent }) => {
  const text = useKeyStyle((state) => state.text);
  const layout = useKeyStyle((state) => state.layout);
  const modifier = useKeyStyle((state) => state.modifier);
  const keyboardLayout = useKeyStyle((state) => state.keyboardLayout);
  const display = getKeyDisplay(event.name, keyboardLayout);

  const textColor = event.isModifier() && modifier.highlight ? modifier.textColor : text.color;
  const textStyle: React.CSSProperties = {
    color: textColor,
    lineHeight: 1.2,
    fontSize: text.size * text.textScale,
    textTransform: text.caps,
    fontFamily: fontStack(text.fontFamily),
    fontWeight: text.boldText ? 700 : 400,
  };

  const iconStrokeWidth = text.boldIcons ? text.iconStrokeWidth : undefined;

  const label = text.variant === "text-short"
    ? display.shortLabel ?? display.label
    : display.label;

  // Trim only single-line labels; the symbol and numpad layouts stack two
  // lines and keep their internal leading.
  const shownLabel = displayCase(label, text.caps);
  const labelTrim = trimStyle(shownLabel, layout.autoSize);

  const flexAlignment = alignmentForRow[text.alignment];

  // ───────────── With Icon ─────────────
  if (layout.showIcon && display.icon) {
    const Icon = display.icon;
    if (text.variant === "icon" || event.isArrow()) {
      return <div 
        className={layout.autoSize ? "flex" : "w-full h-full flex"}
        style={{ alignItems: flexAlignment.alignItems, justifyContent: flexAlignment.justifyContent }}
      >
        <Icon color={textColor} size={text.size * 0.8 * text.iconScale} strokeWidth={iconStrokeWidth} />
      </div>;
    } else {
      const alignItems = event.isModifier()
        ? layout.iconAlignment
        // flip alignment for column
        : flexAlignment.justifyContent;
      return <div
        className={layout.autoSize ? "flex flex-col" : "w-full h-full flex flex-col justify-between"}
        style={{ alignItems, ...(layout.autoSize && { gap: layout.iconGap }) }}
      >
        <Icon color={textColor} size={text.size * 0.5 * text.iconScale} strokeWidth={iconStrokeWidth} />
        <div style={{ ...textStyle, fontSize: text.size * 0.5 * text.textScale, ...labelStyle(label, text.letterSpacing), ...labelTrim }}>
          {label}
        </div>
      </div>;
    }
  }
  // ───────────── With Symbol ─────────────
  else if (layout.showSymbol && display.symbol) {
    const symbol = display.symbol;
    const symbolLabel = displayCase(display.label, text.caps);
    return <div
      className={layout.autoSize ? "flex flex-col" : "w-full h-full flex flex-col"}
      style={{
        ...textStyle,
        // Auto-size trims the outer edges of both lines, so a tighter base
        // line-height plus the configurable gap controls the space between them.
        lineHeight: layout.autoSize ? 1.1 : 1.4,
        fontSize: text.size * 0.56 * text.textScale,
        alignItems: flexAlignment.justifyContent,
        justifyContent: flexAlignment.alignItems,
        ...(layout.autoSize && { gap: layout.symbolGap }),
      }}
    >
      <span style={trimStyle(symbol, layout.autoSize, "trim-start")}>{symbol}</span>
      <span style={{
        fontWeight: text.boldText ? 700 : 600,
        ...labelStyle(display.label, text.letterSpacing),
        ...trimStyle(symbolLabel, layout.autoSize, "trim-end"),
      }}>
        {display.label}
      </span>
    </div>
  }
  // ───────────── Numpad ─────────────
  else if (event.isNumpad()) {
    return <div
      className={layout.autoSize ? "flex flex-col" : "w-full h-full flex flex-col justify-between"}
      style={{
        ...textStyle,
        fontSize: text.size * 0.5 * text.textScale,
        alignItems: flexAlignment.alignItems,
        justifyContent: flexAlignment.justifyContent
      }}
    >
      <div style={labelStyle(label, text.letterSpacing)}>{label}</div>
      {
        display.symbol && <div>{display.symbol}</div>
      }
    </div>;
  }
  // ───────────── Text Only ─────────────
  return (
    <div
      className={layout.autoSize ? "flex" : "w-full h-full flex"}
      style={{ ...textStyle, alignItems: flexAlignment.alignItems, justifyContent: flexAlignment.justifyContent }}
    >
      <span style={{ ...labelStyle(label, text.letterSpacing), ...labelTrim }}>{label}</span>
    </div>
  );
}