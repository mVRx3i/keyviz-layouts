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

  const flexAlignment = alignmentForRow[text.alignment];

  // ───────────── With Icon ─────────────
  if (layout.showIcon && display.icon) {
    const Icon = display.icon;
    if (text.variant === "icon" || event.isArrow()) {
      return <div 
        className="w-full h-full flex"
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
        className="w-full h-full flex flex-col justify-between"
        style={{ alignItems }}
      >
        <Icon color={textColor} size={text.size * 0.5 * text.iconScale} strokeWidth={iconStrokeWidth} />
        <div style={{ ...textStyle, fontSize: text.size * 0.5 * text.textScale, ...labelStyle(label, text.letterSpacing) }}>
          {label}
        </div>
      </div>;
    }
  }
  // ───────────── With Symbol ─────────────
  else if (layout.showSymbol && display.symbol) {
    return <div
      className="w-full h-full flex flex-col"
      style={{
        ...textStyle,
        lineHeight: 1.4,
        fontSize: text.size * 0.56 * text.textScale,
        alignItems: flexAlignment.justifyContent,
        justifyContent: flexAlignment.alignItems
      }}
    >
      <span>{display.symbol}</span>
      <span style={{ fontWeight: text.boldText ? 700 : 600, ...labelStyle(display.label, text.letterSpacing) }}>
        {display.label}
      </span>
    </div>
  }
  // ───────────── Numpad ─────────────
  else if (event.isNumpad()) {
    return <div
      className="w-full h-full flex flex-col justify-between"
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
      className="w-full h-full flex"
      style={{ ...textStyle, alignItems: flexAlignment.alignItems, justifyContent: flexAlignment.justifyContent }}
    >
      <span style={labelStyle(label, text.letterSpacing)}>{label}</span>
    </div>
  );
}