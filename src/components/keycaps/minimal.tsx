import { fontStack } from "@/lib/fonts";
import { getKeyDisplay } from "@/lib/keymaps";
import { easeInOutExpo } from "@/lib/utils";
import { useKeyStyle } from "@/stores/key_style";
import { motion } from "motion/react";
import type { KeycapProps } from ".";
import { labelStyle } from "./base";

export const MinimalKeycap = ({ event, isPressed }: KeycapProps) => {
    const text = useKeyStyle((state) => state.text);
    const modifier = useKeyStyle((state) => state.modifier);
    const layout = useKeyStyle((state) => state.layout);
    const keyboardLayout = useKeyStyle((state) => state.keyboardLayout);

    const display = getKeyDisplay(event.name, keyboardLayout);
    const color = event.isModifier() && modifier.highlight ? modifier.textColor : text.color;
    const textStyle: React.CSSProperties = {
        color,
        lineHeight: 1.2,
        fontSize: text.size * text.textScale,
        textTransform: text.caps,
        gap: layout.autoSize ? `${layout.iconGap}px` : ".1em",
        fontFamily: fontStack(text.fontFamily),
        fontWeight: text.boldText ? 700 : 400,
    };

    const iconStrokeWidth = text.boldIcons ? text.iconStrokeWidth : undefined;

    const label = display.shortLabel ?? display.label;
    let child = <span style={labelStyle(label, text.letterSpacing)}>{label}</span>;

    if (event.isModifier() && layout.showIcon && display.icon) {
        const Icon = display.icon;
        if (text.variant === "icon" || event.isArrow()) {
            child = <Icon color={color} size={text.size * text.iconScale} strokeWidth={iconStrokeWidth} />;
        } else {
            const labelText = text.variant === "text" ? display.label : label;
            child = <>
                <Icon color={color} size={text.size * text.iconScale} strokeWidth={iconStrokeWidth} />
                <div style={{ ...textStyle, ...labelStyle(labelText, text.letterSpacing) }}>
                    {labelText}
                </div>
            </>;
        }
    }

    return (
        <motion.div
            animate={{ scale: isPressed ? 0.95 : 1 }}
            transition={{ ease: easeInOutExpo, duration: 0.1 }}
            className="flex items-center h-full"
            style={textStyle}
        >
            {child}
        </motion.div>
    );
};