import { ColorInput } from "@/components/ui/color-picker";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGrid, ItemTitle } from "@/components/ui/item";
import { NumberInput } from "@/components/ui/number-input";
import { SettingsSection } from "@/components/ui/settings-section";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useKeyEvent } from "@/stores/key_event";
import { useKeyStyle } from '@/stores/key_style';
import { ArrowExpand02Icon, Cursor01Icon, CursorCircleSelection01Icon, CursorEdit01Icon, CursorMagicSelection03FreeIcons, Drag03Icon, KeyboardIcon, Link02Icon, MouseLeftClick05Icon, PaintBoardIcon, Unlink02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { NumberScrubber } from "../ui/number-input-scrub";
import { useState } from "react";
import { Toggle } from "../ui/toggle";
import { useTranslation, Trans } from 'react-i18next'


export const MouseSettings = () => {
    const { t } = useTranslation()
    const mouse = useKeyStyle(state => state.mouse);
    const setMouseStyle = useKeyStyle(state => state.setMouse);

    const dragThreshold = useKeyEvent(state => state.dragThreshold);
    const setDragThreshold = useKeyEvent(state => state.setDragThreshold);

    const showMouseEvents = useKeyEvent(state => state.showMouseEvents);
    const setShowMouseEvents = useKeyEvent(state => state.setShowMouseEvents);

    const [offsetLinked, setOffsetLinked] = useState(true);

    return <div className="flex flex-col gap-y-4 p-6">
        <h1 className="text-xl font-semibold text-accent-primary">{t('mouse', 'Mouse')}</h1>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={KeyboardIcon} size="1em" /> {t('mouseEvents', 'Mouse Events')}
                </ItemTitle>
                <ItemDescription>
                    <Trans i18nKey="visualizeMouseEventsLikeClickDragEtc">Visualize mouse events like click, drag, etc. <br /> along with key events</Trans>
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <Switch
                    checked={showMouseEvents}
                    onCheckedChange={(checked) => setShowMouseEvents(checked)}
                />
            </ItemActions>
        </Item>

        <div inert={!showMouseEvents} className={cn("flex flex-col gap-y-4", !showMouseEvents && "pointer-events-none opacity-50")}>
            <SettingsSection id="mouse-cursor-highlight" title={t('cursorHighlight', 'Cursor Highlight')}>
            <Item variant="muted">
                <ItemContent>
                    <ItemTitle>
                        <HugeiconsIcon icon={CursorMagicSelection03FreeIcons} size="1em" /> {t('showClicks', 'Show Clicks')}
                    </ItemTitle>
                    <ItemDescription>
                        {t('animateARingUponMousePress', 'Animate a ring upon mouse press')}
                    </ItemDescription>
                </ItemContent>
                <ItemActions>
                    <Switch
                        checked={mouse.showClicks}
                        onCheckedChange={(showClicks) => setMouseStyle({ showClicks })}
                    />
                </ItemActions>
            </Item>

            <div inert={!mouse.showClicks} className={cn("flex flex-col gap-y-4", !mouse.showClicks && "pointer-events-none opacity-50")}>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>
                            <HugeiconsIcon icon={Cursor01Icon} size="1em" /> {t('alwaysHighlight', 'Always Highlight')}
                        </ItemTitle>
                        <ItemDescription>
                            {t('permanentlyShowTheRingAroundTheCursor', 'Permanently show the ring around the cursor')}
                        </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Switch
                            checked={mouse.keepHighlight}
                            onCheckedChange={(keepHighlight) => setMouseStyle({ keepHighlight })}
                        />
                    </ItemActions>
                </Item>

                <ItemGrid>
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>
                                <HugeiconsIcon icon={CursorCircleSelection01Icon} size="1em" /> {t('highlightSize', 'Highlight Size')}
                            </ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <NumberInput
                                step={10}
                                className="w-32 h-8"
                                value={mouse.size}
                                onChange={(size) => setMouseStyle({ size })}
                            />
                        </ItemActions>
                    </Item>

                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>
                                <HugeiconsIcon icon={PaintBoardIcon} size="1em" /> {t('color', 'Color')}
                            </ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <ColorInput
                                className="w-32"
                                value={mouse.color}
                                onChange={(color) => setMouseStyle({ color })}
                            />
                        </ItemActions>
                    </Item>
                </ItemGrid>
            </div>

            </SettingsSection>

            <SettingsSection id="mouse-button-indicator" title={t('buttonIndicator', 'Button Indicator')}>
            <Item variant="muted">
                <ItemContent>
                    <ItemTitle>
                        <HugeiconsIcon icon={MouseLeftClick05Icon} size="1em" /> {t('showIndicator', 'Show Indicator')}
                    </ItemTitle>
                    <ItemDescription>
                        {t('displayButtonAndScrollIconsNextToThe', 'Display button and scroll icons next to the cursor')}
                    </ItemDescription>
                </ItemContent>
                <ItemActions>
                    <Switch
                        checked={mouse.showIndicator}
                        onCheckedChange={(showIndicator) => setMouseStyle({ showIndicator })}
                    />
                </ItemActions>
            </Item>

            <div inert={!mouse.showIndicator} className={cn("flex flex-col gap-y-4", !mouse.showIndicator && "pointer-events-none opacity-50")}>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>
                            <HugeiconsIcon icon={Cursor01Icon} size="1em" /> {t('keepIndicator', 'Keep Indicator')}
                        </ItemTitle>
                        <ItemDescription>
                            {t('permanentlyShowTheIconBesideTheCursor', 'Permanently show the icon beside the cursor')}
                        </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Switch
                            checked={mouse.keepIndicator}
                            onCheckedChange={(keepIndicator) => setMouseStyle({ keepIndicator })}
                        />
                    </ItemActions>
                </Item>

                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>
                            <HugeiconsIcon icon={CursorEdit01Icon} size="1em" /> {t('indicatorSize', 'Indicator Size')}
                        </ItemTitle>
                    </ItemContent>
                    <ItemActions>
                        <NumberInput
                            className="w-32 h-8"
                            value={mouse.indicatorSize}
                            onChange={(indicatorSize) => setMouseStyle({ indicatorSize })}
                        />
                    </ItemActions>
                </Item>

                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>
                            <HugeiconsIcon icon={ArrowExpand02Icon} size="1em" /> {t('offset', 'Offset')}
                        </ItemTitle>
                        <ItemDescription>
                            {t('spaceFromTheCursorToTheIndicator', 'Space from the cursor to the indicator')}
                        </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <NumberScrubber
                            value={mouse.indicatorOffsetX}
                            onChange={offsetLinked ? (indicatorOffsetX => { setMouseStyle({ indicatorOffsetX }); setMouseStyle({ indicatorOffsetY: indicatorOffsetX }); }) : (indicatorOffsetX => setMouseStyle({ indicatorOffsetX }))}
                            step={1}
                            icon={<span className="ml-0.5 text-xs font-medium">X</span>}
                            className="w-18"
                        />
                        <Toggle
                            variant="default"
                            pressed={offsetLinked}
                            onPressedChange={(pressed) => {
                                setOffsetLinked(pressed);
                                if (pressed) {
                                    setMouseStyle({ indicatorOffsetY: mouse.indicatorOffsetX });
                                }
                            }}
                            aria-label={t('offsetLinked', 'Offset linked')}
                        >
                            <HugeiconsIcon icon={offsetLinked ? Link02Icon : Unlink02Icon} size="1em" />
                        </Toggle>
                        <NumberScrubber
                            value={mouse.indicatorOffsetY}
                            onChange={(indicatorOffsetY) => setMouseStyle({ indicatorOffsetY })}
                            step={1}
                            icon={<span className="ml-0.5 text-xs font-medium">Y</span>}
                            className="w-18"
                            disabled={offsetLinked}
                        />
                    </ItemActions>
                </Item>
            </div>

            </SettingsSection>

            <SettingsSection id="mouse-drag" title={t('drag', 'Drag')}>
            <Item variant="muted">
                <ItemContent>
                    <ItemTitle>
                        <HugeiconsIcon icon={Drag03Icon} size="1em" /> {t('dragThreshold', 'Drag Threshold')}
                    </ItemTitle>
                    <ItemDescription>
                        {t('minimumDistanceInPixelsToShowDragEvent', 'Minimum distance in pixels to show Drag event')}
                    </ItemDescription>
                </ItemContent>
                <ItemActions>
                    <NumberInput
                        className="w-32 h-8"
                        value={dragThreshold}
                        onChange={setDragThreshold}
                    />
                </ItemActions>
            </Item>
            </SettingsSection>
        </div>
    </div>;
}
