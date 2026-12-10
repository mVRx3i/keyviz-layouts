import { easeInOutExpo, gradientCss } from "@/lib/utils";
import { useKeyStyle } from "@/stores/key_style";
import { motion } from "motion/react";
import type { KeycapProps } from ".";
import { KeycapBase } from "./base";
import { PressCount } from "./press-count";

export const LowProfileKeycap = ({ event, isPressed, lastest }: KeycapProps) => {
    const color = useKeyStyle((state) => state.color);
    const text = useKeyStyle((state) => state.text);
    const border = useKeyStyle((state) => state.border);
    const modifier = useKeyStyle((state) => state.modifier);
    const layout = useKeyStyle((state) => state.layout);
    const showPressCount = layout.showPressCount;

    const bgColor = event.isModifier() && modifier.highlight ? modifier.color : color.color;
    const secondaryColor = event.isModifier() && modifier.highlight ? modifier.secondaryColor : color.secondaryColor;
    const textColor = event.isModifier() && modifier.highlight ? modifier.textColor : text.color;
    const borderColor = event.isModifier() && modifier.highlight ? modifier.borderColor : border.color;
    const gradient = event.isModifier() && modifier.highlight ? modifier.gradient : color.gradient;
    // Without fit-to-content the plate uses its base overhang, so the adjusted
    // value only applies while the content controls are on.
    const plateOverhang = layout.autoSize ? layout.lowProfilePlateOverhang : 0.25;

    return (
        <div
            style={{
                position: "relative",
                height: layout.autoSize ? "auto" : text.size * (2.25 + plateOverhang),
                minWidth: layout.autoSize ? undefined : text.size * (event.isModifier() ? 2.5 : 2.25),
                ...(layout.autoSize && { paddingBottom: text.size * plateOverhang }),
            }}
        >
            {(lastest && showPressCount && event.pressedCount > 1) && <PressCount count={event.pressedCount} />}
            <motion.div
                animate={{ y: isPressed ? text.size * 0.25 : 0 }}
                transition={{ ease: easeInOutExpo, duration: 0.1 }}
                style={{
                    zIndex: 2,
                    position: "relative",
                    height: layout.autoSize ? "auto" : text.size * 2.25,
                    minWidth: layout.autoSize && layout.minWidth > 0 ? layout.minWidth : undefined,

                    paddingInline: layout.autoSize
                        ? layout.paddingX
                        : text.size * (border.radius < 0.75 ? 0.5 : (0.5 + border.radius - 0.75)),
                    paddingBlock: layout.autoSize ? layout.paddingY : text.size * 0.4,

                    fontSize: text.size,
                    color: textColor,

                    borderStyle: "solid",
                    borderWidth: border.enabled ? border.width : 0,
                    borderColor: borderColor,
                    borderRadius: border.radius * (text.size * 1.25),

                    background: gradient.enabled ? gradientCss(gradient.top) : bgColor,
                }}
            >
                <KeycapBase event={event} />
            </motion.div>
            {/* Both plates share the same top edge, so the lower plate only shows
                below the top cap. When the key is pressed the cap sinks, and the
                plate shrinks from its top by the same distance, so no strip of the
                plate shows above the cap. */}
            <motion.div
                animate={{ top: isPressed ? text.size * 0.25 : 0 }}
                transition={{ ease: easeInOutExpo, duration: 0.1 }}
                style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    width: "100%",
                    zIndex: 1,
                    borderStyle: "solid",
                    borderWidth: border.enabled ? border.width : 0,
                    borderColor: borderColor,
                    borderRadius: border.radius * (text.size * 1.25),

                    background: gradient.enabled ? gradientCss(gradient.bottom) : secondaryColor,
                }}
            />
        </div>
    );
};