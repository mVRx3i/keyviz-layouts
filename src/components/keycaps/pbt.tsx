import { easeInOutExpo, gradientCss } from "@/lib/utils";
import { useKeyStyle } from "@/stores/key_style";
import { motion } from "motion/react";
import { KeycapProps } from ".";
import { KeycapBase } from "./base";
import { PressCount } from "./press-count";

export const PBTKeycap = ({ event, isPressed, lastest }: KeycapProps) => {
    const color = useKeyStyle((state) => state.color);
    const text = useKeyStyle((state) => state.text);
    const border = useKeyStyle((state) => state.border);
    const modifier = useKeyStyle((state) => state.modifier);
    const layout = useKeyStyle((state) => state.layout);
    const showPressCount = layout.showPressCount;

    const bgColor = event.isModifier() && modifier.highlight ? modifier.color : color.color;
    const secondaryBgColor = event.isModifier() && modifier.highlight ? modifier.secondaryColor : color.secondaryColor;
    const textColor = event.isModifier() && modifier.highlight ? modifier.textColor : text.color;
    const borderColor = event.isModifier() && modifier.highlight ? modifier.borderColor : border.color;
    const gradient = event.isModifier() && modifier.highlight ? modifier.gradient : color.gradient;
    // Without fit-to-content the plate uses its base overhang, so the adjusted
    // values only apply while the content controls are on.
    const plateOverhangX = layout.autoSize ? layout.pbtPlateOverhangX : 0.3;
    const plateOverhangY = layout.autoSize ? layout.pbtPlateOverhangY : 0.55;

    return (
        <div
            style={{
                position: "relative",
                height: layout.autoSize ? "auto" : text.size * (2.2 + plateOverhangY),
                minWidth: layout.autoSize ? undefined : text.size * (event.isModifier() ? 3 : 2.75),
                ...(layout.autoSize && {
                    paddingInline: text.size * plateOverhangX,
                    paddingBottom: text.size * plateOverhangY,
                }),
                borderRadius: border.radius * (text.size * 1.25),
                background: gradient.enabled ? gradientCss(gradient.bottom) : secondaryBgColor,
                boxShadow: `0 0 0 ${border.enabled ? border.width : 0}px ${borderColor}`,
            }}
        >
            {(lastest && showPressCount && event.pressedCount > 1) && <PressCount count={event.pressedCount} />}
            <motion.div
                animate={{ y: isPressed ? text.size * 0.15 : 0 }}
                transition={{ ease: easeInOutExpo, duration: 0.1 }}
                style={{
                    height: layout.autoSize ? "auto" : text.size * 2.2,
                    minWidth: layout.autoSize
                        ? (layout.minWidth > 0 ? layout.minWidth : undefined)
                        : text.size * 2,

                    marginInline: layout.autoSize ? 0 : text.size * plateOverhangX,
                    paddingInline: layout.autoSize
                        ? layout.paddingX
                        : text.size * (border.radius < 0.75 ? 0.5 : (0.5 + border.radius - 0.75)),
                    paddingBlock: layout.autoSize ? layout.paddingY : text.size * 0.4,

                    fontSize: text.size,
                    color: textColor,

                    borderBottom: `.06em solid ${gradient.enabled ? gradient.top.to : bgColor}`,
                    borderRadius: border.radius * (text.size * 1.25),

                    background: gradient.enabled ? gradientCss(gradient.top) : bgColor,

                    boxShadow: `0 0 0 ${border.enabled ? border.width : 0}px ${borderColor}`,
                }}
            >
                <KeycapBase event={event} />
            </motion.div>
        </div>
    );
}