import { useCallback, useEffect, useState } from "react";

import { AlignmentSelector } from "@/components/ui/alignment-selector";
import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { NumberInput } from "@/components/ui/number-input";
import { NumberScrubber } from "@/components/ui/number-input-scrub";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SettingsSection } from "@/components/ui/settings-section";
import { Switch } from "@/components/ui/switch";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useKeyEvent } from "@/stores/key_event";
import { KeyStyleState, useKeyStyle } from "@/stores/key_style";
import { ArrowHorizontalIcon, ArrowVerticalIcon, ComputerIcon, KeyframesDoubleIcon, KeyframesDoubleRemoveIcon, LayerIcon, Link02Icon, ParagraphSpacingIcon, PinIcon, Refresh01Icon, TextAlignLeftIcon, Time03Icon, Unlink02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { availableMonitors, Monitor, primaryMonitor } from "@tauri-apps/api/window";
import { useTranslation } from 'react-i18next'


export const AppearanceSettings = () => {
    const { t } = useTranslation()
    const appearance = useKeyStyle(state => state.appearance);
    const setAppearance = useKeyStyle(state => state.setAppearance);

    const lingerDurationMs = useKeyEvent(state => state.lingerDurationMs);
    const setLingerDurationMs = useKeyEvent(state => state.setLingerDurationMs);
    const showEventHistory = useKeyEvent(state => state.showEventHistory);
    const setShowEventHistory = useKeyEvent(state => state.setShowEventHistory);
    const maxHistory = useKeyEvent(state => state.maxHistory);
    const setMaxHistory = useKeyEvent(state => state.setMaxHistory);
    const keepKeys = useKeyEvent(state => state.keepKeys);
    const setKeepKeys = useKeyEvent(state => state.setKeepKeys);

    const [marginLinked, setMarginLinked] = useState(appearance.marginX === appearance.marginY);
    const [monitors, setMonitors] = useState<Monitor[]>([]);
    const [primaryMonitorName, setPrimaryMonitorName] = useState<string | null>(null);
    const [monitorsLoaded, setMonitorsLoaded] = useState(false);

    const refreshMonitors = useCallback(async () => {
        try {
            const [available, primary] = await Promise.all([availableMonitors(), primaryMonitor()]);
            const fallback = primary?.name ?? available[0]?.name ?? null;
            const current = useKeyStyle.getState().appearance.monitor;
            const currentExists = !!current && available.some((monitor) => monitor.name === current);

            setMonitors(available);
            setPrimaryMonitorName(primary?.name ?? null);

            // Keep a valid selection, fall back to the primary display when the
            // stored one is gone, and pick the primary on multi-monitor setups.
            if ((current ? !currentExists : available.length > 1) && fallback) {
                setAppearance({ monitor: fallback });
            }
        } catch (error) {
            console.error("Failed to list monitors:", error);
        } finally {
            setMonitorsLoaded(true);
        }
    }, [setAppearance]);

    useEffect(() => {
        void refreshMonitors();
        window.addEventListener("focus", refreshMonitors);
        return () => window.removeEventListener("focus", refreshMonitors);
    }, [refreshMonitors]);

    const selectedMonitor = appearance.monitor && monitors.some((monitor) => monitor.name === appearance.monitor)
        ? appearance.monitor
        : monitors.find((monitor) => !!primaryMonitorName && monitor.name === primaryMonitorName)?.name
        ?? monitors[0]?.name
        ?? "";

    return <div className="flex flex-col gap-y-4 p-6">
        <h1 className="text-xl font-semibold text-accent-primary">{t('screen', 'Screen')}</h1>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={ComputerIcon} size="1em" />
                    {t('display', 'Display')}
                </ItemTitle>
                <ItemDescription>
                    {monitorsLoaded && monitors.length <= 1
                        ? t('extendModeHint', 'If one of your displays does not appear, make sure Windows is set to Extend mode (Win + P).')
                        : t('changeMonitordisplayForTheVisualisation', 'Change monitor/display for the visualisation.')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <Select
                    value={selectedMonitor}
                    onValueChange={(value) => setAppearance({ monitor: value })}
                    disabled={monitors.length <= 1}
                >
                    <SelectTrigger className="w-72">
                        <SelectValue placeholder={t('selectDisplay', 'Select Display')} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {
                                monitors.map((monitor, index) => {
                                    const value = monitor.name ?? index.toString();
                                    const isPrimary = !!monitor.name && monitor.name === primaryMonitorName;
                                    return (
                                        <SelectItem key={value} value={value}>
                                            {t('displayIndex', 'Display {{index}}', { index: index + 1 })}
                                            {" · "}
                                            {monitor.size.width}×{monitor.size.height}
                                            {isPrimary && ` · ${t('primaryDisplay', 'Primary')}`}
                                        </SelectItem>
                                    );
                                })
                            }
                        </SelectGroup>
                    </SelectContent>
                </Select>
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => void refreshMonitors()}
                    aria-label={t('refreshDisplays', 'Refresh displays')}
                    title={t('refreshDisplays', 'Refresh displays')}
                >
                    <HugeiconsIcon icon={Refresh01Icon} />
                </Button>
            </ItemActions>
        </Item>

        <SettingsSection id="screen-position" title={t('position', 'Position')}>

        <Item variant="muted">
            <ItemContent className="self-start">
                <ItemTitle>
                    <HugeiconsIcon icon={TextAlignLeftIcon} size="1em" /> {t('screenAlignment', 'Screen alignment')}
                </ItemTitle>
                <ItemDescription>
                    {t('positionOfTheKeyVisualizationOnTheScreen', 'Position of the key visualization on the screen')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <AlignmentSelector
                    className="w-32 h-28 text-base"
                    value={appearance.alignment}
                    onChange={(value) => setAppearance({ alignment: value })}
                    disabledOptions={["center"]}
                />
            </ItemActions>
        </Item>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={ParagraphSpacingIcon} size="1em" /> {t('margin', 'Margin')}
                </ItemTitle>
                <ItemDescription>
                    {t('spaceFromTheEdgeOfTheScreen', 'Space from the edge of the screen')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <NumberScrubber
                    value={appearance.marginX}
                    onChange={marginLinked ? (marginX => { setAppearance({ marginX }); setAppearance({ marginY: marginX }); }) : (marginX => setAppearance({ marginX }))}
                    min={0}
                    max={200}
                    step={1}
                    icon={<span className="ml-0.5 text-xs font-medium">X</span>}
                    className="w-18"
                />
                <Toggle
                    variant="default"
                    pressed={marginLinked}
                    onPressedChange={(pressed) => {
                        setMarginLinked(pressed);
                        if (pressed) {
                            setAppearance({ marginY: appearance.marginX });
                        }
                    }}
                    aria-label={t('marginLinked', 'Margin linked')}
                >
                    <HugeiconsIcon icon={marginLinked ? Link02Icon : Unlink02Icon} size="1em" />
                </Toggle>
                <NumberScrubber
                    value={appearance.marginY}
                    onChange={(marginY) => setAppearance({ marginY })}
                    min={0}
                    max={200}
                    step={1}
                    icon={<span className="ml-0.5 text-xs font-medium">Y</span>}
                    className="w-18"
                    disabled={marginLinked}
                />
            </ItemActions>
        </Item>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>{t('direction', 'Direction')}</ItemTitle>
                <ItemDescription>
                    {t('directionDescription', 'Without history, Row sends keys out to the left and Column sends them up. With history, it sets where the older keys move.')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <ToggleGroup
                    size="sm"
                    type="single"
                    variant="outline"
                    value={appearance.flexDirection}
                    onValueChange={(value) => setAppearance({ flexDirection: value as KeyStyleState["appearance"]["flexDirection"] })}
                >
                    <ToggleGroupItem value="row" aria-label={t('horizontal', 'Horizontal')}>
                        <HugeiconsIcon icon={ArrowHorizontalIcon} strokeWidth={2} size={10} /> {t('row', 'Row')}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="column" aria-label={t('vertical', 'Vertical')}>
                        <HugeiconsIcon icon={ArrowVerticalIcon} strokeWidth={2} /> {t('column', 'Column')}
                    </ToggleGroupItem>
                </ToggleGroup>
            </ItemActions>
        </Item>

        </SettingsSection>

        <SettingsSection id="screen-permanence" title={t('permanence', 'Permanence')}>
        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={LayerIcon} size="1em" /> {t('history', 'History')}
                </ItemTitle>
                <ItemDescription>
                    {t('keepPreviouslyPressedKeystrokesInTheView', 'Keep previously pressed keystrokes in the view')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <Switch checked={showEventHistory} onCheckedChange={setShowEventHistory} />
            </ItemActions>
        </Item>

        <Item variant="muted" inert={!showEventHistory} className={showEventHistory ? "" : "pointer-events-none opacity-50"}>
            <ItemContent>
                <ItemTitle>{t('maxCount', 'Max Count')}</ItemTitle>
                <ItemDescription>
                    {t('maxCountDescription', 'Number of previous keys kept in the history.')}
                </ItemDescription>
            </ItemContent>
            <ItemActions className="max-w-20">
                <NumberInput
                    className="h-8"
                    value={maxHistory}
                    onChange={setMaxHistory}
                    minValue={2}
                    maxValue={12}
                    isDisabled={!showEventHistory}
                />
            </ItemActions>
        </Item>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={PinIcon} size="1em" /> {t('keepKeys', 'Keep keys')}
                </ItemTitle>
                <ItemDescription className="max-w-84">
                    {t('keepKeysDescription', 'Keys stay on screen until a new press replaces them, or until the history reaches Max Count and the oldest keys leave.')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <Switch checked={keepKeys} onCheckedChange={setKeepKeys} />
            </ItemActions>
        </Item>

        <Item variant="muted" inert={keepKeys} className={keepKeys ? "pointer-events-none opacity-50" : ""}>
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={Time03Icon} size="1em" /> {t('duration', 'Duration')}
                </ItemTitle>
                <ItemDescription className="max-w-84">
                    {t('theDurationKeysStayOnScreenInSeconds', 'The duration keys stay on screen (in seconds)')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <NumberInput
                    value={lingerDurationMs / 1000}
                    onChange={(value) => setLingerDurationMs(value * 1000)}
                    step={0.2}
                    minValue={0}
                    className="w-32 h-8"
                    isDisabled={keepKeys}
                />
            </ItemActions>
        </Item>

        </SettingsSection>

        <SettingsSection id="screen-animation" title={t('animation', 'Animation')}>
        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={KeyframesDoubleIcon} size="1em" /> {t('effect', 'Effect')}
                </ItemTitle>
            </ItemContent>
            <ItemActions>
                <Select value={appearance.animation} onValueChange={(value) => setAppearance({ animation: value as KeyStyleState["appearance"]["animation"] })}>
                    <SelectTrigger className="w-32">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="none">{t('none', 'None')}</SelectItem>
                            <SelectItem value="fade">{t('fade', 'Fade')}</SelectItem>
                            <SelectItem value="zoom">{t('zoom', 'Zoom')}</SelectItem>
                            <SelectItem value="float">{t('float', 'Float')}</SelectItem>
                            <SelectItem value="slide">{t('slide', 'Slide')}</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </ItemActions>
        </Item>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={KeyframesDoubleRemoveIcon} size="1em" /> {t('animationSpeed', 'Animation Speed')}
                </ItemTitle>
                <ItemDescription>
                    {t('higherTheValueSlowerTheAnimation', 'Higher the value, slower the animation')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <NumberInput
                    value={appearance.animationDuration}
                    onChange={(animationDuration) => setAppearance({ animationDuration })}
                    step={0.05}
                    minValue={0.05}
                    maxValue={1}
                    className="w-32 h-8"
                />
            </ItemActions>
        </Item>
        </SettingsSection>
    </div>;
}
