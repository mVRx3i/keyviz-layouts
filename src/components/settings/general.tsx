import { invoke } from '@tauri-apps/api/core';

import { ShortcutRecorder } from '@/components/shortcut-recorder';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { ColorInput } from '@/components/ui/color-picker';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGrid, ItemHeader, ItemTitle } from "@/components/ui/item";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { KeyboardLayout } from "@/lib/keymaps";
import { useKeyEvent } from "@/stores/key_event";
import { useKeyStyle } from "@/stores/key_style";
import { useNoticesStore } from "@/stores/notices";
import { useUiStore } from "@/stores/ui";
import { ColorsIcon, InformationSquareIcon, InternetIcon, KeyboardIcon, PaintBoardIcon, ToggleOnIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

type Theme = "light" | "dark" | "system";

const keyboardLayoutOptions: { value: KeyboardLayout; labelKey: string; fallback: string }[] = [
    { value: "us", labelKey: "usQwerty", fallback: "US QWERTY" },
    { value: "es", labelKey: "spanishQwerty", fallback: "Spanish QWERTY" },
    { value: "fr", labelKey: "frenchAzerty", fallback: "French AZERTY" },
];

export const GeneralSettings = () => {
    const { t, i18n } = useTranslation()
    const { theme, setTheme } = useTheme();
    const toggleShortcut = useKeyEvent(state => state.toggleShortcut);
    const setToggleShortcut = useKeyEvent(state => state.setToggleShortcut);

    const keyboardLayout = useKeyStyle(state => state.keyboardLayout);
    const setKeyboardLayout = useKeyStyle(state => state.setKeyboardLayout);

    const compactDescriptions = useUiStore(state => state.compactDescriptions);
    const setCompactDescriptions = useUiStore(state => state.setCompactDescriptions);
    const advancedColors = useUiStore(state => state.advancedColors);
    const setAdvancedColors = useUiStore(state => state.setAdvancedColors);
    const accentPrimary = useUiStore(state => state.accentPrimary);
    const accentSecondary = useUiStore(state => state.accentSecondary);
    const setAccentColors = useUiStore(state => state.setAccentColors);

    const changeKeyboardLayout = (layout: KeyboardLayout) => {
        invoke('set_keyboard_layout', { layout })
            .then(() => setKeyboardLayout(layout))
            .catch((error) => {
                console.error("Failed to save keyboard layout:", error);
                toast.error(t('keyboardLayoutChangeFailed', 'Failed to change keyboard layout.'));
            });
    };

    const resetNotices = useNoticesStore(state => state.resetNotices);

    const showNoticesAgain = () => {
        resetNotices()
            .then(() => toast.success(t('noticesRestored', 'The notices will be shown again.')))
            .catch((error) => {
                console.error("Failed to reset the notices:", error);
                toast.error(t('noticesRestoreFailed', 'Failed to show the notices again.'));
            });
    };

    const detectKeyboardLayout = () => {
        invoke<string>('detect_keyboard_layout')
            .then((layout) => setKeyboardLayout(layout as KeyboardLayout))
            .catch((error) => {
                console.error("Failed to detect keyboard layout:", error);
                toast.error(t('keyboardLayoutChangeFailed', 'Failed to change keyboard layout.'));
            });
    };

    return <div className="flex flex-col gap-y-4 p-6">
        <h1 className="text-xl font-semibold text-accent-primary">{t('application', 'Application')}</h1>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={InternetIcon} size="1em" /> {t('interfaceLanguage', 'Interface language')}
                </ItemTitle>
            </ItemContent>
            <ItemActions>
                <Select value={i18n.language} onValueChange={(language) => {
                    invoke('set_locale', { locale: language })
                        .then(() => i18n.changeLanguage(language))
                        .catch((error) => {
                            console.error("Failed to change language:", error);
                            toast.error(t('languageChangeFailed', 'Failed to change language.'));
                        });
                }}>
                    <SelectTrigger className="w-28" aria-label={t('interfaceLanguage', 'Interface language')}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="en-US">{'English'}</SelectItem>
                            <SelectItem value="zh-TW">{'繁體中文'}</SelectItem>
                            <SelectItem value="zh-CN">{'中文'}</SelectItem>
                            <SelectItem value="fr-FR">{'Français'}</SelectItem>
                            <SelectItem value="es-ES">{'Español'}</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </ItemActions>
        </Item>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={KeyboardIcon} size="1em" /> {t('keyboardLayout', 'Keyboard layout')}
                </ItemTitle>
                <ItemDescription>
                    {t('keyboardLayoutDescription', 'Labels shown on keycaps. Detected automatically; choose a layout to override.')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <Select value={keyboardLayout} onValueChange={(value) => changeKeyboardLayout(value as KeyboardLayout)}>
                    <SelectTrigger className="w-40" aria-label={t('keyboardLayout', 'Keyboard layout')}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {keyboardLayoutOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {t(option.labelKey, option.fallback)}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
                <Button variant="outline" size="sm" onClick={detectKeyboardLayout}>
                    {t('detect', 'Detect')}
                </Button>
            </ItemActions>
        </Item>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={PaintBoardIcon} size="1em" /> {t('interfaceAppearance', 'Interface appearance')}
                </ItemTitle>
            </ItemContent>
            <ItemActions>
                <Select value={theme} onValueChange={(value) => setTheme(value as Theme)}>
                    <SelectTrigger className="w-28" aria-label={t('interfaceAppearance', 'Interface appearance')}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="light">{t('light', 'Light')}</SelectItem>
                            <SelectItem value="dark">{t('dark', 'Dark')}</SelectItem>
                            <SelectItem value="system">{t('system', 'System')}</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </ItemActions>
        </Item>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={ColorsIcon} size="1em" /> {t('advancedColors', 'Advanced colors')}
                </ItemTitle>
                <ItemDescription>
                    {t('advancedColorsDescription', 'Use your own accent colors for the icons, titles and section headings of the interface.')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <Switch
                    checked={advancedColors}
                    onCheckedChange={setAdvancedColors}
                />
            </ItemActions>
        </Item>

        {advancedColors && (
            <ItemGrid>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle className="line-clamp-none">{t('accentPrimary', 'Primary accent color')}</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                        <ColorInput
                            value={accentPrimary}
                            onChange={(primary) => setAccentColors({ primary })}
                        />
                    </ItemActions>
                </Item>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle className="line-clamp-none">{t('accentSecondary', 'Secondary accent color')}</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                        <ColorInput
                            value={accentSecondary}
                            onChange={(secondary) => setAccentColors({ secondary })}
                        />
                    </ItemActions>
                </Item>
            </ItemGrid>
        )}

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={InformationSquareIcon} size="1em" /> {t('compactDescriptions', 'Compact descriptions')}
                </ItemTitle>
                <ItemDescription>
                    {t('compactDescriptionsDescription', 'Always show only the info button instead of the description text.')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <Switch
                    checked={compactDescriptions}
                    onCheckedChange={setCompactDescriptions}
                />
            </ItemActions>
        </Item>

        <Item variant="muted">
            <ItemContent>
                <ItemTitle>
                    <HugeiconsIcon icon={InformationSquareIcon} size="1em" /> {t('showNotices', 'Show the notices again')}
                </ItemTitle>
                <ItemDescription>
                    {t('showNoticesDescription', 'Notices for the minimize and close buttons in the top bar.')}
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <Button variant="outline" size="sm" onClick={showNoticesAgain}>
                    {t('showNoticesAction', 'Show again')}
                </Button>
            </ItemActions>
        </Item>

        <Item variant="muted">
            <ItemHeader className="flex-col items-start">
                <ItemTitle>
                    <HugeiconsIcon icon={ToggleOnIcon} size="1em" /> {t('toggleShortcut', 'Toggle Shortcut')}
                </ItemTitle>
                <ItemDescription>
                    {t('globalShortcutToShowhideTheKeyVisualizer', 'Global shortcut to show/hide the key visualizer, click box to set')}
                </ItemDescription>
            </ItemHeader>
            <ItemContent>
                <ShortcutRecorder value={toggleShortcut} onChange={shortcut => {
                    setToggleShortcut(shortcut);
                    invoke('set_toggle_shortcut', { shortcut });
                }} />
            </ItemContent>
        </Item>

    </div>;
}
