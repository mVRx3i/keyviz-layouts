import { AlignmentSelector } from "@/components/ui/alignment-selector";
import { Button } from "@/components/ui/button";
import { ColorInput } from "@/components/ui/color-picker";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGrid, ItemGroup, ItemTitle } from "@/components/ui/item";
import { NumberInput } from "@/components/ui/number-input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { SliderValue } from "@/components/ui/slider-value";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { KeyEventState, useKeyEvent } from "@/stores/key_event";
import { KeyStyleState, useKeyStyle, type GradientLayer, type GradientSettings } from "@/stores/key_style";
import { useUiStore } from "@/stores/ui";
import { cn } from "@/lib/utils";
import { Fragment } from "react";
import { AlignHorizontalCenterIcon, AlignLeftIcon, AlignRightIcon, Download01Icon, FilterHorizontalIcon, FilterIcon, Refresh01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";
import { SettingsSection } from "../ui/settings-section";
import { CustomFilter } from "../custom-filter";
import { FontPicker } from "./font-picker";
import { useTranslation } from 'react-i18next'

// Preset description: a full row below the buttons when there is room,
// and the compact info icon next to Export when the texts are compact.
const PresetResetDescription = ({ inline = false }: { inline?: boolean }) => {
    const { t } = useTranslation();
    const compactDescriptions = useUiStore(state => state.compactDescriptions);

    return (
        <ItemDescription
            className={cn(
                inline && "[&>p]:hidden",
                inline && !compactDescriptions && "@min-[552px]:hidden",
            )}
        >
            {t('resetStyleDescription', 'Reset goes back to the default values of keys, mouse, screen and interface. Export saves these values too, including the interface settings.')}
        </ItemDescription>
    );
};

export const KeycapSettings = () => {
    const { t } = useTranslation()
    const appearance = useKeyStyle(state => state.appearance);
    const setAppearance = useKeyStyle(state => state.setAppearance);

    const text = useKeyStyle(state => state.text);
    const setTextStyle = useKeyStyle(state => state.setText);

    const layout = useKeyStyle(state => state.layout);
    const setLayoutStyle = useKeyStyle(state => state.setLayout);

    const modifier = useKeyStyle(state => state.modifier);
    const setModifierStyle = useKeyStyle(state => state.setModifier);

    const color = useKeyStyle(state => state.color);
    const setColorStyle = useKeyStyle(state => state.setColor);

    const border = useKeyStyle(state => state.border);
    const setBorderStyle = useKeyStyle(state => state.setBorder);

    const background = useKeyStyle(state => state.background);
    const setBackgroundStyle = useKeyStyle(state => state.setBackground);

    const importStyle = useKeyStyle(state => state.import);
    const exportStyle = useKeyStyle(state => state.export);
    const resetStyle = useKeyStyle(state => state.resetStyle);

    const filter = useKeyEvent(state => state.filter);
    const setFilter = useKeyEvent(state => state.setFilter);
    const allowedKeys = useKeyEvent(state => state.allowedKeys);

    const showIconGap = layout.showIcon && text.variant !== "icon";
    const showEventHistory = useKeyEvent(state => state.showEventHistory);
    const compactDescriptions = useUiStore(state => state.compactDescriptions);

    // Plate growth and key gap are stored in em so they follow the text size.
    // The sliders show pixels, which is what the rest of the layout uses.
    const toPx = (em: number) => Math.round(em * text.size);
    const toEm = (px: number) => px / text.size;

    // Two colors and one angle per layer. Laptop has one layer: the top one.
    const gradientFields = (
        gradient: GradientSettings,
        onChange: (gradient: Partial<GradientSettings>) => void,
        withLayers: boolean,
    ) => {
        const layers = withLayers ? (["top", "bottom"] as const) : (["top"] as const);

        return layers.map((key) => {
            const layer = gradient[key];
            const setLayer = (patch: Partial<GradientLayer>) => onChange({ [key]: { ...layer, ...patch } } as Partial<GradientSettings>);

            return <Fragment key={key}>
                {withLayers &&
                    <h2 className="text-sm text-muted-foreground font-medium">
                        {key === "top" ? t('gradientTopLayer', 'Top Layer') : t('gradientBottomLayer', 'Bottom Layer')}
                    </h2>
                }
                <ItemGrid>
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle className="line-clamp-none">{t('gradientStartColor', 'Start Color')}</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <ColorInput
                                value={layer.from}
                                onChange={(from) => setLayer({ from })}
                            />
                        </ItemActions>
                    </Item>
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle className="line-clamp-none">{t('gradientEndColor', 'End Color')}</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <ColorInput
                                value={layer.to}
                                onChange={(to) => setLayer({ to })}
                            />
                        </ItemActions>
                    </Item>
                </ItemGrid>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>{t('gradientAngle', 'Angle')}</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                        <Slider
                            min={0}
                            max={360}
                            step={1}
                            value={[layer.angle]}
                            onValueChange={(value) => setLayer({ angle: value[0] })}
                            className="w-40 h-8 mx-2"
                        />
                        <SliderValue
                            value={layer.angle}
                            onChange={(angle) => setLayer({ angle })}
                            min={0}
                            max={360}
                            suffix="°"
                        />
                    </ItemActions>
                </Item>
            </Fragment>;
        });
    };

    const onStyleChange = (value: string) => {
        if (value === "minimal") {
            setTextStyle({ variant: "icon" });
            setModifierStyle({ highlight: false });
            setLayoutStyle({ showIcon: true });
        }
        setAppearance({ style: value as KeyStyleState["appearance"]["style"] });
    }

    const handleReset = async () => {
        await resetStyle();
        toast.success(t('styleReset', 'Style reset to defaults.'));
    }

    return <div className="flex flex-col p-6 gap-y-4">
        <h1 className="text-xl font-semibold text-accent-primary">{t('keycaps', 'Keys')}</h1>

        <SettingsSection id="keys-input" title={t('input', 'Input')}>
        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={FilterIcon} size="1em" /> {t('filter', 'Filter')}
                </ItemTitle>
                <ItemDescription>
                    {filter === 'none' && t('noFilterAppliedAllKeysWillBeShown', 'No filter applied, all keys will be shown.')}
                    {filter === 'modifiers' && t('onlyModifierKeysWillBeShown', 'Only modifier keys will be shown.')}
                    {filter === 'custom' && t('customFilterAppliedLengthKeysAllowed', 'Custom filter applied, {{length}} keys allowed.', { length: allowedKeys.length })}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                {
                    filter === 'custom' &&
                    <Drawer>
                        <DrawerTrigger asChild>
                            <Button variant="outline" size="icon-sm">
                                <HugeiconsIcon icon={FilterHorizontalIcon} />
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent>
                            <DrawerHeader>
                                <DrawerTitle>{t('customFilter', 'Custom Filter')}</DrawerTitle>
                                <DrawerDescription>{t('selectWhichKeysToDisplayHoldDownCtrlTo', 'Select which keys to display. Hold down Ctrl to toggle related keys.')}</DrawerDescription>
                            </DrawerHeader>
                            <CustomFilter />
                        </DrawerContent>
                    </Drawer>
                }
                <ToggleGroup
                    size="sm"
                    type="single"
                    variant="outline"
                    value={filter}
                    onValueChange={(value) => setFilter(value as KeyEventState["filter"])}
                >
                    <ToggleGroupItem value="none" aria-label={t('noFilter', 'No Filter')}>{t('off', 'Off')}</ToggleGroupItem>
                    <ToggleGroupItem value="modifiers" aria-label={t('modifiersOnly', 'Modifiers Only')}>{t('hotkeys', 'Hotkeys')}</ToggleGroupItem>
                    <ToggleGroupItem value="custom" aria-label={t('customFilter', 'Custom Filter')}>{t('custom', 'Custom')}</ToggleGroupItem>
                </ToggleGroup>
            </ItemActions>
        </Item>

        </SettingsSection>

        <SettingsSection id="keys-preset" title={t('preset', 'Preset')}>
        <Item variant="muted">
            <ItemActions className="w-full flex-wrap">
                <Select value={appearance.style} onValueChange={onStyleChange}>
                    <SelectTrigger className="w-28">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="minimal">{t('minimal', 'Minimal')}</SelectItem>
                            <SelectItem value="laptop">{t('laptop', 'Laptop')}</SelectItem>
                            <SelectItem value="lowprofile">{t('lowprofile', 'Lowprofile')}</SelectItem>
                            <SelectItem value="pbt" >{t('pbt', 'PBT')}</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleReset}
                    aria-label={t('resetStyle', 'Reset to defaults')}
                    title={t('resetStyle', 'Reset to defaults')}
                >
                    <HugeiconsIcon icon={Refresh01Icon} className="mr-2" /> {t('reset', 'Reset')}
                </Button>

                <div className="flex-1" aria-hidden="true" />

                <div className="flex basis-full items-center gap-2 @min-[552px]:basis-auto">
                    <Button variant="outline" size="sm" onClick={importStyle}>
                        <HugeiconsIcon icon={Download01Icon} className="mr-2" /> {t('import', 'Import')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={exportStyle}>
                        <HugeiconsIcon icon={Upload01Icon} className="mr-2" /> {t('export', 'Export')}
                    </Button>
                    <PresetResetDescription inline />
                </div>
            </ItemActions>
            {!compactDescriptions && (
                <div className="hidden basis-full @min-[552px]:block">
                    <PresetResetDescription />
                </div>
            )}
        </Item>
        </SettingsSection>

        <SettingsSection id="keys-content" title={t('content', 'Content')}>
                <div className="grid grid-cols-1 gap-4 @min-[574px]:grid-cols-[240px_1fr]">
                    <div className="flex w-full max-w-[240px] flex-col gap-y-2">
                        <div className="text-sm font-medium">{t('contentAlignment', 'Content alignment')}</div>
                        <AlignmentSelector
                            value={text.alignment}
                            onChange={(value) => setTextStyle({ alignment: value })}
                            className="w-full h-48 text-2xl"
                        />
                    </div>
                    <ItemGroup>
                        <Item variant="muted" className="flex-2">
                            <ItemContent>
                                <ItemTitle>{t('totalSize', 'Overall Size')}</ItemTitle>
                            </ItemContent>
                            <ItemActions>
                                <NumberInput
                                    value={text.size}
                                    onChange={(value) => setTextStyle({ size: value })} minValue={8}
                                    className="w-28 h-8"
                                />
                            </ItemActions>
                        </Item>
                        <Item variant="muted" className="flex-2">
                            <ItemContent>
                                <ItemTitle>{t('variant', 'Variant')}</ItemTitle>
                            </ItemContent>
                            <ItemActions>
                                <Select value={text.variant} onValueChange={(value) => {
                                    setTextStyle({ variant: value as KeyStyleState["text"]["variant"] });
                                    if (value === "icon") {
                                        setLayoutStyle({ showIcon: true });
                                    }
                                }}>
                                    <SelectTrigger className="w-28">
                                        <SelectValue placeholder={t('textVariant', 'text variant')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="text">{t('fullText', 'Full Text')}</SelectItem>
                                        <SelectItem value="text-short">{t('shortText', 'Short Text')}</SelectItem>
                                        <SelectItem value="icon">{t('iconOnly', 'Icon Only')}</SelectItem>
                                    </SelectContent>
                                </Select>

                            </ItemActions>
                        </Item>
                        <Item variant="muted" className="flex-2">
                            <ItemContent>
                                <ItemTitle>{t('textCap', 'Text Cap')}</ItemTitle>
                            </ItemContent>
                            <ItemActions>
                                <ToggleGroup
                                    type="single"
                                    value={text.caps} onValueChange={(value) => setTextStyle({ caps: value as KeyStyleState["text"]["caps"] })}
                                    variant="outline"
                                    className="w-28"
                                >
                                    <ToggleGroupItem className="w-1/3" value="uppercase">{t('aa', 'AA')}</ToggleGroupItem>
                                    <ToggleGroupItem className="w-1/3" value="capitalize">{t('aa2', 'Aa')}</ToggleGroupItem>
                                    <ToggleGroupItem className="w-1/3" value="lowercase">{t('aa3', 'aa')}</ToggleGroupItem>
                                </ToggleGroup>
                            </ItemActions>
                        </Item>
                    </ItemGroup>
                </div>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>{t('font', 'Font')}</ItemTitle>
                        <ItemDescription>
                            {t('fontDescription', 'Only affects keycap text, not icons. Decorative fonts may overflow; reduce the size if needed.')}
                        </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <FontPicker
                            value={text.fontFamily}
                            onChange={(fontFamily) => setTextStyle({ fontFamily })}
                        />
                    </ItemActions>
                </Item>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>{t('textSize', 'Text Size')}</ItemTitle>
                        <ItemDescription>{t('textSizeDescription', 'Scales keycap labels relative to the overall size.')}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Slider
                            min={0.5}
                            max={2}
                            step={0.01}
                            value={[text.textScale]}
                            onValueChange={(value) => setTextStyle({ textScale: value[0] })}
                            className="w-40 h-8 mx-2"
                        />
                        <SliderValue
                            value={Math.round(text.textScale * 100)}
                            onChange={(percent) => setTextStyle({ textScale: percent / 100 })}
                            min={50}
                            max={200}
                            suffix="%"
                        />
                    </ItemActions>
                </Item>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>{t('boldText', 'Bold Text')}</ItemTitle>
                        <ItemDescription>{t('boldTextDescription', 'Make keycap labels and symbols bolder.')}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Switch
                            checked={text.boldText}
                            onCheckedChange={(boldText) => setTextStyle({ boldText })}
                        />
                    </ItemActions>
                </Item>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>{t('letterSpacing', 'Letter Spacing')}</ItemTitle>
                        <ItemDescription>{t('letterSpacingDescription', 'Adds space between the letters of multi-character labels. Single characters and icons are unaffected.')}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Slider
                            min={0}
                            max={0.3}
                            step={0.01}
                            value={[text.letterSpacing]}
                            onValueChange={(value) => setTextStyle({ letterSpacing: value[0] })}
                            className="w-40 h-8 mx-2"
                        />
                        <SliderValue
                            value={text.letterSpacing}
                            onChange={(letterSpacing) => setTextStyle({ letterSpacing })}
                            min={0}
                            max={0.3}
                            step={0.01}
                            decimals={2}
                        />
                    </ItemActions>
                </Item>
                <ItemGrid columns="container">
                    {
                        appearance.style !== "minimal" &&
                        <Item variant="muted">
                            <ItemContent>
                                <ItemTitle>{t('pressCount', 'Press Count')}</ItemTitle>
                                <ItemDescription>{t('displayTheNumberOfTimesAKeyHasBeen', 'Display the number of times a key has been pressed.')}</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <Switch
                                    checked={layout.showPressCount}
                                    onCheckedChange={(showPressCount) => setLayoutStyle({ showPressCount })}
                                />
                            </ItemActions>
                        </Item>
                    }
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>{t('secondaryCharacter', 'Secondary Character (Shift)')}</ItemTitle>
                            <ItemDescription>{t('secondaryCharacterDescription', 'Shows the character printed above the main one on each key, the one typed while holding Shift.')}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            <Switch
                                checked={layout.showSymbol}
                                onCheckedChange={(showSymbol) => setLayoutStyle({ showSymbol })}
                            />
                        </ItemActions>
                    </Item>
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>{t('icons', 'Icons')}</ItemTitle>
                            <ItemDescription>{t('iconsDescription', 'Show key icons above the text.')}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            <Switch
                                checked={layout.showIcon}
                                onCheckedChange={(showIcon) => setLayoutStyle({ showIcon })}
                                disabled={text.variant === "icon"}
                            />
                        </ItemActions>
                    </Item>
                    <Item variant="muted" inert={!layout.showIcon} className={cn(!layout.showIcon && "pointer-events-none opacity-50")}>
                        <ItemContent>
                            <ItemTitle>{t('boldIcons', 'Bold Icons')}</ItemTitle>
                            <ItemDescription>{t('boldIconsDescription', 'Use a thicker stroke for keycap icons.')}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            <Switch
                                checked={text.boldIcons}
                                onCheckedChange={(boldIcons) => setTextStyle({ boldIcons })}
                                disabled={!layout.showIcon}
                            />
                        </ItemActions>
                    </Item>
                </ItemGrid>
                {
                    layout.showIcon &&
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>{t('iconSize', 'Icon Size')}</ItemTitle>
                            <ItemDescription>{t('iconSizeDescription', 'Scales keycap icons relative to the overall size.')}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            <Slider
                                min={0.5}
                                max={2}
                                step={0.01}
                                value={[text.iconScale]}
                                onValueChange={(value) => setTextStyle({ iconScale: value[0] })}
                                className="w-40 h-8 mx-2"
                            />
                            <SliderValue
                                value={Math.round(text.iconScale * 100)}
                                onChange={(percent) => setTextStyle({ iconScale: percent / 100 })}
                                min={50}
                                max={200}
                                suffix="%"
                            />
                        </ItemActions>
                    </Item>
                }
                {
                    layout.showIcon && text.boldIcons &&
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>{t('iconStrokeWidth', 'Icon Stroke Width')}</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <Slider
                                min={1.5}
                                max={3}
                                step={0.05}
                                value={[text.iconStrokeWidth]}
                                onValueChange={(value) => setTextStyle({ iconStrokeWidth: value[0] })}
                                className="w-40 h-8 mx-2"
                            />
                            <SliderValue
                                value={text.iconStrokeWidth}
                                onChange={(iconStrokeWidth) => setTextStyle({ iconStrokeWidth })}
                                min={1.5}
                                max={3}
                                step={0.05}
                                decimals={2}
                            />
                        </ItemActions>
                    </Item>
                }
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle className="line-clamp-none">{t('modifierAlignment', 'Modifier Key Text Alignment')}</ItemTitle>
                        <ItemDescription>{t('modifierAlignmentDescription', 'Modifier keys are used to create shortcuts and combinations, such as Ctrl, Alt or Shift.')}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <ToggleGroup
                            type="single"
                            value={layout.iconAlignment}
                            onValueChange={(value) => setLayoutStyle({ iconAlignment: value as KeyStyleState["layout"]["iconAlignment"] })}
                            variant="outline"
                            className="w-28"
                            disabled={!layout.showIcon}
                        >
                            <ToggleGroupItem className="w-1/3" value="flex-start">
                                <HugeiconsIcon icon={AlignLeftIcon} />
                            </ToggleGroupItem>
                            <ToggleGroupItem className="w-1/3" value="center">
                                <HugeiconsIcon icon={AlignHorizontalCenterIcon} />
                            </ToggleGroupItem>
                            <ToggleGroupItem className="w-1/3" value="flex-end">
                                <HugeiconsIcon icon={AlignRightIcon} />
                            </ToggleGroupItem>
                        </ToggleGroup>
                    </ItemActions>
                </Item>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>{t('fitToContent', 'Fit Keycap to Content')}</ItemTitle>
                        <ItemDescription>{t('fitToContentDescription', 'Unlocks content-based spacing controls. When off, the overall size controls the keycap.')}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Switch
                            checked={layout.autoSize}
                            onCheckedChange={(autoSize) => setLayoutStyle({ autoSize })}
                        />
                    </ItemActions>
                </Item>
                {
                    layout.autoSize &&
                    <>
                        {
                            appearance.style !== "minimal" &&
                            <>
                                <Item variant="muted">
                                    <ItemContent>
                                        <ItemTitle>{t('minWidth', 'Minimum Width')}</ItemTitle>
                                        <ItemDescription>{t('minWidthDescription', 'Minimum width for very thin keys such as letters or symbols. Wider keys grow to fit their content using the paddings.')}</ItemDescription>
                                    </ItemContent>
                                    <ItemActions>
                                        <Slider
                                            min={0}
                                            max={160}
                                            step={1}
                                            value={[layout.minWidth]}
                                            onValueChange={(value) => setLayoutStyle({ minWidth: value[0] })}
                                            className="w-40 h-8 mx-2"
                                        />
                                        <SliderValue
                                            value={layout.minWidth}
                                            onChange={(minWidth) => setLayoutStyle({ minWidth })}
                                            min={0}
                                            max={160}
                                            suffix="px"
                                        />
                                    </ItemActions>
                                </Item>
                                <Item variant="muted">
                                    <ItemContent>
                                        <ItemTitle>{t('paddingX', 'Horizontal Padding')}</ItemTitle>
                                        <ItemDescription>{t('paddingXDescription', 'Space between the left and right edges of the keycap box and its content.')}</ItemDescription>
                                    </ItemContent>
                                    <ItemActions>
                                        <Slider
                                            min={0}
                                            max={48}
                                            step={1}
                                            value={[layout.paddingX]}
                                            onValueChange={(value) => setLayoutStyle({ paddingX: value[0] })}
                                            className="w-40 h-8 mx-2"
                                        />
                                        <SliderValue
                                            value={layout.paddingX}
                                            onChange={(paddingX) => setLayoutStyle({ paddingX })}
                                            min={0}
                                            max={48}
                                            suffix="px"
                                        />
                                    </ItemActions>
                                </Item>
                                <Item variant="muted">
                                    <ItemContent>
                                        <ItemTitle>{t('paddingY', 'Vertical Padding')}</ItemTitle>
                                        <ItemDescription>{t('paddingYDescription', 'Space between the top and bottom edges of the keycap box and its content.')}</ItemDescription>
                                    </ItemContent>
                                    <ItemActions>
                                        <Slider
                                            min={0}
                                            max={48}
                                            step={1}
                                            value={[layout.paddingY]}
                                            onValueChange={(value) => setLayoutStyle({ paddingY: value[0] })}
                                            className="w-40 h-8 mx-2"
                                        />
                                        <SliderValue
                                            value={layout.paddingY}
                                            onChange={(paddingY) => setLayoutStyle({ paddingY })}
                                            min={0}
                                            max={48}
                                            suffix="px"
                                        />
                                    </ItemActions>
                                </Item>
                            </>
                        }
                        {
                            showIconGap &&
                            <Item variant="muted">
                                <ItemContent>
                                    <ItemTitle>{t('iconGap', 'Icon–Text Gap')}</ItemTitle>
                                    <ItemDescription>{t('iconGapDescription', 'Space between the key icon and its text.')}</ItemDescription>
                                </ItemContent>
                                <ItemActions>
                                    <Slider
                                        min={0}
                                        max={48}
                                        step={1}
                                        value={[layout.iconGap]}
                                        onValueChange={(value) => setLayoutStyle({ iconGap: value[0] })}
                                        className="w-40 h-8 mx-2"
                                    />
                                    <SliderValue
                                        value={layout.iconGap}
                                        onChange={(iconGap) => setLayoutStyle({ iconGap })}
                                        min={0}
                                        max={48}
                                        suffix="px"
                                    />
                                </ItemActions>
                            </Item>
                        }
                        {
                            appearance.style !== "minimal" && layout.showSymbol &&
                            <Item variant="muted">
                                <ItemContent>
                                    <ItemTitle>{t('symbolGap', 'Space Between Symbols')}</ItemTitle>
                                    <ItemDescription>{t('symbolGapDescription', 'Space between the symbol characters shown on the keycap.')}</ItemDescription>
                                </ItemContent>
                                <ItemActions>
                                    <Slider
                                        min={0}
                                        max={32}
                                        step={1}
                                        value={[layout.symbolGap]}
                                        onValueChange={(value) => setLayoutStyle({ symbolGap: value[0] })}
                                        className="w-40 h-8 mx-2"
                                    />
                                    <SliderValue
                                        value={layout.symbolGap}
                                        onChange={(symbolGap) => setLayoutStyle({ symbolGap })}
                                        min={0}
                                        max={32}
                                        suffix="px"
                                    />
                                </ItemActions>
                            </Item>
                        }
                {
                    appearance.style === "pbt" &&
                    <>
                        <Item variant="muted">
                            <ItemContent>
                                <ItemTitle>{t('plateWidth', 'Lower Plate Width')}</ItemTitle>
                                <ItemDescription>{t('plateWidthDescription', 'How far the lower plate sticks out on the left and right of the top cap. Zero means flush with the cap.')}</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <Slider
                                    min={0}
                                    max={40}
                                    step={1}
                                    value={[toPx(layout.pbtPlateOverhangX)]}
                                    onValueChange={(value) => setLayoutStyle({ pbtPlateOverhangX: toEm(value[0]) })}
                                    className="w-40 h-8 mx-2"
                                />
                                <SliderValue
                                    value={toPx(layout.pbtPlateOverhangX)}
                                    onChange={(px) => setLayoutStyle({ pbtPlateOverhangX: toEm(px) })}
                                    min={0}
                                    max={40}
                                    suffix="px"
                                />
                            </ItemActions>
                        </Item>
                        <Item variant="muted">
                            <ItemContent>
                                <ItemTitle>{t('plateHeight', 'Lower Plate Height')}</ItemTitle>
                                <ItemDescription>{t('plateHeightDescription', 'How far the lower plate sticks out below the top cap. Zero means flush with the cap.')}</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <Slider
                                    min={0}
                                    max={40}
                                    step={1}
                                    value={[toPx(layout.pbtPlateOverhangY)]}
                                    onValueChange={(value) => setLayoutStyle({ pbtPlateOverhangY: toEm(value[0]) })}
                                    className="w-40 h-8 mx-2"
                                />
                                <SliderValue
                                    value={toPx(layout.pbtPlateOverhangY)}
                                    onChange={(px) => setLayoutStyle({ pbtPlateOverhangY: toEm(px) })}
                                    min={0}
                                    max={40}
                                    suffix="px"
                                />
                            </ItemActions>
                        </Item>
                    </>
                }
                {
                    appearance.style === "lowprofile" &&
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>{t('plateBottomHeight', 'Lower Plate Height')}</ItemTitle>
                            <ItemDescription>{t('plateBottomHeightDescription', 'How far the lower plate reaches below the top cap. Both plates start at the same top point, and zero means flush with the cap.')}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            <Slider
                                min={0}
                                max={40}
                                step={1}
                                value={[toPx(layout.lowProfilePlateOverhang)]}
                                onValueChange={(value) => setLayoutStyle({ lowProfilePlateOverhang: toEm(value[0]) })}
                                className="w-40 h-8 mx-2"
                            />
                            <SliderValue
                                value={toPx(layout.lowProfilePlateOverhang)}
                                onChange={(px) => setLayoutStyle({ lowProfilePlateOverhang: toEm(px) })}
                                min={0}
                                max={40}
                                suffix="px"
                            />
                        </ItemActions>
                    </Item>
                }
                    </>
                }
                {
                    appearance.style !== "minimal" &&
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>{t('keyGap', 'Key Gap (Modifiers)')}</ItemTitle>
                            <ItemDescription>{t('keyGapDescription', 'Space between the keys of one combination, such as Ctrl + C.')}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            <Slider
                                min={0}
                                max={40}
                                step={1}
                                value={[toPx(layout.keyGap)]}
                                onValueChange={(value) => setLayoutStyle({ keyGap: toEm(value[0]) })}
                                className="w-40 h-8 mx-2"
                            />
                            <SliderValue
                                value={toPx(layout.keyGap)}
                                onChange={(px) => setLayoutStyle({ keyGap: toEm(px) })}
                                min={0}
                                max={40}
                                suffix="px"
                            />
                        </ItemActions>
                    </Item>
                }
                {
                    appearance.style !== "minimal" && showEventHistory &&
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>{t('historyGap', 'Key Gap (History)')}</ItemTitle>
                            <ItemDescription>{t('historyGapDescription', 'Space between the keys in the history, in row and in column.')}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            <Slider
                                min={0}
                                max={40}
                                step={1}
                                value={[toPx(layout.historyGap)]}
                                onValueChange={(value) => setLayoutStyle({ historyGap: toEm(value[0]) })}
                                className="w-40 h-8 mx-2"
                            />
                            <SliderValue
                                value={toPx(layout.historyGap)}
                                onChange={(px) => setLayoutStyle({ historyGap: toEm(px) })}
                                min={0}
                                max={40}
                                suffix="px"
                            />
                        </ItemActions>
                    </Item>
                }
        </SettingsSection>

        <SettingsSection id="keys-colors" title={t('colors', 'Colors')} defaultOpen={false}>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>{t('highlightModifier', 'Highlight Modifier')}</ItemTitle>
                        <ItemDescription>{t('useDifferentColorForModifierKeys', 'Use different colors for modifier keys (e.g. Alt, Shift, Ctrl). You can choose the text, key, and border colors.')}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Switch checked={modifier.highlight} onCheckedChange={(highlight) => setModifierStyle({ highlight })} />
                    </ItemActions>
                </Item>
                <ItemGrid>
                    <Item variant="muted" className={modifier.highlight ? "" : "col-span-2"}>
                        <ItemContent>
                            <ItemTitle>{t('textColor', 'Text Color (Normal)')}</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <ColorInput value={text.color} onChange={(color) => setTextStyle({ color })} />
                        </ItemActions>
                    </Item>
                    {
                        modifier.highlight &&
                        <Item variant="muted">
                            <ItemContent>
                                <ItemTitle className="line-clamp-none">{t('modifierTextColor', 'Text Color (Modifier)')}</ItemTitle>
                            </ItemContent>
                            <ItemActions>
                                <ColorInput value={modifier.textColor} onChange={(textColor) => setModifierStyle({ textColor })} />
                            </ItemActions>
                        </Item>
                    }
                </ItemGrid>
                {
                    appearance.style !== "minimal" &&
                    <>
                        <Item variant="muted">
                            <ItemContent>
                                <ItemTitle>{t('gradientNormalKeys', 'Gradient (normal keys)')}</ItemTitle>
                                <ItemDescription>{t('gradientNormalKeysDescription', 'Replaces the normal key colors with two colors and a direction.')}</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <Switch
                                    checked={color.gradient.enabled}
                                    onCheckedChange={(enabled) => setColorStyle({ gradient: { ...color.gradient, enabled } })}
                                />
                            </ItemActions>
                        </Item>
                        {color.gradient.enabled && gradientFields(
                            color.gradient,
                            (gradient) => setColorStyle({ gradient: { ...color.gradient, ...gradient } }),
                            appearance.style !== "laptop",
                        )}
                        {!color.gradient.enabled && (
                            (appearance.style === "laptop") ?
                                <Item variant="muted">
                                    <ItemContent>
                                        <ItemTitle className="line-clamp-none">{t('keyColorNormal', 'Key Color (Normal)')}</ItemTitle>
                                    </ItemContent>
                                    <ItemActions>
                                        <ColorInput value={color.color} onChange={(color) => setColorStyle({ color })} />
                                    </ItemActions>
                                </Item> :
                                <>
                                    {modifier.highlight && <h2 className="text-sm text-muted-foreground font-medium">{t('normalKeyColors', 'Normal Key Colors')}</h2>}
                                    <ItemGrid>
                                        <Item variant="muted">
                                            <ItemContent>
                                                <ItemTitle className="line-clamp-none">{t('primaryColorTop', 'Primary Color (Top)')}</ItemTitle>
                                            </ItemContent>
                                            <ItemActions>
                                                <ColorInput
                                                    value={color.color}
                                                    onChange={(color) => setColorStyle({ color })}
                                                />
                                            </ItemActions>
                                        </Item>
                                        <Item variant="muted">
                                            <ItemContent>
                                                <ItemTitle className="line-clamp-none">{t('secondaryColorBottom', 'Secondary Color (Bottom)')}</ItemTitle>
                                            </ItemContent>
                                            <ItemActions>
                                                <ColorInput
                                                    value={color.secondaryColor}
                                                    onChange={(secondaryColor) => setColorStyle({ secondaryColor })}
                                                />
                                            </ItemActions>
                                        </Item>
                                    </ItemGrid>
                                </>
                        )}
                        {
                            modifier.highlight &&
                            <>
                                <h2 className="text-sm text-muted-foreground font-medium">{t('modifierKeyColors', 'Modifier Key Colors')}</h2>
                                <Item variant="muted">
                                    <ItemContent>
                                        <ItemTitle>{t('gradientModifierKeys', 'Gradient (modifier keys)')}</ItemTitle>
                                        <ItemDescription>{t('gradientModifierKeysDescription', 'Replaces the modifier key colors with two colors and a direction.')}</ItemDescription>
                                    </ItemContent>
                                    <ItemActions>
                                        <Switch
                                            checked={modifier.gradient.enabled}
                                            onCheckedChange={(enabled) => setModifierStyle({ gradient: { ...modifier.gradient, enabled } })}
                                        />
                                    </ItemActions>
                                </Item>
                                {modifier.gradient.enabled
                                    ? gradientFields(
                                        modifier.gradient,
                                        (gradient) => setModifierStyle({ gradient: { ...modifier.gradient, ...gradient } }),
                                        appearance.style !== "laptop",
                                    )
                                    : (appearance.style === "laptop")
                                        ? <Item variant="muted">
                                            <ItemContent>
                                                <ItemTitle className="line-clamp-none">{t('keyColorModifier', 'Key Color (Modifier)')}</ItemTitle>
                                            </ItemContent>
                                            <ItemActions>
                                                <ColorInput value={modifier.color} onChange={(color) => setModifierStyle({ color })} />
                                            </ItemActions>
                                        </Item>
                                        : <ItemGrid>
                                            <Item variant="muted">
                                                <ItemContent>
                                                    <ItemTitle className="line-clamp-none">{t('primaryColorTop', 'Primary Color (Top)')}</ItemTitle>
                                                </ItemContent>
                                                <ItemActions>
                                                    <ColorInput value={modifier.color} onChange={(color) => setModifierStyle({ color })} />
                                                </ItemActions>
                                            </Item>
                                            <Item variant="muted">
                                                <ItemContent>
                                                    <ItemTitle className="line-clamp-none">{t('secondaryColorBottom', 'Secondary Color (Bottom)')}</ItemTitle>
                                                </ItemContent>
                                                <ItemActions>
                                                    <ColorInput value={modifier.secondaryColor} onChange={(secondaryColor) => setModifierStyle({ secondaryColor })} />
                                                </ItemActions>
                                            </Item>
                                        </ItemGrid>
                                }
                            </>
                        }
                    </>
                }
        </SettingsSection>

        <SettingsSection id="keys-border" title={t('border', 'Border')} defaultOpen={false}>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>{t('radius', 'Corner Radius')}</ItemTitle>
                        <ItemDescription className="whitespace-pre-line">{t('radiusDescription', '0 = square, 100 = round\nSlide to adjust.')}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <div className="w-4 h-4 border-l-2 border-t-2 border-primary/50" style={{ borderTopLeftRadius: `${border.radius * 100}%` }} />
                        <Slider
                            min={0}
                            max={1}
                            step={0.01}
                            value={[border.radius]}
                            onValueChange={(value) => setBorderStyle({ radius: value[0] })}
                            className="w-40 h-8 mx-2"
                        />
                        <SliderValue
                            value={Math.round(border.radius * 100)}
                            onChange={(percent) => setBorderStyle({ radius: percent / 100 })}
                            min={0}
                            max={100}
                            suffix="%"
                        />
                    </ItemActions>
                </Item>
                <ItemGrid>
                    <Item variant="muted">
                        <ItemContent className="min-h-6 h-full justify-center">
                            <ItemTitle className="line-clamp-none">{t('borderVisibility', 'Show Border')}</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <Switch id="borderEnabled" checked={border.enabled} onCheckedChange={(enabled) => setBorderStyle({ enabled })} />
                        </ItemActions>
                    </Item>
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle>{t('width', 'Width')}</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <NumberInput
                                minValue={0.5}
                                step={0.5}
                                value={border.width}
                                onChange={(width) => setBorderStyle({ width })}
                                className="max-w-20 h-8"
                                isDisabled={!border.enabled}
                            />
                        </ItemActions>
                    </Item>
                    <Item variant="muted" className={modifier.highlight ? "" : "col-span-2"}>
                        <ItemContent>
                            <ItemTitle className="line-clamp-none">{t('borderColor', 'Border Color')}</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <ColorInput
                                value={border.color}
                                onChange={(color) => setBorderStyle({ color })}
                                disabled={!border.enabled}
                            />
                        </ItemActions>
                    </Item>
                    {
                        modifier.highlight && <Item variant="muted">
                            <ItemContent>
                                <ItemTitle className="line-clamp-none">{t('modifierBorderColor', 'Modifier Border Color')}</ItemTitle>
                            </ItemContent>
                            <ItemActions>
                                <ColorInput
                                    value={modifier.borderColor}
                                    onChange={(color) => setModifierStyle({ borderColor: color })}
                                    disabled={!border.enabled}
                                />
                            </ItemActions>
                        </Item>
                    }
                </ItemGrid>
        </SettingsSection>

        <SettingsSection id="keys-background" title={t('background', 'Background')} defaultOpen={false}>
                <ItemGrid>
                    <Item variant="muted">
                        <ItemContent className="min-h-6 h-full justify-center">
                            <ItemTitle className="line-clamp-none">{t('backgroundVisibility', 'Show Background')}</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <Switch checked={background.enabled} onCheckedChange={(enabled) => setBackgroundStyle({ enabled })} />
                        </ItemActions>
                    </Item>
                    <Item variant="muted">
                        <ItemContent>
                            <ItemTitle className="line-clamp-none">{t('backgroundColor', 'Background Color')}</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                            <ColorInput value={background.color} onChange={(color) => setBackgroundStyle({ color })} disabled={!background.enabled} />
                        </ItemActions>
                    </Item>
                </ItemGrid>
                {
                    background.enabled && layout.autoSize &&
                    <ItemGrid>
                        <Item variant="muted">
                            <ItemContent>
                                <ItemTitle>{t('backgroundWidth', 'Background Width')}</ItemTitle>
                                <ItemDescription>{t('backgroundWidthDescription', 'Grows or shrinks the background on the left and right, in em. Negative values shrink it.')}</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <Slider
                                    min={-0.4}
                                    max={2}
                                    step={0.05}
                                    value={[background.expandX]}
                                    onValueChange={(value) => setBackgroundStyle({ expandX: value[0] })}
                                    className="w-32 h-8 mx-2"
                                />
                                <SliderValue
                                    value={background.expandX}
                                    onChange={(expandX) => setBackgroundStyle({ expandX })}
                                    min={-0.4}
                                    max={2}
                                    step={0.05}
                                    decimals={2}
                                    suffix="em"
                                />
                            </ItemActions>
                        </Item>
                        <Item variant="muted">
                            <ItemContent>
                                <ItemTitle>{t('backgroundHeight', 'Background Height')}</ItemTitle>
                                <ItemDescription>{t('backgroundHeightDescription', 'Grows or shrinks the background at the top and bottom, in em. Negative values shrink it.')}</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <Slider
                                    min={-0.4}
                                    max={2}
                                    step={0.05}
                                    value={[background.expandY]}
                                    onValueChange={(value) => setBackgroundStyle({ expandY: value[0] })}
                                    className="w-32 h-8 mx-2"
                                />
                                <SliderValue
                                    value={background.expandY}
                                    onChange={(expandY) => setBackgroundStyle({ expandY })}
                                    min={-0.4}
                                    max={2}
                                    step={0.05}
                                    decimals={2}
                                    suffix="em"
                                />
                            </ItemActions>
                        </Item>
                    </ItemGrid>
                }
        </SettingsSection>
    </div>;
}
