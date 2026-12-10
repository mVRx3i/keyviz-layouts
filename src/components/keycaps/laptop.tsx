import { darken, gradientCss, lighten } from "@/lib/utils";
import { useKeyStyle } from "@/stores/key_style";
import type { KeycapProps } from ".";
import { KeycapBase } from "./base";
import { PressCount } from "./press-count";

export const LaptopKeycap = ({ event, lastest, isPressed }: KeycapProps) => {
    const color = useKeyStyle((state) => state.color);
    const text = useKeyStyle((state) => state.text);
    const border = useKeyStyle((state) => state.border);
    const modifier = useKeyStyle((state) => state.modifier);
    const layout = useKeyStyle((state) => state.layout);
    const showPressCount = layout.showPressCount;

    const bgColor = event.isModifier() && modifier.highlight ? modifier.color : color.color;
    const textColor = event.isModifier() && modifier.highlight ? modifier.textColor : text.color;
    const borderColor = event.isModifier() && modifier.highlight ? modifier.borderColor : border.color;
    const gradient = event.isModifier() && modifier.highlight ? modifier.gradient : color.gradient;

    return (
        <div
            style={{
                position: "relative",
                height: layout.autoSize ? "auto" : text.size * 2.25,
                minWidth: layout.autoSize
                    ? (layout.minWidth > 0 ? layout.minWidth : undefined)
                    : text.size * (event.isModifier() ? 2.5 : 2.25),

                paddingInline: layout.autoSize
                    ? layout.paddingX
                    : text.size * (border.radius < 0.75 ? 0.5 : (0.5 + border.radius - 0.75)),
                paddingBlock: layout.autoSize ? layout.paddingY : text.size * 0.4,

                fontSize: text.size,
                color: textColor,

                borderRadius: border.radius * (text.size * 1.25),

                background: gradient.enabled ? gradientCss(gradient.top) : bgColor,

                boxShadow: [
                    // With a gradient the inner shading is neutral, so it does not
                    // clash with the two chosen colors.
                    gradient.enabled
                        ? (isPressed ? "inset 0 .05em .2em 0 #00000040" : "inset 0 .05em .1em 0 #ffffff1f")
                        : (isPressed ? `inset 0 .05em .2em 0 ${darken(bgColor, 0.2)}` : `inset 0 .05em .1em 0 ${lighten(bgColor, 0.2)}`),
                    border.enabled && `0 0 0 ${border.width}px ${borderColor}`,
                    `0 .1em .1em 0 #00000080`,
                ].join(", "),

                transition: "box-shadow 0.1s ease",
            }}
        >
            {(showPressCount && lastest && event.pressedCount > 1) && <PressCount count={event.pressedCount} />}
            <KeycapBase event={event} />
        </div>
    );
};