import type { KeyboardLayout } from "@/lib/keymaps";
import { Alignment } from "@/types/style";
import { createJSONStorage, persist } from "zustand/middleware";
import { tauriStorage } from "./storage";
import { createSyncedStore } from "./sync";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { open, save } from "@tauri-apps/plugin-dialog";
import { toast } from "sonner";
import i18next from 'i18next'

export const KEY_STYLE_STORE = "key_style_store";

export interface AppearanceSettings {
    monitor: string | null;
    flexDirection: "row" | "column";
    alignment: Alignment;
    marginX: number;
    marginY: number;
    animation: "none" | "fade" | "zoom" | "float" | "slide";
    animationDuration: number;
    style: "minimal" | "laptop" | "lowprofile" | "pbt";
}

export interface LayoutSettings {
    showIcon: boolean;
    showSymbol: boolean;
    showPressCount: boolean;
    iconAlignment: "flex-start" | "center" | "flex-end";
    autoSize: boolean;
    minWidth: number;
    paddingX: number;
    paddingY: number;
    iconGap: number;
    symbolGap: number;
    // Gaps between keys, in em of the text size, so they scale with the keycap.
    // keyGap spaces the keys of one combination, historyGap spaces the groups.
    keyGap: number;
    historyGap: number;
    // How far the lower plate reaches out of the top cap, in em of the text
    // size. Zero means flush with the cap on that side. Only PBT grows to the
    // sides; both profiles only grow below the top cap.
    pbtPlateOverhangX: number;
    pbtPlateOverhangY: number;
    lowProfilePlateOverhang: number;
}

export interface GradientLayer {
    from: string;
    to: string;
    angle: number;
}

export interface GradientSettings {
    enabled: boolean;
    top: GradientLayer;
    bottom: GradientLayer;
}

export interface ColorSettings {
    color: string;
    secondaryColor: string;
    gradient: GradientSettings;
}

export interface ModifierSettings {
    highlight: boolean;
    color: string;
    secondaryColor: string;
    gradient: GradientSettings;
    textColor: string;
    borderColor: string;
}

export interface TextSettings {
    size: number;
    color: string;
    caps: "uppercase" | "capitalize" | "lowercase";
    variant: "icon" | "text" | "text-short";
    alignment: Alignment;
    fontFamily: string;
    letterSpacing: number;
    textScale: number;
    iconScale: number;
    boldText: boolean;
    boldIcons: boolean;
    iconStrokeWidth: number;
}

export interface BorderSettings {
    enabled: boolean;
    color: string;
    width: number;
    radius: number;
}

export interface BackgroundSettings {
    enabled: boolean;
    color: string;
    // Growth of the background box in em, added to its padding. Negative
    // values shrink it; the box never gets less than zero padding.
    expandX: number;
    expandY: number;
}

export interface MouseSettings {
    showClicks: boolean;
    size: number;
    color: string;
    keepHighlight: boolean;
    showIndicator: boolean;
    keepIndicator: boolean;
    indicatorSize: number;
    indicatorOffsetX: number;
    indicatorOffsetY: number;
}

export interface KeyStyleState {
    keyboardLayout: KeyboardLayout;
    appearance: AppearanceSettings;
    layout: LayoutSettings;
    color: ColorSettings;
    modifier: ModifierSettings;
    text: TextSettings;
    border: BorderSettings;
    background: BackgroundSettings;
    mouse: MouseSettings;
}

interface KeyStyleActions {
    setKeyboardLayout: (keyboardLayout: KeyboardLayout) => void;
    setAppearance: (appearance: Partial<AppearanceSettings>) => void;
    setLayout: (layout: Partial<LayoutSettings>) => void;
    setColor: (color: Partial<ColorSettings>) => void;
    setModifier: (modifier: Partial<ModifierSettings>) => void;
    setText: (text: Partial<TextSettings>) => void;
    setBorder: (border: Partial<BorderSettings>) => void;
    setBackground: (background: Partial<BackgroundSettings>) => void;
    setMouse: (mouse: Partial<MouseSettings>) => void;
    resetStyle: () => void;
    import: () => Promise<void>;
    export: () => Promise<void>;
}

export type KeyStyleStore = KeyStyleState & KeyStyleActions;

const defaultKeyStyleState: KeyStyleState = {
    keyboardLayout: "us",
    appearance: {
        monitor: null,
        flexDirection: "column",
        alignment: "bottom-left",
        marginX: 100,
        marginY: 100,
        animation: "fade",
        animationDuration: 0.25,
        style: "laptop",
    },
    layout: {
        showIcon: true,
        showSymbol: true,
        showPressCount: true,
        iconAlignment: "center",
        autoSize: true,
        minWidth: 50,
        paddingX: 10,
        paddingY: 10,
        iconGap: 6,
        symbolGap: 0,
        keyGap: 0.3,
        historyGap: 0.5,
        pbtPlateOverhangX: 0.3,
        pbtPlateOverhangY: 0.55,
        lowProfilePlateOverhang: 0.25,
    },
    color: {
        color: "#88d2d7bf",
        secondaryColor: "#1e5b6280",
        gradient: {
            enabled: false,
            top: { from: "#88d2d7bf", to: "#1e5b6280", angle: 0 },
            bottom: { from: "#1e5b6280", to: "#0f2c3180", angle: 0 },
        },
    },
    modifier: {
        highlight: true,
        color: "#594681bf",
        secondaryColor: "#422b7380",
        gradient: {
            enabled: false,
            top: { from: "#594681bf", to: "#422b7380", angle: 0 },
            bottom: { from: "#422b7380", to: "#21153980", angle: 0 },
        },
        textColor: "#7fe1d1",
        borderColor: "#469b8b",
    },
    text: {
        size: 26,
        color: "#533a8d",
        caps: "capitalize",
        variant: "text-short",
        alignment: "center",
        fontFamily: "Inter Variable",
        letterSpacing: 0.1,
        textScale: 1.04,
        iconScale: 1.38,
        boldText: true,
        boldIcons: true,
        iconStrokeWidth: 2.5,
    },
    border: {
        enabled: false,
        width: 1.5,
        color: "#593b91",
        radius: 0.38,
    },
    background: {
        enabled: false,
        color: "#95f4b599",
        expandX: 0,
        expandY: 0,
    },
    mouse: {
        showClicks: false,
        size: 50,
        color: "#643281",
        keepHighlight: false,
        showIndicator: false,
        keepIndicator: false,
        indicatorSize: 49,
        indicatorOffsetX: 5,
        indicatorOffsetY: 5,
    },
};

const mergeSection = <T extends object>(defaults: T, persisted: Partial<T> | undefined): T => ({
    ...defaults,
    ...(persisted ?? {}),
});

const createKeyStyleStore = createSyncedStore<KeyStyleStore>(
    KEY_STYLE_STORE,
    (set, get) => ({
        ...defaultKeyStyleState,

        setKeyboardLayout: (keyboardLayout) => set({ keyboardLayout }),
        setAppearance: (appearance) => set((state) => ({ appearance: { ...state.appearance, ...appearance } })),
        setLayout: (layout) => set((state) => ({ layout: { ...state.layout, ...layout } })),
        setColor: (color) => set((state) => ({ color: { ...state.color, ...color } })),
        setModifier: (modifier) => set((state) => ({ modifier: { ...state.modifier, ...modifier } })),
        setText: (text) => set((state) => ({ text: { ...state.text, ...text } })),
        setBorder: (border) => set((state) => ({ border: { ...state.border, ...border } })),
        setBackground: (background) => set((state) => ({ background: { ...state.background, ...background } })),
        setMouse: (mouse) => set((state) => ({ mouse: { ...state.mouse, ...mouse } })),

        resetStyle: () => set((state) => ({
            appearance: { ...state.appearance, style: defaultKeyStyleState.appearance.style },
            layout: { ...defaultKeyStyleState.layout },
            color: { ...defaultKeyStyleState.color },
            modifier: { ...defaultKeyStyleState.modifier },
            text: { ...defaultKeyStyleState.text },
            border: { ...defaultKeyStyleState.border },
            background: { ...defaultKeyStyleState.background },
        })),

        import: async () => {
            try {
                const filePath = await open({
                    multiple: false,
                    filters: [{
                        name: i18next.t('jsonFiles', 'JSON Files'),
                        extensions: ['json']
                    }]
                });
                if (!filePath || typeof filePath !== 'string') return;

                const content = await readTextFile(filePath);
                const parsedData: KeyStyleState = JSON.parse(content);

                if (
                    !parsedData.appearance || !parsedData.layout || !parsedData.color ||
                    !parsedData.modifier || !parsedData.text || !parsedData.border ||
                    !parsedData.background || !parsedData.mouse
                ) {
                    toast.warning(i18next.t('invalidFileFormat', 'Invalid file format'), { description: filePath });
                    return;
                }
                // The monitor is machine-specific: ignore any value from the file
                // and keep the one configured on this computer.
                const { monitor: _ignoredImportedMonitor, ...importedAppearance } = parsedData.appearance;
                set((state) => ({
                    appearance: mergeSection(defaultKeyStyleState.appearance, {
                        ...importedAppearance,
                        monitor: state.appearance.monitor,
                    }),
                    layout: mergeSection(defaultKeyStyleState.layout, parsedData.layout),
                    color: mergeSection(defaultKeyStyleState.color, parsedData.color),
                    modifier: mergeSection(defaultKeyStyleState.modifier, parsedData.modifier),
                    text: mergeSection(defaultKeyStyleState.text, parsedData.text),
                    border: mergeSection(defaultKeyStyleState.border, parsedData.border),
                    background: mergeSection(defaultKeyStyleState.background, parsedData.background),
                    mouse: mergeSection(defaultKeyStyleState.mouse, parsedData.mouse),
                }));
                toast.success("Imported successfully", { description: filePath });
            } catch (err) {
                toast.error(i18next.t('errorImportingFile', 'Error importing file'), {
                    description: err instanceof Error ? err.message : String(err),
                })
            }
        },
        export: async () => {
            const state = get();
            // The monitor is machine-specific, so it stays out of the exported
            // style just like the keyboard layout.
            const { monitor: _ignoredMonitor, ...exportedAppearance } = state.appearance;
            const exportData: Omit<KeyStyleState, "keyboardLayout" | "appearance"> & {
                appearance: Omit<AppearanceSettings, "monitor">;
            } = {
                appearance: exportedAppearance,
                layout: state.layout,
                color: state.color,
                modifier: state.modifier,
                text: state.text,
                border: state.border,
                background: state.background,
                mouse: state.mouse,
            };
            try {
                const filePath = await save({
                    defaultPath: "key_style.json",
                    filters: [{ name: i18next.t('jsonFiles', 'JSON Files'), extensions: ["json"] }],
                });
                if (!filePath) return;
                await writeTextFile(filePath, JSON.stringify(exportData, null, 2));
                toast.success("Exported successfully", { description: filePath });
            } catch (err) {
                toast.error(i18next.t('errorExportingFile', 'Error exporting file'), {
                    description: err instanceof Error ? err.message : String(err),
                })
            }
        }
    }),
    (config) => persist(config, {
        name: KEY_STYLE_STORE,
        storage: createJSONStorage(() => tauriStorage),
        // The keyboard layout is persisted by the Rust side, which detects the
        // system layout once. Keeping it out of this store avoids hydration
        // races between the two sources of truth.
        merge: (persistedState, currentState) => {
            const persisted = persistedState as Partial<KeyStyleStore> | undefined;
            return {
                ...currentState,
                ...(persisted ?? {}),
                keyboardLayout: currentState.keyboardLayout,
                appearance: mergeSection(defaultKeyStyleState.appearance, persisted?.appearance),
                layout: mergeSection(defaultKeyStyleState.layout, persisted?.layout),
                color: mergeSection(defaultKeyStyleState.color, persisted?.color),
                modifier: mergeSection(defaultKeyStyleState.modifier, persisted?.modifier),
                text: mergeSection(defaultKeyStyleState.text, persisted?.text),
                border: mergeSection(defaultKeyStyleState.border, persisted?.border),
                background: mergeSection(defaultKeyStyleState.background, persisted?.background),
                mouse: mergeSection(defaultKeyStyleState.mouse, persisted?.mouse),
            };
        },
        partialize: (state) => {
            const persistedState: Partial<KeyStyleStore> = { ...state };
            delete persistedState.keyboardLayout;
            return persistedState;
        },
    }),
);

export const useKeyStyle = createKeyStyleStore(getCurrentWindow().label === "settings");