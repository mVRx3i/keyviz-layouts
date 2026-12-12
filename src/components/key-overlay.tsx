import { easeInQuint, easeOutQuint } from "@/lib/utils";
import { useKeyEvent } from "@/stores/key_event";
import { useKeyStyle } from "@/stores/key_style";
import { alignmentForColumn, alignmentForRow } from "@/types/style";
import { AnimatePresence, motion, Variants } from "motion/react";
import { useMemo } from "react";
import { Keycap } from "./keycaps";


const fadeVariants: Variants = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 },
}

export const KeyOverlay = () => {
    const pressedKeys = useKeyEvent(state => state.pressedKeys);
    const groups = useKeyEvent(state => state.groups);
    const showHistory = useKeyEvent(state => state.showEventHistory);

    const appearance = useKeyStyle(state => state.appearance);
    const text = useKeyStyle(state => state.text);
    const border = useKeyStyle(state => state.border);
    const background = useKeyStyle(state => state.background);
    const layout = useKeyStyle(state => state.layout);

    const alignment = appearance.flexDirection === "row"
        ? alignmentForRow[appearance.alignment]
        : alignmentForColumn[appearance.alignment];

    const containerStyle = {
        flexDirection: appearance.flexDirection,
        paddingBlock: appearance.marginY,
        paddingInline: appearance.marginX,
        alignItems: alignment.alignItems,
        justifyContent: alignment.justifyContent,
        gap: text.size * layout.historyGap,
    };

    const groupStyle = {
        display: "flex",
        position: "relative" as const,
        alignItems: layout.autoSize ? "center" : undefined,
        columnGap: appearance.style === "minimal" ? text.size * 0.15 : text.size * layout.keyGap,
        ...(background.enabled && {
            // The two background sliders only act with "Fit keycap to content".
            paddingInline: text.size * Math.max(0, 0.4 + (layout.autoSize ? background.expandX ?? 0 : 0)),
            paddingBlock: text.size * Math.max(0, (appearance.style === "minimal" ? 0.25 : 0.4) + (layout.autoSize ? background.expandY ?? 0 : 0)),
            background: background.color,
            borderRadius: border.radius * (text.size * 1.75),
        }),
    }

    // Without history a new key replaces the previous one. The old key leaves in
    // the configured direction while the new one takes its place, so the group
    // never grows to the side.
    const replaceMode = !showHistory;
    const exitTarget = replaceMode
        ? {
            opacity: 0,
            zIndex: 0,
            ...(appearance.flexDirection === "row" ? { x: -text.size } : { y: -text.size }),
        }
        : undefined;

    const variants = useMemo<Variants>(() => {
        switch (appearance.animation) {
            case "none":
                return {
                    visible: {},
                    hidden: {}
                };
            case "fade":
                return fadeVariants;
            case "zoom":
                return {
                    visible: { scale: 1, opacity: 1 },
                    hidden: { scale: 0, opacity: 0 }
                };
            case "float":
                return {
                    visible: { opacity: 1, y: 0 },
                    hidden: { opacity: 0, y: text.size }
                };
            case "slide":
                return {
                    visible: { opacity: 1, x: 0 },
                    hidden: { opacity: 0, x: text.size }
                };
        }
    }, [appearance.animation, text.size]);

    const enterVariants = useMemo<Variants>(() => replaceMode
        ? {
            visible: { opacity: 1, scale: 1, zIndex: 1 },
            hidden: { opacity: 0, scale: appearance.animation === "zoom" ? 0 : 1 },
        }
        : variants,
        [replaceMode, appearance.animation, variants]);

    if (appearance.animation === "none") {
        return (
            <div className="w-full h-full flex" style={containerStyle}>
                {groups.map((group, groupIndex) => (
                    <div
                        key={group.createdAt}
                        style={groupStyle}
                        className={background.enabled ? "overflow-hidden" : ""}
                    >
                        {group.keys.map((event, keyIndex) => (
                            <Keycap
                                key={event.name}
                                event={event}
                                lastest={group.keys.length - 1 === keyIndex}
                                isPressed={groups.length - 1 === groupIndex && event.in(pressedKeys)}
                            />
                        ))}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="w-full h-full flex" style={containerStyle}>
            <AnimatePresence>
                {groups.map((group, groupIndex) => (
                    <motion.div
                        key={group.createdAt}
                        layout={showHistory ? "position" : false}
                        variants={fadeVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        style={groupStyle}
                        className={background.enabled ? "overflow-hidden" : ""}
                        transition={{
                            ease: [easeOutQuint, easeInQuint],
                            duration: showHistory ? appearance.animationDuration : 0
                        }}
                    >
                        <AnimatePresence mode={replaceMode ? "popLayout" : "sync"}>
                            {group.keys.map((event, keyIndex) => (
                                <motion.div
                                    key={event.name}
                                    layout="position"
                                    variants={enterVariants}
                                    initial="hidden"
                                    animate="visible"
                                    exit={exitTarget ?? "hidden"}
                                    transition={{
                                        ease: [easeOutQuint, easeInQuint],
                                        duration: appearance.animationDuration,
                                        layout: { duration: appearance.animationDuration / 3, ease: easeOutQuint },
                                    }}
                                >
                                    <Keycap
                                        event={event}
                                        lastest={group.keys.length - 1 === keyIndex}
                                        isPressed={groups.length - 1 === groupIndex && event.in(pressedKeys)}
                                    />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};